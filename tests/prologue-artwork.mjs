import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateWorld} from "../engine/mfs/validator.js";
import {planNature} from "../engine/nature-artwork.js";
import {preparePrologueArtwork,planPrologueProps,drawPrologue} from "../engine/prologue-artwork.js";
import {groundWear,PROLOGUE_VIEWS,stagingAppearance} from "../engine/prologue-composition.js";
import {cliffFaces,LANDSCAPE_MATERIALS} from "../engine/prologue-landscape.js";
import {mergeCatalog} from "../engine/asset-overrides.js";
const read=async p=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"));
const get=async p=>{try{return {ok:true,json:async()=>await read(p)};}catch{return {ok:false};}};
const results=await validateWorld("maps/",get),b=results.find(v=>v.report.mapId==="prologue_001").bundle,s=b.scenes.get("prologue_001");
const tiles=[...s.tiles],objects=[...s.objects],ntl=await read("assets/catalogs/nature/NTL_1.0.json");
assert.equal(PROLOGUE_VIEWS.length,7);assert.ok(groundWear(81,83)>.5);assert.ok(groundWear(15,23)>.5);assert.equal(groundWear(48,15),0);assert.ok(PROLOGUE_VIEWS.every(v=>!s.blocked(v.x,v.y)||v.id==="wreck"));
const ctl=await read("assets/catalogs/characters/CTL_1.0.json");for(const o of new Map([...s.objects.values()].filter(o=>o.type==="actor_marker").map(o=>[o.id,o])).values()){const a=stagingAppearance(o);assert.ok(ctl.entries.some(e=>e.id===a.bodyId));assert.ok(ctl.animationCatalog.clips.some(c=>c.id===a.pose));assert.ok(ctl.overlayCatalog.presets.some(p=>p.id===a.preset));for(const [layer,id] of Object.entries(a.selection||{}))assert.ok(ctl.overlayCatalog.options.some(o=>o.layer===layer&&o.id===id));if(o.id.endsWith(".jason"))assert.equal(a.pose,"sit");}
const plan=planNature(b,ntl);assert.deepEqual(plan.instances,planNature(b,ntl).instances);
assert.equal(plan.replacements.size,123);assert.equal(plan.instances.filter(e=>e.kind==="existing"&&e.assetId.startsWith("tree_")).length,123);
assert.ok(plan.instances.some(e=>e.kind==="detail"&&e.assetId.startsWith("shrub_")));assert.ok(plan.instances.some(e=>e.kind==="detail"&&e.assetId.startsWith("grass_")));assert.ok(plan.instances.some(e=>e.kind==="cliff"));
for(const e of plan.instances.filter(e=>e.kind==="detail")){assert.ok(!s.blocked(e.x,e.y));assert.ok(!s.objects.has(e.y*s.width+e.x));assert.ok(!["road","wood","water","wall"].includes(s.tile(e.x,e.y)));}
const first=plan.instances.find(e=>e.kind==="existing"&&e.assetId!=="tree_log_fallen");const key="NTL:"+first.assetId;const custom="assets/sprites/custom/NTL/"+first.assetId+"/custom.png";const overrides={schemaVersion:1,assets:{[key]:{variants:[{id:"custom",state:first.state,sprite:custom}],defaults:{[first.state]:"custom"},layout:{scale:1.5,anchorX:.4,anchorY:.8}}}};
const edited=planNature(b,mergeCatalog("NTL",ntl,overrides)).replacements.get(first.id);assert.equal(edited.path,custom);assert.equal(edited.anchorX,.4);assert.ok(Math.abs(edited.drawTilesH-first.drawTilesH*1.5)<1e-9);
const base=new URL("../",import.meta.url),fetcher=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,"utf8"))});
const failures=[];const art=await preparePrologueArtwork(b,{base,fetcher,loadImage:async url=>{try{const bytes=await readFile(new URL(url));assert.match(bytes.toString("utf8"),/<svg(?:\s|>)/,url);return {url};}catch(e){failures.push({url,error:String(e)});return null;}}});
assert.deepEqual(failures,[]);assert.equal(art.status,"ready",JSON.stringify({nature:art.nature.status,existing:art.nature.existing,missing:art.nature.missing,loadedProps:art.loadedProps,expectedProps:art.expectedProps,bridge:art.bridgeReady}));assert.equal(art.nature.existing,123);assert.equal(art.loadedProps,30);assert.ok(art.bridgeReady);assert.ok(art.terrainReady);assert.equal(art.props.materials.size,6);assert.ok([...art.props.materials.values()].every(v=>v.length===3&&v.every(e=>art.images.has(e.path))));
assert.ok(Array.from({length:s.height},(_,y)=>Array.from({length:s.width},(_,x)=>cliffFaces(s,x,y))).flat(2).some(e=>e.drop===8));
const draws=[],ctx=new Proxy({drawImage:(...args)=>draws.push(args)},{get:(o,k)=>k in o?o[k]:["createLinearGradient","createRadialGradient"].includes(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)}),depth=[];
const frame=drawPrologue(ctx,s,81,83,640,480,32,70,92,75,92,depth,art,null,800);assert.ok(frame.fires>0);for(const d of depth)d.draw();assert.ok(draws.length>0);assert.ok(draws.some(a=>a[0].url.includes("/nature/")));assert.ok(draws.some(a=>a[0].url.includes("/furniture/")));assert.ok(draws.some(a=>a[0].url.includes("/objects/outdoor_")));assert.ok(draws.some(a=>a[0].url.includes("/architecture/terrain/")));
assert.deepEqual(s.tiles,tiles);assert.deepEqual([...s.objects],objects);
console.log("Prologue managed art: "+art.nature.existing+" replacements, "+art.nature.details+" details, "+art.nature.cliffs+" cliff sprites, "+art.loadedProps+" FTL props, ATL bridge; immutable geometry, custom variant/scale/anchors");
