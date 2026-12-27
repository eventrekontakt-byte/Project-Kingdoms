// DNS-CITY R5A. A player uses the same public MFS approach and action time as pedestrians.
import {cityRoutineIndex,CITY_ROUTINE_RULES,cityStationLive,cityStationConflict,cityRoutineActorActive} from "./city-npc-routine.js?v=1.2.0";
import {vitalLimits,consumableEffects} from "../systems/vitals.js?v=1.3.4";
import {definition,waterPortions} from "../systems/inventory.js?v=1.2.0";

const gain=consumableEffects({itemId:"water-flask"}).find(e=>e.stat==="hydration").amount;
const times={drink:CITY_ROUTINE_RULES.drinkMinutes,fill:CITY_ROUTINE_RULES.drinkMinutes,rest:CITY_ROUTINE_RULES.restMinutes};
export const stationLabel={drink:"Napij się",fill:"Napełnij bukłak",rest:"Odpocznij"};
export function stationOwner(actors,st,graph=null){
 const matches=a=>a.routine?.stationId===st.id||Boolean(graph&&cityStationConflict(st,cityRoutineIndex(graph).byId.get(a.routine?.stationId)));
 const active=a=>cityRoutineActorActive(a,graph?.scene||{id:a.map});
 return actors.find(a=>active(a)&&(a.x===st.x&&a.y===st.y||matches(a)&&a.routine.phase==="perform"))||actors.find(a=>active(a)&&matches(a))||null;
}
export function localStation(graph,p,objectId=null){
 if(!graph||p?.map!==graph.scene.id||p.floor!==0)return null;
 return cityRoutineIndex(graph).stations.find(s=>cityStationLive(graph,s)&&(objectId?s.objectId===objectId&&Math.abs(p.x-s.x)+Math.abs(p.y-s.y)<=2:s.x===p.x&&s.y===p.y))||null;
}
const canContinue=state=>!state.worldMode&&!state.encounter?.active&&state.player.vitals?.hp>0&&!state.player.vitals?.statusEffects?.stun&&!state.player.vitals?.statusEffects?.knockdown;
function flask(state,uid){
 return state.inventory?.find(r=>(uid===undefined||r.uid===uid)&&r.quantity===1&&r.condition>0&&definition(r.itemId)?.waterCapacity>waterPortions(r));
}
export function stationOptions(graph,actors,state,st){
 const owner=stationOwner(actors,st,graph),p=state.player;
 if(owner){
  const task=owner.routine&&cityStationConflict(st,cityRoutineIndex(graph).byId.get(owner.routine.stationId))?owner.routine:null;
  const status=task?.phase==="perform"?"pozostało "+task.remaining+" min gry":
   task?.phase==="travel"?"w drodze do stanowiska":"przejście zajęte";
  return {message:owner.name+" · "+status,actions:[]};
 }
 if(!cityStationLive(graph,st)||p.map!==graph.scene.id||p.floor!==0||p.x!==st.x||p.y!==st.y)return {message:"Podejdź na pole "+st.x+", "+st.y+".",actions:[]};
 if(st.kind==="browse")return {message:"Brak potwierdzonej oferty handlowej.",actions:[]};
 if(state.paused||state.cityTask||!canContinue(state))return {message:"Wznów grę poza walką.",actions:[]};
 const choices=st.kind==="rest"?["rest"]:["drink","fill"],actions=[];
 for(const kind of choices){
  if(kind==="drink"&&!(p.vitals?.hydration<100))continue;
  const uid=kind==="fill"?flask(state)?.uid:null;if(kind==="fill"&&!uid)continue;
  actions.push({stationId:st.id,kind,uid,remaining:times[kind]});
 }
 return {message:actions.length?"Ruch przerywa czynność.":"Nawodnienie pełne. Brak bukłaka do napełnienia.",actions};
}
export function checkedStationTask(graph,actors,state,task){
 if(!task||!Number.isSafeInteger(task.remaining)||task.remaining<1||!Object.hasOwn(times,task.kind)||task.remaining>times[task.kind])return null;
 const p=state.player,st=graph&&cityRoutineIndex(graph).byId.get(task.stationId);
 if(!cityStationLive(graph,st)||p.map!==graph.scene.id||p.floor!==0||p.x!==st.x||p.y!==st.y||stationOwner(actors,st,graph)||!canContinue(state))return null;
 if(task.kind==="rest"?st.kind!=="rest":st.kind!=="drink")return null;
 if(task.kind==="fill"&&(!task.uid||!flask(state,task.uid)))return null;
 if(task.kind==="drink"&&!(state.player.vitals.hydration<100))return null;
 return {stationId:st.id,kind:task.kind,remaining:task.remaining,uid:task.kind==="fill"?task.uid:null};
}
export function beginStationTask(graph,actors,state,action){
 if(state.cityTask||state.paused||!action||!Object.hasOwn(times,action.kind)||action.remaining!==times[action.kind])return false;
 const task=checkedStationTask(graph,actors,state,action);if(!task)return false;state.cityTask=task;return true;
}
export function tickStation(graph,actors,state,elapsed){
 const wasActive=Boolean(state.cityTask),task=checkedStationTask(graph,actors,state,state.cityTask);
 state.cityTask=task;
 if(!task)return wasActive?"Przerwano czynność: stanowisko niedostępne.":"";
 if(state.paused||!Number.isSafeInteger(elapsed)||elapsed<=0)return "";
 if((task.remaining-=elapsed)>0)return "";
 state.cityTask=null;
 const p=state.player;
 if(task.kind==="rest"){p.vitals.rest=Math.min(100,p.vitals.rest+12);p.vitals.energy=vitalLimits(p).energy;return "Odpoczynek zakończony.";}
 if(task.kind==="drink"){p.vitals.hydration=Math.min(100,p.vitals.hydration+gain);return "Napito się ze studni.";}
 const row=flask(state,task.uid);row.waterPortions=definition(row.itemId).waterCapacity;return "Napełniono bukłak.";
}
export function stationPose(graph,actor,task){
 if(!task||task.phase==="travel"||task.kind==="browse")return null;
 const st=cityRoutineIndex(graph).byId.get(task.stationId);
 if(!cityStationLive(graph,st)||actor.x!==st.x||actor.y!==st.y)return null;
 const g=graph.scene.records.get(st.objectId).geometry;
 const dx=Math.max(g.x,Math.min(st.x,g.x+g.w-1))-st.x,dy=Math.max(g.y,Math.min(st.y,g.y+g.h-1))-st.y;
 return st.kind==="rest"?{clip:"sit",direction:dy<0?"south":"north",dx,dy}:{clip:"work",direction:dx>0?"east":dx<0?"west":dy>0?"south":"north",dx:0,dy:0};
}
