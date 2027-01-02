import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {depots,courier,deliver,order} from "../engine/city-trade.js?v=1.5.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
const g=cityPublicNavigation(city);
const points=depots(city,g);
function setup(){
 const group=createCityBackground(city,24);
 for(const n of group){
  Object.assign(n.vitals,{rest:90,hydration:90,satiety:90});
  Object.assign(n.home,{nights:1,food:0,water:0,pantry:12,cistern:12});
 }
 return group;
}
import {stepCityBackground,advanceCityBackgroundRoutines,cityBackgroundAt} from "../engine/city-runtime.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {workshop,startWorkshop} from "../engine/city-workshop.js?v=1.0.0";
import {canGreet} from "../engine/city-player.js?v=1.1.0";
registerMfs(city);
const time=(m=0)=>({day:1,hour:12+Math.floor(m/60),minute:m%60});
const pos=k=>({map:g.scene.id,floor:0,x:k%g.scene.width,y:Math.floor(k/g.scene.width)});
function prepare(i){
 const group=setup(),n=group[i],m=n.market;
 m.grain=m.flour=50;
 const source=courier(n,1,12,points);
 assert.ok(deliver(n,1,12,points,source.cell,m));
 const stop=courier(n,1,12,points),site=workshop(city,stop);
 Object.assign(n,pos(stop.cell));
 const player=pos(g.neighbors(stop.cell)[0]);
 return {group,n,m,stop,site,player};
}
function begin(i){
 const f=prepare(i),{n,site,player,stop}=f;
 const tick=(j,p=player,doors={})=>stepCityBackground(city,[n],p,doors,j*1000,time());
 tick(0,player,{[site.house.door.id]:"closed"});assert.ok(!n.work);
 tick(1,{...site.house.entry,floor:0});assert.ok(!n.work);
 tick(2);assert.equal(n.work.phase,"enter");
 assert.equal(cityBackgroundAt([n],player,n.x,n.y),null);
 assert.equal(cityBackgroundAt([n],{...site.house.entry,floor:0},n.x,n.y),n);
 for(let j=3;j<65&&n.work.phase!=="perform";j++){
  const before={x:n.x,y:n.y};tick(j);
  assert.ok(Math.abs(before.x-n.x)+Math.abs(before.y-n.y)<=1);
  assert.ok(!city.scenes.get(n.map).blocked(n.x,n.y));
 }
 assert.equal(n.work.phase,"perform");assert.equal(n.work.station,site.station);
 assert.deepEqual({map:n.map,x:n.x,y:n.y},site.target);
 assert.ok(!canGreet({clock:time(),player:{...site.target,floor:0}},n));
 assert.equal(n.account.jobs,0);
 const peer=prepare(i+6).n;
 assert.equal(startWorkshop(city,peer,stop,[n,peer],player,{},0),false);
 return f;
}
function reload(group,minute,player){
 const snap=exportCityBackground(city,group);
 const payload=serializeGame({player:{...city.spawn},camera:{...city.spawn,zoom:1},objects:{},clock:time(minute),inventory:[],equipment:{},cityBackgroundState:snap});
 const data=loadGame(JSON.stringify(payload));
 const copy=createCityBackground(city,24,data.cityBackgroundState,player,data.clock);
 assert.deepEqual(exportCityBackground(city,copy),snap);return copy;
}
for(const [i,input,out,duration] of [[2,"grain","flour",12],[3,"flour","loaves",18]]){
 const {group,n,stop,site,player}=begin(i);
 const initial=n.market[out],before=n.market.cash;
 assert.equal(n.work.remaining,duration);
 advanceCityBackgroundRoutines(city,[n],5,time(5));
 advanceCityBackgroundRoutines(city,[n],5,time(5));
 assert.equal(n.work.remaining,duration-5);
 const restored=reload(group,5,pos(stop.cell)),worker=restored[i];
 advanceCityBackgroundRoutines(city,[worker],duration-6,time(duration-1));
 assert.equal(worker.work.remaining,1);assert.equal(worker.market[out],initial);
 advanceCityBackgroundRoutines(city,[worker],1,time(duration));
 assert.equal(worker.work.phase,"exit");assert.equal(worker.account.practice,1);
 assert.equal(worker.market[input],18);assert.equal(worker.market[out],initial+32);
 assert.equal(before-worker.market.cash,worker.account.cash-40);
 const done=reload(restored,duration,player)[i];
 advanceCityBackgroundRoutines(city,[done],10,time(duration+10));
 assert.equal(done.account.jobs,1);assert.equal(done.market[out],initial+32);
 for(let j=0;j<90;j++)stepCityBackground(city,[done],pos(stop.cell),{},j*1000,time(duration+10));
 assert.equal(done.map,site.house.entry.map);assert.ok(done.work);
 stepCityBackground(city,[done],player,{},100000,time(duration+10));
 assert.equal(done.map,g.scene.id);assert.ok(!done.work&&!done.indoor);
}
for(const reason of ["alarm","stock","capacity","cash","deadline","fatigue"]){
 const {n,stop}=begin(3);
 if(reason==="stock")n.market.flour=0;
 if(reason==="cash")n.market.cash=0;
 if(reason==="capacity")n.market.loaves=256;
 if(reason==="fatigue")n.vitals.rest=10;
 const saved=structuredClone(n.market);
 advanceCityBackgroundRoutines(city,[n],18,time(reason==="deadline"?360:18),reason==="alarm"?pos(stop.cell):null);
 assert.equal(n.work.phase,"exit",reason);assert.deepEqual(n.market,saved);
 assert.equal(n.account.cash,40);assert.equal(n.account.jobs,0);assert.equal(n.account.practice,0);
}
const {group,player}=begin(3),snap=exportCityBackground(city,group);
snap.actors[3].work.remaining=-5;
assert.equal(createCityBackground(city,24,snap,player,time())[3].work.phase,"enter");
snap.actors[3].work.map="prologue_001";
assert.ok(!createCityBackground(city,24,snap,player,time())[3].work);
console.log("R21 PASS · millstone, stove, interruption, competition, save, exit and single settlement");
// Four workers arrive together. The public exit must stay usable.
for(const kind of [2,3]){
 const all=setup(),crew=[0,6,12,18].map(i=>all[i+kind]),market=crew[0].market;
 market[kind===2?"grain":"flour"]=200;
 const stop=points.find(p=>p.type===(kind===2?"mill":"bakery"));
 const line=g.pool.filter(k=>stop.distances[k]===4);
 for(const [i,n] of crew.entries()){
  const source=courier(n,1,12,points);
  assert.ok(deliver(n,1,12,points,source.cell,market));
  Object.assign(n,pos(line[i]));n.delivery=stop.name;
 }
 const player=pos(g.pool.find(k=>stop.distances[k]===20));
 for(let j=0;j<800;j++){
  const m=Math.floor(j*220/1000),clock=time(m);
  if(m>Math.floor((j-1)*220/1000))advanceCityBackgroundRoutines(city,crew,1,clock);
  stepCityBackground(city,crew,player,{},j*220,clock);
  assert.ok(crew.filter(n=>n.work).length<=1);
  assert.equal(new Set(crew.map(n=>[n.map,n.x,n.y].join())).size,4);
  if(crew.every(n=>n.account.jobs===1&&!n.work))break;
 }
 assert.deepEqual(crew.map(n=>n.account.jobs),[1,1,1,1]);
 assert.ok(crew.every(n=>!n.work));
}
console.log("R21 queue PASS · four millers, four bakers");
// Outstanding orders must be considered at pickup without debiting stock.
for(const [kind,input,output] of [[2,"grain","flour"],[3,"flour","loaves"]]){
 const population=setup(),one=population[kind],two=population[kind+6],market=one.market;
 market[input]=32;
 const origin=courier(one,1,12,points,null,population);
 assert.ok(deliver(one,1,12,points,origin.cell,market,population));
 assert.equal(one.account.parcel.kind,kind);
 const fallback=courier(two,1,12,points,null,population);
 assert.ok(deliver(two,1,12,points,fallback.cell,market,population));
 assert.equal(two.account.parcel.kind,0);
 assert.equal(market[input],32);
 two.account.parcel=null;market[input]=90;market[output]=224;
 assert.equal(courier(two,1,12,points,null,population),fallback);
 market[output]=223;assert.equal(courier(two,1,12,points,null,population),origin);
}
const blocked=prepare(2),guard={...blocked.site.target,floor:0};
for(let i=0;i<32;i++)stepCityBackground(city,[blocked.n],guard,{},i*1000,time());
assert.equal(blocked.n.work.phase,"enter");assert.equal(blocked.n.account.jobs,0);
const blockedCopy=reload(blocked.group,0,guard)[2];
for(let i=0;i<50;i++)stepCityBackground(city,[blockedCopy],blocked.player,{},i*1000,time());
assert.equal(blockedCopy.work.phase,"perform");assert.equal(blockedCopy.work.remaining,12);
console.log("R21 PASS · pending batches, blocked work tile and mid-route save");

