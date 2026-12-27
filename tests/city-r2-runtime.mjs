import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,registryFetcher,createCityBackground,stepCityBackground} from "../engine/city-runtime.js";
import {registerMfs,loadMfsWorld} from "../engine/mfs/core.js?v=0.3.29";
import {findRoute} from "../engine/pathfinding.js";
import {loadGame,SAVE_KEY,LEGACY_BACKUP_KEY} from "../save/storage.js";
import {blocked,doorAt,transitionAt} from "../engine/world.js?v=0.3.29";
const fetcher=async p=>{try{const data=await readFile(new URL("../"+p,import.meta.url),"utf8");return {ok:true,json:async()=>JSON.parse(data),text:async()=>data};}catch{return {ok:false};}};
const city=await loadCityR2("maps/",fetcher);
registerMfs(city);
assert.equal(city.scenes.size,128);assert.equal(city.buildings.size,79);assert.equal(city.plots.length,96);assert.equal(city.plots.filter(p=>p.status==="vacant").length,24);
assert.equal(city.spawn.map,"city_001");const s=city.scenes.get(city.spawn.map);
assert.equal(new Set([...s.doors.values()].filter(d=>d.gate).map(d=>d.id)).size,4);
assert.equal(s.worldExits.length,3);
const start={...city.spawn,z:s.elevation[city.spawn.y*s.width+city.spawn.x]};
for(const e of s.worldExits){const route=findRoute(start,e);assert.ok(route.path.length,e.direction+": "+route.reason);assert.ok(route.path.some(q=>s.tile(q.x,q.y)==="road"));assert.ok(route.expanded<=60000);}
for(const [k,portal] of s.portals){assert.deepEqual(transitionAt("city_001",0,k%s.width,Math.floor(k/s.width)),portal);assert.ok(!blocked(portal.map,portal.floor,portal.x,portal.y));}
assert.ok(city.tavern&&city.scenes.has(city.tavern.map));
const actors=createCityBackground(city);assert.equal(actors.length,24);stepCityBackground(city,actors,start,{},1000);
assert.ok(actors.every(a=>!blocked(a.map,0,a.x,a.y)));
const saved=new Map(),legacy=JSON.stringify({schema:9,state:{player:{map:"site-city1",floor:0,x:96,y:132},clock:{day:5,hour:11,minute:15},inventory:["test"],plotEdits:{"old":{status:"reserved"}}}});
globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};saved.set(SAVE_KEY,legacy);
const migrated=loadGame();assert.equal(migrated.player.map,"city_001");assert.equal(migrated.clock.day,5);assert.equal(migrated.inventory.length,1);assert.equal(migrated.inventory[0].legacy,"test");assert.equal(migrated.inventory[0].quantity,1);assert.deepEqual(migrated.equipment,{});assert.equal(saved.get(LEGACY_BACKUP_KEY),legacy);assert.equal(saved.get(SAVE_KEY),legacy);
const [old]=await loadMfsWorld("maps/",await registryFetcher("maps/",false,fetcher));assert.equal(old.scenes.size,4);
console.log("City r2 runtime: 128 scenes, 79 buildings, 96 plots, three exits, four gates, portals, background and migration verified");

