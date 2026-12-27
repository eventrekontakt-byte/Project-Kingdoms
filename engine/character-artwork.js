import {heroArtwork} from "../systems/hero.js?v=1.2.0";
import {readOverrides} from "./asset-overrides.js?v=0.3.50";
import {mergeCtl} from "../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
// CTL runtime: bounded, lazy decoded clip cache. Appearance is visual only.
import {renderAnimationFrame,splitBody} from "../assets/catalogs/characters/animation-art.mjs?v=1.3.10";
const directions={up:"north",down:"south",left:"west",right:"east",north:"north",south:"south",east:"east",west:"west"};
const hash=s=>Array.from(String(s)).reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,7);
export const facingFromStep=(dx,dy,fallback="south")=>dx>0?"east":dx<0?"west":dy>0?"south":dy<0?"north":fallback;
export function actorAppearance(actor,player=false){
 // Provisional human visuals, never infer a mechanical race or profession from artwork.
 if(player)return heroArtwork(actor?.hero)||{bodyId:"ctl.body.human.balanced",preset:"traveler",palette:"blue",player:true};
 // Explicit individual CTL selection, like a hero, overrides generic role presets.
 if(actor?.visualProfile?.appearance)return actor.visualProfile.appearance;
 const role=actor.role||"",seed=hash(actor.id||actor.name||"resident");
 const preset=/straż/i.test(role)?"guard":/kupiec|zielark|posłaniec/i.test(role)?"merchant":/kowal|piekarz|rzemieśln|karczm/i.test(role)?"craftsman":/bibliotek|urzęd|kapłan/i.test(role)?"scholar":"villager";
 return {bodyId:"ctl.body.human."+["slender","balanced","broad"][seed%3],preset,palette:["forest","earth","burgundy","blue"][seed%4],player:false};
}
export function frameIndex(clip,now,phase=0){const frame=Math.floor(Math.max(0,now+phase)*clip.fps/1000);return clip.loop===false?Math.min(clip.frames-1,frame):frame%clip.frames;}
export function actorRect(body,sx,sy,tile){
 const factor=tile/32,W=body.canvas.w*factor,H=body.canvas.h*factor;
 return [sx-body.anchor.x*factor,sy+tile*.38-body.anchor.y*factor,W,H];
}
export function depthOrder(items){return items.sort((a,b)=>a.depth-b.depth||(a.priority||0)-(b.priority||0)||String(a.id).localeCompare(String(b.id)));}
const browserImage=svg=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("CTL frame decode"));im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);});
export function createCharacterArtwork({base,fetcher=fetch,loadImage=browserImage,onReady=()=>{},limit=48,parallel=2,queueLimit=16}){
 let lib=null,status="loading",working=0,clock=0;const cache=new Map(),sources=new Map(),queue=[];
 const ready=(async()=>{try{const r=await fetcher(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!r.ok)throw Error("CTL unavailable");const data=await r.json();if(!Array.isArray(data.entries)||!data.animationCatalog?.clips||!data.overlayCatalog?.presets)throw Error("CTL invalid");lib=mergeCtl(data,await readOverrides(base,fetcher));status="ready";}catch{status="fallback";}onReady();})();
 const getSource=path=>{if(!sources.has(path))sources.set(path,Promise.resolve().then(async()=>{const r=await fetcher(new URL(path,base));if(!r.ok)throw Error(path);const source=await r.text();return {source,parts:splitBody(source)};}));return sources.get(path);};
 const key=(a,d,c)=>[a.bodyId,a.preset,a.palette,JSON.stringify(a.selection||{}),JSON.stringify(a.gearOverlay||{}),JSON.stringify(a.held??null),d,c].join("|");
 function evict(){while(cache.size>limit){const candidates=[...cache.entries()].filter(([,e])=>e.state==="ready"||e.state==="failed").sort((a,b)=>Number(a[1].a.player)-Number(b[1].a.player)||a[1].used-b[1].used);if(!candidates.length)break;cache.delete(candidates[0][0]);}}
 function pump(){while(working<parallel&&queue.length){const e=queue.shift();working++;e.state="loading";
  (async()=>{try{
   const body=lib.entries.find(b=>b.id===e.a.bodyId),clip=lib.animationCatalog.clips.find(c=>c.id===e.clip),preset=lib.overlayCatalog.presets.find(p=>p.id===e.a.preset);
   if(!body||!clip||!body.directions[e.direction])throw Error("CTL rig missing");
   const {source,parts}=await getSource(body.directions[e.direction]);
   const frames=await Promise.all(Array.from({length:clip.frames},(_,i)=>loadImage(renderAnimationFrame(lib,body,e.direction,source,{...(e.a.selection||preset?.selection||{}),...e.a.gearOverlay},e.a.palette,clip.id,i,parts,e.a.held??null))));
   if(frames.some(f=>!f))throw Error("CTL frame missing");
   e.body=body;e.frames=frames;e.spec=clip;e.state="ready";
  }catch{e.state="failed";}finally{e.finish(e.state==="ready");working--;evict();onReady();pump();}})();
 }}
 function request(a,d,clip){const k=key(a,d,clip);let e=cache.get(k);if(e){e.used=++clock;return e;}
  if(cache.size>=limit){const victim=[...cache.entries()].filter(([,v])=>!v.a.player&&(v.state==="ready"||v.state==="failed")).sort((a,b)=>a[1].used-b[1].used)[0]||[...cache.entries()].filter(([,v])=>v.state==="ready"||v.state==="failed").sort((a,b)=>a[1].used-b[1].used)[0];if(victim)cache.delete(victim[0]);else return null;}
  if(queue.length>=queueLimit&&!a.player)return null;
  if(queue.length>=queueLimit){const i=queue.findLastIndex(e=>!e.a.player);if(i<0)return null;const [dropped]=queue.splice(i,1);cache.delete(dropped.key);dropped.finish(false);}
  e={key:k,a,direction:d,clip,state:"queued",used:++clock};e.done=new Promise(resolve=>{e.finish=resolve;});cache.set(k,e);a.player?queue.unshift(e):queue.push(e);pump();evict();return e;
 }
 function draw(c,a,d,walking,sx,sy,tile,now,phase=0,pose=null){
  if(!lib||tile<10)return null;d=directions[d]||"south";const clip=pose&&lib.animationCatalog.clips.some(c=>c.id===pose)?pose:walking?"walk":"idle";
  const wanted=request(a,d,clip);
  let entry=wanted?.state==="ready"?wanted:pose&&pose!=="combat"&&pose!=="run"?null:[walking?"idle":"walk","idle","walk"].map(clip=>cache.get(key(a,d,clip))).find(e=>e?.state==="ready");
  // Retain a ready frame of the same hero while the requested direction decodes.
  if(entry?.state!=="ready"&&(!pose||pose==="combat"||pose==="run")){for(const dir of [d,"south","north","east","west"]){entry=["idle","walk"].map(clip=>cache.get(key(a,dir,clip))).find(e=>e?.state==="ready");if(entry)break;}}
  if(entry?.state!=="ready"&&a.player&&a.held&&(a.held.main||a.held.off)){const empty={...a,held:{main:null,off:null}};for(const dir of [d,"south","north","east","west"]){entry=["idle","walk"].map(clip=>cache.get(key(empty,dir,clip))).find(e=>e?.state==="ready");if(entry)break;}if(!entry)request(empty,d,"idle");}
  if(entry?.state!=="ready")return null;
  const i=frameIndex(entry.spec,now,phase);c.drawImage(entry.frames[i],...actorRect(entry.body,sx,sy,tile));entry.used=++clock;
  return {clip:entry.clip,frame:i,direction:entry.direction,body:entry.body.id,held:entry.a.held??null,gear:entry.a.gearOverlay??null};
 }
 function warm(a,d,walking,tile){if(lib&&tile>=10)request(a,directions[d]||"south",walking?"walk":"idle");}
 async function prepareFrame(a,d="south",clip="idle"){await ready;if(!lib)return false;const e=request(a,d,clip);return e?e.done:false;}
 async function preparePlayer(a){await ready;if(!lib)return false;const entries=[];for(const dir of ["south","north","east","west"])for(const clip of ["idle","walk"]){const e=request(a,dir,clip);entries.push(e?e.done:Promise.resolve(false));}return (await Promise.all(entries)).every(Boolean);}
 // One static front-facing CTL thumbnail, reusing the normal bounded cache.
 async function drawPortrait(canvas,a,valid=()=>true){
  await ready;if(!lib||!valid())return false;
  const entry=request(a,"south","idle");if(!entry||!await entry.done||!valid())return false;
  const im=entry.frames[0];if(!im)return false;
  const ctx=canvas.getContext("2d");if(!ctx)return false;
  const w=canvas.width,h=canvas.height,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  if(!iw||!ih)return false;
  ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
  // Crop the upper body, not a separately invented portrait. Preserve aspect ratio.
  const cropW=iw*.72,cropH=ih*.76,scale=Math.min(w/cropW,h/cropH);
  ctx.drawImage(im,(iw-cropW)/2,0,cropW,cropH,(w-cropW*scale)/2,(h-cropH*scale)/2,cropW*scale,cropH*scale);
  entry.used=++clock;return true;
 }
 return {ready,draw,warm,preparePlayer,prepareFrame,drawPortrait,status:()=>status,stats:()=>({cache:cache.size,queued:queue.length,working,ready:[...cache.values()].filter(e=>e.state==="ready").length})};
}
