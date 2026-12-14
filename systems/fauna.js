import {FAUNA_MAP,FAUNA_SPECIES,FAUNA_SPAWNS} from "../assets/catalogs/fauna/fauna-catalog.js?v=1.0.0";
import {normalizeInventory} from "./inventory.js?v=1.2.0";
export const FAUNA_KEY="fauna:prologue_001:v1";
const dirs=[[0,-1,"north"],[1,0,"east"],[0,1,"south"],[-1,0,"west"]];
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const valid=(scene,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<scene.width&&y<scene.height;
function open(scene,x,y){return valid(scene,x,y)&&!scene.blocked(x,y)&&!scene.objects?.has(y*scene.width+x)&&!scene.portals?.has(y*scene.width+x);}
const at=(scene,x,y)=>scene.tile?.(x,y)??"grass";
const height=(scene,x,y)=>scene.elevation?.[y*scene.width+x]??0;
const active=(state,scene)=>state?.player?.map===FAUNA_MAP&&state.player.floor===0&&scene?.id===FAUNA_MAP;
const prepared=new WeakSet();
function findHome(scene,spec,used,player){
 const profile=FAUNA_SPECIES[spec.species];let best=null;
 for(let r=0;r<=24;r++){
  for(let dy=-r;dy<=r;dy++){const dx=r-Math.abs(dy);for(const off of dx?[dx,-dx]:[0]){
   const x=spec.x+off,y=spec.y+dy,k=y*scene.width+x;if(!open(scene,x,y)||used.has(k)||!profile.habitats.includes(at(scene,x,y))||distance({x,y},player)<5)continue;
   best={x,y};break;
  }if(best)break;}if(best)break;
 }return best;
}
function makeActor(spec,home){const p=FAUNA_SPECIES[spec.species];return {id:spec.id,species:spec.species,x:home.x,y:home.y,homeX:home.x,homeY:home.y,hp:p.hp,direction:"south",mode:"idle",cooldown:0,turn:0,loot:normalizeInventory(p.loot.map(v=>({...v,origin:spec.id,owner:null,legal:"unknown"})))};}
// Lazy campaign-local initialization, never refresh a dead animal or reroll its resources.
export function ensureFauna(state,scene){
 if(!active(state,scene))return null;
 state.objects||={};const old=state.objects[FAUNA_KEY];if(old&&prepared.has(old))return old;
 const saved=old?.version===1&&Array.isArray(old.actors)?old.actors:null,used=new Set(),actors=[];
 for(const spec of FAUNA_SPAWNS){
  const row=saved?.find(a=>a?.id===spec.id),profile=FAUNA_SPECIES[spec.species];if(saved&&!row)continue;
  const home=row&&open(scene,row.homeX,row.homeY)&&profile.habitats.includes(at(scene,row.homeX,row.homeY))?{x:row.homeX,y:row.homeY}:findHome(scene,spec,used,state.player);if(!home)continue;
  const a=makeActor(spec,home);
  if(row){a.hp=Number.isFinite(row.hp)?Math.max(0,Math.min(profile.hp,row.hp)):profile.hp;
   if(open(scene,row.x,row.y)&&profile.habitats.includes(at(scene,row.x,row.y))&&!used.has(row.y*scene.width+row.x)){a.x=row.x;a.y=row.y;}
   else if(used.has(a.y*scene.width+a.x)){const q=findHome(scene,spec,used,state.player);if(!q)continue;Object.assign(a,q);}
   a.direction=dirs.some(d=>d[2]===row.direction)?row.direction:"south";
   a.mode=a.hp===0?"dead":["idle","walk","flee","flight"].includes(row.mode)?row.mode:"idle";
   if(Number.isInteger(row.alarmTicks)&&row.alarmTicks>0&&a.hp>0)a.alarmTicks=Math.min(12,row.alarmTicks);
   a.cooldown=Number.isInteger(row.cooldown)?Math.max(0,Math.min(16,row.cooldown)):0;a.turn=Number.isInteger(row.turn)?Math.max(0,Math.min(1000000,row.turn)):0;
   if(Array.isArray(row.loot))a.loot=normalizeInventory(a.loot.flatMap(v=>{const r=row.loot.find(r=>r?.itemId===v.itemId);return Number.isSafeInteger(r?.quantity)&&r.quantity>0?[{...v,uid:r.uid??v.uid,quantity:Math.min(v.quantity,r.quantity)}]:[];}));
  }
  used.add(a.y*scene.width+a.x);actors.push(a);
 }
 const record={version:1,actors};state.objects[FAUNA_KEY]=record;prepared.add(record);return record;
}
export function faunaActors(state){if(state?.player?.map!==FAUNA_MAP||state.player.floor!==0)return [];const row=state.objects?.[FAUNA_KEY];return row&&prepared.has(row)&&Array.isArray(row.actors)?row.actors:[];}
export function hitFauna(a,damage){
 if(!a||a.hp<=0||!Number.isFinite(damage)||damage<=0)return 0;
 const before=a.hp;a.hp=Math.max(0,Math.round((a.hp-damage)*100)/100);a.mode=a.hp===0?"dead":a.species==="raven"?"flight":"flee";a.cooldown=0;a.hurtTicks=a.hp>0?2:0;if(a.hp===0)a.deathTicks=4;a.alarmTicks=a.hp>0?12:0;return before-a.hp;
}
export function stepFauna(state,scene){
 if(!active(state,scene)||state.paused)return false;
 const before=state.objects?.[FAUNA_KEY],record=ensureFauna(state,scene);if(!record)return false;
 const p=state.player,actors=record.actors;let changed=record!==before;
 // Update only animals near the active hero; no hidden simulation during offline/pause.
 for(const a of actors){if(a.hp<=0){if(a.deathTicks>0){a.deathTicks--;changed=true;if(!a.deathTicks)delete a.deathTicks;}continue;}if(distance(a,p)>24)continue;if(a.hurtTicks>0){a.hurtTicks--;changed=true;}
  const def=FAUNA_SPECIES[a.species],threats=[p,...Object.values(state.encounter?.actors||{}).filter(v=>v.vitals?.hp>0&&v.map===FAUNA_MAP&&v.floor===0)],near=threats.reduce((best,t)=>distance(a,t)<distance(a,best)?t:best,p),flee=distance(a,near)<=def.alert||a.alarmTicks>0,mode=flee?(a.species==="raven"?"flight":"flee"):"idle";
  if(a.alarmTicks>0){a.alarmTicks--;if(!a.alarmTicks)delete a.alarmTicks;}
  if(flee&&a.mode!==mode){a.mode=mode;a.cooldown=0;changed=true;}
  if(a.cooldown>0){a.cooldown--;if(!flee&&a.mode!=="idle"){a.mode="idle";changed=true;}continue;}
  const options=dirs.map(([dx,dy,direction])=>({x:a.x+dx,y:a.y+dy,direction})).filter(q=>open(scene,q.x,q.y)&&def.habitats.includes(at(scene,q.x,q.y))&&Math.abs(height(scene,q.x,q.y)-height(scene,a.x,a.y))<=1&&distance(q,{x:a.homeX,y:a.homeY})<=def.homeRadius&&!threats.some(t=>t.x===q.x&&t.y===q.y)&&!actors.some(b=>b!==a&&b.hp>0&&b.x===q.x&&b.y===q.y));
  a.turn=(a.turn+1)%1000000;let q=null;
  if(flee){q=options.sort((x,y)=>distance(y,near)-distance(x,near)).find(v=>distance(v,near)>distance(a,near));}
  else if(a.turn%3!==0&&options.length)q=options[(a.turn+FAUNA_SPAWNS.findIndex(v=>v.id===a.id))%options.length];
  const next=q?(flee?mode:"walk"):flee?mode:"idle";if(next!==a.mode)changed=true;a.mode=next;
  if(q){Object.assign(a,q);changed=true;}
  a.cooldown=flee?def.fleeTicks-1:def.calmTicks;
 }
 return changed;
}
