import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {regionalDnsSnapshot} from "../engine/dns-regional.js";
import {validateAtlas} from "../engine/world-atlas.js";
import {validateWorldAreas} from "../engine/atlas-areas.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadCityR2,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {createNamedPopulation} from "../engine/npc-world.js";
import {CITY_HOME_IDS,CITY_RESIDENTS} from "../engine/city-residents.js";
import {villageState,populate} from "../engine/brzezina-life.js";
import {assessMigration,negotiateMigration} from "../engine/migration-admission.js";
import {visibleCityVisitors} from "../engine/city-journeys.js";
import {settleVisitor,stepVillageMigrants} from "../engine/migration-settlement.js";

const json=async path=>JSON.parse(await readFile(path,"utf8"));
const atlas=validateAtlas(await json("maps/atlas-region-v1.json"));
const areas=validateWorldAreas(await json("maps/atlas-world-regions-v1.json"));
const region=s=>s.areas.geographic["crown-valley"];
const project=options=>regionalDnsSnapshot(atlas,areas,options);

// No source loaded -> unknown, not zero population or manufactured economy.
const empty=project({clock:{day:1,hour:0,minute:0}});
assert.equal(region(empty).population,null);assert.equal(region(empty).money,null);
assert.equal(region(empty).mode,"S2");
assert.equal(empty.minute,0);
for(const [layer,list] of Object.entries(areas.layers)){
 for(const a of list.filter(a=>!a.regional)){
  const s=empty.areas[layer][a.id];
  assert.equal(s.mode,"S3");assert.equal(s.population,null);assert.equal(s.money,null);assert.equal(s.cityFlow,null);
 }
}

const fetcher=async p=>({ok:true,json:()=>json(p)});
const {bundle}=await loadBrzezinaDev("maps/",fetcher);
const city=await loadCityR2("maps/",fetcher);city.namedHomeIds=CITY_HOME_IDS;
registerMfs(bundle);registerMfs(city);
const clock={day:7,hour:10,minute:0},minute=6*1440+600;
const q=villageState(),runtime=populate(bundle,q,bundle.spawn,clock);
const actors=createCityBackground(city,24,null,null,clock);
const candidate=actors.find(a=>!a.family&&[0,4].includes(a.account.career.role));
assert.ok(candidate);
Object.assign(candidate,{map:"brzezina_001",travel:{phase:"visiting",due:minute+90}});
Object.assign(candidate.account,{cash:75,jobs:3,parcel:null,labor:{permit:false}});
Object.assign(candidate.home,{food:2,water:2});
Object.assign(candidate.vitals,{hp:100,hydration:85,satiety:90,rest:90});

const namedState={clock,player:city.spawn,cityEconomy:{}};
const named=createNamedPopulation(city,CITY_RESIDENTS,null,namedState);
named.actors()[0].playerMemory={trust:7};
const opts={cityNamedMarket:namedState.cityEconomy.market,clock,playerMap:"brzezina_001",cityActors:actors,cityNamed:named.actors(),villageActors:runtime.actors,villageMarket:q.market,cityCursor:minute,villageCursor:minute};
const beforeProjection=JSON.stringify([exportCityBackground(city,actors),q.market,opts.cityNamed]);
const before=project(opts),r=region(before);
assert.equal(JSON.stringify([exportCityBackground(city,actors),q.market,opts.cityNamed]),beforeProjection);
assert.equal(r.mode,"S1/S2");
assert.deepEqual(before.areas.political.valden,r);
assert.equal(r.population.complete,true);
assert.equal(r.population.cityProcedural,24);
assert.equal(r.population.cityNamed,CITY_RESIDENTS.length);
assert.ok(r.population.important>=1);
assert.equal(r.population.migratedToVillage,0);
assert.equal(r.population.villageNamed,new Set(runtime.actors.map(a=>a.id)).size);
const rawMoney=Object.values(opts.cityNamedMarket.shops).reduce((sum,n)=>sum+n.cash,0)+Object.values(opts.cityNamedMarket.people).reduce((sum,n)=>sum+n.cash,0)+actors[0].market.cash+actors.reduce((sum,n)=>sum+n.account.cash,0)+Object.values(q.market.shops).reduce((sum,n)=>sum+n.cash,0)+Object.values(q.market.people).reduce((sum,n)=>sum+n.cash,0);
assert.equal(r.money.total,rawMoney);
assert.equal(r.money.complete,true);assert.equal(r.money.cityTreasury,actors[0].market.cash);
assert.equal(r.cityStock.grain,actors[0].market.grain);
assert.equal(r.sources.city.lag,0);

