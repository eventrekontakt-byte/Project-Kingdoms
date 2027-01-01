// RRS: resolve the physical station, then check current claims. Permissions,
// resource costs and skill requirements remain in each action's own system.
// Sources are runtime-only; no second NPC ledger and no serialized callbacks.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
const sources=new WeakMap(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function setStationActors(state,source){if(typeof source==="function")sources.set(state,source);else sources.delete(state);}
const active=a=>a&&!a.escaped&&!a.departed&&(a.vitals?.hp??1)>0;
const same=(a,b)=>a?.map===b?.map&&(a.floor??0)===(b.floor??0)&&a.x===b.x&&a.y===b.y;
const targetFor=a=>a.phase==="sleep"?[a.bed,a.bedFurniture]:a.phase==="rest"?[a.seat,a.seatFurniture]:["breakfast","lunch","supper"].includes(a.phase)?[a.phase==="lunch"?a.breakSpot:a.table,a.mealFurniture]:a.phase==="work"?[a.job,null]:a.phase==="errand"?[a.errand,null]:a.phase==="supply"?[a.supplyTarget,null]:[];
const nearest=(g,p)=>({x:Math.max(g.x,Math.min(p.x,g.x+g.w-1)),y:Math.max(g.y,Math.min(p.y,g.y+g.h-1))});
// A station owns its approach and, for furniture, the actual seat cell.
export function stationResourceKeys(o,st){
 const at=st.approach,keys=[st.id,"approach:"+at.x+","+at.y];
 if(["sit","sleep","rest"].includes(st.action)&&o.geometry?.type==="rect"){
  const p=nearest(o.geometry,at);keys.push("seat:"+o.id+":"+p.x+","+p.y);
 }
 return keys;
}
function matchesPose(pose,o,st,scene){
 if(!pose||pose.map!==scene.id||pose.objectId!==o.id)return false;
 if(pose.stationId===st.id||pose.clip==="sleep"&&(o.stations||[]).filter(s=>s.action==="sleep").length===1)return true;
 if(o.geometry?.type!=="rect"||!Number.isFinite(pose.x)||!Number.isFinite(pose.y))return false;
 const cell=nearest(o.geometry,st.approach);return Math.floor(pose.x)===cell.x&&Math.floor(pose.y)===cell.y;
}
// Production workers retain their street anchor separately; their physical
// claim belongs to the interior MFS scene and is derived from the live job.
function workMatches(a,scene,o,st){
 const w=a.work;
 if(!w||a.danger||w.target?.map!==scene.id||!["enter","perform"].includes(w.phase))return false;
 const keys=stationResourceKeys(o,st);
 return Array.isArray(w.resourceKeys)?w.resourceKeys.some(k=>keys.includes(k)):w.station===st.id;
}
const routineMatches=(a,scene,st,phase)=>a.map===scene.id&&a.routine?.stationId===st.id&&a.routine.phase===phase;
export function stationClaim(state,scene,o,st){
 const actors=new Set([...(state.npcs||[]),...Object.values(state.encounter?.actors||{}),...(sources.get(state)?.()||[])]);
 const at={...st.approach,map:scene.id,floor:0};
 for(const a of actors){if(!active(a))continue;
  if(same(a,at)||matchesPose(a.furniturePose,o,st,scene)||routineMatches(a,scene,st,"perform")||workMatches(a,scene,o,st)&&a.work.phase==="perform")return {status:"occupied",actorId:a.id};
 }
 // A permanent migrant has an authored bed, even while working elsewhere.
 // This is a household assignment, not a fictional second physical occupant.
 for(const a of actors){if(active(a)&&a.settlement&&st.action==="sleep"&&a.home?.id===scene.id&&a.home.bed===o.id)return {status:"reserved",actorId:a.id};}
 for(const a of actors){if(!active(a)||a.waiting)continue;
  const [target,pose]=targetFor(a);
  if(target?.map===pose?.map&&matchesPose(pose,o,st,scene)||same(target,at)||routineMatches(a,scene,st,"travel")||workMatches(a,scene,o,st)&&a.work.phase==="enter")return {status:"reserved",actorId:a.id};
 }
 return {status:"free"};
}
export function stationAccess(state,object,action,scene=mfsScene(state?.player?.map),stationId=null){
 const p=state?.player,fail=(status,message)=>({ok:false,status,message});
 if(!p||!scene||scene.id!==p.map||p.floor!==0||state.paused||state.worldMode||state.cityTask||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("unavailable","Nie można teraz korzystać ze stanowiska.");
 if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=scene.width||p.y>=scene.height||scene.blocked(p.x,p.y)||scene.portals?.has(p.y*scene.width+p.x))return fail("unavailable","Podejdź do właściwego stanowiska.");
 const door=scene.doors?.get(p.y*scene.width+p.x);if(door&&(state.doors?.[door.id]||door.initial)!=="open")return fail("unavailable","Przejście jest zamknięte.");
 const o=scene.records.get(object?.id);
 if(!o||!dirs.some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<scene.width&&y<scene.height&&scene.objects.get(y*scene.width+x)?.id===o.id;}))return fail("unavailable","Podejdź do właściwego stanowiska.");
 const candidates=(o.stations||[]).filter(s=>(Array.isArray(action)?action.includes(s.action):s.action===action)&&(!stationId||stationId===s.id)&&Number.isSafeInteger(s.capacity)&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y);
 let conflict=null;for(const st of candidates){const claim=stationClaim(state,scene,o,st);if(claim.status==="free")return {ok:true,status:"free",o,st};conflict=claim;}
 return conflict?{...conflict,ok:false,message:conflict.status==="occupied"?"Stanowisko jest zajęte.":"Stanowisko jest zarezerwowane przez inną postać."}:fail("unavailable","Podejdź do właściwego stanowiska.");
}
