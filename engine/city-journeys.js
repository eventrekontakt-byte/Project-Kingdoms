// M21/M28 pilot: one city resident makes a round trip on the actual atlas
// corridor. The city roster remains the sole owner of identity and resources.
import {atlasRoute,validateAtlas} from "./world-atlas.js?v=1.0.0";
import {advanceNeeds} from "../systems/vitals.js?v=1.3.4";
import {advanceHousehold} from "./city-home.js?v=1.4.0";
import {cityNpcNeedPace} from "./city-npc-needs.js?v=1.0.0";
import {checkDeadline} from "./city-reputation.js?v=1.1.0";
export const TRIP_CITY="city_001",TRIP_VILLAGE="brzezina_001",TRIP_TRANSIT="npc-transit";
export const TRIP_RULES=Object.freeze({firstDay:4,cooldown:7,visitMinutes:90,maxApproach:360,minCash:48,minNeeds:60,minProvisions:2});
const phases=new Set(["departing","outbound","visiting","inbound"]);
const dayAt=minute=>Math.floor(minute/1440)+1;
const whole=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const awayOnTrip=n=>["outbound","visiting","inbound"].includes(n.travel?.phase);
export const excusedFromWork=(n,day)=>!!n.migrationResidence||!!n.travel?.phase||n.travel?.excusedDay===day;
const localCache=new WeakMap();
export function cityJourneyResidents(actors){
 if(!actors.some(n=>awayOnTrip(n)||n.migrationResidence))return actors;
 const local=actors.filter(n=>!awayOnTrip(n)&&!n.migrationResidence),old=localCache.get(actors);
 if(old?.length===local.length&&old.every((n,i)=>n===local[i]))return old;
 localCache.set(actors,local);return local;
}
const xy=(g,k)=>({x:k%g.scene.width,y:Math.floor(k/g.scene.width)});
const cell=(g,n)=>n.y*g.scene.width+n.x;
const gateCache=new WeakMap();
export function tripGate(graph,k){
 if(!graph.legal[k])return null;
 let byCell=gateCache.get(graph);if(!byCell){byCell=new Map();gateCache.set(graph,byCell);}
 if(byCell.has(k))return byCell.get(k);
 const distances=new Int32Array(graph.legal.length).fill(-1),q=[k];distances[k]=0;
 for(let i=0;i<q.length;i++)for(const p of graph.neighbors(q[i]))if(distances[p]<0){distances[p]=distances[q[i]]+1;q.push(p);}
 const gate={cell:k,distances,name:"Wyjście na królewski trakt"};byCell.set(k,gate);return gate;
}
function gateFor(bundle,graph){
 const spawn=bundle.spawn,s=graph.scene;
 return [...graph.pool].sort((a,b)=>{const d=k=>Math.abs(k%s.width-spawn.x)+Math.abs(Math.floor(k/s.width)-spawn.y);return d(a)-d(b)||a-b;})[0];
}
export function buildCityTripPlan(atlas,bundle,graph){
 if(bundle?.manifest.mapId!==TRIP_CITY||!graph)return null;
 validateAtlas(atlas);
 const route=atlasRoute(atlas,"city","brzezina",{allowedIds:new Set(["city","crossing","brzezina"])});
 if(!route||route.legs.length!==2||!whole(route.minutes,1,1440))return null;
 const gateCell=gateFor(bundle,graph);
 const gate=tripGate(graph,gateCell);
 return gate?{gate,minutes:route.minutes,legs:route.legs.map(l=>({from:l.previous,to:l.to,minutes:l.minutes})),meters:route.meters}:null;
}
export function restoreJourney(raw,graph,minute,bundle){
 if(!raw||graph.scene.id!==TRIP_CITY)return null;
 const day=minute===null?10000000:dayAt(minute),lastDay=whole(raw.lastDay,0,day)?raw.lastDay:0,excusedDay=whole(raw.excusedDay,0,day)?raw.excusedDay:0;
 const idle={lastDay,excusedDay,phase:null};
 if(!phases.has(raw.phase))return idle;
 const max=minute===null?10000000*1440:minute;
 if(!lastDay||!whole(raw.start,0,max)||dayAt(raw.start)!==lastDay||!whole(raw.gate,0,graph.legal.length-1)||!graph.legal[raw.gate]||raw.gate!==gateFor(bundle,graph)||!whole(raw.duration,1,1440)||!whole(raw.due,raw.start+1,raw.start+TRIP_RULES.maxApproach+2*raw.duration+TRIP_RULES.visitMinutes))return idle;
 if(raw.phase!=="departing"&&!excusedDay)return idle;
 const trip={lastDay,excusedDay,phase:raw.phase,start:raw.start,due:raw.due,duration:raw.duration,gate:raw.gate};
 if(raw.phase==="visiting"&&whole(raw.visit?.x,0,447)&&whole(raw.visit?.y,0,447))trip.visit={x:raw.visit.x,y:raw.visit.y};
 // A migration prospect is a read-only lead, not permission to move. Reject
 // malformed/time-inconsistent records and never use them to grant a resource.
 if(raw.phase==="visiting"&&whole(raw.prospect?.minute,raw.due-TRIP_RULES.visitMinutes,Math.min(max,raw.due-1))){
  const p=raw.prospect;
  if(p.home===undefined&&p.bed===undefined&&p.source===undefined&&p.recipient===undefined)trip.prospect={minute:p.minute};
  else if(typeof p.home==="string"&&/^brzezina_001\.b[0-9]{3}$/.test(p.home)&&typeof p.bed==="string"&&/^brzezina_001\.b[0-9]{3}\.f[0-9]+\.o[0-9]+$/.test(p.bed)&&p.bed.startsWith(p.home+".")&&typeof p.source==="string"&&/^local[0-9]{1,2}$/.test(p.source)&&typeof p.recipient==="string"&&/^(local[0-9]{1,2}|inn|herbal|saw)$/.test(p.recipient)&&p.source!==p.recipient)
   trip.prospect={minute:p.minute,home:p.home,bed:p.bed,source:p.source,recipient:p.recipient};
 }
 return trip;
}
export function installJourney(n,trip,graph){
 if(!trip)return;
 n.travel=trip;
 if(!awayOnTrip(n))return;
 Object.assign(n,xy(graph,trip.gate),{map:TRIP_TRANSIT,path:[],goal:null,goalName:null,returning:false});
 if(trip.phase==="visiting"&&trip.visit)Object.assign(n,trip.visit,{map:TRIP_VILLAGE});
}
export function journeySave(n,graph){
 return awayOnTrip(n)?xy(graph,n.travel.gate):{x:n.indoor?.x??n.x,y:n.indoor?.y??n.y};
}
export function reviewJourneys(actors,graph,clock,minute,plan,speaker=null){
 if(!plan||graph.scene.id!==TRIP_CITY||clock.day<TRIP_RULES.firstDay||clock.hour<7||clock.hour>=10||actors.some(n=>n.travel?.phase||n.travel?.lastDay===clock.day))return false;
 const ready=n=>{
  const a=n.account,t=n.travel;
  return !n.migrationResidence&&n.map===TRIP_CITY&&!n.family&&[0,4].includes(a.career?.role)&&a.jobs>0&&a.cash>=TRIP_RULES.minCash&&a.paid<clock.day&&a.labor.applied!==clock.day&&!a.labor.permit&&!a.parcel&&!n.work&&!n.routine&&!n.talk&&!n.danger&&!n.indoor&&!n.delivery&&!n.returning&&!n.home.sleep&&!n.home.relocation?.pending&&n.home.nights>=2&&n.home.food>=TRIP_RULES.minProvisions&&n.home.water>=TRIP_RULES.minProvisions&&n!==speaker&&!(n.listenUntil>minute)&&(n.vitals.hp??1)>0&&Math.min(n.vitals.hydration,n.vitals.satiety,n.vitals.rest)>=TRIP_RULES.minNeeds&&(!t?.lastDay||clock.day-t.lastDay>=TRIP_RULES.cooldown||n.migrationAgreement?.expires>minute+plan.minutes+TRIP_RULES.maxApproach&&clock.day>t.lastDay)&&plan.gate.distances[cell(graph,n)]>=0;
 };
 const candidates=actors.filter(ready).sort((a,b)=>Number(!!b.migrationAgreement)-Number(!!a.migrationAgreement)||b.account.labor.missed-a.account.labor.missed||b.personality.ambition-a.personality.ambition||a.id.localeCompare(b.id));
 const n=candidates[0];if(!n)return false;
 n.travel={lastDay:clock.day,excusedDay:n.travel?.excusedDay??0,phase:"departing",start:minute,due:minute+TRIP_RULES.maxApproach,duration:plan.minutes,gate:plan.gate.cell};
 n.path=[];n.goal=null;n.goalName=plan.gate.name;n.blockedAttempts=0;n.nextMove=0;
 return true;
}
export function cancelDeparture(n){
 const {lastDay,excusedDay}=n.travel;n.travel={lastDay,excusedDay,phase:null};
 n.path=[];n.goal=null;n.goalName=null;
}
export function leaveCity(n,graph,minute){
 const t=n.travel;
 if(t?.phase!=="departing"||cell(graph,n)!==t.gate||minute>=t.due||n.danger||n.account.parcel||n.account.labor.permit||n.home.food<1||n.home.water<1)return false;
 t.phase="outbound";t.due=minute+t.duration;t.excusedDay=dayAt(minute);
 Object.assign(n,{map:TRIP_TRANSIT,path:[],goal:null,goalName:null,returning:false,started:-1,nextMove:0});
 return true;
}
function returnCell(graph,actors,n,player,external){
 const gate=n.travel.gate;
 const occupied=new Set([...actors,...external,player].filter(a=>a&&a!==n&&a.map===TRIP_CITY&&!a.home?.sleep&&!a.work).map(a=>cell(graph,a)));
 for(const a of actors)if(a!==n&&a.work&&a.indoor)occupied.add(cell(graph,a.indoor));
 // Actual gate or a directly connected legal approach, never a remote teleport.
 return [gate,...graph.neighbors(gate)].find(k=>!occupied.has(k));
}
function changePhase(n,graph,actors,at,player,external){
 const t=n.travel;
 if(t.phase==="outbound"){
  t.phase="visiting";t.due+=TRIP_RULES.visitMinutes;n.map=TRIP_TRANSIT;return true;
 }
 if(t.phase==="visiting"){
  t.phase="inbound";t.due+=t.duration;delete t.visit;delete t.prospect;delete n.activity;
  Object.assign(n,xy(graph,t.gate),{map:TRIP_TRANSIT,started:-1});return true;
 }
 const arrival=returnCell(graph,actors,n,player,external);
 if(arrival===undefined)return false;
 n.travel={phase:null,lastDay:t.lastDay,excusedDay:dayAt(at)};
 Object.assign(n,xy(graph,arrival),{map:TRIP_CITY,path:[],goal:null,goalName:null,returning:false,started:-1,nextMove:0});
 n.fromX=n.x;n.fromY=n.y;return true;
}
// Consume the resident's actual carried provisions on the existing quarter-hour
// needs grid. The saved due minute is authoritative even across unloaded maps.
export function advanceJourneys(graph,actors,from,to,player=null,external=[]){
 if(graph.scene.id!==TRIP_CITY||!whole(from,0,to)||!whole(to,from,Number.MAX_SAFE_INTEGER))return false;
 let changed=false;
 for(const n of actors){
  if(!awayOnTrip(n))continue;
  let t=from;
  while(awayOnTrip(n)){
   const trip=n.travel;
   if(t>=trip.due){
    if(changePhase(n,graph,actors,t,player,external)){changed=true;if(!awayOnTrip(n)&&to>t){advanceNeeds(n,to-t,"low");advanceHousehold(n,to-t,to);checkDeadline(n,to);n.needPace=cityNpcNeedPace(n.vitals);}continue;}
    if(t>=to)break;
   }
   if(t>=to)break;
   const next=Math.min(to,t+15-t%15,trip.due>t?trip.due:to);
   const elapsed=next-t;
   advanceNeeds(n,elapsed,trip.phase==="visiting"?"low":"normal");
   advanceHousehold(n,elapsed,next);checkDeadline(n,next);n.needPace=cityNpcNeedPace(n.vitals);
   t=next;
  }
 }
 return changed;
}
const villageCells=new WeakMap();
function arrivalCells(bundle){
 if(villageCells.has(bundle))return villageCells.get(bundle);
 const s=bundle.scenes.get(TRIP_VILLAGE),p=bundle.spawn,rows=[];
 if(!s||p.map!==TRIP_VILLAGE)return [];
 const queue=[{x:p.x,y:p.y}],seen=new Set([p.y*s.width+p.x]);
 for(let i=0;i<queue.length;i++){const {x,y}=queue[i];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||Math.abs(nx-p.x)+Math.abs(ny-p.y)>7||seen.has(k)||s.blocked(nx,ny)||s.portals.has(k)||s.doors.has(k)||s.objects.has(k)||Math.abs(s.elevation[k]-s.elevation[y*s.width+x])>1)continue;seen.add(k);queue.push({x:nx,y:ny});}
  const d=Math.abs(x-p.x)+Math.abs(y-p.y),k=y*s.width+x,tile=s.tile(x,y);
  if(d<2||d>7||s.blocked(x,y)||s.portals.has(k)||s.doors.has(k)||s.objects.has(k)||!["road","stone","grass","meadow"].includes(tile))continue;
  rows.push({x,y,d,priority:["road","stone"].includes(tile)?0:1});
 }
 rows.sort((a,b)=>a.priority-b.priority||a.d-b.d||a.y-b.y||a.x-b.x);
 villageCells.set(bundle,rows);return rows;
}
// Visitors are the original city objects, not generated or copied NPCs.
export function visibleCityVisitors(bundle,actors,otherActors=[],player=null){
 if(bundle?.manifest.mapId!==TRIP_VILLAGE)return [];
 const occupied=new Set([...otherActors,player].filter(a=>a?.map===TRIP_VILLAGE).map(a=>a.x+","+a.y)),points=arrivalCells(bundle),out=[];
 for(const n of actors){
  if(n.travel?.phase!=="visiting")continue;
  const prior=n.travel.visit;
  const free=p=>!occupied.has(p.x+","+p.y);
  const target=points.find(p=>p.x===prior?.x&&p.y===prior?.y&&free(p))??points.find(free);
  if(!target){n.map=TRIP_TRANSIT;delete n.travel.visit;continue;}
  n.travel.visit={x:target.x,y:target.y};Object.assign(n,{map:TRIP_VILLAGE,activity:"Gość z Koronogrodu",x:target.x,y:target.y,started:-1,fromX:target.x,fromY:target.y});
  occupied.add(n.x+","+n.y);out.push(n);
 }
 return out;
}
