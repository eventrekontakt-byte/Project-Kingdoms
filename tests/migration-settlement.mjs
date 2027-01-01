import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadCityR2,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate} from "../engine/brzezina-life.js";
import {assessMigration,negotiateMigration} from "../engine/migration-admission.js";
import {settleVisitor,villageMigrants,stepVillageMigrants} from "../engine/migration-settlement.js";
import {cityJourneyResidents,visibleCityVisitors} from "../engine/city-journeys.js";
import {MIGRATION_TERMS,expireMigrationAgreements,migrationAgreementReply,restoreMigrationAgreement} from "../engine/migration-agreement.js";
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


assert.equal(villageMigrants(bundle,runtime,actors,[p]).includes(candidate),true);
const beforeDelivery=total(actors,q.market),source=q.market.shops[a.source],buyer=q.market.shops[a.recipient];
const stockBefore=JSON.stringify([source.stock,buyer.stock]),cashBefore=candidate.account.cash;
let sawCargo=false,frame=0,midSave,midMarket;
while(!candidate.settlement.complete&&frame<2500){
 stepVillageMigrants(bundle,runtime,q.market,actors,p,nextClock,++frame*1000,null,[],{});
 assert.equal(total(actors,q.market),beforeDelivery);
 if(candidate.settlement.cargo&&!sawCargo){sawCargo=true;midSave=structuredClone(exportCityBackground(city,actors));midMarket=structuredClone(q.market);}

}

assert.equal(sawCargo,true);assert.equal(candidate.settlement.complete,true);
assert.equal(candidate.account.cash,cashBefore+a.wage+a.deposit);
assert.equal(total(actors,q.market),beforeDelivery);
assert.notEqual(JSON.stringify([source.stock,buyer.stock]),stockBefore);
assert.equal(candidate.migrationAgreement,undefined);
const raw=exportCityBackground(city,actors);
const loaded=createCityBackground(city,24,JSON.parse(JSON.stringify(raw)),null,nextClock);
const subject=loaded.find(n=>n.id===candidate.id);
assert.equal(subject.settlement.complete,true);assert.equal(subject.home.id,a.home);assert.equal(subject.home.bed,a.bed);
assert.equal(subject.account.cash,candidate.account.cash);assert.equal(cityJourneyResidents(loaded).includes(subject),false);
assert.equal(loaded.length,24);assert.equal(new Set(loaded.map(n=>n.id)).size,24);
assert.equal(villageMigrants(bundle,runtime,loaded,[p]).includes(subject),true);
const carrying=createCityBackground(city,24,midSave,null,nextClock).find(n=>n.id===candidate.id);
assert.deepEqual(carrying.settlement.cargo,midSave.actors.find(n=>n.id===candidate.id).settlement.cargo);
assert.equal(carrying.account.cash,cashBefore);
assert.equal(expireMigrationAgreements([carrying],midMarket,a.expires),0,"cargo must first return to source");
const expiryClock={day:Math.floor(a.expires/1440)+1,hour:Math.floor(a.expires%1440/60),minute:a.expires%60};
const totalBeforeExpiry=total([carrying],midMarket);
for(let f=0;carrying.settlement.cargo&&f<2500;f++)stepVillageMigrants(bundle,runtime,midMarket,[carrying],p,expiryClock,f*1000,null,[],{});
assert.equal(carrying.settlement.cargo,undefined,"expired load physically returned");
assert.equal(expireMigrationAgreements([carrying],midMarket,a.expires),1);
assert.equal(expireMigrationAgreements([carrying],midMarket,a.expires+1),0);
assert.equal(total([carrying],midMarket),totalBeforeExpiry);
assert.equal(carrying.account.cash,cashBefore+a.deposit);
console.log("PASS actual relocation, physical supplemental delivery, escrow settlement and save/restore");
