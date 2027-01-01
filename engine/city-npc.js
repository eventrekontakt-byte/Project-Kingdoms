import {restoreMigrationResidence,residenceSave,migrationProfession,advanceMigrants} from "./migration-residence.js?v=1.0.0";
import {restoreMigrationAgreement,migrationReserved} from "./migration-agreement.js?v=1.0.0";
import {advanceJourneys,awayOnTrip,cancelDeparture,cityJourneyResidents,installJourney,journeySave,leaveCity,restoreJourney,reviewJourneys,tripGate} from "./city-journeys.js?v=1.0.0";
import {reviewHousing,restoreRelocation} from "./city-relocation.js?v=1.0.0";
import {advanceNeeds} from "../systems/vitals.js?v=1.3.4";
import {needsWorkshop,startWorkshop,restoreWorkshop,saveWorkshop,advanceWorkshop,stepWorkshop} from "./city-workshop.js?v=1.2.0";
import {canEnter,enterRoom,restoreRoom,interiorSave,stepRoom} from "./city-interior.js?v=1.1.0";
import {localIncident,restoreDanger,react,exposed,unsafeCell,directExit,escapeStep} from "./city-danger.js?v=1.1.0";
import {reviewGoals} from "./city-goals.js?v=1.0.0";
import {restoreReputation,checkDeadline,exchangeAccounts} from "./city-reputation.js?v=1.1.0";
import {recoverHomes,validBed,bindFamilies,joinHouse,prepareHouse} from "./city-family.js?v=1.1.0";
import {updateLabor,market,depots,account,syncProfession,career,courier,deliver,order} from "./city-trade.js?v=1.7.0";
import {homesFor,household,advanceHousehold,enterHome} from "./city-home.js?v=1.4.0";
import {restoreRumors} from "./city-rumors.js?v=1.0.0";
import {restorePlayerMemory} from "./city-player.js?v=1.2.0";
import {personalityFor} from "./city-relations.js?v=1.0.0";
// DNS-CITY R1 — shared MFS public-navigation foundation (ordinary pedestrians).
// Logical geometry and explicit zones decide access; artwork never does.
import {meetNeighbors,advanceTalks,restoreMeetings,saveMeetings} from "./city-social.js?v=1.6.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {cityNpcProfile} from "./city-npc-appearance.js?v=1.0.0";
import {cityNpcVitals,cityNpcNeedPace,gameMinute} from "./city-npc-needs.js?v=1.0.0";
import {CITY_ROUTINE_RULES,cityRoutineIndex,validateCityClaims,cityDayPhase,restoreCityRoutine,exportCityRoutine,releaseCityRoutine,chooseCityRoutine,cityRoutineWanted,beginCityRoutine,arriveCityRoutine,cityRoutineSegment,advanceCityRoutineActions} from "./city-npc-routine.js?v=1.2.0";
export const CITY_NPC_RULES=Object.freeze({version:1,maxActors:24,sector:16,sectorRadius:2,plansPerTick:2,stepsPerTick:8,searchLimit:240,walkRadius:10});
const cache=new WeakMap(),cursors=new WeakMap(),dirs=[[1,0,"right"],[0,1,"down"],[-1,0,"left"],[0,-1,"up"]];
const directions=new Set(dirs.map(v=>v[2]));
const names=["Aldan","Mira","Edric","Nela","Oren","Livia","Rovan","Tessa","Bran","Ilva","Soren","Alina","Kilian","Freda","Radan","Edda","Milo","Sela","Arven","Nina","Toran","Vela","Borin","Jora"];
const isPoint=(s,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<s.width&&y<s.height;
const key=(s,x,y)=>y*s.width+x;
const roll=n=>(Math.imul(n,1664525)+1013904223)>>>0;
const allowedZone=o=>/^N[34]$/.test(o.type)&&o.ambientSpawn===true&&(!o.access||o.access==="Z0");
const zoneRecord=o=>/^N[0-9]$/.test(o.type);
const restricted=o=>zoneRecord(o)&&(!allowedZone(o));
const coords=(s,k)=>({x:k%s.width,y:Math.floor(k/s.width)});
const nearSector=(a,p)=>Math.abs(Math.floor(a.x/16)-Math.floor(p.x/16))<=CITY_NPC_RULES.sectorRadius&&Math.abs(Math.floor(a.y/16)-Math.floor(p.y/16))<=CITY_NPC_RULES.sectorRadius;

export function cityPublicNavigation(bundle){
 if(!bundle)return null;if(cache.has(bundle))return cache.get(bundle);
 const s=bundle.scenes.get(bundle.manifest.mapId),area=s.width*s.height,legal=new Uint8Array(area),denied=new Uint8Array(area),zoneByCell=new Map();
 const zones=[...s.records.values()].filter(zoneRecord);
 for(const z of zones.filter(allowedZone).sort((a,b)=>a.type.localeCompare(b.type))){
  for(const k of rasterize(z.geometry,s.width,s.height)){legal[k]=1;zoneByCell.set(k,z);}
 }
 // N0, assigned/private/restricted zones and parcels override public density.
 for(const z of zones.filter(restricted))for(const k of rasterize(z.geometry,s.width,s.height))denied[k]=1;
 for(const p of bundle.parcels.values())for(const k of p.cells)denied[k]=1;
 for(const sc of bundle.scenes.values())if(sc!==s)for(const p of sc.portals.values())if(p.map===s.id&&isPoint(s,p.x,p.y))denied[key(s,p.x,p.y)]=1;
 for(const p of [bundle.spawn,...(s.worldExits||[])])if(p&&isPoint(s,p.x,p.y)){
  // Keep the immediate arrival area free for entry/recovery.
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(isPoint(s,p.x+dx,p.y+dy))denied[key(s,p.x+dx,p.y+dy)]=1;
 }
 for(let k=0;k<area;k++)if(legal[k]){
  const {x,y}=coords(s,k);
  if(denied[k]||s.blocked(x,y)||s.objects.has(k)||s.portals.has(k)||s.doors.has(k)||!["road","stone","wood","grass","meadow"].includes(s.tile(x,y))){legal[k]=0;zoneByCell.delete(k);}
 }
 // Geometry is immutable for the lifetime of a map bundle.
 const edges=new Array(area),empty=Object.freeze([]);
 function neighbors(k){
  if(!legal[k])return empty;
  if(edges[k])return edges[k];
  const {x,y}=coords(s,k),out=[];
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,n=key(s,nx,ny);if(isPoint(s,nx,ny)&&legal[n]&&Math.abs(s.elevation[n]-s.elevation[k])<=1)out.push(n);}
  return edges[k]=Object.freeze(out);
 }
 const pool=[];for(let k=0;k<area;k++)if(legal[k]&&neighbors(k).length>=1)pool.push(k);
 const graph={scene:s,legal,pool,zoneByCell,neighbors,allowed(x,y){return isPoint(s,x,y)&&legal[key(s,x,y)]===1;}};
 cache.set(bundle,graph);return graph;
}
function makeActor(s,i,k,saved){
 const seed=Number.isInteger(saved?.seed)&&saved.seed>=0&&saved.seed<=0xffffffff?saved.seed:roll(i+1);
 const id="city-bg-"+i,visualProfile=cityNpcProfile(id),vitals=cityNpcVitals(id,saved?.vitals);
 return {id,map:s.id,...coords(s,k),direction:directions.has(saved?.direction)?saved.direction:"down",name:names[i],role:"Przechodzień",simulationClass:"ambient",simulationLevel:0,appearanceId:visualProfile.id,visualProfile,personality:personalityFor(id,saved?.personality),color:visualProfile.fallback.color,skin:visualProfile.fallback.skin,vitals,needPace:cityNpcNeedPace(vitals),started:-1,duration:380,seed,nextMove:0,path:[],goal:null,goalName:null,blockedAttempts:0};
}
export function createCityBackground(bundle,count=CITY_NPC_RULES.maxActors,saved=null,player=null,clock=null,agreementClock=clock){
 const graph=cityPublicNavigation(bundle);if(!graph)return [];
 const {scene:s,pool}=graph,limit=Math.min(CITY_NPC_RULES.maxActors,pool.length,Math.max(0,Number.isInteger(count)?count:0));
 const valid=saved?.version===CITY_NPC_RULES.version&&saved?.map===s.id&&saved?.mapRevision===bundle.manifest.mapRevision&&Array.isArray(saved.actors);
 const byId=new Map(),used=new Set(),claimed=new Set();
 if(player?.map===s.id&&!player.floor&&isPoint(s,player.x,player.y))used.add(key(s,player.x,player.y));
 if(valid)for(const a of saved.actors.slice(0,CITY_NPC_RULES.maxActors))if(a&&typeof a.id==="string"&&!byId.has(a.id))byId.set(a.id,a);
 const homes=homesFor(bundle,graph),assigned=new Set(),sleeping=new Map(),minute=gameMinute(clock);
 if(!homes.length)return [];
 const settled=new Map();
 for(const [id,a] of byId){const r=s.id==="city_001"&&restoreMigrationResidence(a.migrationResidence,gameMinute(agreementClock));if(r&&homes.some(h=>h.id===r.from)&&a.home?.id===r.home&&a.home?.bed===r.bed&&!settled.size&&/^city-bg-\d+$/.test(id)&&Number(id.slice(8))<limit)settled.set(id,r);}
 const trips=new Map();
 for(const [id,a] of byId){if(settled.has(id))continue;let t=restoreJourney(a.travel,graph,minute,bundle);if(t?.phase&&(a.home?.sleep||a.work||a.account?.parcel||a.account?.labor?.permit))t={lastDay:t.lastDay,excusedDay:t.excusedDay,phase:null};if(t)trips.set(id,t);}
 // A damaged save cannot create multiple concurrent trips.
 let activeTrip=false;for(const [id,t] of trips)if(t.phase){if(activeTrip)trips.set(id,{lastDay:t.lastDay,excusedDay:t.excusedDay,phase:null});else activeTrip=true;}
 const accepted=new Map(),recovered=recoverHomes(byId,homes,limit),reserved=new Map(recovered),beds=new Set();
 for(const h of recovered.values()){assigned.add(h);beds.add(h.bed);}
 for(let i=0;i<limit;i++){
  const a=byId.get("city-bg-"+i),h=a?.home,t=h?.sleep;if(settled.has("city-bg-"+i))continue;
  const home=homes.find(v=>v.id===h?.id&&validBed(i,v,h.bed,byId,recovered));
  if(!home||beds.has(h.bed))continue;
  beds.add(h.bed);
  reserved.set(i,home);assigned.add(home);
  if(!t||!graph.allowed(a.x,a.y)||key(s,a.x,a.y)!==home.cell||!Number.isSafeInteger(t.since)||t.since<0||!Number.isInteger(t.minutes)||t.minutes<0||t.minutes>480||minute!==null&&t.since+t.minutes>minute)continue;
  sleeping.set(i,home);
 }
 // Reserve valid saved positions first, so repairing an invalid row cannot displace another identity.
 for(let i=0;i<limit;i++){const a=byId.get("city-bg-"+i);if(!a||settled.has(a.id)||sleeping.has(i)||awayOnTrip({travel:trips.get(a.id)})||!graph.allowed(a.x,a.y))continue;const k=key(s,a.x,a.y);if(used.has(k)||!graph.neighbors(k).length)continue;accepted.set(i,k);used.add(k);}
 const actors=[],trade=market(valid?saved.market:undefined),points=depots(bundle,graph);
 for(let i=0;i<limit;i++){
  const a=byId.get("city-bg-"+i),r=settled.get("city-bg-"+i);
  if(r){
   const actor=makeActor(s,i,pool[0],a);
   actor.home=household({id:r.home,bed:r.bed},a.home,gameMinute(agreementClock));
   actor.market=trade;actor.account=account(a.account,clock?.day,points,actor);
   actor.playerMemory=restorePlayerMemory(a.playerMemory,gameMinute(agreementClock));actor.migrationResidence=r;
   Object.assign(actor,{map:"npc-transit",path:[],floor:0});migrationProfession(actor);
   actors.push(actor);continue;
  }
  const trip=trips.get("city-bg-"+i),away=awayOnTrip({travel:trip});let k=away?trip.gate:sleeping.get(i)?.cell??accepted.get(i);
  if(k===undefined){const base=Math.floor((i+.5)*pool.length/limit);for(let n=0;n<pool.length;n++){const q=pool[(base+n)%pool.length];if(!used.has(q)&&homes[0].distances[q]>=0){k=q;used.add(k);break;}}}
  if(k===undefined)continue;const actor=makeActor(s,i,k,a);
  let home=reserved.get(i);
  if(homes[0].distances[k]<0){
   const replacement=pool.find(v=>homes[0].distances[v]>=0&&!used.has(v));
   if(replacement===undefined)continue;
   used.delete(k);k=replacement;used.add(k);accepted.delete(i);Object.assign(actor,coords(s,k));
  }
  home??=homes.filter(v=>!assigned.has(v)&&v.distances[k]>=0).sort((a,b)=>a.distances[k]-b.distances[k])[0];
  if(!home)continue;
  assigned.add(home);actor.home=household(home,a?.home,minute);
  const relocation=restoreRelocation(a?.home?.relocation,home,homes,minute);
  if(relocation){if(a?.home?.sleep)relocation.pending=false;actor.home.relocation=relocation;}
  if(reserved.has(i)&&!recovered.has(i))actor.home.bed=a.home.bed;
  if(sleeping.has(i)){actor.home.sleep={since:a.home.sleep.since,minutes:a.home.sleep.minutes};actor.map=home.id+".sleep";}
  if(actor.home.sleep)restoreRoom(bundle,actor,a.room,actors,player);
  actor.market=trade;actor.account=account(a?.account,clock?.day,points,actor);syncProfession(actor,points);
  actor.playerMemory=restorePlayerMemory(a?.playerMemory,gameMinute(clock));
  if(Number.isInteger(a?.goal)&&graph.legal[a.goal]&&a.goal!==k&&accepted.has(i)){actor.goal=a.goal;actor.goalName=graph.zoneByCell.get(a.goal)?.name||null;}
  restoreCityRoutine(graph,actor,accepted.has(i)?a?.dayPlan:{lastStop:a?.dayPlan?.lastStop,marketAfter:a?.dayPlan?.marketAfter,retryAfter:a?.dayPlan?.retryAfter},claimed,gameMinute(clock));
  if(a?.returning===true&&accepted.has(i)&&!actor.routine&&(!clock||clock.hour>=20||clock.hour<5))actor.returning=true;
  if(a?.work){
   restoreWorkshop(bundle,actor,a.work,points,actors,player,minute,a);
   if(actor.work)accepted.delete(i);
  }
  restoreDanger(s,actor,a?.danger,minute);
  installJourney(actor,trip,graph);
  const agreement=restoreMigrationAgreement(a?.migrationAgreement,gameMinute(agreementClock));
  if(agreement&&!settled.size&&!migrationReserved(actors,{map:agreement.home,bed:agreement.bed},{source:agreement.source}))actor.migrationAgreement=agreement;
  actors.push(actor);
 }
 bindFamilies(actors.filter(a=>!a.migrationResidence),homes,!valid);
 const ids=new Set(actors.map(a=>a.id));
 for(const a of actors){
  a.reputation=restoreReputation(byId.get(a.id)?.reputation,a.id,ids,minute);
  checkDeadline(a,minute);
 }
 for(const a of actors)a.rumors=restoreRumors(byId.get(a.id)?.rumors,a.id,ids,gameMinute(clock));
 restoreMeetings(graph,actors,valid?saved.social:null,accepted,clock);
 react(cityJourneyResidents(actors),minute,null,releaseCityRoutine);
 return actors;
}
export function exportCityBackground(bundle,actors){
 if(!bundle)return null;return {version:CITY_NPC_RULES.version,map:bundle.manifest.mapId,mapRevision:bundle.manifest.mapRevision,market:market(actors[0]?.market),social:saveMeetings(actors),actors:actors.slice(0,CITY_NPC_RULES.maxActors).map(a=>({id:a.id,...(a.danger?{danger:{...a.danger}}:{}),reputation:structuredClone(a.reputation),returning:Boolean(a.returning),account:structuredClone(a.account),home:structuredClone(a.home),...saveWorkshop(a),...interiorSave(a),...journeySave(a,cityPublicNavigation(bundle)),...(a.travel?{travel:structuredClone(a.travel)}:{}),...(a.migrationAgreement?{migrationAgreement:structuredClone(a.migrationAgreement)}:{}),...(a.migrationResidence?{migrationResidence:residenceSave(a)}:{}),direction:a.direction,appearanceId:a.appearanceId,personality:{...a.personality},playerMemory:restorePlayerMemory(a.playerMemory),rumors:a.rumors.map(r=>({...r,route:[...r.route]})),vitals:{...a.vitals},dayPlan:exportCityRoutine(a),seed:a.seed,goal:Number.isInteger(a.goal)?a.goal:null}))};
}
export function cityBackgroundAt(actors,player,x,y){
 if(!player||player.floor)return null;
 return actors.find(a=>a.map===player.map&&a.x===x&&a.y===y)||null;
}
export function cityBackgroundSummary(bundle,actors,player){
 actors=actors.filter(a=>!a.migrationResidence);
 const local=bundle&&bundle.scenes.has(player?.map)?actors.filter(a=>a.map===player.map&&nearSector(a,player)):[];
 return {total:actors.length,local:local.length,routing:local.filter(a=>a.path.length>0).length,performing:actors.filter(a=>a.routine?.phase==="perform").length,planned:actors.filter(a=>a.routine?.phase==="travel").length};
}
function plan(graph,a,occupied){
 const s=graph.scene,start=key(s,a.x,a.y),queue=[start],parent=new Map([[start,-1]]),distance=new Map([[start,0]]),targets=[];
 let target=null;a.seed=roll(a.seed);
 for(let i=0;i<queue.length&&target===null;i++){
  const k=queue[i],d=distance.get(k);
  if(k===a.goal&&k!==start){target=k;break;}
  if(d>=3)targets.push(k);
  if(d>=CITY_NPC_RULES.walkRadius)continue;
  const next=graph.neighbors(k);
  for(let j=0;j<next.length&&queue.length<CITY_NPC_RULES.searchLimit;j++){
   const n=next[(j+a.seed%next.length)%next.length];
   if(parent.has(n)||occupied.has(n))continue;
   parent.set(n,k);distance.set(n,d+1);queue.push(n);
  }
 }
 if(target===null){const choices=targets.length?targets:queue.slice(1);if(choices.length)target=choices[(a.seed>>>8)%choices.length];}
 if(target===null){a.path=[];a.goal=null;a.goalName=null;return false;}
 const path=[];for(let k=target;k!==start;k=parent.get(k))path.push(k);
 a.path=path.reverse();a.goal=target;a.goalName=graph.zoneByCell.get(target)?.name||null;return true;
}
export function advanceCityBackgroundRoutines(bundle,actors,elapsed,clock,incident=null,playerTask=null){
 const minute=gameMinute(clock);
 if(!bundle||minute===null||!Number.isSafeInteger(elapsed)||elapsed<1)return 0;
 const graph=cityPublicNavigation(bundle);actors=cityJourneyResidents(actors);
 react(actors,minute,localIncident(graph.scene,incident),releaseCityRoutine);
 for(const n of actors){if(n.work)advanceWorkshop(bundle,n,depots(bundle,graph),clock,minute,elapsed);checkDeadline(n,minute);advanceHousehold(n,elapsed,minute);}
 advanceTalks(graph,actors,elapsed,clock);
 return advanceCityRoutineActions(graph,actors,elapsed,clock,playerTask);
}
export function stepCityBackground(bundle,actors,player,doors,now,clock=null,speaker=null,incident=null,external=[],playerTask=null,coarse=false,travelPlan=null){
 if(!bundle||!player||!bundle.scenes.has(player.map)||player.floor||!Number.isFinite(now)||!actors.length)return false;
 const all=actors.filter(a=>!a.migrationResidence);actors=cityJourneyResidents(actors);if(!actors.length)return false;
 const graph=cityPublicNavigation(bundle),s=graph.scene,used=new Set(actors.filter(a=>!a.home.sleep&&!a.work).map(a=>key(s,a.x,a.y)));
 for(const a of external)if(a.map===s.id&&isPoint(s,a.x,a.y))used.add(key(s,a.x,a.y));
 const outdoors=player.map===s.id;
 if(outdoors&&isPoint(s,player.x,player.y))used.add(key(s,player.x,player.y));
 const reserved=new Set(actors.filter(a=>a.work).map(a=>key(s,a.indoor.x,a.indoor.y)));
 const focus=outdoors?player:{x:-1000,y:-1000};
 const minute=gameMinute(clock),routines=minute!==null?cityRoutineIndex(graph):null;
 const event=localIncident(s,incident);
 const start=coarse?Math.floor(minute/15)%actors.length:cursors.get(actors)||0;
 const stepLimit=coarse?actors.length:CITY_NPC_RULES.stepsPerTick,planLimit=coarse?actors.length:CITY_NPC_RULES.plansPerTick;
 let changed=react(actors,minute,event,releaseCityRoutine),plans=0,steps=0;
 if(routines&&validateCityClaims(graph,actors,clock,playerTask))changed=true;
 if(routines){
  const points=depots(bundle,graph);
  if(reviewJourneys(all,graph,clock,minute,travelPlan,speaker))changed=true;
  updateLabor(all,clock,minute,points);
  if(reviewHousing(bundle,graph,all,clock,homesFor(bundle,graph),points,{doors,external,player}))changed=true;
 }
 // A distant unfinished journey cannot monopolize a public approach.
 if(routines&&!coarse)for(const a of actors)if(a.routine?.phase==="travel"&&!nearSector(a,focus)){releaseCityRoutine(a,minute,5);changed=true;}
 // Only an active face-to-face exchange can briefly pause an idle walker.
 const listening=a=>a===speaker&&!a.routine&&minute!==null&&minute<a.listenUntil&&
  Math.abs(a.x-player.x)+Math.abs(a.y-player.y)<=1&&Math.min(a.vitals.rest,a.vitals.hydration,a.vitals.satiety)>25;
 if(routines&&!coarse&&meetNeighbors(graph,actors,clock,now,a=>!a.travel?.phase&&!a.work&&!a.danger&&!a.home.sleep&&!a.returning&&!a.delivery&&nearSector(a,focus)&&!listening(a),used))changed=true;
 for(let i=0;i<actors.length;i++){
  const a=actors[(start+i)%actors.length];
  if(a.talk||listening(a)||!coarse&&now<a.nextMove||a.routine?.phase==="perform")continue;
  if(a.work){
   if(routines&&steps<stepLimit){
    let moved=false;
    for(let j=0;j<(coarse?10:1)&&a.work;j++){
     if(!stepWorkshop(bundle,a,[...actors,...external],player,doors,minute,now,used,depots(bundle,graph),clock))break;
     moved=true;
    }
    if(moved){steps++;changed=true;}
   }
   continue;
  }
  if(a.home.sleep){
   if(a.indoor){
    if(steps<stepLimit){
     let moved=false;
     for(let j=0;j<(coarse?10:1)&&a.home.sleep;j++){
      if(!stepRoom(bundle,a,coarse?[...actors,...external]:actors,player,doors,minute,now,used))break;
      moved=true;
     }
     if(moved){steps++;changed=true;}
    }
    continue;
   }
   const at=key(s,a.x,a.y);
   if(!a.danger&&a.home.sleep.minutes===480&&!used.has(at)){
    a.home.sleep=null;a.home.nights=Math.min(99999,a.home.nights+1);a.map=s.id;used.add(at);changed=true;
   }
   continue;
  }
  if(a.travel?.phase==="departing"){
   const gate=tripGate(graph,a.travel.gate);
   if(!gate||a.danger||minute===null||minute>=a.travel.due||Math.min(a.vitals.hydration,a.vitals.satiety,a.vitals.rest)<25||!a.home.food||!a.home.water){cancelDeparture(a);changed=true;}
   else{
    if(steps>=stepLimit)continue;
    const old=key(s,a.x,a.y);
    if(old===gate.cell){if(leaveCity(a,graph,minute)){if(!outdoors||old!==key(s,player.x,player.y))used.delete(old);steps++;}else cancelDeparture(a);changed=true;continue;}
    const occupied={has:k=>used.has(k)||reserved.has(k)||(event&&unsafeCell(s,k,a,event))||Boolean(routines&&actors.some(b=>b!==a&&b.routine&&routines.byId.get(b.routine.stationId)?.cell===k))};
    if(a.path.length&&(!graph.neighbors(old).includes(a.path[0])||occupied.has(a.path[0])))a.path=[];
    if(!a.path.length){if(plans>=planLimit)continue;plans++;a.path=cityRoutineSegment(graph,a,gate,occupied,CITY_NPC_RULES);}
    let prior=old,walked=0;
    while(a.path.length&&walked<(coarse?Math.max(1,Math.floor(10*a.needPace)):1)){
     const next=a.path[0];if(occupied.has(next)||!graph.neighbors(prior).includes(next))break;
     const from=coords(s,prior),p=coords(s,next);a.fromX=from.x;a.fromY=from.y;a.x=p.x;a.y=p.y;
     a.direction=dirs.find(([dx,dy])=>dx===a.x-from.x&&dy===a.y-from.y)[2];a.path.shift();prior=next;walked++;a.seed=roll(a.seed);
    }
    if(walked){if(!outdoors||old!==key(s,player.x,player.y))used.delete(old);used.add(prior);a.started=coarse?-1:now;a.duration=Math.round(380/a.needPace);steps++;changed=true;}
    a.goalName=gate.name;a.nextMove=now+(walked?Math.round(500/a.needPace):800);continue;
   }
  }
  const fleeing=Boolean(a.danger);
  if(fleeing&&!exposed(a,actors))continue;
  const night=!fleeing&&routines&&(clock.hour>=20||clock.hour<5);
  // Crossing a service approach on the walk home must not restart a bench visit.
  const returning=night&&!a.routine&&(a.home.relocation?.pending||a.returning||((a.vitals.rest<80||clock.hour>=20)&&
   (a.lastStop?.kind==="rest"||!routines.stations.some(st=>st.cell===key(s,a.x,a.y)))));
  if(Boolean(a.returning)!==Boolean(returning)){a.path=[];a.goal=null;a.goalName=null;a.returning=Boolean(returning);}
  const points=routines?depots(bundle,graph):null;
  const job=!fleeing&&points&&courier(a,clock.day,clock.hour,points,key(s,a.x,a.y),actors);
  if((a.delivery||null)!==(job?.name||null)){a.path=[];a.goal=null;a.goalName=null;a.delivery=job?.name||null;}
  const remote=!coarse&&!fleeing&&!returning&&!job&&!nearSector(a,focus);
  if(remote&&(!routines||a.lastDistantStep===minute||(minute+(start+i)%actors.length)%3!==0))continue;
  // Keep the last three steps clear for the departing worker. A single
  // approaching customer gets the lane, including on cached path segments.
  if(job&&(job.type==="mill"||job.type==="bakery")){
   const distance=job.distances[key(s,a.x,a.y)];
   if(distance>0&&distance<=4){
    const waiting=reserved.has(job.cell)||used.has(job.cell)||actors.some(b=>{
     if(b===a||b.indoor||b.delivery!==job.name||b.danger)return false;
     const d=job.distances[key(s,b.x,b.y)];
     return d>=0&&(d<distance||d===distance&&b.id<a.id);
    });
    if(waiting)continue;
   }
  }
  // Both planning and previously cached steps respect other actors' approach cells.
  // Read live routines so claims and cancellations take effect within this tick.
  const occupied={has:k=>used.has(k)||reserved.has(k)||(!fleeing&&event&&unsafeCell(s,k,a,event))||Boolean(routines&&actors.some(other=>
   other!==a&&other.routine&&routines.byId.get(other.routine.stationId)?.cell===k))};
  if(fleeing){
   if(steps>=stepLimit)continue;
   let next=a.escapeRoute?.shift();
   if(next===undefined||occupied.has(next)||!graph.neighbors(key(s,a.x,a.y)).includes(next)){
    delete a.escapeRoute;
    next=directExit(graph,a,occupied);
   }
   if(next===undefined){
    if(plans>=planLimit)continue;
    plans++;next=escapeStep(graph,a,occupied);
   }
   if(next===null){a.nextMove=now+800;continue;}
   a.path=[next];
  }
  // Coarse travel outside the active sectors uses the same legal cells and move budget.
  // Never claim a distant service or consume anything as a side effect of moving.
  if(returning){
   joinHouse(a);
   const home=homesFor(bundle,graph).find(h=>h.id===a.home.id);
   if(home.cell===key(s,a.x,a.y)){
    if(steps>=stepLimit||!canEnter(bundle,a,coarse?[...actors,...external]:actors,player,doors))continue;
    steps++;
    for(const kin of a.family?.kin||[]){
     const peer=actors.find(p=>p.id===kin.id);
     if(peer?.home.sleep&&peer.home.id===a.home.id)exchangeAccounts(a,peer,minute);
    }
    order(a,clock.day,a.market,prepareHouse(a,actors,clock.day));
    reviewGoals(a,career(a).score);enterHome(a,minute);enterRoom(bundle,a);if(a.home.relocation)a.home.relocation.pending=false;checkDeadline(a,minute);a.returning=false;used.delete(home.cell);changed=true;continue;
   }
   if(!a.path.length){
    if(plans>=planLimit)continue;
    plans++;a.path=cityRoutineSegment(graph,a,home,occupied,CITY_NPC_RULES);
    if(!a.path.length){a.nextMove=now+800;continue;}
   }
  }
  if(job){
   const at=key(s,a.x,a.y);
   if(at===job.cell){
    if(needsWorkshop(a)){
     if(steps>=stepLimit)continue;
     if(startWorkshop(bundle,a,job,[...actors,...external],player,doors,now)){
      steps++;used.delete(at);reserved.add(at);changed=true;
     }else a.nextMove=now+880;
     continue;
    }
    deliver(a,clock.day,clock.hour,points,at,a.market,actors);a.delivery=null;a.nextMove=now+800;changed=true;continue;
   }
   if(!a.path.length){
    if(plans>=planLimit)continue;
    plans++;a.path=cityRoutineSegment(graph,a,job,occupied,CITY_NPC_RULES);
    if(!a.path.length){a.nextMove=now+800;continue;}
   }
  }
  if(remote){
   if(steps>=stepLimit)continue;
   a.lastDistantStep=minute;
   const at=key(s,a.x,a.y);
   const target=routines.stations.find(st=>st.kind==="drink"&&a.vitals.hydration<=50&&st.distances[at]>2);
   const free=graph.neighbors(at).filter(k=>!occupied.has(k)&&!routines.stations.some(st=>st.cell===k));
   if(!free.length)continue;
   const next=target?free.sort((x,y)=>target.distances[x]-target.distances[y])[0]:free[(a.seed>>>8)%free.length];
   a.path=[next];a.goal=null;a.goalName=null;
  }
  if(!a.path.length){
   if(plans>=planLimit)continue;plans++;
   if(routines){
    if(a.routine&&!cityRoutineWanted(a,clock))releaseCityRoutine(a);
    const candidate=chooseCityRoutine(graph,a,actors,clock,occupied,playerTask);
    // Reassess at every segment boundary; a new feasible higher need interrupts the outing.
    if(a.routine&&candidate&&candidate.kind!==a.routine.kind){releaseCityRoutine(a);beginCityRoutine(a,candidate);changed=true;}
    else if(!a.routine&&candidate){beginCityRoutine(a,candidate);changed=true;}
    if(a.routine){
     const st=routines.byId.get(a.routine.stationId),at=key(s,a.x,a.y);
     if(!st){releaseCityRoutine(a,minute);changed=true;}
     else if(at===st.cell){arriveCityRoutine(graph,a,st);changed=true;continue;}
     else{
      const segment=cityRoutineSegment(graph,a,st,occupied,CITY_NPC_RULES);
      if(segment.length){a.path=segment;a.goal=segment.at(-1);a.goalName=st.name;a.blockedAttempts=0;}
      else if(++a.blockedAttempts>=3){releaseCityRoutine(a,minute);changed=true;}
      else{a.nextMove=now+650;continue;}
     }
    }
   }
   if(!a.path.length&&!plan(graph,a,occupied)){a.nextMove=now+800;continue;}
  }
  if(steps>=stepLimit)continue;
  const old=key(s,a.x,a.y);let next=a.path[0];
  if(occupied.has(next)||!graph.neighbors(old).includes(next)){
   a.nextMove=now+450;
   if(++a.blockedAttempts>=2){a.path=[];a.goal=null;if(a.routine&&routines){releaseCityRoutine(a,minute);changed=true;}else{a.goalName=null;a.blockedAttempts=0;}}
   continue;
  }
  // S2 crosses only a bounded legal segment per quarter-hour, not a rendered
  // sequence of footsteps. Every edge and occupied cell is still checked.
  let prior=old,walked=0;
  const budget=coarse?Math.max(1,Math.floor(10*a.needPace)):1;
  while(walked<budget&&a.path.length){
   const cell=a.path[0];
   if(occupied.has(cell)||!graph.neighbors(prior).includes(cell))break;
   const from=coords(s,prior),p=coords(s,cell);
   a.fromX=from.x;a.fromY=from.y;a.x=p.x;a.y=p.y;
   a.direction=dirs.find(([dx,dy])=>dx===a.x-a.fromX&&dy===a.y-a.fromY)[2];
   a.path.shift();prior=cell;next=cell;walked++;a.seed=roll(a.seed);
  }
  if(!outdoors||old!==key(s,player.x,player.y))used.delete(old);used.add(next);
  a.started=coarse?-1:now;a.duration=Math.round(380/a.needPace);a.blockedAttempts=0;
  if(!a.path.length){a.goal=null;const st=a.routine&&routines?.byId.get(a.routine.stationId);if(st&&next===st.cell)arriveCityRoutine(graph,a,st);else if(!st)a.goalName=null;a.nextMove=now+Math.round((700+a.seed%1100+(routines&&!st&&cityDayPhase(clock)==="night"?400:0))/a.needPace);}else a.nextMove=now+Math.round((430+a.seed%160)/a.needPace);
  if(fleeing)a.nextMove=now+a.duration+30;
  steps++;changed=true;
 }
 cursors.set(actors,(start+1)%actors.length);return changed;
}

