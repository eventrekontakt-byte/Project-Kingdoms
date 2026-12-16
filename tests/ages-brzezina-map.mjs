import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {BRZEZINA_AGES_PROFILE,planBrzezinaAges} from "../engine/ages-brzezina.js";
import {planBrzezina} from "../engine/brzezina-artwork.js";
import {rasterize} from "../engine/mfs/core.js";
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const input=await loadBrzezinaDev(new URL("../maps/",import.meta.url).href,async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url),"utf8"))}));
const {bundle,data,report}=input,m=bundle.manifest;
assert.equal(report.counts.ERROR,0);
assert.equal(bundle.scenes.size,41);assert.equal(bundle.buildings.size,34);assert.equal(bundle.parcels.size,46);
assert.deepEqual(bundle.spawn,{map:m.mapId,floor:0,x:29,y:55});
assert.ok(!(await read("../maps/world.json")).locations.some(x=>x.mapId===m.mapId));
const catalogs={atl:await read("../assets/catalogs/architecture/ATL_1.0.json"),ntl:await read("../assets/catalogs/nature/NTL_1.0.json"),otl:await read("../assets/catalogs/objects/OTL_1.0.json")};
const source=JSON.stringify(data),legacy=planBrzezina(data,m.width,m.height,catalogs);
const p=planBrzezinaAges(input,catalogs),same=planBrzezinaAges(input,catalogs);
assert.equal(JSON.stringify(data),source,"authored map must remain unchanged");
assert.deepEqual(p,same,"fixed profile and seed must be deterministic");
assert.equal(p.profileId,BRZEZINA_AGES_PROFILE.profileId);assert.equal(p.profileVersion,8);
assert.equal(p.terrain.complete,true);assert.deepEqual(p.ground,legacy.ground);
assert.deepEqual(p.terrain.surface,legacy.terrain.surface);
// Legacy visual relief is disabled (null); compare AGES relief with authored MFS instead.
assert.equal(legacy.terrain.elevation,null);
const expectedElevation=new Int16Array(m.width*m.height);
for(const e of data.terrain.elevations||[])for(const k of rasterize(e.geometry,m.width,m.height))expectedElevation[k]=e.elevation;
for(let k=0;k<expectedElevation.length;k++)assert.equal(p.terrain.elevation[k],expectedElevation[k],"authored elevation cell "+k);
for(const k of ["buildings","trees","props","rural"]){
 assert.deepEqual(p[k].map(x=>x.o),legacy[k].map(x=>x.o),k+" authored objects");
}
assert.equal(p.buildings.length,34);assert.ok(p.buildings.every(x=>x.b));assert.ok(p.trees.every(x=>x.b));
assert.ok(p.props.every(x=>x.b));assert.ok(p.rural.filter(x=>x.o.rural.kind==="crop").every(x=>x.b));
assert.ok(p.terrain.organic&&p.terrain.hydrology&&p.terrain.topography&&p.dressing.ecology&&p.settlement.occupational);
assert.ok(p.terrain.hydroAssets.complete,"managed hydrology assets required");
assert.ok(p.settlement.occupational.details.length>0&&p.dressing.details.length>0);
for(const [k,d] of p.dressing.byCell){assert.ok(!p.dressing.reserved.has(k));assert.ok(d.path);}
const registered=new Set(Object.values(catalogs).flatMap(c=>c.entries.flatMap(e=>e.variants.map(v=>v.sprite))));
const paths=new Set([...p.paths,...p.terrain.paths,...p.dressing.paths]);
for(const path of paths){assert.ok(registered.has(path),"unregistered asset: "+path);assert.ok((await readFile(new URL("../"+path,import.meta.url))).length>0,"empty asset: "+path);}
assert.throws(()=>planBrzezinaAges({...input,bundle:{...bundle,devOnly:false}},catalogs),/validated/);
assert.throws(()=>planBrzezinaAges({...input,bundle:{...bundle,manifest:{...m,mapRevision:6}}},catalogs),/validated/);
console.log("AGES BRZEZINA r7 plan PASS",JSON.stringify({seed:p.seed,profile:p.profileId,version:p.profileVersion,scenes:bundle.scenes.size,buildings:p.buildings.length,trees:p.trees.length,props:p.props.length,decorations:p.dressing.details.length,occupational:p.settlement.occupational.details.length,paths:paths.size,counts:report.counts}));
