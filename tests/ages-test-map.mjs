import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev,isAgesDevMap} from "../engine/mfs/ages-dev.js";
import {planAges} from "../engine/ages-visual.js";
import {organicSample} from "../engine/ages-organic.js";
import {planHydrology,hydroDepthAt} from "../engine/ages-hydrology.js";
import {BIOMES,BIOME_IDS,validAgesProfile} from "../engine/ages-biomes.js";
import {SETTLEMENT_DECALS,planSettlementDressing} from "../engine/ages-settlement.js";
import {mergeCatalog} from "../engine/asset-overrides.js";
import {planTopography,topographySample} from "../engine/ages-topography.js";
import {TALL_VEGETATION,FLOWERS,planVegetationFields} from "../engine/ages-vegetation.js";
const base=new URL("../maps/",import.meta.url).href;
const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
let input;
try{input=await loadAgesDev(base,async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url),"utf8"))}));}
catch(e){console.error("AGES MFS",e.report?.entries?.filter(x=>x.severity==="ERROR"),e.rural);throw e;}
const {bundle,report,data,config:releaseConfig}=input,m=bundle.manifest,activeConfig={...releaseConfig,profileVersion:7},config={...activeConfig,profileVersion:5};
assert.equal(releaseConfig.profileVersion,8);
assert.equal(activeConfig.profileVersion,7);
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
assert.throws(()=>planAges(m,data,catalogs,{...config,profileVersion:10},123456),/profile/);
console.log("AGES TEST MFS",JSON.stringify({counts:report.counts,stats:report.stats,scenes:bundle.scenes.size,trees:p.trees.length,elevationBands:new Set(p.terrain.elevation).size,terrain:Object.fromEntries([...new Set(p.terrain.surface)].map(k=>[k,p.terrain.surface.filter(x=>x===k).length])),decorations:p.dressing.details.length,paths:paths.size,entries:p.settlement.entries.size,finishes:p.settlement.finishes.size}));
console.log("AGES: fixed-seed reproducibility, new-seed variation and immutable MFS geometry PASS");

const organic=p.terrain.organic;
assert.equal(config.profileVersion,5);assert.ok(organic);
assert.deepEqual(organic.visualSurface,same.terrain.organic.visualSurface);
assert.deepEqual(organic.light,same.terrain.organic.light);assert.deepEqual(organic.tracks,same.terrain.organic.tracks);
assert.ok(organic.tracks.length>=4);assert.ok(organic.tracks.every(t=>!t.roadId.endsWith(".field")&&t.points.length>=3));
for(const [k,f] of p.settlement.finishes)assert.equal(organic.visualSurface[k],f.surface);
assert.ok(!p.dressing.details.some(d=>d.id==="ground_cart_ruts"));
const legacy=planAges(m,data,catalogs,{...config,profileVersion:1},123456);
assert.equal(legacy.terrain.organic,undefined);assert.ok(legacy.dressing.details.some(d=>d.id==="ground_cart_ruts"));
assert.deepEqual(p.terrain.surface,legacy.terrain.surface);
assert.deepEqual(p.terrain.elevation,legacy.terrain.elevation);
let shore=0,transitions=0,maxLightJump=0;
for(let y=1;y<m.height-1;y++)for(let x=1;x<m.width-1;x++){
 const s=organicSample(organic,x+.5,y+.5),weights=s.weights;
 assert.ok(Math.abs(weights.reduce((a,b)=>a+b[1],0)-1)<1e-6);
 if(p.terrain.surface[y*m.width+x]==="wood")assert.deepEqual(weights,[["wood",1]]);
 if(p.terrain.surface[y*m.width+x]==="water")assert.ok(weights.some(([t,w])=>t==="water"&&w>.8));
 if(p.terrain.surface[y*m.width+x]!== "wood"&&p.terrain.surface[y*m.width+x-1]!=="wood"){
  const a=organicSample(organic,x-.001,y+.5),b=organicSample(organic,x+.001,y+.5);
  maxLightJump=Math.max(maxLightJump,Math.abs(a.light-b.light));
  const A=new Map(a.weights),B=new Map(b.weights);
  for(const name of new Set([...A.keys(),...B.keys()]))assert.ok(Math.abs((A.get(name)||0)-(B.get(name)||0))<.035,"visible tile discontinuity "+x+","+y);
  if(a.weights.length>1)transitions++;
  if(a.water>0&&a.water<1)shore++;
 }
}
assert.ok(shore>20&&transitions>100&&maxLightJump<.002);
console.log("AGES-002 organic plan PASS: "+organic.tracks.length+" continuous tracks, "+transitions+" blended boundary samples, "+shore+" shoreline samples, relief delta "+maxLightJump.toFixed(6)+", legacy v1 unchanged");

