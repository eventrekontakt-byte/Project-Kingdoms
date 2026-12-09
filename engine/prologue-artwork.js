// MAP-START-001 R3: shared managed catalogs; geometry unchanged.
import {prepareNature,paintNatureReplacement} from "./nature-artwork.js?v=0.3.65";
import {readOverrides,mergeCatalog,chooseVariant,validSprite,visualRect} from "./asset-overrides.js?v=0.3.50";
const PROP_IDS={crate:"ftl.crate.v1",barrel:"ftl.barrel.v1",chest:"ftl.chest.v2",campfire:"otl.outdoor_campfire.v1",wagon:"otl.outdoor_wagon.v1",tent:"otl.outdoor_tent.v1",cage:"otl.outdoor_cage.v1",bedroll:"otl.outdoor_bedroll.v1",horse:"otl.outdoor_horse.v1",corpse:"otl.outdoor_corpse.v1",tracks:"otl.outdoor_tracks.v1",debris:"otl.outdoor_debris.v1"};
function propId(o){return o.type==="corpse"&&/ork/i.test(o.name||"")?"otl.outdoor_corpse_orc.v1":PROP_IDS[o.type];}
// MFS stores a distinct object record at every occupied cell. Deduplicate by stable object ID.
const uniqueObjects=scene=>[...new Map([...scene.objects.values()].map(o=>[o.id,o])).values()];
export function planPrologueProps(bundle,catalogs){
 const scene=bundle.scenes.get(bundle.manifest.mapId),props=new Map(),needed=new Set();
 function resolve(lib,id,requested){const e=catalogs[lib]?.entries?.find(e=>e.id===id);if(!e)return null;const v=chooseVariant(lib,e,requested);if(!v||!validSprite(v.sprite))return null;needed.add(v.sprite);return {id,lib,path:v.sprite,layout:e.visualLayout};}
 for(const o of uniqueObjects(scene)){const id=propId(o);if(id){const e=resolve(id.startsWith("otl.")?"OTL":"FTL",id,o.id.endsWith("wreck2")||o.id.endsWith("tent2")?"artisan":"plain");if(e)props.set(o.id,e);}}
 const bridge=resolve("ATL","atl.wood.pine","v1");return {props,bridge,needed};
}
function browserImage(url){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=url;});}
export async function preparePrologueArtwork(bundle,{base,fetcher=fetch,loadImage=browserImage}){
 const paths={FTL:"furniture/FTL_1.0.json",ATL:"architecture/ATL_1.0.json",OTL:"objects/OTL_1.0.json"};
 const naturePromise=prepareNature(bundle,{base,fetcher,loadImage});let props=null,images=new Map();
 try{const overrides=await readOverrides(base,fetcher);const catalogs=Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([lib,p])=>{const r=await fetcher(new URL("assets/catalogs/"+p,base));if(!r.ok)throw Error(lib);return [lib,mergeCatalog(lib,await r.json(),overrides)];})));props=planPrologueProps(bundle,catalogs);await Promise.all([...props.needed].map(async p=>{try{const im=await loadImage(new URL(p,base).href);if(im)images.set(p,im);}catch{}}));}catch{}
 const nature=await naturePromise,expectedProps=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>Object.hasOwn(PROP_IDS,o.type)).length,loadedProps=props?[...props.props.values()].filter(e=>images.has(e.path)).length:0;
 const bridgeReady=!!(props?.bridge&&images.has(props.bridge.path)),expectedNature=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>["tree","bush","log"].includes(o.type)).length;
 const status=nature.status==="ready"&&nature.existing===expectedNature&&nature.missing===0&&loadedProps===expectedProps&&bridgeReady?"ready":nature.status==="ready"?"partial":"fallback";
 return {nature,props,images,status,loadedProps,expectedProps,bridgeReady};
}
const hash=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0);
function noise(x,y,step=9){const X=Math.floor(x/step),Y=Math.floor(y/step),u=x/step-X,v=y/step-Y,t=u*u*(3-2*u),s=v*v*(3-2*v),h=(a,b)=>hash(a,b)%1000/999;return (h(X,Y)*(1-t)+h(X+1,Y)*t)*(1-s)+(h(X,Y+1)*(1-t)+h(X+1,Y+1)*t)*s;}
const groundColors={wall:[74,82,75],water:[49,85,96],road:[155,135,101],"forest-floor":[57,74,47],meadow:[78,99,59],grass:[78,99,59],wood:[135,103,71]};
function groundColor(tile,x,y){const c=groundColors[tile]||groundColors.meadow,v=(noise(x,y)-.5)*24+(noise(x+25,y-16,3)-.5)*8;return "rgb("+c.map(a=>Math.round(a+v)).join(",")+")";}
function softEdge(c,a,z,size,dir,color){const x=dir===0?a+size:dir===1?a:a+size/2,y=dir===2?z+size:dir===3?z:z+size/2;const g=c.createLinearGradient(x,y,x+(dir===0?-1:dir===1?1:0)*size*.6,y+(dir===2?-1:dir===3?1:0)*size*.6);g.addColorStop(0,color);g.addColorStop(1,"#00000000");c.fillStyle=g;c.fillRect(a,z,size,size);}

