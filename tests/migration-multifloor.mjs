import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadCityR2,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate} from "../engine/brzezina-life.js";
import {assessMigration,migrationHousing} from "../engine/migration-admission.js";
import {reserveMigrationAgreement,restoreMigrationAgreement} from "../engine/migration-agreement.js";
import {settleVisitor,villageMigrants,stepVillageMigrants,advanceVillageMigrantsAway,restoreSettlement} from "../engine/migration-settlement.js";
import {cityJourneyResidents,visibleCityVisitors} from "../engine/city-journeys.js";
import {gameMinute} from "../engine/city-npc-needs.js";
import {scheduleHops,residentAwayPhase} from "../engine/npc-day.js";

const fetcher=async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))});
const {bundle}=await loadBrzezinaDev("maps/",fetcher),city=await loadCityR2("maps/",fetcher);
city.namedHomeIds=CITY_HOME_IDS;registerMfs(bundle);registerMfs(city);
const village=bundle.manifest.mapId,clock={day:7,hour:10,minute:0},minute=gameMinute(clock),q=villageState(),runtime=populate(bundle,q,bundle.spawn,clock);
const actors=createCityBackground(city,24,null,null,clock),candidate=actors.find(a=>!a.family&&[0,4].includes(a.account.career.role));
const player={map:"away",floor:0,x:0,y:0};
const position=n=>({map:n.map,x:n.x,y:n.y});
const same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;
const clockAt=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
const total=(list,market)=>list.reduce((sum,n)=>sum+n.account.cash+(n.migrationAgreement?.deposit||0)+(n.migrationAgreement?.wage||0)+(n.settlement?.cargo?.price||0),0)+Object.values(market.shops).reduce((sum,n)=>sum+n.cash,0)+Object.values(market.people).reduce((sum,n)=>sum+n.cash,0);
const legal=p=>{
 const sc=bundle.scenes.get(p.map),k=p.y*sc?.width+p.x;
 return sc&&!sc.blocked(p.x,p.y)&&!sc.portals.has(k)&&!sc.objects.has(k)&&!sc.doors.has(k);
};
function visitor(n){
 Object.assign(n,{...bundle.spawn,travel:{phase:"visiting",due:minute+90}});
 Object.assign(n.account,{cash:75,jobs:3,parcel:null,labor:{permit:false}});
 Object.assign(n.home,{food:5,water:5,pantry:5,cistern:5});
 Object.assign(n.vitals,{hp:100,hydration:85,satiety:90,rest:90});
}
visitor(candidate);
const second=actors.find(n=>n!==candidate&&!n.family&&[0,4].includes(n.account.career.role));visitor(second);
const proposals=assessMigration(bundle,runtime,q.market,candidate).pairs;
const pair=proposals.find(p=>p.home.map==="brzezina_001.b013.f1");
assert.ok(pair,"upper room is actually proposed by the normal admission scan");
const home=pair.home,host=home.owners[0],entry=runtime.day.entries.get(home.map),hops=scheduleHops(runtime,village,home.map),back=scheduleHops(runtime,home.map,village);
assert.equal(host,"local1");assert.equal(home.bed,"brzezina_001.b013.f1.o2");
for(const row of migrationHousing(bundle,runtime).filter(h=>h.map.endsWith(".f1"))){
 const links=scheduleHops(runtime,village,row.map),reverse=scheduleHops(runtime,row.map,village);
 assert.equal(links.length,2);assert.equal(reverse.length,2);
 assert.equal(bundle.scenes.get(links[1].trigger.map).tile(links[1].trigger.x,links[1].trigger.y),"stairs-up");
 assert.equal(bundle.scenes.get(reverse[0].trigger.map).tile(reverse[0].trigger.x,reverse[0].trigger.y),"stairs-down");
 assert.ok(links.every(h=>legal(h.arrival)));
 assert.equal(migrationHousing(bundle,runtime,{[runtime.day.entries.get(row.map).door]:"closed"}).find(h=>h.bed===row.bed).reachable,false,"closed exterior door blocks the upper bed too");
}
const balance=total(actors,q.market),wallet=candidate.account.cash,shop=q.market.shops[pair.job.source].cash;
assert.equal(reserveMigrationAgreement(candidate,actors,q.market,{...pair,home:{...home,owners:["smith"]}},runtime.actors,minute),false,"foreign host cannot consent");
const stairs=hops[1],stairScene=bundle.scenes.get(stairs.trigger.map),stairIndex=stairs.trigger.y*stairScene.width+stairs.trigger.x,arrival=stairScene.portals.get(stairIndex);
stairScene.portals.delete(stairIndex);
assert.equal(migrationHousing(bundle,runtime).find(h=>h.bed===home.bed).reachable,false,"absent actual stair connection rejects a proposal");
stairScene.portals.set(stairIndex,arrival);
assert.equal(reserveMigrationAgreement(candidate,actors,q.market,pair,runtime.actors,minute),true);
const terms=candidate.migrationAgreement;
assert.equal(candidate.account.cash,wallet-terms.deposit);assert.equal(q.market.shops[terms.source].cash,shop-terms.wage);
assert.equal(total(actors,q.market),balance);
assert.deepEqual(restoreMigrationAgreement(terms,minute),terms);
assert.equal(restoreMigrationAgreement({...terms,host:"smith"},minute),null);
const ground=proposals.find(p=>p.home.map==="brzezina_001.b033.f0");
assert.ok(restoreMigrationAgreement({...terms,home:ground.home.map,bed:ground.home.bed,host:"smith"},minute),"legacy ground-floor terms remain valid");
assert.equal(reserveMigrationAgreement(second,actors,q.market,ground,runtime.actors,minute),false,"one canonical migrant pilot");
const at=gameMinute({day:8,hour:20,minute:55}),day=clockAt(at),night=clockAt(at+5);
Object.assign(candidate,{...bundle.spawn,x:bundle.spawn.x+2,travel:{phase:"visiting",start:at-121,due:at+90}});
visibleCityVisitors(bundle,[candidate],runtime.actors,bundle.spawn);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,day,{[entry.door]:"closed"}),false);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,day,{},[home.approach]),false);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,day,{},[stairs.arrival]),false);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,day),true);
assert.equal(candidate.home.bed,home.bed);assert.equal(candidate.home.id,home.map);
assert.equal(villageMigrants(bundle,runtime,actors,[player]).filter(n=>n===candidate).length,1);
assert.ok(!cityJourneyResidents(actors).includes(candidate));

