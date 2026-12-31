import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground,stepCityBackground,advanceCityAway,createCityBackgroundClock} from "../engine/city-runtime.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {cityClockAt} from "../engine/city-npc.js";
import {buildCityTripPlan,reviewJourneys,advanceJourneys,cityJourneyResidents,visibleCityVisitors,TRIP_RULES,TRIP_TRANSIT} from "../engine/city-journeys.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {greetResident} from "../engine/city-player.js?v=1.1.0";
import {askResident} from "../engine/city-dialogue.js";
import {depots,updateLabor,courier} from "../engine/city-trade.js?v=1.7.0";
const fetcher=async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))});
const city=await loadCityR2("maps/",fetcher),{bundle:village}=await loadBrzezinaDev("maps/",fetcher);
city.namedHomeIds=CITY_HOME_IDS;registerMfs(city);registerMfs(village);
const graph=cityPublicNavigation(city),street=graph.scene,atlas=JSON.parse(await readFile("maps/atlas-region-v1.json","utf8")),plan=buildCityTripPlan(atlas,city,graph);
assert.equal(plan.minutes,121);assert.deepEqual(plan.legs.map(l=>[l.from,l.to]),[["city","crossing"],["crossing","brzezina"]]);
const actors=createCityBackground(city,24),hero={map:street.id,x:city.spawn.x,y:city.spawn.y,floor:0};
const time=3*1440+7*60,clock=cityClockAt(time),pos=k=>({map:street.id,x:k%street.width,y:Math.floor(k/street.width)}),cell=n=>n.y*street.width+n.x;
const candidate=actors.find(n=>!n.family&&[0,4].includes(n.account.career.role)&&plan.gate.distances[cell(n)]>=0);
assert.ok(candidate,"real eligible city role and reachable gate");
for(const n of actors){n.account.cash=0;n.account.jobs=0;}
Object.assign(candidate.account,{cash:100,jobs:3});Object.assign(candidate.home,{nights:3,food:5,water:5});Object.assign(candidate.vitals,{satiety:71,hydration:66,rest:95});
assert.equal(reviewJourneys(actors,graph,clock,time,null),false);
assert.equal(reviewJourneys(actors,graph,clock,time,plan),true);
assert.equal(candidate.travel.phase,"departing");assert.equal(reviewJourneys(actors,graph,clock,time,plan),false);
const wallet=candidate.account.cash,home=candidate.home.id,bed=candidate.home.bed;
let frame=0;
while(candidate.travel.phase==="departing"&&frame<4000){
 const before={x:candidate.x,y:candidate.y};
 stepCityBackground(city,actors,hero,{},++frame*1000,clock,null,null,[],null,false,plan);
 assert.ok(Math.abs(candidate.x-before.x)+Math.abs(candidate.y-before.y)<=1,"every rendered departure step is a legal edge");
}
assert.equal(candidate.travel.phase,"outbound","NPC physically reaches departure gate");assert.equal(cell(candidate),plan.gate.cell);assert.equal(candidate.map,TRIP_TRANSIT);
assert.equal(cityJourneyResidents(actors).length,23);assert.ok(!cityJourneyResidents(actors).includes(candidate));
assert.equal(candidate.account.cash,wallet);assert.equal(candidate.account.labor.permit,false);
let end=candidate.travel.due;
advanceJourneys(graph,actors,time,end-1);assert.equal(candidate.travel.phase,"outbound");
const saved=exportCityBackground(city,actors),restored=createCityBackground(city,24,saved,hero,cityClockAt(end-1)),copy=restored.find(n=>n.id===candidate.id);
assert.deepEqual(copy.travel,candidate.travel);assert.equal(copy.map,TRIP_TRANSIT);assert.equal(copy.home.id,home);assert.equal(copy.home.bed,bed);
assert.deepEqual(exportCityBackground(city,restored).actors.find(n=>n.id===candidate.id),saved.actors.find(n=>n.id===candidate.id));
advanceJourneys(graph,actors,end-1,end);assert.equal(candidate.travel.phase,"visiting");
let visitors=visibleCityVisitors(village,actors,[],village.spawn);assert.deepEqual(visitors,[candidate]);assert.equal(candidate.map,"brzezina_001");
const villageScene=village.scenes.get(candidate.map);assert.equal(villageScene.blocked(candidate.x,candidate.y),false);
const occupied={map:candidate.map,x:candidate.x,y:candidate.y};visitors=visibleCityVisitors(village,actors,[occupied],village.spawn);assert.equal(visitors[0],candidate);assert.notDeepEqual([candidate.x,candidate.y],[occupied.x,occupied.y]);
const talkState={clock:cityClockAt(end),player:{map:candidate.map,x:candidate.x+1,y:candidate.y,floor:0,vitals:{hp:100}}};
assert.equal(greetResident(talkState,candidate).ok,true);
assert.match(askResident(talkState,candidate,actors,"plans").message,/Koronogrodu/);
candidate.travel.prospect={minute:end,home:"brzezina_001.b033",bed:"brzezina_001.b033.f0.o2",source:"local9",recipient:"saw"};
const visitingSave=exportCityBackground(city,actors),visitCopy=createCityBackground(city,24,visitingSave,hero,cityClockAt(end)).find(n=>n.id===candidate.id);
assert.deepEqual(visitCopy.travel,candidate.travel);
assert.deepEqual(visitCopy.travel.prospect,candidate.travel.prospect);
const invalidLead=structuredClone(visitingSave);invalidLead.actors.find(n=>n.id===candidate.id).travel.prospect.home="city_001.b001";
assert.equal(createCityBackground(city,24,invalidLead,hero,cityClockAt(end)).find(n=>n.id===candidate.id).travel.prospect,undefined);
assert.equal(visitCopy.map,"brzezina_001");
assert.deepEqual(visibleCityVisitors(village,[visitCopy],[],village.spawn),[visitCopy]);
const visitEnd=end+TRIP_RULES.visitMinutes;
advanceJourneys(graph,actors,end,visitEnd);assert.equal(candidate.travel.phase,"inbound");assert.equal(candidate.travel.prospect,undefined);assert.equal(visibleCityVisitors(village,actors).length,0);
const arrival=candidate.travel.due,blockers=[plan.gate.cell,...graph.neighbors(plan.gate.cell)].map(pos);
advanceJourneys(graph,actors,visitEnd,arrival,hero,blockers);
assert.equal(candidate.travel.phase,"inbound","blocked return delays re-entry");
advanceJourneys(graph,actors,arrival,arrival+1,hero,[]);
assert.equal(candidate.travel.phase,null);assert.equal(candidate.map,street.id);assert.ok([plan.gate.cell,...graph.neighbors(plan.gate.cell)].includes(cell(candidate)));
assert.equal(cityJourneyResidents(actors).length,24);assert.equal(candidate.account.cash,wallet);assert.equal(candidate.home.id,home);assert.equal(candidate.home.bed,bed);
assert.ok(candidate.home.food<5||candidate.home.water<5,"uses carried provisions");
const after=cityClockAt(arrival+1);
updateLabor(actors,after,arrival+1,depots(city,graph));assert.equal(candidate.account.labor.permit,false);assert.equal(courier(candidate,after.day,after.hour,depots(city,graph),cell(candidate),actors),null);
const invalid=structuredClone(saved);invalid.actors.find(n=>n.id===candidate.id).travel.gate=graph.pool.find(k=>k!==plan.gate.cell);
assert.equal(createCityBackground(city,24,invalid,hero,cityClockAt(end-1)).find(n=>n.id===candidate.id).travel.phase,null);
const timer=createCityBackgroundClock();
timer.restore(city,{...saved,simMinute:end-1},cityClockAt(end-1)); // clock path also checked with normal save cursor below
timer.sync(city,restored,cityClockAt(end-1),{active:true,player:hero,travelPlan:plan});
timer.sync(city,restored,cityClockAt(end),{active:true,player:hero,travelPlan:plan});
assert.equal(copy.travel.phase,"visiting");
console.log("PASS NPC atlas round trip · 121+90+121 min · physical departure, single identity, provisions, save/reload, delayed arrival, no wage");

