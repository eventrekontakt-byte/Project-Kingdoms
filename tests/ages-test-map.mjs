import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev,isAgesDevMap} from "../engine/mfs/ages-dev.js";
import {planAges} from "../engine/ages-visual.js";
const base=new URL("../maps/",import.meta.url).href;
const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
let input;
try{input=await loadAgesDev(base,async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url),"utf8"))}));}
catch(e){console.error("AGES MFS",e.report?.entries?.filter(x=>x.severity==="ERROR"),e.rural);throw e;}
const {bundle,report,data,config}=input,m=bundle.manifest;
assert.equal(report.counts.ERROR,0);assert.equal(bundle.devOnly,true);assert.equal(m.status,"review");assert.equal(m.previewOnly,true);
assert.equal(bundle.scenes.size,5);assert.equal(bundle.buildings.size,4);assert.equal(bundle.parcels.size,3);
assert.deepEqual(bundle.spawn,{map:"ages_test_001",floor:0,x:39,y:44});
assert.equal(isAgesDevMap("ages_test_001.b001.f0"),true);assert.equal(isAgesDevMap("brzezina_001"),false);
const world=await read("../maps/world.json");assert.ok(!world.locations.some(x=>x.mapId===m.mapId));
const atl=await read("../assets/catalogs/architecture/ATL_1.0.json"),ntl=await read("../assets/catalogs/nature/NTL_1.0.json"),otl=await read("../assets/catalogs/objects/OTL_1.0.json"),catalogs={atl,ntl,otl};
const original=JSON.stringify(data),p=planAges(m,data,catalogs,config,123456),same=planAges(m,data,catalogs,config,123456),other=planAges(m,data,catalogs,config,987654);
assert.equal(JSON.stringify(data),original);
assert.equal(p.terrain.complete,true);assert.equal(p.terrain.surface.length,112*96);
assert.deepEqual(p.terrain.surface,other.terrain.surface);
assert.deepEqual(p.dressing.details,same.dressing.details);assert.notDeepEqual(p.dressing.details,other.dressing.details);
assert.deepEqual(p.buildings,same.buildings);assert.deepEqual(p.settlement.finishes,other.settlement.finishes);
assert.equal(p.buildings.filter(x=>x.b).length,4);assert.equal(p.settlement.entries.size,4);assert.equal(p.settlement.shadows.length,p.trees.length+4);
assert.ok(p.dressing.details.length>300);
assert.ok(p.terrain.surface.includes("water")&&p.terrain.surface.includes("wood")&&p.terrain.surface.includes("soil")&&p.terrain.surface.includes("pasture")&&p.terrain.surface.includes("hill"));
assert.ok(new Set(p.terrain.elevation).size>=6);
for(const [k,d] of p.dressing.byCell){assert.ok(!p.dressing.reserved.has(k));assert.ok(!["water","wood","soil","stone"].includes(p.terrain.surface[k]));assert.ok(d.path);}
const paths=new Set([...p.paths,...p.terrain.paths,...p.dressing.paths]);for(const path of paths)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));
assert.throws(()=>planAges(m,data,catalogs,{...config,profileVersion:2},123456),/profile/);
console.log("AGES TEST MFS",JSON.stringify({counts:report.counts,stats:report.stats,scenes:bundle.scenes.size,trees:p.trees.length,elevationBands:new Set(p.terrain.elevation).size,terrain:Object.fromEntries([...new Set(p.terrain.surface)].map(k=>[k,p.terrain.surface.filter(x=>x===k).length])),decorations:p.dressing.details.length,paths:paths.size,entries:p.settlement.entries.size,finishes:p.settlement.finishes.size}));
console.log("AGES: fixed-seed reproducibility, new-seed variation and immutable MFS geometry PASS");
