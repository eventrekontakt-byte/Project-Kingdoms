import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateWorld} from "../engine/mfs/validator.js";
import {planNature} from "../engine/nature-artwork.js";
import {preparePrologueArtwork,planPrologueProps,drawPrologue,preparePrologueOverview} from "../engine/prologue-artwork.js";
import {groundWear,PROLOGUE_VIEWS,stagingAppearance,planSetDressing} from "../engine/prologue-composition.js";
import {cliffFaces,LANDSCAPE_MATERIALS,landscapeLOD,drawLandscape,landscapeCacheSize} from "../engine/prologue-landscape.js";
import {mergeCatalog} from "../engine/asset-overrides.js";
const read=async p=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"));
const get=async p=>{try{return {ok:true,json:async()=>await read(p)};}catch{return {ok:false};}};
const results=await validateWorld("maps/",get),b=results.find(v=>v.report.mapId==="prologue_001").bundle,s=b.scenes.get("prologue_001");
const tiles=[...s.tiles],objects=[...s.objects],ntl=await read("assets/catalogs/nature/NTL_1.0.json");
assert.equal(PROLOGUE_VIEWS.length,7);assert.ok(groundWear(81,83)>.5);assert.ok(groundWear(15,23)>.5);assert.equal(groundWear(48,15),0);assert.ok(PROLOGUE_VIEWS.every(v=>!s.blocked(v.x,v.y)||v.id==="wreck"));
const ctl=await read("assets/catalogs/characters/CTL_1.0.json");for(const o of new Map([...s.objects.values()].filter(o=>o.type==="actor_marker").map(o=>[o.id,o])).values()){const a=stagingAppearance(o);assert.ok(ctl.entries.some(e=>e.id===a.bodyId));assert.ok(ctl.animationCatalog.clips.some(c=>c.id===a.pose));assert.ok(ctl.overlayCatalog.presets.some(p=>p.id===a.preset));for(const [layer,id] of Object.entries(a.selection||{}))assert.ok(ctl.overlayCatalog.options.some(o=>o.layer===layer&&o.id===id));if(o.id.endsWith(".jason")){assert.equal(a.pose,"sit");assert.equal(a.preset,"jason_woolf");assert.ok(ctl.overlayCatalog.palettes.some(p=>p.id===a.palette));}}
const dressing=planSetDressing(s);assert.equal(dressing.length,20);const reserved=new Set();for(const d of dressing)for(let y=d.y;y<d.y+d.h;y++)for(let x=d.x;x<d.x+d.w;x++){const k=y*s.width+x;assert.ok(!reserved.has(k)&&!s.objects.has(k));reserved.add(k);assert.ok(d.kind==="wall"?s.tile(x,y)==="wall":!s.blocked(x,y)&&!["road","wood","water","wall"].includes(s.tile(x,y)));}
const plan=planNature(b,ntl);assert.ok(plan.instances.filter(e=>e.kind==="detail").every(e=>!reserved.has(e.y*s.width+e.x)));assert.deepEqual(plan.instances,planNature(b,ntl).instances);
assert.equal(plan.replacements.size,123);assert.equal(plan.instances.filter(e=>e.kind==="existing"&&e.assetId.startsWith("tree_")).length,123);
assert.ok(plan.instances.some(e=>e.kind==="detail"&&e.assetId.startsWith("shrub_")));assert.ok(plan.instances.some(e=>e.kind==="detail"&&e.assetId.startsWith("grass_")));assert.ok(plan.instances.some(e=>e.kind==="cliff"));
for(const e of plan.instances.filter(e=>e.kind==="detail")){assert.ok(!s.blocked(e.x,e.y));assert.ok(!s.objects.has(e.y*s.width+e.x));assert.ok(!["road","wood","water","wall"].includes(s.tile(e.x,e.y)));}
const first=plan.instances.find(e=>e.kind==="existing"&&e.assetId!=="tree_log_fallen");const key="NTL:"+first.assetId;const custom="assets/sprites/custom/NTL/"+first.assetId+"/custom.png";const overrides={schemaVersion:1,assets:{[key]:{variants:[{id:"custom",state:first.state,sprite:custom}],defaults:{[first.state]:"custom"},layout:{scale:1.5,anchorX:.4,anchorY:.8}}}};
const edited=planNature(b,mergeCatalog("NTL",ntl,overrides)).replacements.get(first.id);assert.equal(edited.path,custom);assert.equal(edited.anchorX,.4);assert.ok(Math.abs(edited.drawTilesH-first.drawTilesH*1.5)<1e-9);
const base=new URL("../",import.meta.url),fetcher=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,"utf8"))});
const failures=[];const art=await preparePrologueArtwork(b,{base,fetcher,loadImage:async url=>{try{const bytes=await readFile(new URL(url));assert.match(bytes.toString("utf8"),/<svg(?:\s|>)/,url);return {url};}catch(e){failures.push({url,error:String(e)});return null;}}});
assert.deepEqual(failures,[]);assert.equal(art.status,"ready",JSON.stringify({nature:art.nature.status,existing:art.nature.existing,missing:art.nature.missing,loadedProps:art.loadedProps,expectedProps:art.expectedProps,bridge:art.bridgeReady}));assert.equal(art.nature.existing,123);assert.equal(art.loadedProps,30);assert.equal(art.loadedDecorations,20);assert.equal(art.expectedDecorations,20);assert.ok(art.bridgeReady);assert.ok(art.terrainReady);assert.equal(art.props.materials.size,10);assert.ok([...art.props.materials.values()].every(v=>v.length===3&&v.every(e=>art.images.has(e.path))));
assert.ok(Array.from({length:s.height},(_,y)=>Array.from({length:s.width},(_,x)=>cliffFaces(s,x,y))).flat(2).some(e=>e.drop===8));
const draws=[],ctx=new Proxy({drawImage:(...args)=>draws.push(args)},{get:(o,k)=>k in o?o[k]:["createLinearGradient","createRadialGradient"].includes(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)}),depth=[];
const frame=drawPrologue(ctx,s,81,83,640,480,32,70,92,75,92,depth,art,null,800);assert.ok(frame.fires>0);for(const d of depth)d.draw();assert.ok(draws.length>0);assert.ok(draws.some(a=>a[0].url.includes("/nature/")));assert.ok(draws.some(a=>a[0].url.includes("/furniture/")));assert.ok(draws.some(a=>a[0].url.includes("/objects/outdoor_")));assert.ok(draws.some(a=>a[0].url.includes("/architecture/terrain/")));
assert.equal(landscapeLOD(32,70,92,75,92),"detail");assert.equal(landscapeLOD(14,0,20,0,20),"overview");assert.equal(landscapeLOD(16,0,95,0,63),"overview");
const bakedCalls=[],bakedCtx=new Proxy({drawImage:(...args)=>bakedCalls.push(args)},{get:(o,k)=>k in o?o[k]:["createLinearGradient","createRadialGradient"].includes(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)});let yields=0;
art.overview=await preparePrologueOverview(s,art,{createCanvas:()=>({width:0,height:0,getContext:()=>bakedCtx}),yieldWork:async()=>{yields++;},budgetMs:0});assert.equal(art.overview.width,1152);assert.equal(art.overview.height,1152);assert.ok(yields>0);assert.ok(bakedCalls.some(a=>a[0].url?.includes("/nature/")));assert.ok(bakedCalls.some(a=>a[0].url?.includes("/objects/outdoor_")));assert.ok(bakedCalls.some(a=>a[0].url?.includes("/terrain/bridge_edge/")));assert.ok(bakedCalls.some(a=>a[0].url?.includes("/terrain/bank/")));assert.ok(bakedCalls.some(a=>a[0].url?.includes("/outdoor_rock_recess/")));assert.ok(bakedCalls.some(a=>a[0].url?.includes("/outdoor_broken_wheel/")));
const before=bakedCalls.length;for(let i=0;i<12;i++){const lowDepth=[];const count=draws.length;const low=drawPrologue(ctx,s,48+i*.1,48,853,394,8,0,95,0,95,lowDepth,art,()=>{throw Error("overview must not request CTL");},i*100);assert.equal(low.overviewBlits,1);assert.equal(low.lod,"overview");assert.equal(lowDepth.length,0);assert.equal(low.fires+low.water,0);assert.equal(draws.length-count,1);}assert.equal(bakedCalls.length,before);

 // Cold cache followed by a left pan: 8 overlapping sectors must survive allocation of 4 new ones.
 // Mock canvases count actual sector allocations, not timings or browser FPS.
 const originalDocument=globalThis.document;let sectorBuilds=0;
 try{
  globalThis.document={createElement(){sectorBuilds++;return {width:0,height:0,getContext:()=>bakedCtx};}};
  const cacheArt={...art};
  const paint=(l,r,t,b)=>drawLandscape(ctx,s,(l+r)/2,(t+b)/2,768,1024,16,l,r,t,b,cacheArt,0);
  assert.equal(paint(16,63,0,63).chunks,12);assert.equal(sectorBuilds,12);
  assert.equal(paint(0,47,0,63).chunks,12);assert.equal(sectorBuilds,16);
  assert.equal(landscapeCacheSize(cacheArt),12);
  paint(0,47,0,63);assert.equal(sectorBuilds,16);
  paint(16,63,0,63);assert.equal(sectorBuilds,20);
  assert.equal(landscapeCacheSize(cacheArt),12);
 }finally{if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;}
 console.log("Prologue LRU pan regression: 12 initial sectors, 4 per adjacent column, 0 when stationary.");