const ecology=p.dressing.ecology,stats=p.dressing.vegetationStats;
assert.ok(ecology&&stats);assert.deepEqual(ecology,same.dressing.ecology);assert.deepEqual(stats,same.dressing.vegetationStats);
const v2=planAges(m,data,catalogs,{...config,profileVersion:2},123456);
assert.equal(v2.dressing.ecology,undefined);assert.equal(v2.dressing.details.length,989);
assert.deepEqual(v2.terrain.organic,p.terrain.organic);assert.deepEqual(v2.settlement.finishes,p.settlement.finishes);
assert.ok(stats.tall>30&&stats.flowers>10&&stats.forest>0&&stats.bank>0);
let wetNear=0,wetFar=0,nNear=0,nFar=0,forest=0,meadow=0,nForest=0,nMeadow=0,highPatch=0,lowPatch=0,nHigh=0,nLow=0;
for(let k=0;k<ecology.habitat.length;k++){
 const wet=ecology.wet[k],density=ecology.density[k];assert.ok(wet>=0&&wet<=1&&density>=0&&density<=1);
 if(ecology.waterDistance[k]<=2){wetNear+=wet;nNear++;}if(ecology.waterDistance[k]>=15){wetFar+=wet;nFar++;}
 if(ecology.habitat[k]===2){forest+=density;nForest++;}if(ecology.habitat[k]===1){meadow+=density;nMeadow++;if(ecology.patch[k]>.65){highPatch+=density;nHigh++;}if(ecology.patch[k]<.35){lowPatch+=density;nLow++;}}
}
assert.ok(wetNear/nNear>wetFar/nFar+.20);assert.ok(forest/nForest>meadow/nMeadow);
assert.ok(nHigh>0&&nLow>0&&highPatch/nHigh>lowPatch/nLow*2);
const types={};let tall=0,flowers=0;
for(const d of p.dressing.details){
 const k=d.y*m.width+d.x;types[d.id]=(types[d.id]||0)+1;
 const entry=ntl.entries.find(e=>e.id===d.id);assert.equal(entry.interactionType,"decorative");assert.equal(entry.blockingHint,false);
 if(TALL_VEGETATION.has(d.id)){tall++;assert.ok(ecology.clearDistance[k]>=2&&ecology.roadDistance[k]>=2&&ecology.buildingDistance[k]>=3&&ecology.fieldDistance[k]>=2);assert.ok(ecology.habitat[k]!==5&&ecology.habitat[k]!==6);}
 if(d.id==="reed_clump")assert.ok(ecology.waterDistance[k]<=2);
 if(FLOWERS.has(d.id)){flowers++;assert.equal(ecology.habitat[k],1);assert.ok(ecology.shade[k]<.32);}
 if(d.ox!==undefined){assert.ok(Math.abs(d.ox)+d.scale/2<=.5&&Math.abs(d.oy)+d.scale/2<=.5);}
}
assert.equal(tall,stats.tall);assert.equal(flowers,stats.flowers);assert.ok(types.fern_common>0&&types.reed_clump>0&&types.undergrowth_low>0);
console.log("AGES-003 ecology PASS",JSON.stringify({stats,types,wetNear:wetNear/nNear,wetFar:wetFar/nFar,forestDensity:forest/nForest,meadowDensity:meadow/nMeadow,highPatch:highPatch/nHigh,lowPatch:lowPatch/nLow}));