// Shared station resolver: worker reserves the authored interior tile upon
// entry, claims it during work, and releases it on interruption without output.
const {stationClaim,stationAccess,setStationActors}=await import("../systems/station-access.js?v=1.0.0");
const {workshopPose}=await import("../engine/city-workshop.js?v=1.2.0");
const f=prepare(2),wScene=city.scenes.get(f.site.target.map),wObject=wScene.records.get(f.site.objectId),wStation=wObject.stations.find(s=>s.id===f.site.station);
const hero={player:{...f.site.target,floor:0},doors:{},encounter:{actors:{}}};
setStationActors(hero,()=>[f.n]);
assert.equal(stationClaim(hero,wScene,wObject,wStation).status,"free");
assert.ok(startWorkshop(city,f.n,f.stop,[f.n],f.player,{},0));
assert.equal(stationClaim(hero,wScene,wObject,wStation).status,"reserved");
assert.equal(stationAccess(hero,wObject,wStation.action,wScene).status,"reserved");
assert.equal(workshopPose(city,f.n),null);
const resumed=reload(f.group,0,f.player)[2];
setStationActors(hero,()=>[resumed]);
assert.equal(stationClaim(hero,wScene,wObject,wStation).status,"reserved");
for(let j=1;j<65&&resumed.work.phase!=="perform";j++)stepCityBackground(city,[resumed],f.player,{},j*1000,time());
assert.equal(resumed.work.phase,"perform");
assert.equal(stationClaim(hero,wScene,wObject,wStation).status,"occupied");
assert.equal(workshopPose(city,resumed).clip,"mill");
const stockBefore=structuredClone(resumed.market),accountBefore=structuredClone(resumed.account),originalStations=wObject.stations;
wObject.stations=[];
assert.equal(workshopPose(city,resumed),null);
advanceCityBackgroundRoutines(city,[resumed],12,time(12));
assert.equal(resumed.work.phase,"exit");
assert.deepEqual(resumed.market,stockBefore);
assert.equal(resumed.account.jobs,accountBefore.jobs);
assert.equal(workshopPose(city,resumed),null);
wObject.stations=originalStations;
for(let j=1;j<95&&resumed.work;j++)stepCityBackground(city,[resumed],f.player,{},90000+j*1000,time(12));
assert.equal(resumed.work,undefined);
assert.equal(stationClaim(hero,wScene,wObject,wStation).status,"free");
hero.cityTask={stationId:"other"};assert.equal(stationAccess(hero,wObject,wStation.action,wScene).ok,false);
console.log("RRS production PASS: travel reservation, restored claim, work occupancy, animation, removed station, no settlement, release");
const moving=prepare(3),movingScene=city.scenes.get(moving.site.target.map),movingObject=movingScene.records.get(moving.site.objectId),movingStations=movingObject.stations;
assert.ok(startWorkshop(city,moving.n,moving.stop,[moving.n],moving.player,{},0));
movingObject.stations=[];
advanceCityBackgroundRoutines(city,[moving.n],1,time(1));
assert.equal(moving.n.work.phase,"exit","removed station cancels travel even before reaching it");
assert.equal(moving.n.account.jobs,0);
const newcomer=prepare(3);
assert.equal(startWorkshop(city,newcomer.n,newcomer.stop,[newcomer.n],newcomer.player,{},0),false);
movingObject.stations=movingStations;
assert.ok(startWorkshop(city,newcomer.n,newcomer.stop,[newcomer.n],newcomer.player,{},0),"worksite becomes available again");
console.log("RRS production PASS: interrupted journey and restored furniture availability");

