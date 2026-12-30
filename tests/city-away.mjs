import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,createCityBackground,exportCityBackground,createCityBackgroundClock,cityBackgroundRestoreClock,advanceCityAway,cityPublicNavigation,stepCityBackground} from "../engine/city-runtime.js";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {cityRoutineIndex} from "../engine/city-npc-routine.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {cityClockAt,CITY_AWAY_BATCH} from "../engine/city-npc.js";
import {serializeGame,loadGame} from "../save/storage.js";
const city=await loadCityR2("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
city.namedHomeIds=CITY_HOME_IDS;registerMfs(city);
const graph=cityPublicNavigation(city),street=city.manifest.mapId,away={map:"elsewhere",x:0,y:0,floor:0};
const p={...city.spawn,floor:0,vitals:{hp:100}};
const actors=createCityBackground(city,24,null,p,cityClockAt(480));
const sim=createCityBackgroundClock();
const cash=a=>a[0].market.cash+a.reduce((n,x)=>n+x.account.cash+x.account.reserve,0);
const initialCash=cash(actors);
const ids=actors.map(n=>[n.id,n.appearanceId,n.home.id,n.home.bed]);
assert.equal(actors.length,24);
const context={player:away,doors:{}};
assert.equal(sim.sync(city,actors,cityClockAt(200),context).elapsed,0);
assert.equal(sim.checkpoint(),null);
sim.sync(city,actors,cityClockAt(480),{active:true,player:p});
assert.equal(sim.checkpoint(),480);
for(const n of actors.slice(0,4)){n.home.pantry=0;n.home.cistern=0;}
const initial=exportCityBackground(city,actors);
actors[0].playerMemory={visits:2,lastVisit:480,liking:0,trust:0,lastGift:null};
const started=performance.now();
function until(end){
 let count=0;
 while(sim.checkpoint()!==end){const before=sim.checkpoint();sim.sync(city,actors,cityClockAt(end),context);assert.ok(sim.checkpoint()>before&&sim.checkpoint()-before<=CITY_AWAY_BATCH);assert.ok(++count<100);}
}
until(480+1440*4);
console.log("4 days S2 ms",Math.round(performance.now()-started),"nights",actors.reduce((sum,n)=>sum+n.home.nights,0),"jobs",actors.reduce((sum,n)=>sum+n.account.jobs,0),"stock",actors[0].market);
assert.equal(cash(actors),initialCash);
assert.ok(actors.some(n=>n.home.nights>0));
assert.ok(actors.some(n=>n.account.jobs>0));
assert.deepEqual(actors.map(n=>[n.id,n.appearanceId,n.home.id,n.home.bed]),ids);
assert.ok(actors.some(n=>n.account.career.changed>0),"S2 includes occupational decisions");
assert.ok(actors.every(n=>n.account.career.past.reduce((s,x)=>s+x,n.account.practice)<=n.account.jobs));
assert.ok(actors.every(n=>n.vitals.satiety>=0&&n.vitals.hydration>=0&&n.vitals.rest>=0&&Object.values(n.vitals).slice(0,3).every(Number.isFinite)));
assert.ok(actors[0].market.sold>0&&actors[0].market.drawn>0);
assert.ok(actors[0].market.harvested>0);
assert.ok(actors.some(n=>n.account.practice>0));
const snapshot=exportCityBackground(city,actors);
sim.sync(city,actors,cityClockAt(sim.checkpoint()),context);
assert.deepEqual(exportCityBackground(city,actors),snapshot,"same minute cannot repeat a transaction");
function validatePositions(list){
 const occupied=new Set();
 const claims=new Set();
 for(const n of list){
  const scene=city.scenes.get(n.map);
  assert.ok(scene&&!scene.blocked(n.x,n.y),n.id+" invalid position "+n.map);
  const cell=n.map+":"+n.x+":"+n.y;assert.ok(!occupied.has(cell),cell);occupied.add(cell);
  if(n.routine){const station=cityRoutineIndex(graph).byId.get(n.routine.stationId);assert.ok(station);for(const k of station.resourceKeys){assert.ok(!claims.has(k),k);claims.add(k);}}
  if(n.work&&n.work.phase!=="exit"){for(const k of n.work.resourceKeys){assert.ok(!claims.has(k),k);claims.add(k);}}
 }
}
validatePositions(actors);
console.log("PASS off-map city economy, homes, immutable identities, shared stations and finite resources");
const simMinute=sim.checkpoint(),saved={...snapshot,simMinute},future=cityClockAt(simMinute+420);
const payload=serializeGame({player:p,clock:future,camera:{zoom:1},inventory:[],equipment:{},cityBackgroundState:saved});
const loaded=loadGame(JSON.stringify(payload));assert.ok(loaded);
assert.equal(loaded.cityBackgroundState.simMinute,simMinute);
const restoredClock=createCityBackgroundClock();
const reloaded=createCityBackground(city,24,loaded.cityBackgroundState,loaded.player,cityBackgroundRestoreClock(city,loaded.cityBackgroundState,loaded.clock));
restoredClock.restore(city,loaded.cityBackgroundState,loaded.clock);
assert.equal(restoredClock.checkpoint(),simMinute);
const gap=restoredClock.sync(city,reloaded,future,{active:true,player:p,doors:{}});
assert.equal(gap.pending,true);assert.equal(gap.elapsed,0);assert.equal(restoredClock.checkpoint(),simMinute+360);
assert.equal(restoredClock.sync(city,reloaded,future,{active:true,player:p,doors:{}}).pending,false);
assert.equal(cash(reloaded),initialCash);validatePositions(reloaded);
assert.deepEqual(reloaded[0].playerMemory,actors[0].playerMemory);
assert.ok(reloaded.every(n=>n.started===-1&&n.nextMove===0));
assert.ok(!reloaded.some(n=>n.map===p.map&&n.x===p.x&&n.y===p.y));
const after=exportCityBackground(city,reloaded);
restoredClock.sync(city,reloaded,future,{active:true,player:p,doors:{}});
assert.deepEqual(exportCityBackground(city,reloaded),after);
const next=cityClockAt(simMinute+421);
assert.equal(restoredClock.sync(city,reloaded,next,{active:true,player:p,doors:{}}).elapsed,1);
stepCityBackground(city,reloaded,p,{},100,next);
assert.ok(reloaded.every(n=>n.nextMove<10000));
console.log("PASS save/load, bounded catch-up, safe active handoff and no wall-clock advancement");
const legacy=createCityBackgroundClock();legacy.restore(city,initial,future);
assert.equal(legacy.checkpoint(),null);
legacy.sync(city,reloaded,future,{active:true,player:p});assert.equal(legacy.checkpoint(),simMinute+420);
assert.equal(legacy.sync(city,reloaded,future,{active:true,player:p}).elapsed,0);
assert.equal(advanceCityAway(city,[],20,1e9),20+CITY_AWAY_BATCH);
console.log("PASS compatible legacy cursor and bounded extreme clock");

import {layout} from "../engine/city-interior.js";
import {homesFor} from "../engine/city-home.js";
import {depots,courier,deliver} from "../engine/city-trade.js?v=1.7.0";
import {workshop,startWorkshop} from "../engine/city-workshop.js?v=1.2.0";
const crew=createCityBackground(city,24),homeActor=crew[0],home=homesFor(city,graph).find(h=>h.id===homeActor.home.id),door=layout(city,home).door;
assert.ok(door);
Object.assign(homeActor,{x:home.cell%graph.scene.width,y:Math.floor(home.cell/graph.scene.width),returning:true});
homeActor.home.pantry=0;homeActor.home.cistern=0;homeActor.home.food=1;homeActor.home.water=1;
const beforeOrder=homeActor.account.ordered;
advanceCityAway(city,[homeActor],1200,1260,{doors:{[door.id]:"locked"}});
assert.equal(homeActor.home.sleep,null,"locked door prevents S2 home entry");
assert.equal(homeActor.account.ordered,beforeOrder,"no paid delivery to an inaccessible home");
const sitePoints=depots(city,graph),miller=crew[2],m=miller.market;
Object.assign(miller.vitals,{satiety:100,hydration:100,rest:100});
miller.home.nights=1;m.grain=64;
const source=courier(miller,1,12,sitePoints);
assert.ok(deliver(miller,1,12,sitePoints,source.cell,m));
const dest=courier(miller,1,12,sitePoints),site=workshop(city,dest);
Object.assign(miller,{x:dest.cell%graph.scene.width,y:Math.floor(dest.cell/graph.scene.width)});
assert.ok(startWorkshop(city,miller,dest,[miller],away,{},0));
Object.assign(miller,site.target);miller.work.phase="perform";miller.work.since=720;miller.work.remaining=site.duration;
const raw=exportCityBackground(city,crew),snapClock=cityClockAt(720);
const copy=createCityBackground(city,24,raw,p,snapClock),worker=copy[2];assert.equal(worker.work.phase,"perform");
const oldMoney=worker.market.cash,oldGrain=worker.market.grain;
advanceCityAway(city,[worker],720,735,{doors:{}});
assert.equal(worker.market.grain,oldGrain-32);assert.equal(worker.account.jobs,1);assert.ok(worker.market.cash<oldMoney);
advanceCityAway(city,[worker],735,750,{doors:{}});assert.equal(worker.account.jobs,1);
console.log("PASS locked home, saved workshop reservation and one-time settlement in S2");

// The same S2 adapter serves manifest-driven procedural districts.
import {createNpcWorld} from "../engine/npc-world.js";
city.manifest.npcDistrict=12;
const world=createNpcWorld();world.register(city);
const ds={player:{...p},clock:cityClockAt(480),doors:{}};
world.tick(ds,0);const districtStart=world.save();
const districtIds=world.actors(ds).map(a=>a.id);
ds.player.map=away.map;ds.clock=cityClockAt(840);world.syncInactive(ds);
const districtEnd=world.save();assert.equal(districtEnd.maps[street].simMinute,840);
assert.notDeepEqual(districtEnd.maps[street].data.actors,districtStart.maps[street].data.actors);
world.restore(districtEnd);ds.player={...p};world.tick(ds,0);
assert.deepEqual(world.actors(ds).map(a=>a.id),districtIds);
assert.equal(world.save().maps[street].simMinute,840);
console.log("PASS shared manifest-driven district runtime and cursor");