const hydro=p.terrain.hydrology,old=planAges(m,data,catalogs,{...config,profileVersion:3},123456);
assert.ok(hydro);assert.deepEqual(hydro,same.terrain.hydrology);
assert.equal(old.terrain.hydrology,undefined);assert.deepEqual(old.dressing.details,p.dressing.details);assert.equal(p.dressing.details.length,1378);
assert.deepEqual(old.terrain.organic,p.terrain.organic);assert.deepEqual(old.terrain.surface,p.terrain.surface);
assert.equal(hydro.water.reduce((a,b)=>a+b,0),726);assert.equal(hydro.wet.reduce((a,b)=>a+b,0),768);
assert.equal(hydro.bridges.length,1);assert.equal(hydro.bridges[0].cells.length,42);assert.equal(hydro.bridges[0].horizontal,true);
assert.equal(hydro.bodies.length,1);assert.ok(hydro.bodies[0].flowing&&hydro.bodies[0].vertical);
let shallow=0,deep=0,near=0,far=0;
for(let k=0;k<hydro.water.length;k++){
 if(!hydro.wet[k]){assert.equal(hydro.depth[k],0);continue;}
 assert.ok(hydro.depth[k]>=.119&&hydro.depth[k]<=1);
 assert.ok(Math.abs(Math.hypot(hydro.flowX[k],hydro.flowY[k])-1)<1e-6);
 if(hydro.water[k]&&hydro.shoreDistance[k]===1){near++;shallow+=hydro.depth[k];}
 if(hydro.water[k]&&hydro.shoreDistance[k]>=3){far++;deep+=hydro.depth[k];}
 if(hydro.bridgeByCell[k]>=0)assert.equal(p.terrain.surface[k],"wood");
}
assert.ok(near>0&&far>0&&deep/far>shallow/near+.3);
assert.ok(hydro.stones.length>0);
for(const s of hydro.stones){const k=Math.floor(s.y)*m.width+Math.floor(s.x);assert.equal(hydro.water[k],1);assert.equal(hydro.shoreDistance[k],1);}
const bridge=hydro.bridges[0];assert.ok(bridge.rails.length>=14&&bridge.posts.length>0);
for(const k of bridge.cells)assert.equal(bundle.scenes.get(m.mapId).blocked(k%m.width,Math.floor(k/m.width)),false);
const lake=planHydrology({width:12,height:10,seed:42,surface:Array.from({length:120},(_,k)=>k%12>=3&&k%12<=8&&Math.floor(k/12)>=2&&Math.floor(k/12)<=7?"water":"meadow")});
assert.equal(lake.bodies.length,1);assert.equal(lake.bodies[0].flowing,false);assert.ok(lake.flowX.every(v=>v===0)&&lake.flowY.every(v=>v===0));
assert.ok(hydroDepthAt(lake,5.5,4.5)>hydroDepthAt(lake,3.5,4.5));
const dry=planHydrology({width:4,height:4,seed:1,surface:Array(16).fill("wood")});assert.equal(dry.bridges.length,0);assert.equal(dry.bodies.length,0);
console.log("AGES-004 hydrology PASS",JSON.stringify({water:726,underDeck:42,bodies:hydro.bodies,bridges:hydro.bridges.map(b=>({cells:b.cells.length,rails:b.rails.length,posts:b.posts.length,horizontal:b.horizontal})),stones:hydro.stones.length,shallow:shallow/near,deep:deep/far,stillLake:lake.bodies[0]}));