// An NPC already occupying the actual station blocks a new worker even if
// it is another type of resident. A departing/dead worker no longer keeps
// an invisible room-wide lock; physical occupancy still wins.
const shared=prepare(2),rival=shared.group[7];Object.assign(rival,shared.site.target,{floor:0});
assert.equal(startWorkshop(city,shared.n,shared.stop,[shared.n,rival],shared.player,{},0),false);
Object.assign(rival,{map:shared.player.map,x:shared.player.x,y:shared.player.y,work:{id:shared.stop.id,phase:"exit",target:shared.site.target,resourceKeys:shared.site.resourceKeys}});
assert.equal(startWorkshop(city,shared.n,shared.stop,[shared.n,rival],shared.player,{},0),true);
for(let j=1;j<65&&shared.n.work.phase!=="perform";j++)stepCityBackground(city,[shared.n],shared.player,{},j*1000,time());
assert.equal(shared.n.work.phase,"perform");
const balance=shared.n.market.cash,finished=shared.n.account.jobs;
Object.assign(rival,shared.site.target);rival.work=undefined;
advanceCityBackgroundRoutines(city,[shared.n],12,time(12),null,null,[rival]);
assert.equal(shared.n.work.phase,"exit");assert.equal(shared.n.market.cash,balance);assert.equal(shared.n.account.jobs,finished);
console.log("PASS common physical worker claim; no payroll on newly conflicting station");
