import {startSchedule} from "./npc-day.js?v=1.2.0";
import {migrationProfession} from "./migration-residence.js?v=1.0.0";
// M21/M22/M19: eligibility and opportunity discovery for an actual visitor.
// No address or market ownership is changed by a prospect. A vacant physical
// bed is not permission to move in, and demand is not a signed employment offer.
import {MIGRATION_TERMS,migrationReserved,reserveMigrationAgreement} from "./migration-agreement.js?v=1.0.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
import {deliveryProspects} from "./brzezina-market.js?v=1.3.0";
import {findRoute} from "./pathfinding.js?v=0.3.31";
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
function distance(bundle,a,b,doors){
 if(!legal(bundle,a)||!legal(bundle,b)||a.map!==b.map)return null;
 if(same(a,b))return 0;
 const r=findRoute({...a,floor:0},b,doors,{}, {localOnly:true});
 return same({...r.path.at(-1),map:a.map},b)?r.path.length:null;
}
function accessibleFront(bundle,entry,doors){
 if(!entry||doors?.[entry.door]&&doors[entry.door]!=="open")return null;
 const p=entry.front;
 const candidates=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>({map:p.map,x:p.x+dx,y:p.y+dy}));
 return candidates.map(c=>({point:c,steps:distance(bundle,bundle.spawn,c,doors)})).filter(c=>c.steps!==null).sort((a,b)=>a.steps-b.steps||a.point.y-b.point.y||a.point.x-b.point.x)[0]??null;
}
// Count authored beds only; upstairs beds cannot be used by the current
// village daily scheduler (it only has direct street entries).
export function migrationHousing(bundle,runtime,doors={},external=[]){
 if(bundle?.manifest.mapId!==TRIP_VILLAGE||!runtime?.day)return [];
 const residents=runtime.day.residents,occupied=new Set(residents.map(n=>n.bedFurniture?.objectId).filter(Boolean));
 const reservedPositions=new Set(residents.flatMap(n=>[n.bed,n.seat,n.table,n.job,n.errand].filter(Boolean)).map(p=>key(p.map,p.x,p.y)));
 const rows=[];
 for(const building of bundle.buildings.values()){
  if(!residential.has(building.type))continue;
  const owners=roster.filter(r=>building.floorIds.includes(r.home)).map(r=>r.id);
  for(const map of building.floorIds){
   const room=bundle.scenes.get(map),entry=runtime.day.entries.get(map),front=accessibleFront(bundle,entry,doors);
   const beds=[...room.records.values()].filter(o=>o.type==="bed_single");
   for(const [index,bed] of beds.entries()){
    if(occupied.has(bed.id)||roster.some(r=>r.home===map&&(r.bed??0)===index))continue;
    const station=bed.stations?.find(t=>t.action==="sleep"&&t.capacity>0);
    if(!station?.approach)continue;
    const approach={map,...station.approach};
    const reserved=reservedPositions.has(key(map,approach.x,approach.y))||external.some(a=>same(a,approach));
    const steps=entry&&front?distance(bundle,entry.inside,approach,doors):null;
    const reachable=!reserved&&steps!==null;
    rows.push({building:building.id,name:building.name,map,bed:bed.id,station:station.id,approach,owners,reachable,
     approachSteps:reachable?front.steps+steps:null,insideSteps:reachable?steps:null,street:reachable?front.point:null,
     reason:!entry?"stairs-not-supported":!front?"door-or-route":reserved?"occupied-approach":steps===null?"interior-route":"consent-required"});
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
 const pairs=[];
 if(eligible)for(const home of housing.filter(s=>s.reachable))for(const job of work.filter(s=>s.viable)){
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

// Prepare the named settlement scheduler transactionally. Existing stations,
// routes, positions and routines remain untouched if the new allocation fails.
export function attachMigrant(bundle,runtime,q,actor,player,clock,doors={},external=[],strict=false){
 if(!actor.migrationResidence||!runtime?.day)return false;
 if(runtime.actors.includes(actor))return true;
 const r=actor.migrationResidence,source=runtime.day.residents.find(n=>n.id===r.source),recipient=runtime.day.residents.find(n=>n.id===r.recipient);
 const room=bundle.scenes.get(r.home),bedIndex=room?[...room.records.values()].filter(o=>o.type==="bed_single").findIndex(o=>o.id===r.bed):-1;
 if(!source?.job||!recipient?.job||bedIndex<0)return false;
 const draft={...actor},current=r.position||{map:actor.map,x:actor.x,y:actor.y};
 const staging={...runtime,actors:[...runtime.actors,...external.filter(n=>n&&n!==actor&&!runtime.actors.some(a=>a.id===n.id)),draft]};
 const tmp={...q,routines:{...q.routines,[actor.id]:current}};
 const profile={home:r.home,bed:bedIndex,job:source.job,offset:17,errand:{x:recipient.job.x,y:recipient.job.y},shop:{delivery:[recipient.id]}};
 try{startSchedule(staging,bundle,tmp,player,clock,new Map([[actor.id,profile]]),{append:true});}catch{return false;}
 if(strict&&!same(draft,current))return false;
 // Real accessibility of the assigned approaches, independent of temporary
 // occupancy. Doors and dynamic obstacles still govern each actual step.
 for(const p of [draft.bed,draft.seat,draft.table,draft.job,draft.errand]){
  if(p.map===TRIP_VILLAGE){if(distance(bundle,bundle.spawn,p,doors)===null)return false;}
  else {const entry=staging.day.entries.get(p.map);if(!entry||!accessibleFront(bundle,entry,doors)||distance(bundle,entry.inside,p,doors)===null)return false;}
 }
 Object.assign(actor,draft,{index:24,path:[],important:false});migrationProfession(actor);
 runtime.actors.push(actor);runtime.day.residents.push(actor);q.routines[actor.id]=pointForMigration(actor);
 r.position=pointForMigration(actor);
 return true;
}
const pointForMigration=a=>({map:a.map,x:a.x,y:a.y});
export function settleMigration(bundle,runtime,q,actor,actors,residents,player,clock,doors={},external=[]){
 const a=actor.migrationAgreement,minute=gameMinute(clock);
 if(!a||minute===null||minute>=a.expires||actor.migrationResidence||actors.some(n=>n.migrationResidence)||
    actor.map!==TRIP_VILLAGE||actor.travel?.phase!=="visiting"||minute>=actor.travel.due||actor.family||actor.danger||actor.work||
    actor.account?.parcel||actor.account?.labor?.permit||!actor.home?.id?.startsWith("city_001.")||!q?.market||
    ![0,4].includes(actor.account?.career?.role)||actor.account.cash<MIGRATION_TERMS.visitorReserve||actor.home.food<1||actor.home.water<1||
    (actor.vitals?.hp??0)<=0||Math.min(actor.vitals?.hydration,actor.vitals?.satiety,actor.vitals?.rest)<25)return false;
 const market=q.market,host=residents.find(n=>n.id===a.host),employer=residents.find(n=>n.id===a.source),recipient=residents.find(n=>n.id===a.recipient),owner=market.people?.[a.host];
 const available=n=>n&&n.map?.startsWith(TRIP_VILLAGE)&&!n.danger&&!n.hostile&&(n.vitals?.hp??1)>0&&Math.min(n.vitals?.hydration??100,n.vitals?.satiety??100,n.vitals?.rest??100)>=25;
 if(!available(host)||!available(employer)||!available(recipient)||!Number.isSafeInteger(owner?.cash)||owner.cash<MIGRATION_TERMS.hostReserve||owner.cash+a.deposit>1000000)return false;
 const housing=migrationHousing(bundle,runtime,doors,[player,...external]).find(h=>h.bed===a.bed&&h.map===a.home&&h.reachable&&h.owners.includes(a.host));
 const job=migrationWork(bundle,runtime,market,doors).find(w=>w.source===a.source&&w.recipient===a.recipient&&w.viable);
 if(!housing||!job)return false;
 const r={version:1,home:a.home,bed:a.bed,host:a.host,source:a.source,recipient:a.recipient,moved:minute,from:actor.home.id,wage:a.wage,cargo:0,cargoLots:[],paidDay:0,expires:a.expires,lastMeal:"",position:pointForMigration(actor)};
 actor.migrationResidence=r;
 if(!attachMigrant(bundle,runtime,q,actor,player,clock,doors,external,true)){delete actor.migrationResidence;return false;}
 // No resource duplication: release the old address only after successful
 // physical arrival and scheduling, transfer the deposit, retain escrow.
 owner.cash+=a.deposit;
 actor.home={...actor.home,id:r.home,bed:r.bed,sleep:null};delete actor.home.relocation;
 delete actor.migrationAgreement;delete actor.travel;delete actor.indoor;delete actor.routine;delete actor.delivery;delete actor.talk;
 Object.assign(actor,{returning:false,goal:null,goalName:null,path:[],floor:0});
 return true;
}