// Repeated actors, cloned display records and a shared market do not multiply
// money or population. An important named actor is still an individual object.
const duplicate=region(project({...opts,cityActors:[...actors,actors[1],{...actors[1]}],cityNamed:[...opts.cityNamed,opts.cityNamed[0],candidate],villageActors:[...runtime.actors,candidate,{...candidate},runtime.actors[0]]}));
assert.deepEqual(duplicate,r);
assert.equal(opts.cityNamed[0].playerMemory.trust,7);

// Exercise the actual migration handshake and delivery/economic transaction.
// Total modeled coins include withheld deposits, wages and cargo price once.
const proposal=assessMigration(bundle,runtime,q.market,candidate).proposal;
assert.ok(proposal);
assert.equal(negotiateMigration(bundle,runtime,q.market,candidate,actors,runtime.actors,clock,{}),true);
assert.equal(region(project(opts)).money.total,rawMoney);
assert.ok(region(project(opts)).money.migrationEscrow>0);
const nextClock={day:8,hour:10,minute:0},at=minute+1440;
Object.assign(candidate,{...bundle.spawn,x:bundle.spawn.x+2,travel:{phase:"visiting",start:at-121,due:at+90}});
visibleCityVisitors(bundle,[candidate],runtime.actors,bundle.spawn);
assert.equal(settleVisitor(bundle,runtime,q.market,candidate,actors,nextClock),true);
const advanced={...opts,clock:nextClock,villageCursor:at,cityCursor:minute};
const moved=region(project(advanced));
assert.equal(moved.population.total,r.population.total);
assert.equal(moved.population.migratedToVillage,1);
assert.equal(moved.sources.city.lag,1440);assert.equal(moved.sources.village.lag,0);
assert.equal(project(advanced).minute,at);
const p={map:"overworld",floor:0,x:0,y:0};
let frame=0,midSave,midMarket,midProjection;
while(!candidate.settlement.complete&&frame<2500){
 stepVillageMigrants(bundle,runtime,q.market,actors,p,nextClock,++frame*1000,null,[],{});
 const snapshot=region(project(advanced));
 assert.equal(snapshot.money.total,rawMoney);assert.equal(snapshot.population.total,r.population.total);
 if(candidate.settlement.cargo&&!midSave){
  midSave=JSON.parse(JSON.stringify(exportCityBackground(city,actors)));
  midMarket=JSON.parse(JSON.stringify(q.market));midProjection=snapshot;
 }
}
assert.equal(candidate.settlement.complete,true);assert.ok(midSave);
const restored=createCityBackground(city,24,midSave,null,nextClock);
const restoredVillage=villageState({market:midMarket});
const reprojected=region(project({...advanced,cityActors:restored,villageMarket:restoredVillage.market}));
assert.deepEqual(reprojected.money,midProjection.money);
assert.deepEqual(reprojected.population,midProjection.population);
assert.equal(region(project(advanced)).money.migrationEscrow,0);
assert.equal(region(project({...advanced,cityNamed:null})).population.complete,false);
assert.equal(region(project({...advanced,villageMarket:null})).money.complete,false);
assert.equal(region(project({...advanced,cityNamedMarket:null})).money.complete,false);
const shared=region(project({...advanced,cityNamedMarket:q.market}));
assert.equal(shared.money.complete,false);
assert.equal(shared.money.villageShops,0); // duplicate ledger never counted twice
assert.equal(region(project({...advanced,playerMap:"unregistered"})).mode,"S2");
assert.equal(region(project({...advanced,cityCursor:at+1})).sources.city.minute,null);
console.log("DNS S3: authored region projection, no remote fiction, canonical identity, coins/escrow, clock lag and save/load OK");
