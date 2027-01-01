import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadCityR2,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate} from "../engine/brzezina-life.js";
import {assessMigration,negotiateMigration} from "../engine/migration-admission.js";
import {settleVisitor,villageMigrants,advanceVillageMigrantsAway} from "../engine/migration-settlement.js";
import {cityJourneyResidents,visibleCityVisitors} from "../engine/city-journeys.js";
import {expireMigrationAgreements} from "../engine/migration-agreement.js";
import {createNpcWorld} from "../engine/npc-world.js";
import {gameMinute} from "../engine/city-npc-needs.js";
import {residentAwayPhase} from "../engine/npc-day.js";
import {settle} from "../engine/brzezina-market.js";
const fetcher=async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))});
const {bundle}=await loadBrzezinaDev("maps/",fetcher),city=await loadCityR2("maps/",fetcher);
city.namedHomeIds=CITY_HOME_IDS;registerMfs(bundle);registerMfs(city);
const clock={day:7,hour:10,minute:0},minute=6*1440+600,q=villageState(),runtime=populate(bundle,q,bundle.spawn,clock);
const actors=createCityBackground(city,24,null,null,clock),candidate=actors.find(a=>!a.family&&[0,4].includes(a.account.career.role));
assert.ok(candidate);const sourceHome=candidate.home.id,sourceBed=candidate.home.bed;
function visitor(n){Object.assign(n,{map:"brzezina_001",travel:{phase:"visiting",due:minute+90}});Object.assign(n.account,{cash:75,jobs:3,parcel:null,labor:{permit:false}});Object.assign(n.home,{food:2,water:2});Object.assign(n.vitals,{hp:100,hydration:85,satiety:90,rest:90});}
visitor(candidate);
const negotiate=(n=candidate,list=runtime.actors,market=q.market,doors={})=>negotiateMigration(bundle,runtime,market,n,actors,list,clock,doors);
const proposal=assessMigration(bundle,runtime,q.market,candidate).proposal;
assert.ok(proposal);
const entry=runtime.day.entries.get(proposal.home.map);
const total=(list,market)=>list.reduce((sum,n)=>sum+n.account.cash+(n.migrationAgreement?.deposit||0)+(n.migrationAgreement?.wage||0)+(n.settlement?.cargo?.price||0),0)+Object.values(market.shops).reduce((sum,n)=>sum+n.cash,0)+Object.values(market.people).reduce((sum,n)=>sum+n.cash,0);
const before=total(actors,q.market);
assert.equal(negotiate(),true);const a=candidate.migrationAgreement;
assert.equal(total(actors,q.market),before);
assert.equal(candidate.home.id,sourceHome);assert.equal(candidate.home.bed,sourceBed);
const nextClock={day:8,hour:10,minute:0},at=7*1440+600;
Object.assign(candidate,{...bundle.spawn,x:bundle.spawn.x+2,travel:{phase:"visiting",start:at-121,due:at+90}});
visibleCityVisitors(bundle,[candidate],runtime.actors,bundle.spawn);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,clock),false);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,nextClock,{[entry.door]:"closed"}),false);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,nextClock),true);
assert.equal(candidate.home.id,a.home);assert.equal(candidate.home.bed,a.bed);
assert.equal(cityJourneyResidents(actors).includes(candidate),false);
assert.equal(actors.length,24);
const p={map:"overworld",floor:0,x:0,y:0};
const clockAt=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
const setup=(list,vstate,worldSaved=null)=>{
 const world=createNpcWorld();let r;
 world.register(bundle,()=>{
  r=populate(bundle,vstate.brzezina,vstate.player,vstate.clock);
  return {scheduled:true,localMeals:true,actors:()=>[...r.actors,...villageMigrants(bundle,r,list,[p])],residents:()=>r.day.residents,
   background:(named,clock)=>{const rows=named.map(a=>residentAwayPhase(a,clock,vstate.brzezina.market)).filter(Boolean);expireMigrationAgreements(list.filter(a=>a.settlement&&(a.settlement.simMinute??a.settlement.since)<=gameMinute(clock)),vstate.brzezina.market,gameMinute(clock));settle(vstate.brzezina.market,rows,clock);return rows;},
   afterAway:(from,to,rows,s)=>advanceVillageMigrantsAway(bundle,r,s.brzezina.market,list,from,to,s.doors,rows),tick:()=>false};
 });
 if(worldSaved)world.restore(worldSaved);
 assert.equal(world.initialize(vstate,bundle.manifest.mapId),true);
 return {world,rt:()=>r};
};
const state={player:p,clock:nextClock,doors:{},brzezina:q};
const {world,rt}=setup(actors,state),initial=world.save();
const originalPosition={map:candidate.map,x:candidate.x,y:candidate.y},cashBefore=candidate.account.cash;
const initialCash=total(actors,q.market),namedPositions=rt().day.residents.map(({id,map,x,y})=>({id,map,x,y}));
let carryingSave,carryingMarket,carryingWorld,carryingAt;
for(let time=at+15;time<=a.expires&&candidate.migrationAgreement;time+=15){
 state.clock=clockAt(time);world.syncInactive(state);
 assert.equal(candidate.settlement.simMinute,time);
 assert.equal(total(actors,q.market),initialCash,"copper including cargo and escrow conserved");
 const scene=bundle.scenes.get(candidate.map);assert.ok(scene&&!scene.blocked(candidate.x,candidate.y),"legal physical map point");
 if(candidate.settlement.cargo&&!carryingSave){carryingSave=structuredClone(exportCityBackground(city,actors));carryingMarket=structuredClone(q);carryingWorld=world.save();carryingAt=time;}
}
assert.notDeepEqual({map:candidate.map,x:candidate.x,y:candidate.y},originalPosition,"off-map migrant actually moved");
assert.ok(carryingSave,"off-map physical pickup actually happened");
assert.equal(candidate.settlement.complete,true,"first supplemental delivery actually completed off-map");
assert.equal(candidate.account.cash,cashBefore+a.deposit+a.wage);
assert.deepEqual(rt().day.residents.map(({id,map,x,y})=>({id,map,x,y})),namedPositions,"S2 has not teleported named residents");
assert.equal(actors.length,24);assert.equal(new Set(actors.map(a=>a.id)).size,24);
assert.equal(cityJourneyResidents(actors).includes(candidate),false);
const snap=structuredClone(exportCityBackground(city,actors)),marketSnap=structuredClone(state.brzezina.market);
world.syncInactive(state);assert.deepEqual(exportCityBackground(city,actors),snap,"same campaign minute never replays migrant work");assert.deepEqual(state.brzezina.market,marketSnap);
console.log("PASS S2 registered off-map village delivery: legal movement, single identity, real cargo, cash and one-time wage");

