// MAP-START-001 R3: shared managed catalogs; geometry unchanged.
import {fogCull} from "./fog-culling.js?v=1.0.0";
import {planSetDressing} from "./prologue-composition.js?v=1.1.0";
import {LANDSCAPE_MATERIALS,drawLandscape,castShadow,drawCampAtmosphere,landscapeLOD,landscapeCacheSize,bakeLandscape,drawFallbackLandscape,OVERVIEW_PIXELS} from "./prologue-landscape.js?v=1.4.1";
import {preparePrologueAges} from "./ages-prologue.js?v=1.0.1";
import {prepareNature,paintNatureReplacement} from "./nature-artwork.js?v=0.3.80";
import {readOverrides,mergeCatalog,chooseVariant,validSprite,visualRect} from "./asset-overrides.js?v=0.3.50";
const PROP_IDS={crate:"ftl.crate.v1",barrel:"ftl.barrel.v1",chest:"ftl.chest.v2",campfire:"otl.outdoor_campfire.v1",wagon:"otl.outdoor_wagon.v1",tent:"otl.outdoor_tent.v1",cage:"otl.outdoor_cage.v1",bedroll:"otl.outdoor_bedroll.v1",horse:"otl.outdoor_horse.v1",corpse:"otl.outdoor_corpse.v1",tracks:"otl.outdoor_tracks.v1",debris:"otl.outdoor_debris.v1"};
function propId(o){return o.type==="corpse"&&/ork/i.test(o.name||"")?"otl.outdoor_corpse_orc.v1":PROP_IDS[o.type];}
// MFS stores a distinct object record at every occupied cell. Deduplicate by stable object ID.
const objectCache=new WeakMap();
const uniqueObjects=scene=>{if(!objectCache.has(scene))objectCache.set(scene,[...new Map([...scene.objects.values()].map(o=>[o.id,o])).values()]);return objectCache.get(scene);};
export function planPrologueProps(bundle,catalogs){
 const scene=bundle.scenes.get(bundle.manifest.mapId),props=new Map(),needed=new Set();
 function resolve(lib,id,requested){const e=catalogs[lib]?.entries?.find(e=>e.id===id);if(!e)return null;const v=chooseVariant(lib,e,requested);if(!v||!validSprite(v.sprite))return null;needed.add(v.sprite);return {id,lib,path:v.sprite,layout:e.visualLayout};}
 for(const o of uniqueObjects(scene)){const id=propId(o);if(id){const e=resolve(id.startsWith("otl.")?"OTL":"FTL",id,o.id.endsWith("wreck2")||o.id.endsWith("tent2")?"artisan":"plain");if(e)props.set(o.id,e);}}
 const decorations=planSetDressing(scene).map(d=>({...d,entry:resolve("OTL",d.assetId,d.variant)}));
 const bridge=resolve("ATL","atl.terrain.bridge_deck","v1"),materials=new Map(Object.entries(LANDSCAPE_MATERIALS).map(([tile,id])=>[tile,["v1","v2","v3"].map(v=>resolve("ATL",id,v))]));return {props,bridge,materials,decorations,needed};
}
function browserImage(url){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=url;});}
export async function preparePrologueArtwork(bundle,{base,fetcher=fetch,loadImage=browserImage,renderer="legacy"}){
 const paths={FTL:"furniture/FTL_1.0.json",ATL:"architecture/ATL_1.0.json",OTL:"objects/OTL_1.0.json"};
 const naturePromise=prepareNature(bundle,{base,fetcher,loadImage});let props=null,images=new Map();
 try{const overrides=await readOverrides(base,fetcher);const catalogs=Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([lib,p])=>{const r=await fetcher(new URL("assets/catalogs/"+p,base));if(!r.ok)throw Error(lib);return [lib,mergeCatalog(lib,await r.json(),overrides)];})));props=planPrologueProps(bundle,catalogs);await Promise.all([...props.needed].map(async p=>{try{const im=await loadImage(new URL(p,base).href);if(im)images.set(p,im);}catch{}}));}catch{}
 const nature=await naturePromise,expectedProps=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>Object.hasOwn(PROP_IDS,o.type)).length,loadedProps=props?[...props.props.values()].filter(e=>images.has(e.path)).length:0;
 const bridgeReady=!!(props?.bridge&&images.has(props.bridge.path)),expectedNature=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>["tree","bush","log"].includes(o.type)).length;
 const terrainReady=!!props&&[...props.materials.values()].every(v=>v.every(e=>e&&images.has(e.path)));
 const loadedDecorations=props?.decorations.filter(d=>d.entry&&images.has(d.entry.path)).length||0,expectedDecorations=planSetDressing(bundle.scenes.get(bundle.manifest.mapId)).length;
 const status=loadedDecorations===expectedDecorations&&terrainReady&&nature.status==="ready"&&nature.existing===expectedNature&&nature.missing===0&&loadedProps===expectedProps&&bridgeReady?"ready":nature.status==="ready"?"partial":"fallback";
 let ages=null,agesFailure=null;
 if(renderer==="ages")try{ages=await preparePrologueAges(bundle,base);}catch(e){agesFailure=String(e?.message||e);}
 return {nature,props,images,status,loadedProps,expectedProps,bridgeReady,terrainReady,loadedDecorations,expectedDecorations,ages,agesFailure,renderer:ages?"ages":"legacy"};
}
// Conservative bounds include sprite anchors/overrides and cast shadows.
// Keep a tall tree if any part of its crown reaches remembered terrain.
function knownProp(cull,art,o){
 if(!cull)return true;if(o.type==="actor_marker"){const a=o.runtimeActor||o.geometry;return cull.observed(a.x,a.y);}
 const {x,y,w=1,h=1}=o.geometry,e=art?.nature?.plan?.replacements.get(o.id);
 let box;
 if(e){const dw=e.drawTilesW||1,dh=e.drawTilesH||1;box=[x+(e.w||1)*.5-dw*(e.anchorX??.5),y+(e.h||1)-dh*(e.anchorY??1),dw,dh];}
 else{const [dx,dy,dw,dh]=visualRect(w,h,art?.props?.props.get(o.id)?.layout);box=[x+dx,y+dy,dw,dh];}
 if(cull.seenRect(box[0]-.05,box[1]-.05,box[2]+.1,box[3]+.1))return true;
 if(!["tree","wagon","tent","cage","horse","crate","barrel","chest"].includes(o.type))return false;
 const tree=o.type==="tree",rx=w*(tree?1.04:.56),ry=h*(tree?.43:.22),cos=Math.cos(.30),sin=Math.sin(.30),ex=Math.hypot(rx*cos,ry*sin)+.05,ey=Math.hypot(rx*sin,ry*cos)+.05;
 return cull.seenRect(x+w*.72-ex,y+h*.91-ey,2*ex,2*ey);
}
function drawDetailed(ctx,scene,cx,cy,w,h,size,l,r,t,b,depth,art,drawActor=null,time=0,staticOnly=false,resolveActor=o=>o,extraActors=[],cull=null){
 const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;
 const stats=staticOnly?{chunks:0,cacheSize:landscapeCacheSize(art),water:0}:drawLandscape(ctx,scene,cx,cy,w,h,size,l,r,t,b,art,time,cull);
 let culledStatic=0;
 const objects=[...uniqueObjects(scene),...extraActors].map(o=>o.type==="actor_marker"?resolveActor(o):o).filter(Boolean).filter(o=>{const {x,y,w:ow=1,h:oh=1}=o.geometry;if(!(x+ow>=l-3&&x<=r+3&&y+oh>=t-4&&y<=b+4))return false;if(!knownProp(cull,art,o)){culledStatic++;return false;}return true;});
 const fires=staticOnly?[]:objects.filter(o=>o.type==="campfire"&&(!cull||cull.observed(o.geometry.x,o.geometry.y)));
 if(size>=8)for(const o of objects){const {x,y,w:ow=1,h:oh=1}=o.geometry;if(["tree","wagon","tent","cage","horse","crate","barrel","chest"].includes(o.type))castShadow(ctx,sx(x),sy(y),ow*size,oh*size,o.type==="tree");}
 for(const e of art?.nature?.plan?.instances||[]){if(e.kind==="existing"||(art?.ages&&e.kind==="detail")||e.resource||e.x+e.w<l-3||e.x>r+3||e.y+e.h<t-3||e.y>b+3)continue;const im=art.nature.images.get(e.path);if(!im)continue;const dw=e.drawTilesW*size,dh=e.drawTilesH*size,dx=sx(e.x+e.w*.5)-dw*e.anchorX,dy=sy(e.y+e.h)-dh*e.anchorY;if(cull&&!cull.seenRect(e.x+e.w*.5-e.drawTilesW*e.anchorX-.05,e.y+e.h-e.drawTilesH*e.anchorY-.05,e.drawTilesW+.1,e.drawTilesH+.1)){culledStatic++;continue;}const paint=()=>ctx.drawImage(im,dx,dy,dw,dh);if(e.kind==="detail"&&e.drawTilesH>1.05)depth.push({id:e.id,kind:"nature-detail",depth:e.y+.94,priority:1,draw:paint});else paint();}
 for(const d of art?.props?.decorations||[]){if(d.x+d.w<l-2||d.x>r+2||d.y+d.h<t-2||d.y>b+2)continue;const im=d.entry&&art.images.get(d.entry.path);if(!im)continue;const [dx,dy,dw,dh]=visualRect(d.w*size,d.h*size,d.entry.layout);if(cull&&!cull.seenRect(d.x+dx/size-.05,d.y+dy/size-.05,dw/size+.1,dh/size+.1)){culledStatic++;continue;}depth.push({id:d.id,kind:"set-dressing",depth:d.y+d.h-.06,priority:1,draw:()=>ctx.drawImage(im,sx(d.x)+dx,sy(d.y)+dy,dw,dh)});}
 for(const o of objects){
  if(staticOnly&&o.type==="actor_marker")continue;
  const g=o.geometry,x=g.x,y=g.y,ow=g.w||1,oh=g.h||1;if(x+ow<l-3||x>r+3||y+oh<t-4||y>b+4)continue;
  depth.push({id:o.id,kind:o.type==="tree"?"tree":"prologue-prop",depth:y+oh,priority:1,draw:()=>{
   if(["tree","bush","log"].includes(o.type)){if(!paintNatureReplacement(ctx,art?.nature,o,sx(x),sy(y),size)){ctx.fillStyle="#37483d";ctx.fillRect(sx(x),sy(y),ow*size,oh*size);}return;}
   const entry=art?.props?.props.get(o.id),image=entry&&art.images.get(entry.path);if(image){const [dx,dy,dw,dh]=visualRect(ow*size,oh*size,entry.layout);ctx.drawImage(image,sx(x)+dx,sy(y)+dy,dw,dh);return;}
   if(o.type==="actor_marker"&&drawActor?.(o,sx(x+.5),sy(y+.5),size))return;
   ctx.save();ctx.translate(sx(x),sy(y));ctx.scale(size,size);
   // A small diagnostic marker only: missing artwork is not a second asset library.
   ctx.fillStyle=o.storyRole==="hostile"?"#a16a4e":o.storyRole==="ally"?"#d0b779":"#8a9585";ctx.fillRect(ow*.33,oh*.33,ow*.34,oh*.34);
   ctx.restore();}});
 }
 if(size>=8&&fires.length)depth.push({id:"prologue-fx",kind:"atmosphere",depth:scene.height+100,priority:3,draw:()=>{for(const o of fires)drawCampAtmosphere(ctx,sx(o.geometry.x+.5),sy(o.geometry.y+.5),size,time,o.id);}});
 return {...stats,culledStatic,fires:size>=8?fires.length:0,lod:"detail",overviewBlits:0};
}

 // Build once per loaded artwork. The world raster contains only static managed sprites.
 // NPC markers and hero remain dynamic, so movement never invalidates this cache.
