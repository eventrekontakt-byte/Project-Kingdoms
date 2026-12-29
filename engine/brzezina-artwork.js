import {FARM,farmStage} from "../systems/brzezina-farming.js?v=1.0.2";
// P2E4B: game renderer for the isolated Brzezina review map.
import {planBrzezinaTerrain,prepareBrzezinaTerrain,drawBrzezinaTerrain} from "./brzezina-terrain.js?v=2.1.0";
import {chooseSettlementExterior,planSettlementDressing} from "./ages-settlement.js?v=1.0.0";
import {planTopography} from "./ages-topography.js?v=1.0.0";
import {planHydroAssets} from "./ages-hydro-assets.js?v=1.0.0";
import {planHydrology} from "./ages-hydrology.js?v=1.0.0";
import {planOrganicTerrain} from "./ages-organic.js?v=1.5.0";
import {planBrzezinaSettlement,drawSettlementThreshold} from "./brzezina-settlement.js?v=1.1.0";
import {planBrzezinaDressing,drawBrzezinaWater} from "./brzezina-dressing.js?v=1.8.1";
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {drawRuralRegion,drawRuralObject} from "./mfs/rural-areas.js?v=0.3.42";
import {readManagedCatalog,chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
import {resolveBuildingExterior,drawBuildingExterior} from "./mfs/building-exteriors.js?v=1.0.0";
import {resolveNatureObject,resolveCropRegion,drawNatureObject,drawCropRegion} from "./mfs/nature-exteriors.js?v=1.1.0";
import {resolveCatacombObject} from "./side-catacomb.js?v=1.0.0";
import {resolveOutdoorObject,drawOutdoorObject} from "./mfs/object-exteriors.js?v=1.0.1";
const palette={grass:"#57794b",meadow:"#7a9658",water:"#326e9c",road:"#baa17d",stone:"#94938c",wood:"#b39972",wall:"#4a5058",tree:"#285d38",object:"#ad8050",void:"#161e26",hill:"#69774d","forest-floor":"#3e5e3b",rock:"#76766b",marble:"#d2d1c5",rampart:"#a4a6a3"};
export function planBrzezina(data,width,height,{atl,ntl,otl,ftl},options={}){
 const ground=Array(width*height).fill(data.terrain.defaultTile);
 const paint=(o,t)=>{for(const k of rasterize(o.geometry,width,height))ground[k]=t;};
 for(const r of data.terrain.regions)paint(r,r.tile);
 for(const r of data.roads)paint(r,"road");
 const buildings=data.buildings.map(o=>({o,b:resolveBuildingExterior(o,atl)}));
 const trees=data.infrastructure.filter(o=>o.type==="tree").map(o=>({o,b:resolveNatureObject(o,ntl)}));
 const props=data.infrastructure.filter(o=>o.type!=="tree").map(o=>({o,b:(options.catacomb||options.mine&&o.type==="prop_mine_lamp")?resolveCatacombObject(o,ftl,otl):resolveOutdoorObject(o,otl)}));
 const rural=data.terrain.regions.filter(r=>r.rural).map(o=>({o,b:resolveCropRegion(o,ntl)}));
 // Explicit seed varies only compatible visual variants; legacy zero keeps original bindings.
 if(options.seed){
  const pick=(id,n)=>{let h=options.seed>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h%n;};
  for(const [records,catalog,state] of [[buildings,atl,null],[trees,ntl,"default"]])for(const x of records){
   if(!x.b)continue;const e=catalog?.entries?.find(e=>e.id===x.b.assetId),vs=e?.variants?.filter(v=>v.sprite&&(state?v.state===state:/^v[123]$/.test(v.id)))||[];
   if(vs.length){const v=vs[pick(x.o.id,vs.length)];x.b={...x.b,variantId:v.id,sprite:v.sprite};}
  }
 }
 if(options.settlement){
  for(const record of buildings)record.b=chooseSettlementExterior(record,atl,options.seed);
  for(const [records,catalog,lib,group] of [[trees,ntl,"NTL","default"],[props,otl,"OTL","default"]])for(const record of records){
   if(!record.b)continue;const e=catalog?.entries?.find(e=>e.id===record.b.assetId),v=chooseVariant(lib,e,record.b.variantId,group);
   if(v&&validSprite(v.sprite))record.b={...record.b,variantId:v.id,sprite:v.sprite};
  }
  for(const record of rural){const b=record.b;if(!b)continue;const e=ntl?.entries?.find(e=>e.id===b.assetId),id=e?.visualDefaults?.[b.state];if(id){const v=chooseVariant("NTL",e,id,b.state);if(v&&validSprite(v.sprite))record.b={...b,variants:[{id:v.id,sprite:v.sprite}]};}}
 }
 const paths=new Set([...buildings,...trees,...props].map(x=>x.b?.sprite).filter(Boolean));
 const stumpEntry=ntl?.entries?.find(e=>e.id==="tree_stump"),stump=chooseVariant("NTL",stumpEntry,"a","default");if(stump&&validSprite(stump.sprite))paths.add(stump.sprite);
 for(const {b} of rural)for(const v of b?.variants||[])paths.add(v.sprite);
 const pilot=rural.find(r=>r.o.id===FARM.field),farmStages={};if(pilot)for(const state of ["fallow","sown","growing","ripe","harvested"]){const b=resolveCropRegion({...pilot.o,rural:{...pilot.o.rural,state}},ntl);if(!b)continue;const e=ntl?.entries?.find(e=>e.id===b.assetId),v=chooseVariant("NTL",e,"a",state);if(v&&validSprite(v.sprite)){farmStages[state]={...b,variants:[{id:v.id,sprite:v.sprite}]};paths.add(v.sprite);}}
 const terrain=planBrzezinaTerrain(data,width,height,atl,options),settlement=planBrzezinaSettlement(data,terrain,options.mapId);
 if(options.settlement){settlement.occupational=planSettlementDressing(data,terrain,settlement,otl,options.seed);for(const path of settlement.occupational.paths)paths.add(path);}
 const dressing=planBrzezinaDressing(data,terrain,ntl,settlement,options);
 if(options.organic)terrain.organic=planOrganicTerrain(data,terrain,settlement);
 if(options.hydrology)terrain.hydrology=planHydrology(terrain);
 if(options.managedHydro&&terrain.hydrology){terrain.hydroAssets=planHydroAssets(terrain.hydrology,otl);for(const path of terrain.hydroAssets.paths)paths.add(path);}
 if(options.topography)terrain.topography=planTopography(terrain,settlement);
 return {width,height,ground,buildings,trees,props,rural,farmStages,stump:stump&&validSprite(stump.sprite)?stump.sprite:null,paths:[...paths],terrain,dressing,settlement};
}
export async function prepareBrzezinaArtwork(data,width,height,base,options={}){
 const [atl,ntl,otl,ftl]=await Promise.all([...["ATL","NTL","OTL"],...(options.catacomb?["FTL"]:[])].map(lib=>readManagedCatalog(base,lib).catch(()=>null)));
 const plan=planBrzezina(data,width,height,{atl,ntl,otl,ftl},options),images=new Map();
 const allPaths=[...new Set([...plan.paths,...plan.terrain.paths,...plan.dressing.paths])];
 await Promise.all(allPaths.map(path=>new Promise(resolve=>{const img=new Image();img.onload=()=>{images.set(path,img);resolve();};img.onerror=()=>resolve();img.src=new URL(path,base);})));
 const complete=(!plan.terrain.hydroAssets||plan.terrain.hydroAssets.complete)&&plan.buildings.every(x=>x.b)&&plan.trees.every(x=>x.b)&&plan.props.every(x=>x.b)&&plan.rural.filter(x=>x.o.rural.kind==="crop").every(x=>x.b);
 const terrain=await prepareBrzezinaTerrain(plan.terrain,images,plan.dressing,plan.settlement);
 return {plan,images,terrain,status:complete&&images.size===allPaths.length&&terrain.status==="ready"?"ready":"partial"};
}
export function drawBrzezina(ctx,art,scene,{cx,cy,w,h,size,left,right,top,bottom},depth,doors={},time=0,objects={},minute=null){
 const {plan,images}=art,visible=g=>g.x+g.w>left&&g.y+g.h>top&&g.x<=right&&g.y<=bottom;
 const world=fn=>{ctx.save();try{ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);fn();}finally{ctx.restore();}};
 const rect=(g,color)=>{ctx.fillStyle=color;ctx.fillRect(g.x,g.y,g.w,g.h);};
 const bounds={l:left,r:right,t:top,b:bottom},counts={buildings:0,trees:0,props:0,cropTiles:0};
 ctx.fillStyle=palette.void;ctx.fillRect(0,0,w,h);
 const terrainStats=drawBrzezinaTerrain(ctx,art.terrain,{cx,cy,w,h,size,left,right,top,bottom});
 // Fallback row runs if the terrain renderer is unavailable.
 if(!terrainStats)for(let y=top;y<=bottom;y++)for(let x=left;x<=right;){
  const tile=plan.ground[y*plan.width+x];let end=x+1;
  while(end<=right&&plan.ground[y*plan.width+end]===tile)end++;
  const x0=Math.floor((x-cx)*size+w/2),x1=Math.ceil((end-cx)*size+w/2),y0=Math.floor((y-cy)*size+h/2),y1=Math.ceil((y+1-cy)*size+h/2);
  ctx.fillStyle=palette[tile]||palette.grass;ctx.fillRect(x0,y0,x1-x0,y1-y0);x=end;
 }
 world(()=>{for(const {o,b:base} of plan.rural){if(!visible(o.geometry))continue;const b=o.id===FARM.field&&objects["farm-cycle:"+FARM.field]?plan.farmStages?.[farmStage(objects,minute)]||base:base;const detail=b&&size>=3&&b.variants.every(v=>images.has(v.sprite));if(!terrainStats||b&&!b.variants.every(v=>images.has(v.sprite)))drawRuralRegion(ctx,o,detail?1:size);if(detail)counts.cropTiles+=drawCropRegion(ctx,b,images,bounds);}});
 counts.terrain=terrainStats;
 counts.water=terrainStats?.lod==="detail"?drawBrzezinaWater(ctx,plan.terrain,{cx,cy,w,h,size,left,right,top,bottom},time):0;
 counts.dressing=plan.dressing.details.length;counts.approaches=plan.settlement.finishes.size;counts.shadows=plan.settlement.shadows.length;counts.thresholds=0;
 const threshold=(o)=>{for(const e of plan.settlement.entries.get(o.id)||[]){const d=scene.doors.get(e.trigger.y*scene.width+e.trigger.x);drawSettlementThreshold(ctx,e,d,doors);}};
 for(const {o,b} of plan.buildings){const g=o.geometry;if(!visible(g))continue;counts.buildings++;if(size>=12)counts.thresholds+=(plan.settlement.entries.get(o.id)||[]).length;depth.push({id:o.id,kind:"building",priority:1,depth:g.y+g.h,draw:()=>world(()=>{if(!drawBuildingExterior(ctx,b,images.get(b?.sprite)))rect(g,"#8d694a");if(size>=12)threshold(o);})});}
 for(const {o,b} of plan.trees){const g=b||{x:o.geometry.x,y:o.geometry.y,w:1,h:1};if(!visible(g))continue;counts.trees++;depth.push({id:o.id,kind:"tree",priority:1,depth:o.geometry.y+.9,draw:()=>world(()=>{if(objects[o.id]?.felled===true){const im=images.get(plan.stump);if(im)ctx.drawImage(im,o.geometry.x,o.geometry.y,1,1);else{ctx.fillStyle="#795438";ctx.fillRect(o.geometry.x+.2,o.geometry.y+.42,.6,.35);ctx.fillStyle="#b78c5c";ctx.fillRect(o.geometry.x+.2,o.geometry.y+.35,.6,.14);}return;}if(!drawNatureObject(ctx,b,images.get(b?.sprite))){ctx.fillStyle="#285d38";ctx.beginPath();ctx.arc(o.geometry.x+.5,o.geometry.y+.5,.45,0,Math.PI*2);ctx.fill();}})});}
 for(const {o,b} of plan.props){const g=o.geometry;if(!visible(g))continue;counts.props++;depth.push({id:o.id,kind:"outdoor",priority:1,depth:g.y+g.h,draw:()=>world(()=>{if(!drawOutdoorObject(ctx,b,images.get(b?.sprite))&&!drawRuralObject(ctx,o))rect(g,"#ad8050");})});}
 return counts;
}