let frame=0,transitions=[];
function s1(doors={},external=[]){
 const prev=position(candidate);
 stepVillageMigrants(bundle,runtime,q.market,actors,player,night,++frame*1000,null,[],doors,external);
 assert.ok(legal(candidate),"actual occupied tile remains legal");
 if(candidate.map!==prev.map){
  const scene=bundle.scenes.get(prev.map),via=[...scene.portals].find(([k,p])=>same(p,candidate)&&Math.abs(k%scene.width-prev.x)+Math.abs(Math.floor(k/scene.width)-prev.y)===1);
  assert.ok(via,"transition walked from adjacent tile to an actual portal landing");
  transitions.push([prev.map,candidate.map]);
 }
}
for(let i=0;i<200;i++)s1({[entry.door]:"closed"});
assert.equal(candidate.map,village,"cannot pass the closed house entrance");
for(let i=0;i<300;i++)s1({},[stairs.arrival]);
assert.equal(candidate.map,stairs.trigger.map,"occupied upper landing blocks the stair transition");
assert.equal(candidate.waiting,true);
assert.deepEqual(transitions,[[village,stairs.trigger.map]]);
for(let i=0;i<100&&!candidate.sleeping;i++)s1();
assert.equal(candidate.sleeping,true);assert.ok(same(candidate,home.approach));
assert.deepEqual(transitions,[[village,stairs.trigger.map],[stairs.trigger.map,home.map]]);
assert.equal(total(actors,q.market),balance);
const save=JSON.parse(JSON.stringify(exportCityBackground(city,actors))),saved=save.actors.find(n=>n.id===candidate.id);
assert.deepEqual(saved.settlement.position,position(candidate));
const restored=restoreSettlement(saved.settlement,gameMinute(night));
assert.deepEqual(restored.position,position(candidate));
assert.equal(restoreSettlement({...saved.settlement,position:{...candidate,map:"brzezina_001.b021.f1"}},gameMinute(night)).position,null);
const loaded=createCityBackground(city,24,save,null,night),subject=loaded.find(n=>n.id===candidate.id);
assert.deepEqual(position(subject),position(candidate));assert.equal(subject.home.bed,candidate.home.bed);assert.equal(subject.account.cash,candidate.account.cash);
assert.equal(loaded.length,24);assert.equal(new Set(loaded.map(n=>n.id)).size,24);
assert.equal(villageMigrants(bundle,runtime,loaded,[player])[0],subject);assert.equal(subject.sleeping,true);
assert.equal(cityJourneyResidents(loaded).includes(subject),false);

// S2 uses the same scene graph and chronological quarter-hour steps; it must
// stay in the upper room if the lower landing is occupied, then physically exit.
let time=gameMinute(night),dawn=gameMinute({day:9,hour:6,minute:0}),rows;
const balance2=total(loaded,q.market),namedBefore=runtime.day.residents.map(position);
function slice(to,external=[]){
 rows=runtime.day.residents.map(n=>residentAwayPhase(n,clockAt(to),q.market)).filter(Boolean);
 advanceVillageMigrantsAway(bundle,runtime,q.market,loaded,time,to,{},rows,external);
 time=to;assert.ok(legal(subject));assert.equal(subject.settlement.simMinute,time);
 assert.equal(total(loaded,q.market),balance2);
}
for(;time<dawn-15;)slice(time+15);
assert.ok(same(subject,home.approach));
for(;time<dawn+45;)slice(time+15,[back[0].arrival]);
assert.equal(subject.map,home.map,"S2 cannot bypass occupied lower stair landing");
let exited=false;
for(let i=0;i<128&&!subject.settlement.complete;i++){
 slice(time+15);
 if(subject.map!==home.map)exited=true;
}
assert.ok(exited,"S2 descends and resumes real errands");
assert.equal(subject.settlement.complete,true,"real funded delivery after going downstairs");
assert.ok(!subject.migrationAgreement);
assert.deepEqual(runtime.day.residents.map(position),namedBefore);
assert.equal(total(loaded,q.market),balance2);
console.log("PASS multi-floor pilot: three real upper bed routes, ground compatibility, strict host/bed consent, blocked doors and landings, legal S1 stairs and sleep, identical restored identity, S2 descent/work, conserved escrow and one market");
