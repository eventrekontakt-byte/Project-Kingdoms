import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadCityR2,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate} from "../engine/brzezina-life.js";
import {marketState,openShop} from "../engine/brzezina-market.js";
import {residentAwayPhase} from "../engine/npc-day.js?v=1.2.0";
import {negotiateMigration} from "../engine/migration-admission.js";
import {settleVisitor,stepVillageMigrants,advanceVillageMigrantsAway} from "../engine/migration-settlement.js";
import {visibleCityVisitors} from "../engine/city-journeys.js";
import {PUBLIC_WELL_ID,wellAccess} from "../systems/vitals.js?v=1.3.4";

const fetcher=async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))});
const {bundle}=await loadBrzezinaDev("maps/",fetcher),city=await loadCityR2("maps/",fetcher);
city.namedHomeIds=CITY_HOME_IDS;registerMfs(bundle);registerMfs(city);
const clockAt=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
const firstSigning=6*1440+600,moveIn=7*1440+600,clock=clockAt(firstSigning);
const q=villageState(),runtime=populate(bundle,q,bundle.spawn,clock);
let actors=createCityBackground(city,24,null,null,clock);
let n=actors.find(a=>!a.family&&[0,4].includes(a.account.career.role));
assert.ok(n);
const person=n.id;
Object.assign(n,{map:"brzezina_001",travel:{phase:"visiting",due:firstSigning+90}});
Object.assign(n.account,{cash:75,jobs:3,parcel:null,labor:{permit:false}});
Object.assign(n.home,{food:2,water:2});
Object.assign(n.vitals,{hp:100,hydration:85,satiety:90,rest:90});
assert.equal(negotiateMigration(bundle,runtime,q.market,n,actors,runtime.actors,clock,{}),true);
const historical=structuredClone(n.migrationAgreement);
Object.assign(n,{...bundle.spawn,x:bundle.spawn.x+2,travel:{phase:"visiting",start:moveIn-121,due:moveIn+90}});
visibleCityVisitors(bundle,[n],runtime.actors,bundle.spawn);
assert.equal(settleVisitor(bundle,runtime,q.market,n,actors,clockAt(moveIn)),true);
const p={map:"overworld",floor:0,x:0,y:0};
const position=a=>({map:a.map,x:a.x,y:a.y});
const total=(list,market)=>list.reduce((sum,n)=>sum+n.account.cash+(n.migrationAgreement?.deposit||0)+(n.migrationAgreement?.wage||0)+(n.settlement?.cargo?.price||0),0)+Object.values(market.shops).reduce((sum,n)=>sum+n.cash,0)+Object.values(market.people).reduce((sum,n)=>sum+n.cash,0);
const amount=total(actors,q.market);
let wall=0;
function step(at,v=runtime){
 stepVillageMigrants(bundle,v,q.market,actors,p,clockAt(at),++wall*1000,null,[],{});
 assert.equal(total(actors,q.market),amount,"all wallets, escrow and cargo value are conserved");
}
for(let f=0;!n.settlement.complete&&f<500;f++)step(moveIn);
assert.equal(n.settlement.complete,true,"initial physical delivery needed");
assert.equal(n.account.cash,75+historical.wage);
assert.deepEqual(n.settlement.terms,historical);

// Progress the actual quarter-hour S2 routes in chronological order.
// Project named positions from their real authored schedules; freeze named
// market trades so the accounting assertions isolate the migrant transactions.
const nextMorning=8*1440+360;
let renewalAt,renewed,cargoAt,previous=position(n);
const jobs=n.account.jobs,earned=n.account.earned;
let sawMovement=false;
for(let from=moveIn;from<8*1440+18*60;from+=15){
 const to=from+15,rows=runtime.day.residents.map(a=>residentAwayPhase(a,clockAt(to),q.market)).filter(Boolean);
 advanceVillageMigrantsAway(bundle,runtime,q.market,actors,from,to,{},rows);
 assert.equal(total(actors,q.market),amount);
 assert.equal(n.settlement.simMinute,to,"village cursor owns the elapsed needs exactly once");
 if(JSON.stringify(position(n))!==JSON.stringify(previous))sawMovement=true;
 previous=position(n);
 if(n.migrationAgreement&&!renewed){
  renewalAt=to;renewed=structuredClone(n.migrationAgreement);
  assert.ok(renewed.signed>=nextMorning);
  assert.equal(renewed.signed,to,"one chronologically new agreement");
  assert.deepEqual(n.settlement.terms,historical,"historical residence agreement is immutable");
  assert.equal(n.settlement.economy.contractDay,8);
 }
 if(renewed&&n.settlement.cargo){cargoAt=to;break;}
}
assert.ok(renewed&&sawMovement,"new daily S2 agreement and physical movement");
assert.ok(cargoAt,"new paid agreement must actually collect a load in S2");
// Pickup may have happened earlier within the eight-step S2 slice; the
// live position can already be several steps toward the recipient.
assert.equal(n.account.jobs,jobs,"wage is not credited at pickup");

// Persist a live renewal including its exact cargo and economic cap; restore
// the canonical city identity rather than constructing a village-only copy.
function reload(at){
 const saved=JSON.parse(JSON.stringify(exportCityBackground(city,actors)));
 q.market=marketState(JSON.parse(JSON.stringify(q.market)));
 actors=createCityBackground(city,24,saved,null,clockAt(at));
 n=actors.find(a=>a.id===person);
 assert.equal(actors.length,24);
 assert.equal(new Set(actors.map(a=>a.id)).size,24);
 assert.equal(total(actors,q.market),amount);
}
const cargo=structuredClone(n.settlement.cargo),pickupPosition=position(n);
reload(cargoAt);
assert.deepEqual(n.settlement.cargo,cargo);
assert.deepEqual(n.migrationAgreement,renewed);
assert.deepEqual(n.settlement.terms,historical);
assert.equal(n.settlement.economy.contractDay,8);
assert.deepEqual(position(n),pickupPosition);

// Return to S1 at the same game minute, deliver the saved cargo and confirm
// exactly one pay event. Use real named actors for that day's current village.
const live=populate(bundle,q,bundle.spawn,clockAt(cargoAt));
for(let f=0;!n.settlement.complete&&f<500;f++)step(cargoAt,live);
assert.equal(n.settlement.complete,true,"S1 completes the saved S2 cargo");
assert.equal(n.migrationAgreement,undefined);
assert.equal(n.settlement.cargo,undefined);
assert.equal(n.account.jobs,jobs+1);
assert.equal(n.account.earned,earned+renewed.wage);
assert.deepEqual(position(n),position(n.errand),"wage is credited only at recipient");
const afterPay=n.account.cash;
for(let f=0;f<10;f++)step(cargoAt,live);
assert.equal(n.account.cash,afterPay);
assert.equal(n.account.jobs,jobs+1);
assert.equal(n.migrationAgreement,undefined,"no second renewal on the same day");