const topo=p.terrain.topography,v4=planAges(m,data,catalogs,{...config,profileVersion:4},123456);
assert.ok(topo);assert.deepEqual(topo,same.terrain.topography);assert.deepEqual(topo,other.terrain.topography);
assert.equal(v4.terrain.topography,undefined);assert.deepEqual(v4.terrain.hydrology,hydro);assert.deepEqual(v4.dressing.details,p.dressing.details);
assert.deepEqual(v4.terrain.elevation,p.terrain.elevation);assert.deepEqual(v4.terrain.surface,p.terrain.surface);
assert.equal(topo.stats.flat+topo.stats.slopes+topo.stats.steep,m.width*m.height-726-42);
assert.ok(topo.stats.slopes>0&&topo.stats.exposed>0&&topo.stats.ridges>0&&topo.stats.hollows>0);
let lo=1,hi=-1,maxJump=0;
for(let k=0;k<topo.light.length;k++){
 const t=p.terrain.surface[k],a=topo.light[k];assert.ok(Number.isFinite(a)&&a>=-.40001&&a<=.30001);
 assert.ok(topo.exposure[k]>=0&&topo.exposure[k]<=1);
 lo=Math.min(lo,a);hi=Math.max(hi,a);
 if(!["meadow","grass","hill","forest-floor","rock"].includes(t)||p.settlement.solid.has(k)||p.settlement.stations.has(k)||p.settlement.finishes.has(k))assert.equal(topo.exposure[k],0);
 if(t==="wood"||t==="water")assert.equal(a,0);
 const x=k%m.width,y=Math.floor(k/m.width);
 if(x>0)maxJump=Math.max(maxJump,Math.abs(topographySample(topo,x-.001,y+.5).light-topographySample(topo,x+.001,y+.5).light));
}
assert.ok(lo<-.03&&hi>.03&&maxJump<.003);
const synthetic=(fn)=>{const width=24,height=24;return planTopography({width,height,surface:Array(width*height).fill("meadow"),elevation:Int16Array.from({length:width*height},(_,k)=>fn(k%width,Math.floor(k/width)))});};
const flat=synthetic(()=>3);assert.ok(flat.light.every(x=>Math.abs(x)<1e-6));assert.ok(flat.exposure.every(x=>x===0));assert.equal(flat.stats.flat,576);
const cliff=synthetic(x=>x<12?0:6);assert.ok(cliff.stats.scarps>0&&cliff.stats.steep>0&&cliff.stats.exposed>0);
const hill=synthetic((x,y)=>Math.max(0,8-Math.floor(Math.hypot(x-12,y-12))));assert.ok(hill.stats.ridges>0&&hill.stats.hollows>0);
assert.ok(topographySample(hill,8.5,12.5).light>topographySample(hill,16.5,12.5).light);
console.log("AGES-005 topography PASS",JSON.stringify({stats:topo.stats,lightMin:lo,lightMax:hi,maxJump,syntheticCliff:cliff.stats,syntheticHill:hill.stats,flat:flat.stats}));