assert.deepEqual(s.tiles,tiles);assert.deepEqual([...s.objects],objects);
console.log("Prologue managed art: "+art.nature.existing+" replacements, "+art.nature.details+" details, "+art.nature.cliffs+" cliff sprites, "+art.loadedProps+" FTL props, ATL bridge; immutable geometry, custom variant/scale/anchors");

import {observeMap} from "../systems/environment.js";
import {fogCull} from "../engine/fog-culling.js";
const exploration=observeMap(null,s.width,s.height,81,85,5);
const hiddenDepth=[],callsBefore=draws.length;
const hidden=drawPrologue(ctx,s,24,24,640,480,32,14,34,16,32,hiddenDepth,art,null,800,o=>o,[],exploration);
assert.equal(hiddenDepth.length,0,"unknown static objects must not enter depth queue");
assert.equal(hidden.water+hidden.fires,0);assert.equal(draws.length-callsBefore,0);assert.ok(hidden.skippedChunks>0);
const previousDocument=globalThis.document;let fogSectorBuilds=0;
try{
 globalThis.document={createElement(){fogSectorBuilds++;return {width:0,height:0,getContext:()=>bakedCtx};}};
 const fogArt={...art};
 const p=drawLandscape(ctx,s,24,24,640,480,32,16,31,16,31,fogArt,0,fogCull(exploration));assert.equal(p.chunks,0);assert.equal(p.skippedChunks,1);assert.equal(fogSectorBuilds,0);
 const q=drawLandscape(ctx,s,81,85,640,480,32,64,95,64,95,fogArt,0,fogCull(exploration));assert.ok(q.chunks>0&&q.chunks<4);assert.equal(q.chunks+q.skippedChunks,4);assert.equal(fogSectorBuilds,q.chunks);
 const repeat=drawLandscape(ctx,s,81,85,640,480,32,64,95,64,95,fogArt,0,fogCull(exploration));assert.equal(repeat.chunks,q.chunks);assert.equal(fogSectorBuilds,q.chunks);
}finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
console.log("PERF R1: unknown terrain allocates no chunks, hidden static depth items omitted, revealed chunks reused.");
