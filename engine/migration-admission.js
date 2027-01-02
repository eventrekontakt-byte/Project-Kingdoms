// M21/M22/M19: eligibility and opportunity discovery for an actual visitor.
// No address or market ownership is changed by a prospect. A vacant physical
// bed is not permission to move in, and demand is not a signed employment offer.
import {migrationReserved,reserveMigrationAgreement} from "./migration-agreement.js?v=1.0.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
import {deliveryProspects} from "./brzezina-market.js?v=1.3.0";
import {findRoute} from "./pathfinding.js?v=0.3.31";
import {scheduleHops} from "./npc-day.js?v=1.2.0";
import {TRIP_RULES,TRIP_VILLAGE} from "./city-journeys.js?v=1.0.0";
import {gameMinute} from "./city-npc-needs.js?v=1.0.0";
import {definition} from "../systems/inventory.js?v=1.2.0";
const residential=new Set(["house","large_house","hut","tenement"]);
const key=(map,x,y)=>map+":"+x+","+y;
const same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;
function legal(bundle,p){
 const s=bundle.scenes.get(p?.map);
 if(!s||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=s.width||p.y>=s.height)return false;
 const k=p.y*s.width+p.x;
 return !s.blocked(p.x,p.y)&&!s.portals.has(k)&&!s.doors.has(k)&&!s.objects.has(k);
}
function distance(bundle,a,b,doors,portalGoal=false){
 if(!legal(bundle,a)||(!portalGoal&&!legal(bundle,b))||a.map!==b.map)return null;
 if(same(a,b))return 0;
 const r=findRoute({...a,floor:0},b,doors,{}, {localOnly:true});
 return same({...r.path.at(-1),map:a.map},b)?r.path.length:null;
}
function accessibleFront(bundle,entry,doors){
 if(!entry)return null;
 const p=entry.front,street=bundle.scenes.get(p.map),d=street.doors.get(p.y*street.width+p.x);
 if(d&&(doors[d.id]||d.initial)!=="open")return null;
 const candidates=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>({map:p.map,x:p.x+dx,y:p.y+dy}));
 return candidates.map(c=>({point:c,steps:distance(bundle,bundle.spawn,c,doors)})).filter(c=>c.steps!==null).sort((a,b)=>a.steps-b.steps||a.point.y-b.point.y||a.point.x-b.point.x)[0]??null;
}
// Measure all interior legs in both directions. Stair goals are real portal
// triggers; each local path ends there and resumes at its authored landing.
function interiorDistance(bundle,runtime,p,doors,external=[]){
 const hops=scheduleHops(runtime,runtime.day.outside,p.map),returnHops=scheduleHops(runtime,p.map,runtime.day.outside);
 if(!hops?.length||!returnHops?.length||[...hops,...returnHops].some(h=>external.some(n=>same(n,h.arrival))))return null;
 const walk=(start,route,end=null)=>{
  let at=start,total=0;
  for(const hop of route){
   if(hop.door&&(doors[hop.door.id]||hop.door.initial)!=="open")return null;
   const d=distance(bundle,at,hop.trigger,doors,true);if(d===null)return null;
   total+=d;at=hop.arrival;
  }
  if(end){const d=distance(bundle,at,end,doors);if(d===null)return null;total+=d;}
  return total;
 };
 const steps=walk(hops[0].arrival,hops.slice(1),p);
 return steps!==null&&walk(p,returnHops)!==null?steps:null;
}
// Count authored free beds only, including the actual accessible upper floors.
export function migrationHousing(bundle,runtime,doors={},external=[]){
 if(bundle?.manifest.mapId!==TRIP_VILLAGE||!runtime?.day)return [];
 const residents=runtime.day.residents,occupied=new Set(residents.map(n=>n.bedFurniture?.objectId).filter(Boolean));
 const reservedPositions=new Set(residents.flatMap(n=>[n.bed,n.seat,n.table,n.job,n.errand].filter(Boolean)).map(p=>key(p.map,p.x,p.y)));
 const rows=[];
 for(const building of bundle.buildings.values()){
  if(!residential.has(building.type))continue;
  const owners=roster.filter(r=>building.floorIds.includes(r.home)).map(r=>r.id);
  let front;
  for(const map of building.floorIds){
   const room=bundle.scenes.get(map),entry=runtime.day.entries.get(map);
   const beds=[...room.records.values()].filter(o=>o.type==="bed_single");
   for(const [index,bed] of beds.entries()){
    if(occupied.has(bed.id)||roster.some(r=>r.home===map&&(r.bed??0)===index))continue;
    const station=bed.stations?.find(t=>t.action==="sleep"&&t.capacity>0);
    if(!station?.approach)continue;
    if(front===undefined&&entry)front=accessibleFront(bundle,entry,doors);
    const approach={map,...station.approach};
    const reserved=reservedPositions.has(key(map,approach.x,approach.y))||external.some(a=>same(a,approach));
    const steps=entry&&front?interiorDistance(bundle,runtime,approach,doors,external):null;
    const reachable=!reserved&&steps!==null;
    rows.push({building:building.id,name:building.name,map,bed:bed.id,station:station.id,approach,owners,reachable,
     approachSteps:reachable?front.steps+steps:null,insideSteps:reachable?steps:null,street:reachable?front.point:null,
     reason:!entry?"no-entry":!front?"door-or-route":reserved?"occupied-approach":steps===null?"interior-route":"consent-required"});
   }
  }
 }
 return rows.sort((a,b)=>Number(b.reachable)-Number(a.reachable)||(a.approachSteps??Infinity)-(b.approachSteps??Infinity)||a.bed.localeCompare(b.bed));
}
export function migrationWork(bundle,runtime,market,doors={}){
 if(bundle?.manifest.mapId!==TRIP_VILLAGE||!runtime?.day)return [];
 const residents=runtime.day.residents,out=[];
 const spot=p=>{
  if(!p)return null;
  if(p.map===TRIP_VILLAGE)return {point:p,steps:distance(bundle,bundle.spawn,p,doors),insideSteps:0};
  const entry=runtime.day.entries.get(p.map),front=accessibleFront(bundle,entry,doors);
  const insideSteps=entry?distance(bundle,entry.inside,p,doors):null;
  return front&&insideSteps!==null?{...front,insideSteps}:null;
 };
 for(const row of deliveryProspects(market)){
  const worker=residents.find(n=>n.id===row.source),recipient=residents.find(n=>n.id===row.recipient);
  // Source and recipient must be connected by the authored NPC's existing errand.
  if(!worker||!recipient||worker.errandKind!=="delivery"||worker.errandRecipient!==recipient.id)continue;
  const a=spot(worker.job),b=spot(worker.errand);
  const outdoors=a&&b&&a.steps!==null&&b.steps!==null?distance(bundle,a.point,b.point,doors):null;
  const steps=outdoors===null?null:outdoors+a.insideSteps+b.insideSteps;
  out.push({...row,sourcePoint:worker.job,deliveryPoint:worker.errand,street:a?.point??null,insideSteps:a?.insideSteps??null,routeSteps:steps,
   viable:steps!==null&&row.quantity>0&&row.sourceCash>=3&&!row.carrierCargo,
   reason:steps===null?"route":row.carrierCargo?"carrier-already-loaded":!row.quantity?"no-funded-demand":row.sourceCash<3?"no-payroll":"contract-required"});
 }
 return out.sort((a,b)=>Number(b.viable)-Number(a.viable)||(a.routeSteps??Infinity)-(b.routeSteps??Infinity)||a.source.localeCompare(b.source));
}
export function assessMigration(bundle,runtime,market,actor,doors={},external=[],agreements=[]){
 const eligible=actor?.map===TRIP_VILLAGE&&actor.travel?.phase==="visiting"&&!actor.family&&[0,4].includes(actor.account?.career?.role)&&
  (actor.vitals?.hp??0)>0&&actor.home?.food>0&&actor.home?.water>0&&actor.account.cash>=TRIP_RULES.minCash&&actor.account.jobs>0&&!actor.danger&&!actor.work&&!actor.account.parcel&&!actor.account.labor?.permit&&
  Math.min(actor.vitals?.hydration,actor.vitals?.satiety,actor.vitals?.rest)>=TRIP_RULES.minNeeds;
 const housing=migrationHousing(bundle,runtime,doors,external).map(h=>migrationReserved(agreements,h,null)?{...h,reachable:false,reason:"agreement-reserved"}:h),
  work=migrationWork(bundle,runtime,market,doors).map(w=>migrationReserved(agreements,null,w)?{...w,viable:false,reason:"agreement-reserved"}:w);
 const pairs=[],occupiedPilot=agreements.some(n=>n!==actor&&(n.migrationAgreement||n.settlement));
 if(eligible&&!occupiedPilot)for(const home of housing.filter(s=>s.reachable))for(const job of work.filter(s=>s.viable)){
  const commute=distance(bundle,home.street,job.street,doors);
  if(commute!==null)pairs.push({home,job,commute:commute+home.insideSteps+job.insideSteps});
 }
 pairs.sort((a,b)=>a.commute-b.commute||a.home.bed.localeCompare(b.home.bed)||a.job.source.localeCompare(b.job.source));
 // A pair is a proposal, never a lease, job, transfer or demographic change.
 return {eligible:!!eligible,housing,work,pairs,proposal:pairs[0]??null,admitted:false};
}
export function migrationReply(result){
 if(!result.eligible)return "Na razie nie planuję przeprowadzki. Najpierw muszę zadbać o zapasy, zarobki i swoje obowiązki.";
 if(!result.housing.some(h=>h.reachable))return "Rozważyłbym zamieszkanie tutaj, ale nie znalazłem dostępnego miejsca w domu, do którego mogę dotrzeć.";
 if(!result.work.some(w=>w.viable))return "Są tu wolne łóżka, lecz nie widzę teraz opłacalnej dostawy. Nie przeprowadzę się bez pracy.";
 if(!result.proposal)return "Zanim się osiedlę, muszę znaleźć miejsce, z którego można dotrzeć do pracy.";
 const {home,job}=result.proposal;
 return "Myślałem o tym. "+home.name+" ma wolne łóżko, a "+job.sourceName+" ma "+(definition(job.item)?.name||job.item)+" na dostawę do: "+job.recipientName+". Ale najpierw potrzebuję zgody gospodarzy i umowy o pracę. Na razie wracam do Koronogrodu.";
}