const active=planAges(m,data,catalogs,activeConfig,123456),again=planAges(m,data,catalogs,activeConfig,123456),occ=active.settlement.occupational;
assert.ok(occ);assert.equal(p.settlement.occupational,undefined);
assert.deepEqual(occ,again.settlement.occupational);assert.deepEqual(active.buildings,again.buildings);assert.equal(JSON.stringify(data),original);
assert.deepEqual(active.terrain.surface,p.terrain.surface);assert.deepEqual(active.terrain.elevation,p.terrain.elevation);
assert.deepEqual(active.settlement.finishes,p.settlement.finishes);assert.deepEqual(active.terrain.hydrology,p.terrain.hydrology);
assert.equal(occ.roles.size,4);assert.ok(occ.details.length>=4&&occ.finishes.size>0);
const all=new Map();for(const [lib,catalog] of [["ATL",atl],["NTL",ntl],["OTL",otl]])for(const e of catalog.entries)for(const v of e.variants)all.set(v.sprite,{lib,e,v});
const audit=new Set([...active.paths,...active.terrain.paths,...active.dressing.paths]);
for(const path of audit){assert.ok(all.has(path),"Unmanaged AGES sprite "+path);assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));}
assert.equal(SETTLEMENT_DECALS.length,6);
for(const id of SETTLEMENT_DECALS){const e=otl.entries.find(e=>e.id===id);assert.ok(e&&e.visualOnly&&e.blocking===false&&e.interactionType==="decorative"&&e.pack==="ages-settlement-001");assert.equal(e.variants.length,3);for(const v of e.variants)assert.ok((await readFile(new URL("../"+v.sprite,import.meta.url),"utf8")).includes('viewBox="0 0 32 32"'));}
for(const d of occ.details){const k=d.y*m.width+d.x,b=data.buildings.find(b=>b.id===d.buildingId);assert.ok(b);assert.equal(active.settlement.owner.get(k),b.parcelId);assert.ok(!active.settlement.solid.has(k)&&!active.settlement.stations.has(k)&&!active.settlement.roadCells.has(k)&&!active.settlement.finishes.has(k));assert.ok(!active.dressing.byCell.has(k)&&!occ.finishes.has(k));assert.equal(bundle.scenes.get(m.mapId).blocked(d.x,d.y),false);assert.equal(all.get(d.path).lib,"OTL");}
for(const [k,f] of occ.finishes){const b=data.buildings.find(b=>b.id===f.buildingId);assert.equal(active.settlement.owner.get(k),b.parcelId);assert.ok(!active.settlement.solid.has(k)&&!active.settlement.stations.has(k)&&!active.settlement.roadCells.has(k));assert.ok(!active.dressing.byCell.has(k)&&!occ.byCell.has(k));assert.equal(active.terrain.organic.visualSurface[k],"yard");}
assert.ok(occ.details.some(d=>d.role==="bakery"&&d.id.includes("flour")));
assert.ok(occ.details.some(d=>d.role==="shed"&&d.id.includes("woodchips")));
const managedId=occ.details[0].id,custom="assets/sprites/custom/OTL/"+managedId+"/custom.png";
const managed=mergeCatalog("OTL",otl,{assets:{["OTL:"+managedId]:{variants:[{id:"custom",sprite:custom}],defaults:{default:"custom"}}}});
const managedPlan=planAges(m,data,{...catalogs,otl:managed},activeConfig,123456);assert.ok(managedPlan.settlement.occupational.details.some(d=>d.id===managedId&&d.path===custom));
const roofId=active.buildings[0].b.assetId,customRoof="assets/sprites/custom/ATL/"+roofId+"/custom.png";
const managedAtl=mergeCatalog("ATL",atl,{assets:{["ATL:"+roofId]:{variants:[{id:"custom",sprite:customRoof}],defaults:{default:"custom"}}}});
assert.equal(planAges(m,data,{...catalogs,atl:managedAtl},activeConfig,123456).buildings[0].b.sprite,customRoof);
assert.equal(planSettlementDressing(data,active.terrain,active.settlement,null,123456).details.length,0);
console.log("AGES-006 settlement / Asset Manager audit PASS",JSON.stringify({decorations:occ.details.map(d=>({role:d.role,id:d.id,x:d.x,y:d.y})),yards:occ.finishes.size,roles:occ.roles.size,managedPaths:audit.size,libraries:Object.fromEntries(["ATL","NTL","OTL"].map(lib=>[lib,[...audit].filter(path=>all.get(path).lib===lib).length])),registeredDecals:6,registeredVariants:18,roofVariants:active.buildings.map(b=>b.b.variantId)}));