export async function preparePrologueOverview(scene,art,options={}){
 const c=await bakeLandscape(scene,art,options);if(!c)return null;
 const ctx=c.getContext("2d"),depth=[],size=OVERVIEW_PIXELS;
 drawDetailed(ctx,scene,scene.width/2,scene.height/2,c.width,c.height,size,0,scene.width-1,0,scene.height-1,depth,art,null,0,true);
 depth.sort((a,b)=>a.depth-b.depth||(a.priority||0)-(b.priority||0)||String(a.id).localeCompare(String(b.id)));
 let start=performance.now();const yieldWork=options.yieldWork||(()=>new Promise(r=>setTimeout(r,0)));
 for(const item of depth){item.draw();if(performance.now()-start>=(options.budgetMs??7)){await yieldWork();start=performance.now();}}
 return c;
}
export function drawPrologue(ctx,scene,cx,cy,w,h,size,l,r,t,b,depth,art,drawActor=null,time=0,resolveActor=o=>o,extraActors=[],fog=null,{liveActors=false}={}){
 const cull=fogCull(fog);
 if(landscapeLOD(size,l,r,t,b,cull)==="detail")return drawDetailed(ctx,scene,cx,cy,w,h,size,l,r,t,b,depth,art,drawActor,time,false,resolveActor,extraActors,fogCull(fog));
 const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;
 let overviewBlits=0;
 if(art?.overview){ctx.fillStyle="#17231f";ctx.fillRect(0,0,w,h);ctx.drawImage(art.overview,sx(0),sy(0),scene.width*size,scene.height*size);overviewBlits=1;}
 else drawFallbackLandscape(ctx,scene,cx,cy,w,h,size,l,r,t,b);
 // No CTL animation requests or per-tree sorting at this distance.
 for(const raw of [...uniqueObjects(scene),...extraActors]){if(raw.type!=="actor_marker")continue;const o=resolveActor(raw);if(!o)continue;const {x,y}=o.geometry;if(!knownProp(fogCull(fog),art,o)||x<l||x>r||y<t||y>b)continue;const marker=()=>{const radius=Math.max(1.5,Math.min(3.2,size*.18));ctx.fillStyle=o.storyRole==="hostile"?"#b87954":o.storyRole==="ally"?"#e6c77e":"#c3cabe";ctx.beginPath();ctx.arc(sx(x+.5),sy(y+.5),radius,0,Math.PI*2);ctx.fill();};if(liveActors&&size>=10){depth.push({id:o.id,kind:"actor",depth:y+1,priority:1,draw:()=>{if(!drawActor?.(o,sx(x+.5),sy(y+.5),size))marker();}});}else marker();}
 return {chunks:0,cacheSize:landscapeCacheSize(art),water:0,fires:0,overview:true,lod:"overview",overviewBlits};
}
