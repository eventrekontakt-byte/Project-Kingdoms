import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev,isAgesDevMap} from "../engine/mfs/ages-dev.js";
import {planAges} from "../engine/ages-visual.js";
import {organicSample} from "../engine/ages-organic.js";
import {TALL_VEGETATION,FLOWERS,planVegetationFields} from "../engine/ages-vegetation.js";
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
assert.throws(()=>planAges(m,data,catalogs,{...config,profileVersion:4},123456),/profile/);
console.log("AGES TEST MFS",JSON.stringify({counts:report.counts,stats:report.stats,scenes:bundle.scenes.size,trees:p.trees.length,elevationBands:new Set(p.terrain.elevation).size,terrain:Object.fromEntries([...new Set(p.terrain.surface)].map(k=>[k,p.terrain.surface.filter(x=>x===k).length])),decorations:p.dressing.details.length,paths:paths.size,entries:p.settlement.entries.size,finishes:p.settlement.finishes.size}));
console.log("AGES: fixed-seed reproducibility, new-seed variation and immutable MFS geometry PASS");

const organic=p.terrain.organic;
assert.equal(config.profileVersion,3);assert.ok(organic);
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
