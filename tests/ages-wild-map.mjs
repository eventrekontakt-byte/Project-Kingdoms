import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev,isAgesDevMap,isAgesExterior,AGES_WILD_ID} from "../engine/mfs/ages-dev.js";
import {planAges} from "../engine/ages-visual.js";
import {planRegionalBiomes,regionalWeight,regionalScalar,regionalChoice} from "../engine/ages-regional.js";
import {mergeCatalog} from "../engine/asset-overrides.js";
const maps=new URL("../maps/",import.meta.url).href;
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const fetcher=async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url),"utf8"))});
let input;
try{input=await loadAgesDev(maps,fetcher,AGES_WILD_ID);}catch(e){console.error("WILD MFS",e.report?.entries?.filter(x=>x.severity==="ERROR"),e.rural);throw e;}
const {bundle,report,data,config}=input,m=bundle.manifest;
assert.equal(m.mapId,AGES_WILD_ID);assert.equal(m.status,"review");assert.equal(m.previewOnly,true);
assert.equal(bundle.devOnly,true);assert.equal(report.counts.ERROR,0);assert.equal(bundle.scenes.size,1);
assert.deepEqual(bundle.spawn,{map:AGES_WILD_ID,floor:0,x:53,y:66});
assert.equal(bundle.buildings.size,0);assert.equal(bundle.parcels.size,0);
assert.ok(isAgesDevMap(AGES_WILD_ID));assert.ok(isAgesExterior(AGES_WILD_ID));assert.ok(!isAgesExterior(AGES_WILD_ID+".b1.f0"));assert.ok(!isAgesDevMap("ages_test_003"));
const world=await read("../maps/world.json");assert.ok(!world.locations.some(x=>x.mapId===m.mapId));
const atl=await read("../assets/catalogs/architecture/ATL_1.0.json"),ntl=await read("../assets/catalogs/nature/NTL_1.0.json"),otl=await read("../assets/catalogs/objects/OTL_1.0.json"),catalogs={atl,ntl,otl};
const original=JSON.stringify(data),p=planAges(m,data,catalogs,config,314159),same=planAges(m,data,catalogs,config,314159),other=planAges(m,data,catalogs,config,314160);
assert.equal(JSON.stringify(data),original);
assert.equal(p.terrain.complete,true);assert.equal(p.trees.length,240);assert.equal(p.trees.filter(t=>t.b).length,240);
assert.equal(new Set(p.trees.map(t=>t.b.assetId)).size,6);
assert.deepEqual(p.dressing.details,same.dressing.details);assert.notDeepEqual(p.dressing.details,other.dressing.details);assert.deepEqual(p.terrain.surface,other.terrain.surface);assert.deepEqual(p.terrain.elevation,other.terrain.elevation);
const hydro=p.terrain.hydrology,topo=p.terrain.topography;
assert.equal(p.terrain.hydroAssets.paths.length,4);assert.ok(p.terrain.hydroAssets.complete);assert.equal(hydro.bodies.length,2);assert.equal(hydro.bodies.filter(b=>b.flowing).length,1);assert.equal(hydro.bridges.length,1);assert.equal(hydro.bridges[0].cells.length,27);
assert.ok(topo.stats.scarps>0&&topo.stats.steep>0&&topo.stats.exposed>0);assert.equal(new Set(p.terrain.elevation).size,20);
assert.equal(p.settlement.finishes.size,0);assert.equal(p.settlement.occupational.details.length,0);
const scene=bundle.scenes.get(m.mapId),start=66*m.width+53,q=[start],seen=new Set(q);
for(let i=0;i<q.length;i++){const k=q[i],x=k%m.width,y=Math.floor(k/m.width);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,n=Y*m.width+X;if(X<0||Y<0||X>=m.width||Y>=m.height||scene.blocked(X,Y)||seen.has(n))continue;seen.add(n);q.push(n);}}
for(const k of p.settlement.roadCells)assert.ok(seen.has(k),"Road disconnected from spawn "+k);
for(const k of hydro.bridges[0].cells)assert.ok(seen.has(k));
for(const [k,d] of p.dressing.byCell){assert.ok(!p.dressing.reserved.has(k));assert.ok(!["water","wood","road","field_path"].includes(p.terrain.surface[k]));}
const registered=new Set([atl,ntl,otl].flatMap(c=>c.entries.flatMap(e=>e.variants.map(v=>v.sprite))));
const paths=new Set([...p.paths,...p.terrain.paths,...p.dressing.paths]);for(const path of paths){assert.ok(registered.has(path));assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));}
assert.rejects(()=>loadAgesDev(maps,fetcher,"ages_test_003"),/Nieznana/);
console.log("AGES-007B WILD PASS",JSON.stringify({counts:report.counts,dimensions:[m.width,m.height],trees:p.trees.length,species:[...new Set(p.trees.map(t=>t.b.assetId))],decorations:p.dressing.details.length,paths:paths.size,bodies:hydro.bodies,bridge:hydro.bridges[0].cells.length,topography:topo.stats,reachable:seen.size,roads:p.settlement.roadCells.size}));

