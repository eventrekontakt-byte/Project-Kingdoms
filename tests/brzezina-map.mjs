import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateMap} from "../engine/mfs/validator.js";
import {validateRuralAreas} from "../engine/mfs/rural-areas.js";
import {resolveBuildingExterior,drawBuildingExterior} from "../engine/mfs/building-exteriors.js";
import {resolveNatureObject,resolveCropRegion,cropTiles,drawNatureObject,drawCropRegion} from "../engine/mfs/nature-exteriors.js";
import {resolveOutdoorObject,outdoorSegments,drawOutdoorObject} from "../engine/mfs/object-exteriors.js";
import {admitBrzezinaDev,isBrzezinaDevMap,loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {planBrzezina} from "../engine/brzezina-artwork.js";
const otl=JSON.parse(await readFile(new URL("../assets/catalogs/objects/OTL_1.0.json",import.meta.url),"utf8"));
const ntl=JSON.parse(await readFile(new URL("../assets/catalogs/nature/NTL_1.0.json",import.meta.url),"utf8"));
const atl=JSON.parse(await readFile(new URL("../assets/catalogs/architecture/ATL_1.0.json",import.meta.url),"utf8"));
for(const [revision,buildings,interiors] of [[6,33,39],[7,34,40]]){
const root=new URL("../maps/brzezina_001_r"+revision+"/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const m=await read("manifest.json"),d={};
for(const [key,path] of Object.entries(m.files))d[key]=await read(path);
d.interiors=await Promise.all(m.interiors.map(read));
assert.equal(d.buildings.length,buildings);assert.equal(d.interiors.length,interiors);assert.equal(d.portals.length,interiors);
assert.equal(d.terrain.regions.filter(r=>r.rural&&r.rural.kind!=="pasture").length,14);
assert.equal(d.terrain.regions.filter(r=>r.rural&&r.rural.kind!=="pasture").reduce((a,r)=>a+r.geometry.w*r.geometry.h,0),1658);
const report=validateMap(m,d,"infrastructure").report;
console.log(JSON.stringify({counts:report.counts,entries:report.entries.filter(e=>e.severity==="ERROR")},null,2));
const rural=validateRuralAreas(m,d);console.log("Rural issues:",JSON.stringify(rural));
assert.equal(report.counts.ERROR,0);assert.deepEqual(rural,[]);
assert.equal(d.terrain.regions.filter(r=>r.rural?.kind==="pasture").length,revision===7?1:0);
if(revision===7){
 const bindings=d.buildings.map(b=>resolveBuildingExterior(b,atl));
 assert.equal(bindings.filter(Boolean).length,34);
 assert.equal(new Set(bindings.map(b=>b.assetId)).size,25);
 assert.deepEqual([0,90,180,270].map(r=>bindings.filter(b=>b.rotation===r).length),[12,9,8,5]);
 for(const [i,b] of bindings.entries()){
  const original=d.buildings[i],g=original.geometry;
  assert.deepEqual([b.x,b.y,b.worldW,b.worldH],[g.x,g.y,g.w,g.h]);
  const svg=await readFile(new URL("../"+b.sprite,import.meta.url),"utf8");
  assert.ok(svg.includes('viewBox="0 0 '+b.w*32+' '+b.h*32+'"'),original.id);
  const calls=[],img={},ctx={save:()=>calls.push(["save"]),restore:()=>calls.push(["restore"]),translate:(...a)=>calls.push(["translate",...a]),rotate:(...a)=>calls.push(["rotate",...a]),drawImage:(...a)=>calls.push(["drawImage",...a])};
  assert.equal(drawBuildingExterior(ctx,b,img),true);
  assert.deepEqual(calls,[["save"],["translate",g.x+g.w/2,g.y+g.h/2],["rotate",b.rotation*Math.PI/180],["drawImage",img,-b.w/2,-b.h/2,b.w,b.h],["restore"]]);
  assert.equal(drawBuildingExterior(ctx,b,null),false);
  assert.equal(resolveBuildingExterior({...original,templateRef:{...original.templateRef,version:-1}},atl),null);
 }
 const trees=d.infrastructure.filter(o=>o.type==="tree");
 const treeBindings=trees.map(o=>resolveNatureObject(o,ntl));
 assert.equal(trees.length,55);assert.equal(treeBindings.filter(Boolean).length,55);
 assert.equal(new Set(treeBindings.map(b=>b.sprite)).size,3);
 for(const [i,b] of treeBindings.entries()){
  assert.deepEqual(b,resolveNatureObject(trees[i],ntl));
  assert.equal(b.assetId,"tree_birch");assert.equal(b.x+b.w/2,trees[i].geometry.x+.5);
  assert.ok(Math.abs(b.y+b.h-trees[i].geometry.y-.9)<1e-8);
  const calls=[],img={};assert.equal(drawNatureObject({drawImage:(...a)=>calls.push(a)},b,img),true);
  assert.deepEqual(calls,[[img,b.x,b.y,b.w,b.h]]);
 }
 const fields=d.terrain.regions.filter(r=>r.rural?.kind==="crop");
 const cropBindings=fields.map(r=>resolveCropRegion(r,ntl));
 assert.equal(cropBindings.filter(Boolean).length,14);
 assert.equal(new Set(cropBindings.map(b=>b.assetId)).size,6);
 assert.ok(cropBindings.every(b=>b.state==="growing"&&b.variants.length===3&&b.step===2));
 let count=0;const paths=new Set(treeBindings.map(b=>b.sprite));
 for(const b of cropBindings){
  for(const v of b.variants)paths.add(v.sprite);
  const bounds={l:0,r:119,t:0,b:119},tiles=cropTiles(b,bounds);
  assert.ok(tiles.length>0);assert.deepEqual(tiles,cropTiles(b,bounds));
  assert.ok(tiles.every(t=>t.x>b.x&&t.x<b.x+b.w-1&&t.y>b.y&&t.y<b.y+b.h-1&&(t.y-b.y-1)%b.step===0));
  const clipped={l:b.x+2,r:b.x+3,t:b.y+1,b:b.y+2};
  assert.deepEqual(cropTiles(b,clipped),tiles.filter(t=>t.x>=clipped.l&&t.x<=clipped.r&&t.y>=clipped.t&&t.y<=clipped.b));
  const images=new Map(b.variants.map(v=>[v.sprite,{}])),ctx={drawImage(){}};
  assert.equal(drawCropRegion(ctx,b,images,bounds),tiles.length);
  assert.equal(drawCropRegion(ctx,b,new Map(),bounds),0);
  count+=tiles.length;
 }
 assert.equal(paths.size,21);
 for(const path of paths)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));
 assert.equal(resolveCropRegion(d.terrain.regions.find(r=>r.rural?.kind==="pasture"),ntl),null);
 for(const state of ["fallow","sown","growing","ripe","harvested"]){
  const r={...fields[0],rural:{...fields[0].rural,state}};
  assert.equal(resolveCropRegion(r,ntl).state,state);
 }
 console.log("Brzezina r7 NTL: 55 trees, 14 fields, 6 crop species, "+count+" planted preview tiles, 21 unique images");
 const props=d.infrastructure.filter(o=>o.type!=="tree"),propBindings=props.map(o=>resolveOutdoorObject(o,otl));
 assert.equal(props.length,64);assert.equal(propBindings.filter(Boolean).length,64);
 assert.equal(new Set(propBindings.map(b=>b.assetId)).size,8);
 assert.equal(props.filter(o=>o.blocking).length,50);
 assert.equal(props.flatMap(o=>o.stations||[]).length,26);
 const fences=propBindings.filter(b=>b.assetId==="otl.farm_fence.v1");
 assert.equal(fences.length,30);
 assert.deepEqual([0,90].map(r=>fences.filter(b=>b.rotation===r).length),[15,15]);
 assert.equal(fences.reduce((a,b)=>a+Math.max(b.w,b.h),0),231);
 assert.equal(fences.reduce((a,b)=>a+b.segments,0),86);
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
 for(const [i,b] of propBindings.entries()){
  const original=props[i],g=original.geometry;
  assert.deepEqual([b.x,b.y,b.w,b.h],[g.x,g.y,g.w,g.h]);
  assert.equal(resolveOutdoorObject({...original,blocking:!original.blocking},otl),null);
  const parts=outdoorSegments(b);
  assert.equal(parts.length,b.segments);
  near(parts.reduce((a,p)=>a+p.w*p.h,0),g.w*g.h);
  for(const [j,p] of parts.entries()){
   assert.ok(p.x>=g.x&&p.y>=g.y&&p.x+p.w<=g.x+g.w+1e-8&&p.y+p.h<=g.y+g.h+1e-8);
   if(j){const prev=parts[j-1];if(p.rotation===90)near(prev.y+prev.h,p.y);else near(prev.x+prev.w,p.x);}
  }
  const calls=[],img={},ctx={save:()=>calls.push(["save"]),restore:()=>calls.push(["restore"]),translate:(...a)=>calls.push(["translate",...a]),rotate:(...a)=>calls.push(["rotate",...a]),drawImage:(...a)=>calls.push(["draw",...a])};
  assert.equal(drawOutdoorObject(ctx,b,img),true);
  assert.equal(calls.filter(a=>a[0]==="draw").length,b.segments);
  assert.equal(calls.filter(a=>a[0]==="rotate").length,b.rotation===90?b.segments:0);
  assert.equal(drawOutdoorObject(ctx,b,null),false);
 }
 for(const sprite of new Set(propBindings.map(b=>b.sprite)))assert.ok((await readFile(new URL("../"+sprite,import.meta.url),"utf8")).includes("<svg"));
 console.log("Brzezina r7 OTL: 64 objects, 8 models, 30 fences / 231 m / 86 sprite segments, 26 stations unchanged");
 console.log("Brzezina r7 ATL: 34 buildings, 25 distinct sprites, all four rotations checked");
 // DEV admission audit: only promote the in-memory copy, never the authored review manifest.
 const runtime=validateMap({...m,status:"approved"},d,"final");
 console.log("BRZEZINA DEV ADMISSION",JSON.stringify({counts:runtime.report.counts,playable:runtime.report.playable,stats:runtime.report.stats,errors:runtime.report.entries.filter(e=>e.severity==="ERROR")}));
 assert.equal(runtime.report.counts.ERROR,0,"Brzezina DEV admission requires zero final MFS errors");
 assert.ok(runtime.bundle&&runtime.report.playable,"Brzezina DEV admission requires compiled navigation");
 assert.equal(runtime.bundle.scenes.size,41);
 assert.deepEqual(runtime.bundle.spawn,{map:"brzezina_001",floor:0,x:29,y:55});
 assert.equal(runtime.bundle.buildings.size,34);
 assert.equal(m.status,"review");assert.equal(m.previewOnly,true);
 const admitted=admitBrzezinaDev(m,d);
 assert.equal(admitted.bundle.devOnly,true);assert.equal(admitted.bundle.manifest.status,"review");
 assert.equal(admitted.bundle.scenes.size,41);assert.ok(isBrzezinaDevMap("brzezina_001.b001.f0"));assert.ok(!isBrzezinaDevMap("city_001"));
 assert.throws(()=>admitBrzezinaDev({...m,mapRevision:6},d),/rewizja/);
 assert.throws(()=>admitBrzezinaDev(m,d,[{file:"terrain.json"}]),/brak warstw/);
 const localBase=new URL("../maps/",import.meta.url).href;
 const loaded=await loadBrzezinaDev(localBase,async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url),"utf8"))}));
 assert.equal(loaded.bundle.scenes.size,41);assert.equal(loaded.bundle.devOnly,true);
 const plan=planBrzezina(d,m.width,m.height,{atl,ntl,otl});
 assert.equal(plan.ground.length,14400);assert.equal(plan.buildings.filter(x=>x.b).length,34);assert.equal(plan.trees.filter(x=>x.b).length,55);assert.equal(plan.props.filter(x=>x.b).length,64);assert.equal(plan.rural.filter(x=>x.b).length,14);
 assert.ok(plan.paths.length>=59);assert.equal(Object.keys(plan.farmStages).length,5);assert.ok(plan.stump&&plan.paths.includes(plan.stump));for(const path of plan.paths)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));
 console.log("Brzezina DEV: isolated loader and game render plan PASS, managed stump and five crop stages");
 const terrain=plan.terrain;
 assert.equal(terrain.surface.length,14400);assert.equal(terrain.complete,true);assert.equal(terrain.paths.length,36);
 const surfaces=Object.fromEntries([...new Set(terrain.surface)].map(k=>[k,terrain.surface.filter(x=>x===k).length]));
 assert.deepEqual(surfaces,{meadow:8391,grass:433,water:567,road:1710,soil:1658,"forest-floor":731,field_path:227,yard:482,stone:139,wood:32,pasture:30});
 for(const path of terrain.paths)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes('viewBox="0 0 32 32"'));
 assert.equal(terrain.furrow.reduce((a,b)=>a+b,0),589);
 assert.ok(terrain.materials.get("grass").every(p=>p.includes("/terrain/meadow/")));
 assert.ok(terrain.materials.get("water").every(p=>p.includes("/terrain/stream/")));
 assert.ok(terrain.materials.get("wood").every(p=>p.includes("/terrain/bridge_deck/")));
 assert.ok(terrain.materials.get("soil").every(p=>p.includes("/terrain/tilled_soil/")));
 assert.ok(terrain.materials.get("pasture").every(p=>p.includes("/terrain/pasture/")));
 assert.ok(terrain.materials.get("bank").every(p=>p.includes("/terrain/bank/")));
 const noAtl=planBrzezina(d,m.width,m.height,{atl:null,ntl,otl}).terrain;assert.equal(noAtl.complete,false);assert.equal(noAtl.paths.length,0);assert.deepEqual(noAtl.surface,terrain.surface);
 console.log("Brzezina P2F1 terrain: "+JSON.stringify(surfaces)+", 36 texture images, 589 furrow cells, bridge preserved");
 const dressing=plan.dressing;
 assert.ok(dressing.details.length>400&&dressing.details.length<1600);
 assert.deepEqual(dressing.details,planBrzezina(d,m.width,m.height,{atl,ntl,otl}).dressing.details);
 const types={};
 for(const o of dressing.details){
  types[o.id]=(types[o.id]||0)+1;
  const entry=ntl.entries.find(e=>e.id===o.id);
  assert.equal(entry.blockingHint,false);assert.equal(entry.interactionType,"decorative");
  for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++){
   const k=y*m.width+x;assert.ok(x>=0&&y>=0&&x<m.width&&y<m.height);assert.ok(!dressing.reserved.has(k));
   assert.ok(!["water","wood","soil","stone"].includes(terrain.surface[k]));
   assert.equal(dressing.byCell.get(k),o);
  }
 }
 assert.ok(types.reed_clump>0&&types.ground_cart_ruts>0&&types.rock_mossy>0&&types.wildflowers_white>0);
 for(const path of dressing.paths)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));
 assert.equal(planBrzezina(d,m.width,m.height,{atl,ntl:null,otl}).dressing.details.length,0);
 console.log("Brzezina P2F2 dressing: "+dressing.details.length+" decorations, "+dressing.paths.length+" sprites, "+JSON.stringify(types));
 const settlement=plan.settlement,ext=runtime.bundle.scenes.get("brzezina_001");
 assert.equal(settlement.entries.size,34);assert.equal(settlement.shadows.length,89);
 assert.equal(settlement.shadows.filter(s=>s.kind==="building").length,34);assert.equal(settlement.shadows.filter(s=>s.kind==="tree").length,55);
 assert.ok(settlement.finishes.size>0);assert.ok(settlement.routes.length>0);
 for(const [k,v] of settlement.finishes){
  const b=d.buildings.find(o=>o.id===v.buildingId);assert.ok(b);
  assert.ok(["meadow","grass"].includes(terrain.surface[k]));
  assert.ok(!settlement.solid.has(k)&&!settlement.stations.has(k)&&!settlement.roadCells.has(k));
  assert.ok(!settlement.owner.has(k)||settlement.owner.get(k)===b.parcelId);
  assert.ok(!ext.blocked(k%m.width,Math.floor(k/m.width)));
  assert.ok(!dressing.byCell.has(k));
 }
 for(const route of settlement.routes){
  assert.ok(route.cells.length<=9);assert.ok(settlement.roadCells.has(route.cells.at(-1)));
  for(const [i,k] of route.cells.entries()){
   assert.ok(!ext.blocked(k%m.width,Math.floor(k/m.width)));
   if(i){const prev=route.cells[i-1];assert.equal(Math.abs(k%m.width-prev%m.width)+Math.abs(Math.floor(k/m.width)-Math.floor(prev/m.width)),1);}
  }
 }
 for(const entries of settlement.entries.values())for(const e of entries){
  assert.equal(Math.abs(e.dx)+Math.abs(e.dy),1);assert.ok(ext.portals.has(e.trigger.y*m.width+e.trigger.x));
 }
 assert.deepEqual([...settlement.finishes], [...planBrzezina(d,m.width,m.height,{atl,ntl,otl}).settlement.finishes]);
 console.log("Brzezina P2F3 settlement: "+settlement.entries.size+" buildings / "+[...settlement.entries.values()].flat().length+" thresholds, "+settlement.finishes.size+" finish cells, "+settlement.routes.length+" routes, "+settlement.shadows.length+" shadows; collision unchanged");





}
console.log("Brzezina r"+revision+" validation passed");
}
