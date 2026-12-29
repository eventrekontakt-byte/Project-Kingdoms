import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev,VALLEY_PROFILES,isAgesDevMap} from "../engine/mfs/ages-dev-r050014.js";
import {planSideResources} from "../engine/side-resources.js";
import {agesOptions} from "../engine/ages-visual.js";
import {planBrzezina} from "../engine/brzezina-artwork.js";
import {ensureFauna,faunaActors,hitFauna} from "../systems/fauna.js";
import {gatherResource,resourceAt,regrowthMinutes} from "../systems/world-items.js";
import {outdoorMap} from "../systems/environment.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.4";
import {miningNodes,mineOre,remainingOre} from "../systems/mining.js?v=1.0.0";
import {registerFishing,fishAt,fishStock} from "../systems/brzezina-fishing.js";
import {registerCaveMining,caveAgesOptions,caveDepositCells} from "../engine/side-cave.js";
const atlas=await read("../maps/atlas-region-v1.json"),atl=await read("../assets/catalogs/architecture/ATL_1.0.json"),ntl=await read("../assets/catalogs/nature/NTL_1.0.json"),otl=await read("../assets/catalogs/objects/OTL_1.0.json");
assert.equal(Object.keys(VALLEY_PROFILES).length,7);
for(const [id,profile] of Object.entries(VALLEY_PROFILES)){
 console.log(id);
 const input=await loadAgesDev(new URL("../maps/",import.meta.url).href,async u=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(u),"utf8"))}),id);
 const {bundle,report}=input,s=bundle.scenes.get(id),cave=id==="cave_grotto_001";
 assert.equal(report.counts.ERROR,0);assert.ok(bundle.devOnly&&isAgesDevMap(id));assert.equal(input.config.profileId,profile);assert.equal(outdoorMap(id),!cave);
 assert.deepEqual([s.width,s.height],atlas.locations.find(l=>l.mapId===id).size);
 registerMfs(bundle);
 const p=planSideResources(input,ntl),opts=agesOptions(bundle.manifest,input.config,input.config.seed);
 if(cave){registerCaveMining(input);assert.equal(input.deposits.length,4);}
 const spots=profile==="wetland"?registerFishing(bundle,input.data):[];
 if(id==="crossing_001")assert.ok(p.reachable.has(25*s.width+47));
 const artPlan=planBrzezina(input.data,s.width,s.height,{atl,ntl,otl},{...(cave?caveAgesOptions(opts):opts),resourceCells:cave?new Set([...p.cells,...caveDepositCells(input)]):p.cells});
 for(const entry of [...artPlan.props,...artPlan.trees])assert.ok(entry.b,entry.o.id);
 assert.ok(!artPlan.terrain.hydroAssets||artPlan.terrain.hydroAssets.complete);
 for(const k of p.cells)assert.ok(!artPlan.dressing.byCell.has(k));
 const art={plan:p,images:new Map([...p.needed].map(path=>[path,{}]))};
const state={player:{...bundle.spawn,vitals:{hp:100,energy:100}},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},doors:{},encounter:{members:[],actors:{}}};
 state.player.vitals=normalizeVitals({},state.player);
 if(profile==="wetland"){
  assert.ok(spots.length>10&&spots.every(a=>p.reachable.has(a.y*s.width+a.x)));
  const [rod]=addItems(state.inventory,[{itemId:"fishing-rod"},{itemId:"grain",quantity:6}],{owner:"gracz",origin:"dev.fishing-kit",legal:"legal"});
  state.equipment.mainHand=rod;
  Object.assign(state.player,{x:spots[0].x,y:spots[0].y});
  assert.ok(fishAt(state,spots[0].id).ok);
 }
 if(cave){
  const [pick]=addItems(state.inventory,[{itemId:"pickaxe"}],{owner:"gracz",origin:"dev.cave-kit",legal:"legal"});
  state.equipment.mainHand=pick;
  for(const node of miningNodes(s)){
   Object.assign(state.player,{x:node.x,y:node.y});
   assert.ok(mineOre(state,node).ok);
  }
 }
 const actors=ensureFauna(state,s).actors;assert.ok(actors.length>=3&&actors.every(a=>p.reachable.has(a.y*s.width+a.x)));
 for(const r of p.instances){
 const pos={map:id,floor:0,x:r.x,y:r.y};Object.assign(state.player,pos);assert.ok(gatherResource(state,pos,art).ok,r.assetId);assert.equal(resourceAt(state,pos,art),null);}
 const wolf=actors[0];hitFauna(wolf,wolf.hp,state);
 const restore=loadGame(JSON.stringify(serializeGame(state)));assert.equal(restore.player.map,id);assert.equal(resourceAt(restore,restore.player,art),null);assert.equal(ensureFauna(restore,s).actors.find(a=>a.id===wolf.id).hp,0);
 if(spots.length)assert.equal(fishStock(restore,spots[0].id),2);
 if(cave)for(const node of miningNodes(s))assert.ok(remainingOre(restore,node)<node.capacity);
 console.log("PASS",report.counts.WARNING,p.reachable.size,p.instances.length,actors.length,artPlan.trees.length);
}