const rural6=planAges(m,data,catalogs,{...activeConfig,profileVersion:6},123456);
assert.deepEqual(active.dressing,rural6.dressing);assert.deepEqual(active.terrain,rural6.terrain);assert.deepEqual(active.settlement,rural6.settlement);
assert.equal(BIOME_IDS.length,9);assert.equal(Object.keys(BIOMES).length,8);
const biomeStats=[],biomePaths=new Set();
for(const [id,biome] of Object.entries(BIOMES)){
 const conf={...activeConfig,profileId:id},q=planAges(m,data,catalogs,conf,123456),sameQ=planAges(m,data,catalogs,conf,123456);
 assert.ok(validAgesProfile(id,7));assert.ok(!validAgesProfile(id,6));
 assert.deepEqual(q.terrain.surface,active.terrain.surface);assert.deepEqual(q.terrain.elevation,active.terrain.elevation);
 assert.deepEqual(q.settlement,active.settlement);assert.deepEqual(q.terrain.organic,active.terrain.organic);
 assert.deepEqual(q.dressing.details,sameQ.dressing.details);assert.notDeepEqual(q.dressing.details,active.dressing.details);
 assert.equal(JSON.stringify(data),original);assert.equal(q.terrain.complete,true);
 for(const tile of ["meadow","forest-floor"]){const e=atl.entries.find(e=>e.id==="atl.terrain."+biome.materials[tile]);assert.ok(e&&e.pack==="ages-biomes-001");assert.deepEqual(q.terrain.materials.get(tile),e.variants.map(v=>v.sprite));}
 assert.ok(q.dressing.details.some(d=>d.id===biome.detail),id+" biome signature missing");
 for(const [k,d] of q.dressing.byCell){assert.ok(!q.dressing.reserved.has(k));assert.ok(!["water","wood","soil","stone"].includes(q.terrain.surface[k]));}
 for(const path of new Set([...q.paths,...q.terrain.paths,...q.dressing.paths])){assert.ok(all.has(path),"Unmanaged biome sprite "+path);biomePaths.add(path);assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).includes("<svg"));}
 biomeStats.push({id,detail:biome.detail,decorations:q.dressing.details.length,signature:q.dressing.details.filter(d=>d.id===biome.detail).length,meadow:q.terrain.materials.get("meadow")[0]});
}
assert.equal(atl.entries.filter(e=>e.pack==="ages-biomes-001").length,16);assert.equal(ntl.entries.filter(e=>e.pack==="ages-biomes-001").length,8);
assert.ok(!validAgesProfile("toString",7));assert.throws(()=>planAges(m,data,catalogs,{...activeConfig,profileId:"unknown"},123456),/profile/);
console.log("AGES-007 biome catalogue and deterministic plan PASS",JSON.stringify({profiles:biomeStats,managedPaths:biomePaths.size,rural6Unchanged:true}));

const managedHydro=planAges(m,data,catalogs,releaseConfig,123456),ha=managedHydro.terrain.hydroAssets;
assert.ok(ha.complete);assert.equal(ha.paths.length,4);assert.deepEqual(managedHydro.terrain.hydrology,active.terrain.hydrology);assert.deepEqual(managedHydro.dressing,active.dressing);
assert.equal(active.terrain.hydroAssets,undefined);
for(const b of Object.values(ha.bindings)){const e=otl.entries.find(e=>e.id===b.id);assert.ok(e&&e.pack==="ages-hydrology-001"&&e.visualOnly&&e.blocking===false);assert.equal(e.variants.length,3);assert.ok(managedHydro.paths.includes(b.path));for(const v of e.variants)assert.ok((await readFile(new URL("../"+v.sprite,import.meta.url),"utf8")).includes("<svg"));}
const deck=ha.bindings.deck.id,customDeck="assets/sprites/custom/OTL/"+deck+"/custom.png";
const overrideDeck=mergeCatalog("OTL",otl,{assets:{["OTL:"+deck]:{variants:[{id:"custom",sprite:customDeck}],defaults:{default:"custom"}}}});
const customPlan=planAges(m,data,{...catalogs,otl:overrideDeck},releaseConfig,123456);assert.equal(customPlan.terrain.hydroAssets.bindings.deck.path,customDeck);assert.ok(customPlan.paths.includes(customDeck));
const missing=planAges(m,data,{...catalogs,otl:{...otl,entries:otl.entries.filter(e=>e.id!==deck)}},releaseConfig,123456);assert.equal(missing.terrain.hydroAssets.complete,false);
console.log("AGES-007C managed hydrology PASS",JSON.stringify({bindings:ha.bindings,assets:ha.paths.length,legacyUnchanged:true,managerOverride:true,missingDetected:true}));