assert.equal(config.profileId,"regional");assert.equal(config.profileVersion,9);
const regional=p.terrain.regional;assert.deepEqual(regional.ids,["forest-deciduous","forest-coniferous","wetland","alpine"]);
assert.deepEqual(regional,same.terrain.regional);assert.deepEqual(regional,other.terrain.regional);
const single=planAges(m,data,catalogs,{...config,profileId:"forest-coniferous"},314159),legacy=planAges(m,data,catalogs,{...config,profileId:"forest-coniferous",profileVersion:8},314159);
assert.equal(single.terrain.regional,undefined);assert.deepEqual(single.terrain,legacy.terrain);assert.deepEqual(single.dressing,legacy.dressing);
assert.deepEqual(p.terrain.surface,single.terrain.surface);assert.deepEqual(p.terrain.elevation,single.terrain.elevation);assert.deepEqual(p.terrain.organic,single.terrain.organic);assert.deepEqual(p.terrain.hydrology,single.terrain.hydrology);assert.deepEqual(p.trees,single.trees);
let maxJump=0;
for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
 const k=y*m.width+x,weights=regional.fields.map(f=>f[k]);
 assert.ok(weights.every(w=>w>=0&&w<=1));assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-6);
 if(x>0)for(let i=0;i<weights.length;i++)maxJump=Math.max(maxJump,Math.abs(regionalWeight(regional,i,x-.001,y+.5)-regionalWeight(regional,i,x+.001,y+.5)));
}
assert.ok(regional.stats.transitions>1000&&maxJump<.003);
assert.ok(Object.values(regional.stats.counts).every(n=>n>500));assert.equal(Object.values(regional.stats.counts).reduce((a,b)=>a+b,0),m.width*m.height);
const signatures=["ages_leaf_carpet","ages_pine_needles","ages_marsh_sedge","ages_alpine_gravel"].map((id,i)=>{const a=p.dressing.details.filter(d=>d.id===id);assert.ok(a.length>0,id);for(const d of a)assert.ok(regional.fields[i][d.y*m.width+d.x]>0,id+" outside biome influence");return {id,count:a.length};});
assert.equal(p.terrain.regionalMaterials.length,3);for(const layer of p.terrain.regionalMaterials)for(const vs of layer.values()){assert.equal(vs.length,3);for(const path of vs)assert.ok(paths.has(path)&&registered.has(path));}
const target="atl.terrain.marsh_grass",custom="assets/sprites/custom/ATL/"+target+"/custom.png";
const managed=mergeCatalog("ATL",atl,{assets:{["ATL:"+target]:{variants:[{id:"custom",sprite:custom}],defaults:{default:"custom"}}}});
const managedPlan=planAges(m,data,{...catalogs,atl:managed},config,314159);
assert.deepEqual(managedPlan.terrain.regionalMaterials[1].get("meadow"),[custom,custom,custom]);assert.ok(managedPlan.terrain.paths.includes(custom));
assert.throws(()=>planRegionalBiomes(m,{regional:{...config.regional,zones:[{...config.regional.zones[0],feather:0}]}}),/regional zone/);
assert.throws(()=>planRegionalBiomes(m,{regional:{...config.regional,zones:[{...config.regional.zones[0],profileId:"unknown"}]}}),/regional zone/);
console.log("AGES-007D regional PASS",JSON.stringify({regions:regional.stats,signatures,maxJump,paths:paths.size,decorations:p.dressing.details.length,override:true,legacy:true}));