// The feature must emerge from ordinary S2 work, not only a seeded test resident.
const organic=createCityBackground(city,24),owners=new Map(organic.map(n=>[n.id,n]));
const total=()=>organic[0].market.cash+organic.reduce((sum,n)=>sum+n.account.cash+n.account.reserve,0);
const beforeTotal=total();let t=480,departures=0,returns=0;
const prior=new Map();
while(t<8*1440){
 t=advanceCityAway(city,organic,t,Math.min(t+60,8*1440),{travelPlan:plan});
 assert.ok(organic.filter(n=>n.travel?.phase).length<=1);
 assert.equal(new Set(organic.map(n=>n.id)).size,24);
 for(const n of organic){
  assert.equal(owners.get(n.id),n);
  const old=prior.get(n.id),phase=n.travel?.phase;
  if(phase==="outbound"&&old!==phase)departures++;
  if(!phase&&old==="inbound")returns++;
  if(phase&&phase!=="departing"){
   assert.ok(!cityJourneyResidents(organic).includes(n));assert.equal(n.account.labor.permit,false);
   assert.ok(!organic.some(other=>other!==n&&other.home.id===n.home.id),"absent resident home remains reserved");
  }
  prior.set(n.id,phase);
 }
}
assert.ok(departures>=1&&returns>=1,"ordinary economy produces completed trips");
assert.equal(total(),beforeTotal);
console.log("PASS organic S2 · 8 days · "+departures+" departures, "+returns+" returns · "+total()+" coins conserved");
