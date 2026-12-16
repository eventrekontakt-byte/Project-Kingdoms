import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateMap} from "../engine/mfs/validator.js";
import {validateRuralAreas} from "../engine/mfs/rural-areas.js";
import {resolveBuildingExterior,drawBuildingExterior} from "../engine/mfs/building-exteriors.js";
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
 console.log("Brzezina r7 ATL: 34 buildings, 25 distinct sprites, all four rotations checked");
}
console.log("Brzezina r"+revision+" validation passed");
}