const {planInterior,createInteriorArtwork,drawInteriorArtwork}=await import("../engine/mfs/interior-assets.js");
const libs=Object.fromEntries(await Promise.all(Object.entries({ftl:"furniture/FTL_1.0.json",atl:"architecture/ATL_1.0.json",otl:"objects/OTL_1.0.json"}).map(async ([id,path])=>[id,await (await fetcher("assets/catalogs/"+path)).json()])));
let floorCount=0,furnitureCount=0,furnitureMatched=0,decoCount=0,decoMatched=0;const used=new Set();
for(const building of city.buildings.values())for(const id of building.floorIds){const scene=city.scenes.get(id),plan=planInterior(scene,libs,building.type);floorCount++;furnitureCount+=new Set([...scene.objects.values()].map(o=>o.id)).size;decoCount+=(scene.decorations||[]).length;furnitureMatched+=plan.furniture.size;decoMatched+=plan.decorations.size;for(const path of plan.needed)used.add(path);}
assert.equal(floorCount,127);assert.ok(furnitureMatched>0&&furnitureMatched<=furnitureCount);assert.ok(decoMatched>0&&decoMatched<=decoCount);for(const path of used)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).startsWith("<svg"),path);
const inn=city.scenes.get(city.tavern.map),plan=planInterior(inn,libs,"inn");assert.ok(plan.furniture.size>=10);assert.ok(plan.decorations.size>=10);assert.ok(plan.materials.size>=9);
const base=new URL("../",import.meta.url),fetchURL=async url=>String(url).endsWith("asset-overrides-v1.json")?{ok:true,json:async()=>({schemaVersion:1,assets:{}})}:fetcher(new URL(url).pathname.slice(base.pathname.length));
const missed=[...plan.furniture.values()][0],art=createInteriorArtwork({base,fetcher:fetchURL,loadImage:async url=>url.endsWith(missed)?null:{url},limit:32});
const loaded=art.get(inn,"inn");assert.equal(loaded.status,"loading");assert.equal(art.get(inn,"inn"),loaded);await loaded.done;assert.equal(loaded.status,"ready");assert.ok(loaded.loadedFurniture<plan.furniture.size);assert.equal(loaded.loadedDecorations,plan.decorations.size);
const calls=[];const ctx=new Proxy({}, {get(target,k){return (...args)=>{if(k==="drawImage")calls.push(args);};},set(){return true;}});
const range={l:0,r:inn.width-1,t:0,b:inn.height-1},counts=drawInteriorArtwork(ctx,inn,range,loaded.prepared,{});assert.equal(counts.furniture,loaded.loadedFurniture);assert.equal(counts.decorations,loaded.loadedDecorations);assert.ok(counts.tiles>0);assert.ok(calls.length>0);
const missing=createInteriorArtwork({base,fetcher:async()=>({ok:false}),loadImage:async()=>{throw Error("unexpected image");}});const fallback=missing.get(inn,"inn");await fallback.done;assert.equal(fallback.status,"fallback");assert.deepEqual(drawInteriorArtwork(ctx,inn,range,null,{}),{tiles:0,furniture:0,decorations:0});
art.release();assert.notEqual(art.get(inn,"inn"),loaded);art.release();
console.log("Interior artwork: "+floorCount+" city floors, furniture "+furnitureMatched+"/"+furnitureCount+", decorations "+decoMatched+"/"+decoCount+", "+used.size+" used SVG paths; missing sprite/catalog fallback verified");

