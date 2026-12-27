import {awardCompanionXP} from "./party-progression.js?v=1.0.0";
// M11: support roles use the same persistent party, geometry and relationship data.
// No second actor runtime and no mutation during previews or map rendering.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {terrainBlocked} from "./tactical-grid.js?v=1.0.0";
import {traceShot} from "./ranged-combat.js?v=1.0.1";
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function partySupportCandidate(state,role,scene=mfsScene(state?.player?.map),qualifies=()=>true){
 const p=state?.player,e=state?.encounter;
 if(!p||!e||state.paused||state.worldMode||e.active||e.regional||p.vitals?.hp<=0||scene?.id!==p.map||!["scout","negotiator","specialist"].includes(role))return null;
 const range=role==="scout"?3:2;
 const candidates=(e.members||[]).map(id=>e.actors?.[id]).filter(a=>{
  const v=a?.vitals;
  return a&&v?.hp>0&&!a.escaped&&a.map===p.map&&a.floor===p.floor&&a.loyalty>=40&&v.morale>=35&&v.energy>=10&&Math.min(v.satiety,v.hydration,v.rest)>25&&!["panic","stun","knockdown"].some(k=>v.statusEffects?.[k])&&["assist","follow","guard"].includes(a.order)&&a.roles?.includes(role)&&qualifies(a)&&dist(a,p)>0&&dist(a,p)<=range&&traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)},p,a,[]).clear;
 });
 return candidates.sort((a,b)=>b.loyalty-a.loyalty||dist(a,p)-dist(b,p)||a.id.localeCompare(b.id))[0]||null;
}
export function partyScoutBonus(state,scene){return partySupportCandidate(state,"scout",scene)?2:0;}
export function partyNegotiationSupport(state,skill,scene){
 if(!["persuasion","rhetoric"].includes(skill))return null;
 const a=partySupportCandidate(state,"negotiator",scene);return a?{actorId:a.id,bonus:a.loyalty>=80?8:6}:null;
}
export function partyNegotiationBonus(state,skill,scene){return partyNegotiationSupport(state,skill,scene)?.bonus||0;}
// Called on a successful movement, never by mere open/render/preview.
// A scout must reveal an actually new tile beyond the unaided radius.
export function recordScoutDiscovery(state,actor,previous,observed,radius){
 if(!actor||!observed||observed.settled||!Number.isFinite(radius)||!observed.visible||!observed.record)return null;
 const p=state.player,{w,h}=observed,old=previous?.w===w&&previous?.h===h?previous.bits:"";
 for(let y=Math.max(0,p.y-radius-2);y<=Math.min(h-1,p.y+radius+2);y++)for(let x=Math.max(0,p.x-radius-2);x<=Math.min(w-1,p.x+radius+2);x++){
  const i=y*w+x;if((x-p.x)**2+(y-p.y)**2>radius*radius&&observed.visible[i]&&!(parseInt(old?.[i>>2]||"0",16)&(1<<(i&3))))return awardCompanionXP(state,actor,"scouting",2);
 }
 return null;
}


export function partyCraftBonus(state,skill,scene){const a=partySupportCandidate(state,"specialist",scene,a=>Number.isSafeInteger(a.craftingSkills?.[skill]?.level)&&a.craftingSkills[skill].level>=20);return a?{actorId:a.id,bonus:Math.min(10,Math.floor(a.craftingSkills[skill].level/10))}:null;}
