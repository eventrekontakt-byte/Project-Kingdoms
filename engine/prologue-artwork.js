// MAP-START-001 R3: shared managed catalogs; geometry unchanged.
import {prepareNature,paintNatureReplacement} from "./nature-artwork.js?v=0.3.63";
import {readOverrides,mergeCatalog,chooseVariant,validSprite,visualRect} from "./asset-overrides.js?v=0.3.50";
const PROP_IDS={crate:"ftl.crate.v1",barrel:"ftl.barrel.v1",chest:"ftl.chest.v2"};
// MFS stores a distinct object record at every occupied cell. Deduplicate by stable object ID.
const uniqueObjects=scene=>[...new Map([...scene.objects.values()].map(o=>[o.id,o])).values()];
export function planPrologueProps(bundle,catalogs){
 const scene=bundle.scenes.get(bundle.manifest.mapId),props=new Map(),needed=new Set();
 function resolve(lib,id,requested){const e=catalogs[lib]?.entries?.find(e=>e.id===id);if(!e)return null;const v=chooseVariant(lib,e,requested);if(!v||!validSprite(v.sprite))return null;needed.add(v.sprite);return {id,lib,path:v.sprite,layout:e.visualLayout};}
 for(const o of uniqueObjects(scene)){const id=PROP_IDS[o.type];if(id){const e=resolve("FTL",id,"plain");if(e)props.set(o.id,e);}}
 const bridge=resolve("ATL","atl.wood.pine","v1");return {props,bridge,needed};
}
function browserImage(url){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=url;});}
export async function preparePrologueArtwork(bundle,{base,fetcher=fetch,loadImage=browserImage}){
 const paths={FTL:"furniture/FTL_1.0.json",ATL:"architecture/ATL_1.0.json"};
 const naturePromise=prepareNature(bundle,{base,fetcher,loadImage});let props=null,images=new Map();
 try{const overrides=await readOverrides(base,fetcher);const catalogs=Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([lib,p])=>{const r=await fetcher(new URL("assets/catalogs/"+p,base));if(!r.ok)throw Error(lib);return [lib,mergeCatalog(lib,await r.json(),overrides)];})));props=planPrologueProps(bundle,catalogs);await Promise.all([...props.needed].map(async p=>{try{const im=await loadImage(new URL(p,base).href);if(im)images.set(p,im);}catch{}}));}catch{}
 const nature=await naturePromise,expectedProps=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>Object.hasOwn(PROP_IDS,o.type)).length,loadedProps=props?[...props.props.values()].filter(e=>images.has(e.path)).length:0;
 const bridgeReady=!!(props?.bridge&&images.has(props.bridge.path)),expectedNature=uniqueObjects(bundle.scenes.get(bundle.manifest.mapId)).filter(o=>["tree","bush","log"].includes(o.type)).length;
 const status=nature.status==="ready"&&nature.existing===expectedNature&&nature.missing===0&&loadedProps===expectedProps&&bridgeReady?"ready":nature.status==="ready"?"partial":"fallback";
 return {nature,props,images,status,loadedProps,expectedProps,bridgeReady};
}
const hash=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0);
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
export function drawPrologue(ctx,scene,cx,cy,w,h,size,l,r,t,b,depth,art){
 const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;
 const bridge=(x,y)=>x>=43&&x<58&&y>=55&&y<61;
 ctx.fillStyle="#151f24";ctx.fillRect(0,0,w,h);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const tile=scene.tile(x,y),n=hash(x,y),a=sx(x),z=sy(y),colors=tile==="wall"?["#68706a","#58615d","#747a70"]:tile==="water"?["#355e70","#3e6e7c","#436f79"]:tile==="road"?["#a38c65","#aa9571","#b09b77"]:tile==="forest-floor"?["#40513a","#46583e","#394b35"]:["#596b47","#61734b","#566743"];
  ctx.fillStyle=bridge(x,y)?"#98734d":colors[n%3];ctx.fillRect(Math.floor(a),Math.floor(z),Math.ceil(size)+1,Math.ceil(size)+1);
  if(size<7)continue;
  if(bridge(x,y)){const im=art?.props?.bridge&&art.images.get(art.props.bridge.path);if(im)ctx.drawImage(im,a,z,size,size);else{ctx.fillStyle="#7d664c";ctx.fillRect(a,z,size,size);}}
  else if(tile==="wall"){ctx.strokeStyle="#414b46";ctx.lineWidth=Math.max(.6,size*.055);ctx.beginPath();ctx.moveTo(a,z+size*.4);ctx.lineTo(a+size*.46,z+size*.2);ctx.lineTo(a+size,z+size*.65);ctx.stroke();if(scene.tile(x,y+1)!=="wall"){ctx.fillStyle="#303c38";ctx.fillRect(a,z+size*.75,size,size*.25);}}
  else if(tile==="water"){ctx.strokeStyle="#88a8ac66";ctx.lineWidth=Math.max(.5,size*.035);ctx.beginPath();ctx.moveTo(a+size*.13,z+size*.35);ctx.lineTo(a+size*.68,z+size*.48);ctx.stroke();}
  // Ground vegetation comes exclusively from NTL. No procedural grass strokes.
 }
 for(const e of art?.nature?.plan?.instances||[]){if(e.kind==="existing"||e.x+e.w<l-3||e.x>r+3||e.y+e.h<t-3||e.y>b+3)continue;const im=art.nature.images.get(e.path);if(!im)continue;const dw=e.drawTilesW*size,dh=e.drawTilesH*size;ctx.drawImage(im,sx(e.x+e.w*.5)-dw*e.anchorX,sy(e.y+e.h)-dh*e.anchorY,dw,dh);}
 for(const o of uniqueObjects(scene)){
  const g=o.geometry,x=g.x,y=g.y,ow=g.w||1,oh=g.h||1;if(x+ow<l-3||x>r+3||y+oh<t-4||y>b+4)continue;
  depth.push({id:o.id,kind:o.type==="tree"?"tree":"prologue-prop",depth:y+oh,priority:1,draw:()=>{
   if(["tree","bush","log"].includes(o.type)){if(!paintNatureReplacement(ctx,art?.nature,o,sx(x),sy(y),size)){ctx.fillStyle="#37483d";ctx.fillRect(sx(x),sy(y),ow*size,oh*size);}return;}
   const entry=art?.props?.props.get(o.id),image=entry&&art.images.get(entry.path);if(image){const [dx,dy,dw,dh]=visualRect(ow*size,oh*size,entry.layout);ctx.drawImage(image,sx(x)+dx,sy(y)+dy,dw,dh);return;}
   ctx.save();ctx.translate(sx(x),sy(y));ctx.scale(size,size);
   ellipse(ctx,ow/2,oh*.85,ow*.55,.2,"#17241f66");
   if(o.type==="campfire"){ellipse(ctx,.5,.55,.49,.4,"#5a5141");ellipse(ctx,.5,.55,.3,.28,"#a84f29");ellipse(ctx,.5,.43,.18,.27,"#f5b54d");ellipse(ctx,.52,.52,.09,.13,"#fff0a0");}
   else if(o.type==="wagon"){ctx.fillStyle="#493829";ctx.fillRect(.08,.15,ow-.16,oh-.3);ctx.fillStyle="#98714a";ctx.fillRect(.25,.32,ow-.5,oh-.64);ctx.strokeStyle="#4a3728";ctx.lineWidth=.09;for(let j=.6;j<oh-.3;j+=.55){ctx.beginPath();ctx.moveTo(.25,j);ctx.lineTo(ow-.25,j+.13);ctx.stroke();}for(const [a,b] of [[.06,1],[ow-.06,1],[.06,oh-1],[ow-.06,oh-1]])ellipse(ctx,a,b,.24,.46,"#342c25");ctx.strokeStyle="#44372c";ctx.lineWidth=.16;ctx.beginPath();ctx.moveTo(.3,.4);ctx.lineTo(ow-.2,oh-.3);ctx.stroke();}
   else if(o.type==="tent"){ctx.fillStyle="#594a3b";ctx.fillRect(.05,.1,ow-.1,oh-.2);ctx.fillStyle="#9f906a";ctx.beginPath();ctx.moveTo(.05,oh-.1);ctx.lineTo(ow/2,.08);ctx.lineTo(ow-.05,oh-.1);ctx.closePath();ctx.fill();ctx.fillStyle="#3c372a";ctx.beginPath();ctx.moveTo(ow*.33,oh-.1);ctx.lineTo(ow*.5,oh*.48);ctx.lineTo(ow*.67,oh-.1);ctx.fill();}
   else if(o.type==="cage"){ctx.fillStyle="#453c2c";ctx.fillRect(0,0,ow,oh);ctx.fillStyle="#746047";ctx.fillRect(.12,.12,ow-.24,oh-.24);ctx.strokeStyle="#3a3025";ctx.lineWidth=.1;for(let a=.2;a<ow;a+=.3){ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(a,oh);ctx.stroke();}ctx.strokeRect(.05,.05,ow-.1,oh-.1);}
   else if(o.type==="actor_marker"){const col=o.storyRole==="hostile"?"#b76a4b":o.storyRole==="ally"?"#d5bb78":"#a9b5b5";ellipse(ctx,.5,.67,.26,.27,col);ellipse(ctx,.5,.31,.16,.17,"#d4ba91");ctx.strokeStyle=col;ctx.lineWidth=.06;ctx.strokeRect(.17,.13,.66,.8);}
   else if(o.type==="corpse"){ctx.save();ctx.translate(.5,.5);ctx.rotate((hash(x,y)%3-1)*.65);ellipse(ctx,0,0,.19,.37,"#655f52");ellipse(ctx,0,-.35,.13,.14,"#a4937d");ctx.restore();}
   else if(o.type==="bedroll"){ctx.fillStyle="#6a6e57";ctx.fillRect(.1,.07,ow-.2,oh-.14);ctx.fillStyle="#b5ac8d";ctx.fillRect(.15,.13,ow-.3,.35);}
   else if(o.type==="horse"){ellipse(ctx,.48,oh*.52,.31,oh*.36,"#70543b");ellipse(ctx,.52,.18,.22,.23,"#49392c");ctx.fillStyle="#4e3b2a";ctx.fillRect(.28,oh*.76,.12,.32);ctx.fillRect(.64,oh*.76,.12,.32);}
   else if(o.type==="tracks"){ellipse(ctx,.33,.32,.11,.21,"#3d4533");ellipse(ctx,.66,.67,.11,.21,"#3d4533");}
   else {ctx.fillStyle="#795b38";ctx.fillRect(.12,.14,ow-.24,oh-.28);ctx.strokeStyle="#b89863";ctx.lineWidth=.07;ctx.strokeRect(.16,.18,ow-.32,oh-.36);ctx.beginPath();ctx.moveTo(.2,.25);ctx.lineTo(ow-.2,oh-.25);ctx.stroke();}
   ctx.restore();}});
 }
}
