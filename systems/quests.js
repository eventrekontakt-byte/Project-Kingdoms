import {awardGeneralXP} from "./progression.js?v=1.0.0";
// QUEST-001A / GMS M13. Deterministic state predicates and bounded campaign-local progress.
import {observationFor} from "./observations.js?v=1.0.0";
export const QUEST_VERSION=1;
export const QUEST_CATEGORIES=Object.freeze(["main","side","regional","organization","profession","personal","contract","dynamic","hidden","repeatable"]);
export const GOAL_TYPES=Object.freeze(["defeat","protect","capture","survive","discover","visit","investigate","find","deliver","produce","buy","sell","talk","persuade","recruit","negotiate","build","takeover","infiltrate","puzzle"]);
export const QUEST_STATES=Object.freeze(["discovered","accepted","in_progress","success","partial_success","failure","expired","rejected","cancelled","suspended","npc_resolved"]);
const terminal=new Set(["success","partial_success","failure","expired","rejected","cancelled","npc_resolved"]);
export const questStatusGroup=status=>["success","partial_success","npc_resolved"].includes(status)?"completed":terminal.has(status)?"failed":QUEST_STATES.includes(status)?"active":null;
export const questTrackable=status=>["discovered","accepted","in_progress"].includes(status);
const active=new Set(["accepted","in_progress"]);
const key=v=>typeof v==="string"&&/^[a-zA-Z0-9_.:-]{1,160}$/.test(v)&&!["__proto__","prototype","constructor"].includes(v);
const posInt=v=>Number.isSafeInteger(v)&&v>0;
const stamp=c=>posInt(c?.day)&&Number.isInteger(c.hour)&&c.hour>=0&&c.hour<24&&Number.isInteger(c.minute)&&c.minute>=0&&c.minute<60?{day:c.day,hour:c.hour,minute:c.minute}:null;
const clockMinute=c=>{const t=stamp(c);return t?(t.day-1)*1440+t.hour*60+t.minute:null;};
const fromMinute=m=>Number.isSafeInteger(m)&&m>=0?{day:Math.floor(m/1440)+1,hour:Math.floor(m/60)%24,minute:m%60}:null;
const validDeadline=d=>d==null||Number.isSafeInteger(d?.minutes)&&d.minutes>0&&d.minutes<=525600&&["expired","failure"].includes(d.outcome)&&Number.isInteger(d.penalty)&&d.penalty>=-20&&d.penalty<=0;
const startsDeadline=(r,q,clock)=>{if(q.deadline&&!r.deadlineAt){const now=clockMinute(clock);if(now!==null)r.deadlineAt=fromMinute(now+q.deadline.minutes);}};
export function questDeadlineRemaining(state,q){const end=clockMinute(state.quests?.[q.id]?.deadlineAt),now=clockMinute(state.clock);return end===null||now===null?null:Math.max(0,end-now);}
export function questDeadlineElapsed(state,q){return !!q?.deadline&&questDeadlineRemaining(state,q)===0;}
function closeQuest(state,q,r,status,reason,at,penalty=0){
 r.status=status;r.resolvedAt=stamp(at);r.failureReason=reason;
 const region=q.location==="city_001"?state.cityEconomy:state.brzezina;if(penalty&&region){const old=Number.isInteger(region.localReputation)?region.localReputation:0;const next=Math.max(-100,Math.min(100,old+penalty));region.localReputation=next;r.reputationDelta=next-old;}
 if(state.journal?.tracked===q.id)state.journal.tracked=null;
}
export function expireQuestDeadlines(state,list){
 const now=clockMinute(state.clock),events=[];if(now===null)return events;
 const due=[];
 for(const q of list){const r=state.quests?.[q.id];if(!q.deadline||!r||!["accepted","in_progress","suspended"].includes(r.status))continue;
  // Old saves receive a full new grace period, not a retroactive penalty.
  startsDeadline(r,q,state.clock);const end=clockMinute(r.deadlineAt);if(end!==null&&end<=now)due.push({q,r,end});}
 for(const {q,r} of due.sort((a,b)=>a.end-b.end||a.q.id.localeCompare(b.q.id))){closeQuest(state,q,r,q.deadline.outcome,"deadline",r.deadlineAt,q.deadline.penalty);events.push({id:q.id,type:r.status,title:q.title});}
 return events;
}
const record=(q,status,clock)=>({version:QUEST_VERSION,id:q.id,status,discoveredAt:stamp(clock),acceptedAt:null,resolvedAt:null,goals:{}});
export function validQuestCondition(c,depth=0){
 if(!c||typeof c!=="object"||depth>8)return false;
 switch(c.kind){
  case "all":case "any":return Array.isArray(c.conditions)&&c.conditions.length>0&&c.conditions.length<=32&&c.conditions.every(x=>validQuestCondition(x,depth+1));
  case "object_flag":return key(c.id)&&["inspected","opened"].includes(c.flag);
  case "observation":return key(c.id)&&(c.detail===undefined||typeof c.detail==="boolean");
  case "village_progress":return Object.hasOwn({stage:5,fish:2,letter:3},c.field)&&posInt(c.min)&&c.min<={stage:5,fish:2,letter:3}[c.field];
  case "dialogue":return key(c.actor)&&key(c.choice);
  case "item":return key(c.itemId)&&posInt(c.quantity);
  case "location":return key(c.map)&&(c.floor===undefined||Number.isInteger(c.floor))&&(c.x===undefined&&c.y===undefined||Number.isInteger(c.x)&&Number.isInteger(c.y));
  case "quest":return key(c.id)&&QUEST_STATES.includes(c.status);
  case "supply_contract":return key(c.id)&&["accepted","contacted","delivered"].includes(c.flag);
  case "local_reputation":return Number.isInteger(c.min)&&c.min>=-100&&c.min<=100;
  case "awakening":return true;
  case "near_actor":return key(c.id)&&Number.isInteger(c.radius)&&c.radius>=1&&c.radius<=12;
  case "safe_group":return true;
  case "escort":case "party":case "neutralized":case "baggage":return key(c.id);
  default:return false;
 }
}
export function questConditionMet(c,state){
 if(!validQuestCondition(c))return false;
 switch(c.kind){
  case "all":return c.conditions.every(x=>questConditionMet(x,state));
  case "any":return c.conditions.some(x=>questConditionMet(x,state));
  case "object_flag":return state.objects?.[c.id]?.[c.flag]===true;
  case "observation":{const o=observationFor(state,c.id);return !!o&&(!c.detail||!!o.detail);}
  case "village_progress":return Number.isInteger(state.brzezina?.[c.field])&&state.brzezina[c.field]>=c.min;
  case "dialogue":return (state.dialogueMemory?.[c.actor]?.choices?.[c.choice]||0)>0;
  case "item":return (state.inventory||[]).filter(r=>r.itemId===c.itemId&&posInt(r.quantity)).reduce((n,r)=>n+r.quantity,0)>=c.quantity;
  case "location":return !state.worldMode&&state.player?.map===c.map&&(c.floor===undefined||state.player.floor===c.floor)&&(c.x===undefined||state.player.x===c.x&&state.player.y===c.y);
  case "quest":return state.quests?.[c.id]?.status===c.status;
  case "supply_contract":return (state.brzezina?.contracts?.orders?.[c.id]||state.cityEconomy?.contracts?.orders?.[c.id])?.[c.flag]===true;
  case "local_reputation":return (state.brzezina?.localReputation||0)>=c.min;
  case "awakening":return state.player?.prologue?.id==="prl-caravan-v1"&&state.player.prologue.intro==="complete"&&state.player.prologue.awakening==="complete";
  case "near_actor":{const a=state.encounter?.actors?.[c.id],p=state.player;return !!a&&a.vitals?.hp>0&&a.map===p?.map&&a.floor===p.floor&&Math.abs(a.x-p.x)+Math.abs(a.y-p.y)<=c.radius;}
  case "safe_group":return !state.paused&&!state.encounter?.active&&state.player?.vitals?.hp>0;
  case "escort":{const a=state.encounter?.actors?.[c.id];return !!a?.escort&&a.vitals?.hp>0;}
  case "party":return !!state.encounter?.members?.includes(c.id)&&state.encounter.actors?.[c.id]?.vitals?.hp>0;
  case "neutralized":{const a=state.encounter?.actors?.[c.id];return !!a&&(a.vitals?.hp===0||a.surrendered===true||a.released===true||a.escaped===true);}
  case "baggage":{const o=state.objects?.[c.id];return o?.baggageVersion===1&&o.lootCanonical===true&&Array.isArray(o.loot)&&o.loot.length===0;}
  default:return false;
 }
}
export function validateQuestCatalog(list){
 if(!Array.isArray(list))return false;const ids=new Set();
 for(const q of list){
  if(!q||!key(q.id)||ids.has(q.id)||typeof q.title!=="string"||!q.title||!QUEST_CATEGORIES.includes(q.category)||!Number.isInteger(q.difficulty)||q.difficulty<1||q.difficulty>10||!validQuestCondition(q.discover)||q.availability!==undefined&&!validQuestCondition(q.availability)||q.successReputation!==undefined&&(!Number.isInteger(q.successReputation)||q.successReputation<0||q.successReputation>20)||!validDeadline(q.deadline)||q.deadline&&q.category==="main"||q.abandonable!==undefined&&typeof q.abandonable!=="boolean"||!Array.isArray(q.dependencies)||q.dependencies.some(d=>!key(d)||d===q.id)||!Array.isArray(q.goals)||!q.goals.length||q.deferred!==undefined&&typeof q.deferred!=="boolean")return false;
  const goalIds=new Set();
  for(const g of q.goals){if(!g||!key(g.id)||goalIds.has(g.id)||!GOAL_TYPES.includes(g.type)||!["required","optional","alternative","hidden"].includes(g.role)||typeof g.label!=="string"||!g.label||!validQuestCondition(g.condition)||g.reveal!==undefined&&!validQuestCondition(g.reveal)||g.role==="alternative"&&!key(g.group)||g.retroactive!==undefined&&typeof g.retroactive!=="boolean"||g.live!==undefined&&typeof g.live!=="boolean"||g.requires!==undefined&&(!Array.isArray(g.requires)||new Set(g.requires).size!==g.requires.length||g.requires.some(id=>!key(id)||id===g.id)))return false;goalIds.add(g.id);}
  if(!q.goals.some(g=>g.role==="required"||g.role==="alternative")||q.goals.some(g=>(g.requires||[]).some(id=>!goalIds.has(id)))||!orderedGoals(q))return false;
  ids.add(q.id);
 }
 if(list.some(q=>q.dependencies.some(d=>!ids.has(d))))return false;
 const visiting=new Set(),done=new Set(),byId=new Map(list.map(q=>[q.id,q]));
 function visit(id){if(visiting.has(id))return false;if(done.has(id))return true;visiting.add(id);if(!byId.get(id).dependencies.every(visit))return false;visiting.delete(id);done.add(id);return true;}
 return list.every(q=>visit(q.id));
}
export function normalizeQuests(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
 return Object.fromEntries(Object.entries(raw).filter(([id,r])=>key(id)&&r?.id===id&&r.version===QUEST_VERSION&&QUEST_STATES.includes(r.status)).slice(0,512).map(([id,r])=>[id,{version:QUEST_VERSION,id,status:r.status,discoveredAt:stamp(r.discoveredAt),acceptedAt:stamp(r.acceptedAt),resolvedAt:stamp(r.resolvedAt),...(key(r.resolvedBy)?{resolvedBy:r.resolvedBy}:{}),...(stamp(r.deadlineAt)?{deadlineAt:stamp(r.deadlineAt)}:{}),...(["deadline","abandoned","supply_withdrawn","companion_departed"].includes(r.failureReason)?{failureReason:r.failureReason}:{}),...(Number.isInteger(r.reputationDelta)&&r.reputationDelta>=-20&&r.reputationDelta<=20?{reputationDelta:r.reputationDelta}:{}),goals:Object.fromEntries(Object.entries(r.goals&&typeof r.goals==="object"&&!Array.isArray(r.goals)?r.goals:{}).filter(([gid,g])=>key(gid)&&g?.done===true).slice(0,128).map(([gid,g])=>[gid,{done:true,at:stamp(g.at)}]))}]));
}
// An external resolution never pays XP or the player's promised reward.
export function resolveQuestExternally(state,q,status,npc=null,reason="supply_withdrawn"){
 const r=state.quests?.[q.id];if(!r||terminal.has(r.status)||!["npc_resolved","cancelled"].includes(status))return false;
 r.status=status;r.resolvedAt=stamp(state.clock);if(status==="cancelled")r.failureReason=reason==="companion_departed"?"companion_departed":"supply_withdrawn";
 if(typeof npc==="string"&&key(npc))r.resolvedBy=npc;
 if(state.journal?.tracked===q.id)state.journal.tracked=null;return true;
}
const dependenciesMet=(state,q)=>q.dependencies.every(id=>state.quests?.[id]?.status==="success");
export const questAvailable=(state,q)=>!!q&&dependenciesMet(state,q)&&(!q.availability||questConditionMet(q.availability,state));
export function changeQuestStatus(state,q,action){
 const r=state.quests?.[q.id];if(!r||terminal.has(r.status))return false;
 if(["reject","cancel"].includes(action)&&q.category==="main")return false;
 if(questDeadlineElapsed(state,q)){expireQuestDeadlines(state,[q]);return false;}
 const next={accept:{discovered:"accepted"},reject:{discovered:"rejected"},cancel:{accepted:"cancelled",in_progress:"cancelled",suspended:"cancelled"},suspend:{accepted:"suspended",in_progress:"suspended"},resume:{suspended:"in_progress"}}[action]?.[r.status];
 if(!next||action==="accept"&&!questAvailable(state,q))return false;
 if(action==="cancel"&&q.abandonable){closeQuest(state,q,r,next,"abandoned",state.clock,q.deadline?Math.ceil(q.deadline.penalty/2):0);return true;}
 r.status=next;if(action==="accept"){r.acceptedAt=stamp(state.clock);startsDeadline(r,q,state.clock);}if(terminal.has(next))r.resolvedAt=stamp(state.clock);if(!questTrackable(next)&&state.journal?.tracked===q.id)state.journal.tracked=null;return true;
}
// Required stage prerequisites are explicit; reveal is a presentation rule only.
const goalReady=(g,r)=>!(g.requires||[]).some(id=>!r.goals[id]?.done);
function orderedGoals(q){
 const result=[],done=new Set(),pending=[...q.goals];
 while(pending.length){const i=pending.findIndex(g=>(g.requires||[]).every(id=>done.has(id)));if(i<0)return null;const [g]=pending.splice(i,1);result.push(g);done.add(g.id);}
 return result;
}
function goalsSatisfied(q,r){
 if(!q.goals.filter(g=>g.role==="required").every(g=>r.goals[g.id]?.done))return false;
 const groups=new Set(q.goals.filter(g=>g.role==="alternative").map(g=>g.group));
 return [...groups].every(group=>q.goals.some(g=>g.role==="alternative"&&g.group===group&&r.goals[g.id]?.done));
}
// Called on real campaign state changes; returns transitions for notification.
// General XP only on a committed transition to success; no synthetic timers.
export function updateQuests(state,list,{allowDiscovery=true}={}){
 state.quests||={};const events=expireQuestDeadlines(state,list);
 for(const q of list){
  let r=state.quests[q.id];
  if(!r&&allowDiscovery&&questAvailable(state,q)&&questConditionMet(q.discover,state)){if(Object.keys(state.quests).length>=512)continue;r=record(q,"discovered",state.clock);state.quests[q.id]=r;events.push({id:q.id,type:"discovered",title:q.title});}
  if(!r||terminal.has(r.status))continue;
  if(r.status==="discovered"&&q.autoAccept)changeQuestStatus(state,q,"accept");
  if(!active.has(r.status))continue;
  for(const g of orderedGoals(q)||[]){
   const met=goalReady(g,r)&&questConditionMet(g.condition,state);
   if(met&&!r.goals[g.id]?.done){r.goals[g.id]={done:true,at:stamp(state.clock)};events.push({id:q.id,type:"goal",goal:g.id,title:q.title});}
   if(g.live&&!met&&r.goals[g.id])delete r.goals[g.id];
  }
  if(orderedGoals(q)&&!q.deferred&&goalsSatisfied(q,r)){r.status="success";r.resolvedAt=stamp(state.clock);if(state.journal?.tracked===q.id)state.journal.tracked=null;const region=q.location==="city_001"?state.cityEconomy:state.brzezina;if(q.successReputation&&region){const old=region.localReputation||0;region.localReputation=Math.min(100,old+q.successReputation);r.reputationDelta=region.localReputation-old;}if(!q.reward?.legacy)awardGeneralXP(state,"quest:"+q.id,q.difficulty>=5?100:25+10*q.difficulty,{repeatable:false});events.push({id:q.id,type:"success",title:q.title});}
  else r.status="in_progress";
 }
 // Legacy saves may still point at an already closed/suspended objective.
 const tracked=state.journal?.tracked;if(tracked&&state.quests[tracked]&&!questTrackable(state.quests[tracked].status))state.journal.tracked=null;
 return events;
}
export function questPresentation(state,list){
 return list.filter(q=>state.quests?.[q.id]).map(q=>{const saved=state.quests[q.id];const r={...saved,goals:{...saved.goals}};for(const g of q.goals)if(g.retroactive&&saved.status==="success"&&!r.goals[g.id]?.done&&questConditionMet(g.condition,state))r.goals[g.id]={done:true,at:saved.acceptedAt};return {id:q.id,title:q.title,category:q.category,status:r.status,source:q.source,location:q.location,priority:q.priority,...(r.resolvedBy?{resolvedBy:r.resolvedBy}:{}),...(q.deadline?{deadlineAt:stamp(r.deadlineAt),remaining:questTrackable(r.status)||r.status==="suspended"?questDeadlineRemaining(state,q):null,deadlinePenalty:q.deadline.penalty,deadlineMinutes:q.deadline.minutes}:{}),...(r.failureReason?{failureReason:r.failureReason,reputationDelta:r.reputationDelta||0}:r.reputationDelta?{reputationDelta:r.reputationDelta}:{}),...(q.abandonable&&["accepted","in_progress","suspended"].includes(r.status)?{abandonable:true,abandonPenalty:q.deadline?Math.ceil(q.deadline.penalty/2):0}:{}),...((q.deferred&&goalsSatisfied(q,r))?{continuationPending:true}:{}),goals:q.goals.filter(g=>(g.role!=="hidden"||r.goals[g.id]?.done)&&(!g.reveal||r.goals[g.id]?.done||questConditionMet(g.reveal,state))&&(r.goals[g.id]?.done||goalReady(g,r))).map(g=>({id:g.id,label:g.label,role:g.role,...(g.group?{group:g.group}:{}),done:!!r.goals[g.id]?.done,at:stamp(r.goals[g.id]?.at)}))};});
}

// Count each alternative group once. Only visible objectives count, to avoid spoilers.
export function questProgress(task){
 const goals=task?.goals||[],required=goals.filter(g=>g.role==="required"),groups=new Map();
 for(const g of goals.filter(g=>g.role==="alternative")){const id=g.group||g.id;groups.set(id,!!g.done||groups.get(id)===true);}
 return {done:required.filter(g=>g.done).length+[...groups.values()].filter(Boolean).length,total:required.length+groups.size};
}