// The visitor independently surveys the loaded settlement once per visit.
// Persist IDs, not copied objects, money or a claimed dwelling. On the next
// visit the lead must be evaluated anew against current state.
export function considerMigration(bundle,runtime,market,actor,clock,doors={},external=[],agreements=[]){
 const t=actor?.travel,minute=gameMinute(clock);
 if(!runtime?.day||!market||t?.phase!=="visiting"||actor.map!==TRIP_VILLAGE||!Number.isSafeInteger(t.due)||
    minute===null||minute<t.due-TRIP_RULES.visitMinutes||minute>=t.due||t.prospect)return false;
 const result=assessMigration(bundle,runtime,market,actor,doors,external,agreements),p=result.proposal;
 t.prospect=p?{minute,home:p.home.building,bed:p.home.bed,source:p.job.source,recipient:p.job.recipient}:{minute};
 return true;
}

// Separate the read-only survey from negotiation; only visits can sign.
export function negotiateMigration(bundle,runtime,market,actor,actors,residents,clock,doors={},external=[]){
 const minute=gameMinute(clock);
 if(actor.migrationAgreement||minute===null||actor.travel?.phase!=="visiting"||
    !Number.isSafeInteger(actor.travel.due)||minute<actor.travel.due-TRIP_RULES.visitMinutes||minute>=actor.travel.due)return false;
 const result=assessMigration(bundle,runtime,market,actor,doors,external,actors);
 return result.pairs.some(pair=>reserveMigrationAgreement(actor,actors,market,pair,residents,minute));
}