function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
export function drawPrologue(ctx,scene,cx,cy,w,h,size,l,r,t,b,depth,art,drawActor=null){
 const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;
 const bridge=(x,y)=>x>=43&&x<58&&y>=55&&y<61;
 ctx.fillStyle="#151f24";ctx.fillRect(0,0,w,h);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const tile=scene.tile(x,y),a=sx(x),z=sy(y),isBridge=bridge(x,y);
  ctx.fillStyle=isBridge?"#98734d":groundColor(tile,x,y);ctx.fillRect(Math.floor(a),Math.floor(z),Math.ceil(size)+1,Math.ceil(size)+1);
  if(size<7)continue;
  if(isBridge){const im=art?.props?.bridge&&art.images.get(art.props.bridge.path);if(im)ctx.drawImage(im,a,z,size,size);continue;}
  if(typeof ctx.createLinearGradient==="function"&&tile!=="wall"&&tile!=="water")for(const [i,dx,dy] of [[0,1,0],[1,-1,0],[2,0,1],[3,0,-1]]){const next=scene.tile(x+dx,y+dy);if(next==="wall")softEdge(ctx,a,z,size,i,"#25302790");else if(next==="water")softEdge(ctx,a,z,size,i,"#313d2e90");else if(tile==="road"&&next!=="road")softEdge(ctx,a,z,size,i,"#62734755");else if(tile==="meadow"&&next==="forest-floor")softEdge(ctx,a,z,size,i,"#33472c60");}
  if(tile==="wall"){if(scene.tile(x,y+1)!=="wall"){ctx.fillStyle="#303b34";ctx.fillRect(a,z+size*.7,size,size*.3);}if(hash(x,y)%4===0){ctx.strokeStyle="#39463b88";ctx.lineWidth=Math.max(.6,size*.04);ctx.beginPath();ctx.moveTo(a,z+size*.25);ctx.lineTo(a+size*.6,z+size*.45);ctx.lineTo(a+size,z+size*.25);ctx.stroke();}}
  if(tile==="water"){const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>scene.tile(x+dx,y+dy)!=="water");ctx.fillStyle=edge?"#71968b35":"#31586b30";ctx.fillRect(a,z,size,size);if(hash(x,y)%3===0){ctx.strokeStyle="#a4c6bf55";ctx.lineWidth=Math.max(.5,size*.035);ctx.beginPath();ctx.moveTo(a+size*.15,z+size*.48);ctx.quadraticCurveTo(a+size*.5,z+size*.36,a+size*.86,z+size*.52);ctx.stroke();}}
  // Ground vegetation comes exclusively from NTL. No procedural grass strokes.
 }
 for(const e of art?.nature?.plan?.instances||[]){if(e.kind==="existing"||e.x+e.w<l-3||e.x>r+3||e.y+e.h<t-3||e.y>b+3)continue;const im=art.nature.images.get(e.path);if(!im)continue;const dw=e.drawTilesW*size,dh=e.drawTilesH*size,dx=sx(e.x+e.w*.5)-dw*e.anchorX,dy=sy(e.y+e.h)-dh*e.anchorY;const paint=()=>ctx.drawImage(im,dx,dy,dw,dh);if(e.kind==="detail"&&e.drawTilesH>1.05)depth.push({id:e.id,kind:"nature-detail",depth:e.y+.94,priority:1,draw:paint});else paint();}
 for(const o of uniqueObjects(scene)){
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
}
