// DNS-CITY R4 — bounded public daily intentions, using only authored MFS stations.
// No private parcels, fictitious food inventory, houses, occupation or full RRS.
import {gameMinute,cityNpcNeedPace} from "./city-npc-needs.js?v=1.0.0";
import {consumableEffects,vitalLimits} from "../systems/vitals.js?v=1.3.4";
import {stationResourceKeys} from "../systems/station-access.js?v=1.0.0";
export const CITY_ROUTINE_RULES=Object.freeze({maxDistance:48,drinkMinutes:3,restMinutes:60,browseMinutes:5,marketCooldown:120,retryMinutes:10});
const cache=new WeakMap(),publicAccess=x=>!x.access||x.access==="Z0";
const cell=(graph,a)=>a.y*graph.scene.width+a.x;
const kindFor=o=>o.type==="well"?"drink":o.type==="bench"?"rest":o.type==="market_stall"?"browse":null;
const actionFor={drink:"draw_water",rest:"sit",browse:"trade"};
const durationFor={drink:CITY_ROUTINE_RULES.drinkMinutes,rest:CITY_ROUTINE_RULES.restMinutes,browse:CITY_ROUTINE_RULES.browseMinutes};
const waterGain=consumableEffects({itemId:"water-flask"}).find(e=>e.stat==="hydration")?.amount||0;
export function cityRoutineIndex(graph){
 if(cache.has(graph))return cache.get(graph);
 const stations=[],s=graph.scene;
 for(const o of s.records.values()){
  const kind=kindFor(o);if(!kind||!publicAccess(o))continue;
  for(const st of o.stations||[]){
   const p=st.approach;if(st.action!==actionFor[kind]||!publicAccess(st)||!Number.isSafeInteger(st.capacity)||st.capacity<1||!p||!graph.allowed(p.x,p.y))continue;
   const k=cell(graph,p);if(!graph.neighbors(k).length)continue;
   // Reverse distance field over the existing public graph only. Build once, not per actor/decision.
   const distances=new Int32Array(graph.legal.length).fill(-1),q=[k];distances[k]=0;
   for(let i=0;i<q.length;i++){const at=q[i];for(const n of graph.neighbors(at))if(distances[n]<0){distances[n]=distances[at]+1;q.push(n);}}
   stations.push({id:st.id,objectId:o.id,name:o.name,kind,cell:k,x:p.x,y:p.y,distances,resourceKeys:stationResourceKeys(o,st)});
  }
 }
 stations.sort((a,b)=>a.id.localeCompare(b.id));const index={stations,byId:new Map(stations.map(s=>[s.id,s]))};cache.set(graph,index);return index;
}
export function cityStationLive(graph,st){
 if(!st)return false;
 const o=graph.scene.records.get(st.objectId),raw=o?.stations?.find(r=>r.id===st.id);
 return Boolean(o&&kindFor(o)===st.kind&&publicAccess(o)&&raw&&publicAccess(raw)&&raw.action===actionFor[st.kind]&&Number.isSafeInteger(raw.capacity)&&raw.capacity>0&&raw.approach?.x===st.x&&raw.approach?.y===st.y&&graph.allowed(st.x,st.y)&&!graph.scene.blocked?.(st.x,st.y)&&stationResourceKeys(o,raw).every(k=>st.resourceKeys.includes(k)));
}
export const stationClaimed=(claimed,st)=>st.resourceKeys.some(k=>claimed.has(k));
export const claimCityStation=(claimed,st)=>{for(const k of st.resourceKeys)claimed.add(k);};
export const cityStationConflict=(a,b)=>Boolean(a&&b&&a.resourceKeys.some(k=>b.resourceKeys.includes(k)));
export const cityRoutineActorActive=(a,scene)=>a&&(a.map===undefined||a.map===scene.id)&&!a.work&&!a.home?.sleep&&!a.danger&&!a.departed&&!a.escaped&&(a.vitals?.hp??1)>0;
export function validateCityClaims(graph,actors,clock,playerTask=null){
 const minute=gameMinute(clock),claimed=new Set(),index=cityRoutineIndex(graph);
 const player=index.byId.get(playerTask?.stationId);if(cityStationLive(graph,player))claimCityStation(claimed,player);
 // Existing performers take precedence over travelling actors; stable original order within each phase.
 let changed=false;
 for(const a of [...actors.filter(a=>a.routine?.phase==="perform"),...actors.filter(a=>a.routine&&a.routine.phase!=="perform")]){
  const t=a.routine,st=index.byId.get(t.stationId);
  if(!cityRoutineActorActive(a,graph.scene)||!cityStationLive(graph,st)||t.kind!==st.kind||!["perform","travel"].includes(t.phase)||t.phase==="perform"&&cell(graph,a)!==st.cell||stationClaimed(claimed,st)){releaseCityRoutine(a,minute);changed=true;continue;}
  claimCityStation(claimed,st);
 }
 return changed;
}
export function cityDayPhase(clock){const h=clock?.hour;return h>=6&&h<10?"morning":h>=10&&h<18?"day":h>=18&&h<22?"evening":"night";}
const phaseLabels={morning:"Poranek",day:"Dzień",evening:"Wieczór",night:"Noc"};
export function cityNpcRoutineView(actor,clock){
 const phase=cityDayPhase(clock),task=actor.routine;
 if(!task)return {phase,period:phaseLabels[phase],activity:phase==="night"?"Nocny spacer":phase==="morning"?"Poranne przemieszczanie się":phase==="evening"?"Wieczorny spacer":"Przemieszczanie się",status:actor.routineLast||""};
 const label=task.kind==="drink"?"Zaczerpnięcie wody":task.kind==="rest"?"Odpoczynek przy ławie":actor.vitals.satiety<=50?"Poszukiwanie prowiantu":"Wizyta na rynku";
 return {phase,period:phaseLabels[phase],activity:task.phase==="perform"?label+" · "+task.remaining+" min gry":label+" · w drodze",status:task.kind==="browse"?"Niepotwierdzona oferta; bez zakupu ani zaspokojenia głodu.":""};
}
export function releaseCityRoutine(a,minute=null,delay=CITY_ROUTINE_RULES.retryMinutes){
 if(a.routine){a.routine=null;a.path=[];a.goal=null;a.goalName=null;a.blockedAttempts=0;}
 if(minute!==null)a.routineRetryAfter=minute+delay;
}
const safeMinute=x=>Number.isSafeInteger(x)&&x>=0?x:0;
export function exportCityRoutine(a){return {lastStop:a.lastStop?{...a.lastStop}:null,marketAfter:safeMinute(a.marketAfter),retryAfter:safeMinute(a.routineRetryAfter),task:a.routine?{kind:a.routine.kind,stationId:a.routine.stationId,phase:a.routine.phase,remaining:a.routine.remaining}:null};}
export function restoreCityRoutine(graph,a,raw,claimed,now=null){
 const last=raw?.lastStop,station=last&&cityRoutineIndex(graph).byId.get(last.stationId);
 a.lastStop=station&&station.kind===last.kind&&Number.isSafeInteger(last.minute)&&last.minute>=0&&(now===null||last.minute<=now)?
  {stationId:station.id,kind:station.kind,minute:last.minute}:null;
 a.marketAfter=safeMinute(raw?.marketAfter);a.routineRetryAfter=safeMinute(raw?.retryAfter);a.routine=null;a.routineLast="";
 const t=raw?.task;if(!t)return;
 const st=cityRoutineIndex(graph).byId.get(t.stationId),at=cell(graph,a),d=st?.distances[at];
 if(!cityStationLive(graph,st)||!cityRoutineActorActive(a,graph.scene)||t.kind!==st.kind||stationClaimed(claimed,st)||d<0||d>CITY_ROUTINE_RULES.maxDistance||!["travel","perform"].includes(t.phase)||!Number.isSafeInteger(t.remaining)||t.remaining<1||t.remaining>durationFor[st.kind]||t.phase==="perform"&&at!==st.cell)return;
 a.routine={kind:st.kind,stationId:st.id,phase:t.phase,remaining:t.remaining};a.goalName=st.name;claimCityStation(claimed,st);
}
function availableStation(graph,a,kind,claimed,occupied){
 const at=cell(graph,a);
 return cityRoutineIndex(graph).stations.filter(st=>st.kind===kind&&cityStationLive(graph,st)&&!stationClaimed(claimed,st)&&(!occupied.has(st.cell)||st.cell===at)&&st.distances[at]>=0&&st.distances[at]<=CITY_ROUTINE_RULES.maxDistance).sort((a,b)=>a.distances[at]-b.distances[at]||a.id.localeCompare(b.id))[0]||null;
}
export function chooseCityRoutine(graph,a,actors,clock,occupied,playerTask=null){
 const minute=gameMinute(clock);if(minute===null||minute<a.routineRetryAfter)return null;
 const claimed=new Set(),index=cityRoutineIndex(graph),phase=cityDayPhase(clock);
 for(const n of actors){const st=index.byId.get(n.routine?.stationId);if(n!==a&&cityRoutineActorActive(n,graph.scene)&&cityStationLive(graph,st))claimCityStation(claimed,st);}
 const player=index.byId.get(playerTask?.stationId);if(cityStationLive(graph,player))claimCityStation(claimed,player);
 const needs=[];
 if(a.vitals.hydration<=50)needs.push(["drink",a.vitals.hydration]);
 if(a.vitals.rest<=50||["evening","night"].includes(phase)&&a.vitals.rest<=80)needs.push(["rest",a.vitals.rest]);
 needs.sort((a,b)=>a[1]-b[1]);
 const actorIndex=Number(a.id.split("-").at(-1))||0,daytime=clock.hour>=7&&clock.hour<18;
 // The time window is a pedestrian preference, not authored shop opening hours.
 if(daytime&&minute>=a.marketAfter&&(a.vitals.satiety<=50||clock.hour%3===actorIndex%3))needs.push(["browse",a.vitals.satiety]);
 for(const [kind] of needs){const st=availableStation(graph,a,kind,claimed,occupied);if(st)return st;}return null;
}
export function cityRoutineWanted(a,clock){
 return a.routine?.kind==="drink"?a.vitals.hydration<=50:a.routine?.kind==="rest"?a.vitals.rest<=50||["evening","night"].includes(cityDayPhase(clock))&&a.vitals.rest<=80:clock.hour>=7&&clock.hour<18;
}
export function beginCityRoutine(a,st){a.routine={kind:st.kind,stationId:st.id,phase:"travel",remaining:durationFor[st.kind]};a.routineLast="";a.goalName=st.name;}
export function arriveCityRoutine(graph,a,st){
 if(!cityStationLive(graph,st)||!a.routine||st.id!==a.routine.stationId||cell(graph,a)!==st.cell)return false;
 a.routine.phase="perform";a.routine.remaining=durationFor[st.kind];a.path=[];a.goal=null;a.goalName=st.name;a.blockedAttempts=0;return true;
}
// Search only the local 240-cell/10-step window, selecting a strictly closer
// waypoint from the reverse distance map. Dynamic occupancy may force a detour.
export function cityRoutineSegment(graph,a,st,occupied,{walkRadius=10,searchLimit=240}={}){
 const start=cell(graph,a),dist=st.distances,initial=dist[start];if(initial<=0)return [];
 const queue=[start],parent=new Map([[start,-1]]),depth=new Map([[start,0]]);let best=start;
 for(let i=0;i<queue.length;i++){
  const k=queue[i],d=depth.get(k);if(dist[k]>=0&&dist[k]<dist[best])best=k;if(best===st.cell)break;
  if(d>=walkRadius)continue;
  for(const n of graph.neighbors(k)){if(queue.length>=searchLimit)break;if(parent.has(n)||occupied.has(n)||dist[n]<0)continue;parent.set(n,k);depth.set(n,d+1);queue.push(n);}
 }
 if(best===start)return [];
 const out=[];for(let k=best;k!==start;k=parent.get(k))out.push(k);return out.reverse();
}
export function advanceCityRoutineActions(graph,actors,elapsed,clock,playerTask=null){
 const minute=gameMinute(clock);if(minute===null||!Number.isSafeInteger(elapsed)||elapsed<=0)return 0;
 validateCityClaims(graph,actors,clock,playerTask);
 let completed=0;const claimed=new Set();
 for(const a of actors){
  const task=a.routine;if(task?.phase!=="perform")continue;
  const st=cityRoutineIndex(graph).byId.get(task.stationId);
  if(!st||cell(graph,a)!==st.cell||task.kind!==st.kind||stationClaimed(claimed,st)){releaseCityRoutine(a,minute);continue;}
  claimCityStation(claimed,st);const finished=Math.max(0,minute-Math.max(0,elapsed-task.remaining));task.remaining=Math.max(0,task.remaining-elapsed);if(task.remaining>0)continue;
  // Actual arrival at the public station + elapsed game minutes. A well is an
  // authored water source; no finite water stock is supplied in city data.
  if(st.kind==="drink"){a.vitals.hydration=Math.min(100,a.vitals.hydration+waterGain);a.routineLast="Zaczerpnięto wodę ze studni.";}
  else if(st.kind==="rest"){a.vitals.rest=Math.min(100,a.vitals.rest+12);a.vitals.energy=vitalLimits().energy;a.routineLast="Odpoczynek przy ławie zakończony.";}
  else{a.marketAfter=minute+CITY_ROUTINE_RULES.marketCooldown;a.routineLast="Sprawdzono kram; brak potwierdzonego prowiantu.";}
  a.lastStop={stationId:st.id,kind:st.kind,minute:finished};
  a.needPace=cityNpcNeedPace(a.vitals);releaseCityRoutine(a,minute);a.nextMove=0;completed++;
 }
 return completed;
}