const {planNature,prepareNature,paintNatureDetails,paintNatureReplacement}=await import("../engine/nature-artwork.js");
const ntl=await (await fetcher("assets/catalogs/nature/NTL_1.0.json")).json(),beforeTiles=[...s.tiles],beforeObjects=s.objects.size;
const nature=planNature(city,ntl),nature2=planNature(city,ntl);
assert.deepEqual(nature.instances,nature2.instances);assert.equal(nature.replacements.size,35);assert.equal(new Set(nature.instances.map(e=>e.id)).size,nature.instances.length);
const details=nature.instances.filter(e=>e.kind==="detail");assert.ok(details.length>100&&details.length<1000);assert.ok(details.some(e=>e.assetId.startsWith("herb_")));assert.ok(details.some(e=>e.assetId.startsWith("rock_")));
const parcelCells=new Set([...city.parcels.values()].flatMap(p=>[...p.cells]));
for(const e of details){const k=e.y*s.width+e.x;assert.ok(["grass","meadow","hill"].includes(s.tile(e.x,e.y)));assert.ok(!s.blocked(e.x,e.y)&&!s.objects.has(k)&&!parcelCells.has(k)&&!s.portals.has(k)&&!s.doors.has(k));}
for(const path of nature.needed)assert.ok((await readFile(new URL("../"+path,import.meta.url),"utf8")).startsWith("<svg"),path);
const natureArt=await prepareNature(city,{base,fetcher:fetchURL,loadImage:async url=>({url})});assert.equal(natureArt.status,"ready");assert.equal(natureArt.existing,35);assert.equal(natureArt.details,details.length);
const drawn=[];const mock={drawImage:(...args)=>drawn.push(args)};paintNatureDetails(mock,natureArt,16);assert.equal(drawn.length,details.filter(e=>!e.resource).length);assert.ok(details.some(e=>e.resource));
const tree=[...s.objects.values()].find(o=>o.type==="tree");assert.equal(paintNatureReplacement(mock,natureArt,tree,0,0,16),true);
// Regression: every tree keeps a 1x1 logical footprint but is drawn 3 tiles high,
 // preserving sprite aspect ratio and anchoring at the bottom-center of its own tile.
 let treesChecked=0,bushesChecked=0;
 for(const o of new Map([...s.objects.values()].map(o=>[o.id,o])).values()){
  if(!["tree","bush"].includes(o.type))continue;
  const e=nature.replacements.get(o.id),def=ntl.entries.find(v=>v.id===e.assetId),v=def.variants.find(v=>v.sprite===e.path);
  assert.equal(e.w,1);assert.equal(e.h,1);
  const height=o.type==="tree"?3:1,width=o.type==="tree"?3*v.canvas.w/v.canvas.h:1;
  assert.equal(e.drawTilesH,height);assert.equal(e.drawTilesW,width);
  for(const pixels of [16,32,96]){
   const x=100,y=120;assert.equal(paintNatureReplacement(mock,natureArt,o,x,y,pixels),true);
   const [,dx,dy,dw,dh]=drawn.at(-1);
   assert.equal(dw,width*pixels);assert.equal(dh,height*pixels);
   assert.equal(dx+dw/2,x+pixels/2);assert.equal(dy+dh,y+pixels);
  }
  if(o.type==="tree")treesChecked++;else bushesChecked++;
 }
 assert.equal(treesChecked,27);assert.equal(bushesChecked,8);
 assert.ok(details.every(e=>e.drawTilesW===1&&e.drawTilesH===1));
 console.log("NTL tree scale: 27 trees at 3 tiles height, 8 shrubs at 1 tile, aspect and anchor verified at 3 scales");
const noNature=await prepareNature(city,{base,fetcher:async()=>({ok:false})});assert.equal(noNature.status,"fallback");assert.equal(paintNatureReplacement(mock,noNature,tree,0,0,16),false);
assert.deepEqual(s.tiles,beforeTiles);assert.equal(s.objects.size,beforeObjects);console.log("NTL runtime: "+natureArt.existing+" existing vegetation objects, "+details.length+" visual details, "+nature.needed.size+" unique SVGs; deterministic, no collision changes");

