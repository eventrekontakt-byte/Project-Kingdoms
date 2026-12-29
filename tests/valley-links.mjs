import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev} from "../engine/mfs/ages-dev-r050015.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {valleyRoutes,buildValleyLinks,valleyGuide,sideRouteGate,planSideRouteTravel} from "../engine/side-route.js";
import {atlasContext,atlasPreview} from "../engine/world-atlas.js";
import {planSideResources} from "../engine/side-resources.js";
import {ensureFauna,hitFauna} from "../systems/fauna.js?v=1.2.0";
import {gatherResource,resourceAt} from "../systems/world-items.js";
import {serializeGame,loadGame} from "../save/storage.js";
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8")),base=new URL("../maps/",import.meta.url).href,fetcher=async u=>({ok:true,json:async()=>read(u)});
const atlas=await read("../maps/atlas-region-v1.json"),ntl=await read("../assets/catalogs/nature/NTL_1.0.json");
for(const [id,route] of valleyRoutes){
 const inputs=await Promise.all(route.maps.map(m=>loadAgesDev(base,fetcher,m)));
 const resources=new Map(),scenes=inputs.map(({bundle},i)=>{
  registerMfs(bundle);resources.set(route.maps[i],planSideResources(inputs[i],ntl));return bundle.scenes.get(route.maps[i]);
 });
 const links=buildValleyLinks(id,scenes,atlas);
 assert.equal(links.size,2*(scenes.length-1));
 assert.throws(()=>buildValleyLinks(id,scenes,{...atlas,connections:[]}));
 for(const s of scenes){
  const guide=valleyGuide(links,s.id),ctx=atlasContext(atlas,{guide});
  assert.equal(guide.steps.size,scenes.length);assert.equal(ctx.visibleIds.size,scenes.length-1);
  assert.ok(!atlasContext(atlas,{guide,campaign:true}).guide);
  for(const target of ctx.visibleIds)assert.ok(atlasPreview(atlas,ctx.currentId,target,ctx));
 }
 for(const link of links.values()){
  const source=scenes.find(s=>s.id===link.map),target=scenes.find(s=>s.id===link.dest.map),res=resources.get(source.id);
  assert.ok(res.reachable.has(link.y*source.width+link.x));assert.ok(resources.get(target.id).reachable.has(link.dest.y*target.width+link.dest.x));
  const p={map:source.id,floor:0,x:link.x,y:link.y,vitals:{hp:100,energy:100}},state={player:p,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},doors:{},exploration:{},encounter:{members:[],actors:{}}};
  assert.equal(sideRouteGate(links,p),link);assert.equal(sideRouteGate(links,link.dest),null);
  const a=ensureFauna(state,source).actors[0];hitFauna(a,a.hp,state);
  const r=res.instances[0],pos=r&&{map:p.map,floor:0,x:r.x,y:r.y},art={plan:res,images:new Map([...res.needed].map(path=>[path,{}]))};
  if(r){Object.assign(p,pos);assert.ok(gatherResource(state,pos,art).ok);}Object.assign(p,{x:link.x,y:link.y});
  assert.equal(planSideRouteTravel({...state,paused:true},link,target),null);
  const plan=planSideRouteTravel(state,link,target);assert.ok(plan,link.map);state.objects=plan.objects;Object.assign(p,plan.dest);
  const saved=loadGame(JSON.stringify(serializeGame(state)));
  const back=valleyGuide(links,target.id).steps.get(source.id);
  Object.assign(saved.player,{x:back.x,y:back.y});
  const home=planSideRouteTravel(saved,back,source);assert.ok(home);saved.objects=home.objects;Object.assign(saved.player,home.dest);
  if(r)assert.equal(resourceAt(saved,pos,art),null);assert.equal(ensureFauna(saved,source).actors.find(b=>b.id===a.id).hp,0);
 }
 console.log("PASS",id,links.size);
}