// Restore while off-map, while the actual goods and buyer's coins are in transit.
const reloadActors=createCityBackground(city,24,carryingSave,null,clockAt(carryingAt)),newCandidate=reloadActors.find(n=>n.id===candidate.id),reloaded={player:p,clock:clockAt(carryingAt),doors:{},brzezina:villageState(carryingMarket)};
const resumed=setup(reloadActors,reloaded,carryingWorld).world;
assert.equal(newCandidate.settlement.simMinute,carryingAt);assert.deepEqual(newCandidate.settlement.cargo,carryingSave.actors.find(n=>n.id===candidate.id).settlement.cargo);
assert.equal(total(reloadActors,reloaded.brzezina.market),initialCash);
const end=gameMinute(state.clock);reloaded.clock=clockAt(end);resumed.syncInactive(reloaded);
assert.equal(newCandidate.settlement.complete,true);assert.equal(newCandidate.account.cash,candidate.account.cash);
assert.equal(total(reloadActors,reloaded.brzezina.market),initialCash);
assert.deepEqual(reloaded.brzezina.market,q.market,"same real market result after mid-cargo reload");
console.log("PASS S2 mid-cargo save/restore resumes exactly once");

// Old saves retain already consumed needs and do not replay any historical deliveries.
const legacy=structuredClone(carryingSave),legacyActor=legacy.actors.find(n=>n.id===candidate.id);delete legacyActor.settlement.simMinute;
const old=createCityBackground(city,24,legacy,null,clockAt(carryingAt+30)).find(n=>n.id===candidate.id);
assert.equal(old.settlement.simMinute,carryingAt+30);
// Bounded catch-up stores the remaining backlog rather than silently advancing to now.
const lateActors=createCityBackground(city,24,carryingSave,null,clockAt(carryingAt)),lateState={player:p,clock:clockAt(carryingAt+1440*8),doors:{},brzezina:villageState(carryingMarket)},late=setup(lateActors,lateState,carryingWorld).world;
late.syncInactive(lateState);const pending=late.save().maps[bundle.manifest.mapId].simMinute;
assert.equal(pending,carryingAt+1440);assert.equal(lateActors.find(n=>n.id===candidate.id).settlement.simMinute,pending);
assert.equal(total(lateActors,lateState.brzezina.market),initialCash);
console.log("PASS S2 legacy cursor migration and bounded catch-up");