const {emptyOverrides,mergeCatalog,chooseVariant,visualRect,assetKey,readOverrides}=await import("../engine/asset-overrides.js");
const manifest=emptyOverrides();
const pickAsset=(lib,entry,id,state="default",scale=1.5)=>{const path="assets/sprites/custom/"+lib+"/"+entry.id+"/test.png";manifest.assets[assetKey(lib,entry.id)]={variants:[{id,state,sprite:path}],defaults:{[state]:id},layout:{scale,anchorX:.25,anchorY:.75},history:[]};return path;};
const [furnitureId]=plan.furniture.keys(),furnitureObject=[...inn.objects.values()].find(o=>o.id===furnitureId),furnitureDef=libs.ftl.entries.find(e=>e.sourceRef.id===furnitureObject.templateRef.id&&e.sourceRef.version===furnitureObject.templateRef.version);
const furniturePath=pickAsset("FTL",furnitureDef,"custom_test");
const [decoId]=plan.decorations.keys(),decoObject=inn.decorations.find(o=>o.id===decoId),decoDef=libs.otl.entries.find(e=>e.sourceRef.id===decoObject.templateRef.id&&e.sourceRef.version===decoObject.templateRef.version);
const decoPath=pickAsset("OTL",decoDef,"custom_test");
const floorDef=libs.atl.entries.find(e=>e.id===libs.atl.defaultsByTile[inn.floorTile]),floorPath=pickAsset("ATL",floorDef,"custom_test");
const doorDef=libs.atl.entries.find(e=>e.id===plan.profile.door),doorPath=pickAsset("ATL",doorDef,"custom_closed","closed");
const treeDef=ntl.entries.find(e=>e.id===nature.replacements.get(tree.id).assetId),treePath=pickAsset("NTL",treeDef,"custom_test");
const mixed=Object.fromEntries(Object.entries(libs).map(([id,lib])=>[id,mergeCatalog(id.toUpperCase(),lib,manifest)]));
const managedPlan=planInterior(inn,mixed,"inn");
assert.equal(managedPlan.furniture.get(furnitureId),furniturePath);assert.equal(managedPlan.decorations.get(decoId),decoPath);assert.equal(managedPlan.materials.get("floor:v1"),floorPath);assert.equal(managedPlan.materials.get("floor:v2"),floorPath);assert.equal(managedPlan.materials.get("door:closed"),doorPath);assert.notEqual(managedPlan.materials.get("door:open"),doorPath);
assert.deepEqual(managedPlan.layouts.get(furnitureId),{scale:1.5,anchorX:.25,anchorY:.75});assert.deepEqual(visualRect(2,2,managedPlan.layouts.get(furnitureId)),[.25,-1.25,3,3]);
const managedNature=planNature(city,mergeCatalog("NTL",ntl,manifest)),changed=managedNature.replacements.get(tree.id);assert.equal(changed.path,treePath);assert.equal(changed.drawTilesH,4.5);assert.equal(changed.anchorX,.25);assert.equal(changed.anchorY,.75);
const managedFetch=async url=>String(url).endsWith("asset-overrides-v1.json")?{ok:true,json:async()=>manifest}:fetchURL(url);
const managerArt=await prepareNature(city,{base,fetcher:managedFetch,loadImage:async url=>({url})});assert.equal(managerArt.plan.replacements.get(tree.id).path,treePath);
const managedInterior=createInteriorArtwork({base,fetcher:managedFetch,loadImage:async url=>({url})});const managedEntry=managedInterior.get(inn,"inn");await managedEntry.done;assert.equal(managedEntry.prepared.plan.furniture.get(furnitureId),furniturePath);
const broken=emptyOverrides();broken.assets[assetKey("FTL",furnitureDef.id)]={variants:[{id:"bad",sprite:"https://example.com/x.png"}],defaults:{default:"bad"},layout:{scale:100,anchorX:-1,anchorY:4}};
const clean=mergeCatalog("FTL",libs.ftl,broken).entries.find(e=>e.id===furnitureDef.id);assert.ok(!clean.variants.some(v=>v.id==="bad"));assert.equal(clean.visualLayout.scale,1);assert.deepEqual(await readOverrides(base,async()=>({ok:false})),emptyOverrides());assert.deepEqual(s.tiles,beforeTiles);assert.equal(s.objects.size,beforeObjects);
const {publishOverride}=await import("../tools/asset-viewer/manager-github.js");
const fakeCalls=[],fakeRequest=async (url,options)=>{fakeCalls.push({url,options});let data={};if(url.endsWith("/git/ref/heads/main"))data={object:{sha:"parent"}};else if(url.includes("/contents/"))data={content:Buffer.from(JSON.stringify(emptyOverrides())).toString("base64")};else if(url.endsWith("/git/commits/parent"))data={tree:{sha:"base"}};else if(url.endsWith("/git/blobs"))data={sha:"blob"};else if(url.endsWith("/git/trees"))data={sha:"tree"};else if(url.endsWith("/git/commits"))data={sha:"commit"};return {ok:true,json:async()=>data};};
const pub=await publishOverride({token:"mock-test-only",baseline:emptyOverrides(),manifest,files:[{path:treePath,base64:"AA=="}],message:"test",request:fakeRequest});assert.equal(pub.sha,"commit");assert.ok(fakeCalls.every(c=>c.url.startsWith("https://api.github.com/repos/eventrekontakt-byte/Project-Kingdoms/")));assert.equal(fakeCalls.at(-1).options.method,"PATCH");assert.deepEqual(JSON.parse(fakeCalls.at(-1).options.body),{sha:"commit",force:false});assert.equal(JSON.parse(fakeCalls.find(c=>c.url.endsWith("/git/trees")).options.body).tree.length,2);
fakeCalls.length=0;await assert.rejects(publishOverride({token:"mock-test-only",baseline:manifest,manifest,request:fakeRequest}),/inną sesję/);assert.equal(fakeCalls.length,2);
console.log("Asset Manager: FTL/ATL/OTL/NTL visual overrides, independent state, scale, fallback and atomic GitHub mock verified");