// DNS 3.0 S2: one campaign clock, existing city economy and physical station
// claims. No wall-clock progression and no second population or market.
export const CITY_AWAY_BATCH=360;
export function cityClockAt(minute){return {day:Math.floor(minute/1440)+1,hour:Math.floor(minute%1440/60),minute:minute%60};}
function validSimMinute(value,now){return Number.isSafeInteger(value)&&value>=0&&now!==null&&value<=now;}
function savedCursor(bundle,saved,clock){
 const now=gameMinute(clock);
 return bundle&&saved?.version===CITY_NPC_RULES.version&&saved.map===bundle.manifest.mapId&&saved.mapRevision===bundle.manifest.mapRevision&&validSimMinute(saved.simMinute,now)?saved.simMinute:null;
}
export function cityBackgroundRestoreClock(bundle,saved,clock){
 const cursor=savedCursor(bundle,saved,clock);return cursor===null?clock:cityClockAt(cursor);
}
function advanceCityNeeds(actors,elapsed,player=null){
 for(const a of actors){
  const local=player?.map===a.map&&!player.floor&&nearSector(a,player);
  advanceNeeds(a,elapsed,local&&a.path.length?"normal":"low");a.needPace=cityNpcNeedPace(a.vitals);
 }
}
export function advanceCityAway(bundle,actors,from,to,{doors={},player=null,external=[],playerTask=null,travelPlan=null}={}){
 if(!bundle||!validSimMinute(from,to)||!Number.isSafeInteger(to))return from;
 const end=Math.min(to,from+CITY_AWAY_BATCH);
 // A virtual focus has no collision cell and cannot reserve a station. For
 // actual arrival, keep the hero's tile free while replaying the past.
 const focus=bundle.scenes.has(player?.map)?player:{map:bundle.manifest.mapId,floor:0,x:-1000,y:-1000};
 for(let t=from;t<end;){
  const next=Math.min(end,t+15-t%15),elapsed=next-t,clock=cityClockAt(next);
  advanceCityNeeds(cityJourneyResidents(actors),elapsed);
  advanceCityBackgroundRoutines(bundle,actors,elapsed,clock,null,playerTask);
  advanceJourneys(cityPublicNavigation(bundle),actors,t,next,player,external);advanceMigrants(actors,t,next,player);
  if(next%15===0)stepCityBackground(bundle,actors,focus,doors,0,clock,null,null,external,playerTask,true,travelPlan);
  t=next;
 }
 // Real-time movement timers from S1/S2 must never delay re-entry.
 for(const a of actors)if(!a.migrationResidence){a.started=-1;a.nextMove=0;a.fromX=a.x;a.fromY=a.y;}
 return end;
}
export function createCityBackgroundClock(){
 let cursor=null,wasActive=false,pending=false;
 return {
  restore(bundle,saved,clock){cursor=savedCursor(bundle,saved,clock);wasActive=false;pending=false;},
  checkpoint(){return cursor;},
  pending(){return pending;},
  sync(bundle,actors,clock,{active=false,player=null,doors={},external=[],incident=null,playerTask=null,travelPlan=null}={}){
   const now=gameMinute(clock);
   if(!bundle||now===null)return {elapsed:0,pending:false};
   if(cursor!==null&&!validSimMinute(cursor,now)){cursor=now;wasActive=false;}
   // Start an unvisited city's simulation at first visit (old saves migrate
   // without inventing wages or deliveries before the recorded time).
   if(cursor===null){if(active)cursor=now;wasActive=Boolean(active);pending=false;return {elapsed:0,pending};}
   let elapsed=0;
   if(active&&wasActive&&!pending){
    elapsed=now-cursor;
    if(elapsed){advanceCityNeeds(cityJourneyResidents(actors),elapsed,player);advanceCityBackgroundRoutines(bundle,actors,elapsed,clock,incident,playerTask);advanceJourneys(cityPublicNavigation(bundle),actors,cursor,now,player,external);advanceMigrants(actors,cursor,now,player);}
    cursor=now;
   }else if(cursor<now)cursor=advanceCityAway(bundle,actors,cursor,now,{doors,player,external,playerTask:active?playerTask:null,travelPlan});
   pending=cursor!==now;
   wasActive=Boolean(active&&!pending);
   return {elapsed,pending};
  }
 };
}