const {createCharacterArtwork,actorAppearance,actorRect,facingFromStep,frameIndex,depthOrder}=await import("../engine/character-artwork.js");
const ctl=await (await fetcher("assets/catalogs/characters/CTL_1.0.json")).json();
const hero=actorAppearance(null,true),resident=actorAppearance({id:"city-bg-1",role:"Mieszkaniec"});
assert.equal(hero.bodyId,"ctl.body.human.balanced");assert.equal(actorAppearance({id:"guard",role:"Strażnik"}).preset,"guard");assert.deepEqual(resident,actorAppearance({id:"city-bg-1",role:"Mieszkaniec"}));
assert.equal(facingFromStep(1,0),"east");assert.equal(facingFromStep(0,-1),"north");
assert.deepEqual(actorRect(ctl.entries[0],100,100,32),[84,100+32*.38-29,32,32]);
assert.equal(frameIndex({fps:8,frames:8},125),1);assert.deepEqual(depthOrder([{id:"front",depth:4},{id:"tree",depth:3,priority:1},{id:"back",depth:2}]).map(x=>x.id),["back","tree","front"]);
let decoded=0,painted=0;
const character=createCharacterArtwork({base,fetcher:fetchURL,loadImage:async svg=>{assert.ok(svg.startsWith("<svg"));assert.ok(!/NaN|Infinity|undefined/.test(svg));decoded++;return {svg};},limit:4,parallel:1});
await character.ready;assert.equal(character.status(),"ready");
const fakeCanvas={drawImage(){painted++;}};
character.draw(fakeCanvas,hero,"right",true,0,0,32,0);
for(let i=0;i<100&&character.stats().working;i++)await new Promise(r=>setTimeout(r,5));
const frame=character.draw(fakeCanvas,hero,"right",true,0,0,32,125);assert.equal(frame.clip,"walk");assert.equal(frame.direction,"east");assert.equal(frame.frame,1);assert.equal(decoded,8);assert.equal(painted,1);
assert.equal(character.draw(fakeCanvas,hero,"right",true,0,0,3,125),null);assert.equal(character.stats().cache,1);
const noCTL=createCharacterArtwork({base,fetcher:async()=>({ok:false})});await noCTL.ready;assert.equal(noCTL.status(),"fallback");assert.equal(noCTL.draw(fakeCanvas,hero,"south",false,0,0,32,0),null);
console.log("CTL: lazy animated frames, directional anchor, deterministic appearance, depth order, low zoom and fallback verified");

const {cityBlitRect,cityDepthItems}=await import("../engine/city-artwork.js");
assert.deepEqual(cityBlitRect(192,192,50,50,320,160,32),[720,760,160,80,0,0,320,160]);
assert.deepEqual(cityBlitRect(192,192,0,0,320,160,32),[0,0,80,40,160,80,160,80]);
assert.equal(cityBlitRect(192,192,-100,-100,320,160,32),null);
const cityItems=cityDepthItems(ctx,city,natureArt,96,96,192,192,1);assert.ok(cityItems.length>35);
assert.equal(cityItems.filter(x=>x.kind==="tree").length,27);assert.ok(cityItems.some(x=>x.kind==="market_stall"));for(const item of cityItems)item.draw();
const deferred=[];const deferCounts=drawInteriorArtwork(ctx,inn,range,loaded.prepared,{},item=>deferred.push(item));assert.equal(deferCounts.furniture,counts.furniture);assert.equal(deferCounts.decorations,counts.decorations);assert.equal(deferred.length,new Set([...inn.objects.values()].map(o=>o.id)).size);for(const item of depthOrder(deferred))item.draw();assert.equal(deferCounts.decorations,counts.decorations);
const bounded=createCharacterArtwork({base,fetcher:fetchURL,loadImage:async()=>({}),limit:4,parallel:1,queueLimit:2});await bounded.ready;for(const d of ["north","south","east","west"])for(const walking of [false,true]){bounded.warm(hero,d,walking,32);assert.ok(bounded.stats().cache<=4);}
console.log("Rendering: cropped city blit, infrastructure/furniture depth, deferred props and bounded CTL cache verified");

// Warm only the requested room. A fully decoded room is available synchronously.
let warmLoads=0;const warmed=createInteriorArtwork({base,fetcher:fetchURL,loadImage:async url=>{warmLoads++;return {url};}});
await warmed.prime();assert.equal(warmLoads,0);
await warmed.warm(inn,"inn");assert.equal(warmLoads,plan.needed.size);
const cachedRoom=warmed.get(inn,"inn");assert.equal(cachedRoom.status,"ready");assert.ok(cachedRoom.prepared);assert.equal(cachedRoom.completed,cachedRoom.total);
warmed.release();const revisit=warmed.get(inn,"inn");assert.equal(revisit.status,"ready");assert.equal(warmLoads,plan.needed.size);
let releaseImages;const gate=new Promise(resolve=>{releaseImages=resolve;});let requests=0;
const delayed=createInteriorArtwork({base,fetcher:fetchURL,loadImage:async url=>{requests++;await gate;return {url};}});
await delayed.prime();const speculative=delayed.warm(inn,"inn");const waiting=delayed.get(inn,"inn");assert.equal(waiting.status,"loading");assert.equal(waiting.prepared,null);
releaseImages();await Promise.all([speculative,waiting.done]);assert.equal(waiting.status,"ready");assert.equal(requests,plan.needed.size);assert.equal(waiting.completed,waiting.total);
console.log("Interior reveal: priming, synchronous revisit and deduplicated speculative loading verified");

// Cache must distinguish actual equipment on the same actor/body/direction.
const {equippedArtwork,normalizeInventory}=await import("../systems/inventory.js");
const kit=normalizeInventory([{itemId:"chainmail"},{itemId:"iron-helmet"},{itemId:"fishing-rod"}]);
const gear={body:kit[0].uid,head:kit[1].uid,mainHand:kit[2].uid},equipped=equippedArtwork(hero,kit,gear);
assert.ok(await character.prepareFrame(equipped,"south","idle"));
const gearedFrame=character.draw(fakeCanvas,equipped,"south",false,0,0,32,0);
assert.deepEqual(gearedFrame.gear,{armor:"mail",headgear:"helmet"});assert.equal(gearedFrame.held.main,"fishing-rod");
const bare=equippedArtwork(hero,kit,{});
assert.ok(await character.prepareFrame(bare,"south","idle"));
const bareFrame=character.draw(fakeCanvas,bare,"south",false,0,0,32,0);
assert.deepEqual(bareFrame.gear,{armor:null,headgear:null});assert.equal(bareFrame.held.main,null);
assert.deepEqual(character.draw(fakeCanvas,equipped,"south",false,0,0,32,0).gear,gearedFrame.gear);
assert.ok(character.stats().cache<=4);
console.log("CTL equipment cache PASS: separate equipped and unequipped frames without stale overlay");
