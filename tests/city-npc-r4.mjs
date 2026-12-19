import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,advanceCityBackgroundRoutines,exportCityBackground,CITY_NPC_RULES} from "../engine/city-runtime.js";
import {cityRoutineIndex,cityDayPhase,chooseCityRoutine,cityNpcRoutineView,beginCityRoutine,cityRoutineSegment,CITY_ROUTINE_RULES} from "../engine/city-npc-routine.js?v=1.2.0";
import {createCityNeedsClock,cityNpcNeedPace} from "../engine/city-npc-needs.js?v=1.0.0";
const fetcher=async p=>{try{return {ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))};}catch{return {ok:false};}};
const city=await loadCityR2("maps/",fetcher),graph=cityPublicNavigation(city),s=graph.scene,index=cityRoutineIndex(graph);
const at=a=>a.y*s.width+a.x,position=k=>({x:k%s.width,y:Math.floor(k/s.width)}),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
assert.equal(index,cityRoutineIndex(graph));assert.deepEqual(index.stations.map(st=>st.objectId),["city_001.infra004","city_001.infra005","city_001.infra006","city_001.infra007","city_001.infra008"]);
const well=index.stations.find(st=>st.kind==="drink"),bench=index.stations.find(st=>st.kind==="rest"),stall=index.stations.find(st=>st.kind==="browse");
for(const st of index.stations){assert.ok(graph.allowed(st.x,st.y));assert.equal(st.distances[st.cell],0);assert.ok(!s.objects.has(st.cell));}
assert.deepEqual([0,8,12,20].map(hour=>cityDayPhase({hour})),["night","morning","day","evening"]);
const morning={day:1,hour:8,minute:0},night={day:1,hour:23,minute:0};
const pCell=graph.pool.find(k=>well.distances[k]===4&&bench.distances[k]>4),player={map:s.id,floor:0,...position(pCell)};
function fixture(k,vitals,count=1){
 const initial=exportCityBackground(city,createCityBackground(city,count)),a=initial.actors[0];Object.assign(a,position(k));a.vitals={...a.vitals,...vitals};a.goal=null;
 return createCityBackground(city,count,initial);
}
function advance(actors,clock,elapsed,from){const needs=createCityNeedsClock();needs.sync(actors,from,{active:true,player});const delta=needs.sync(actors,clock,{active:true,player});assert.equal(delta,elapsed);return advanceCityBackgroundRoutines(city,actors,delta,clock);}
const start=graph.pool.find(k=>well.distances[k]===30&&k!==pCell&&Math.abs(Math.floor(position(k).x/16)-Math.floor(player.x/16))<=2&&Math.abs(Math.floor(position(k).y/16)-Math.floor(player.y/16))<=2);
const walkers=fixture(start,{hydration:20,rest:100,satiety:100}),a=walkers[0];assert.equal(at(a),start);
assert.equal(chooseCityRoutine(graph,a,walkers,morning,new Set([at(a),pCell])).id,well.id);
let moved=0;for(let i=0;i<650&&a.routine?.phase!=="perform";i++){const old=at(a);stepCityBackground(city,walkers,player,{},i*220,morning);assert.ok(graph.allowed(a.x,a.y));assert.ok(at(a)===old||graph.neighbors(old).includes(at(a)));assert.notEqual(at(a),pCell);assert.ok(a.path.length<=CITY_NPC_RULES.walkRadius);if(at(a)!==old)moved++;}
assert.equal(at(a),well.cell);assert.ok(moved>=30);assert.equal(a.routine.phase,"perform");assert.equal(a.routine.remaining,3);assert.equal(a.vitals.hydration,20);assert.equal(cityNpcRoutineView(a,morning).activity.includes("3 min"),true);
assert.equal(advance(walkers,{...morning,minute:2},2,morning),0);assert.equal(a.routine.remaining,1);near(a.vitals.hydration,19.875);
const saved=exportCityBackground(city,walkers),restored=createCityBackground(city,1,saved);assert.deepEqual(exportCityBackground(city,restored),saved);
assert.equal(advance(restored,{...morning,minute:3},1,{...morning,minute:2}),1);const drinker=restored[0];assert.equal(drinker.routine,null);near(drinker.vitals.hydration,44.8125);
assert.equal(advanceCityBackgroundRoutines(city,restored,1,{...morning,minute:4}),0);near(drinker.vitals.hydration,44.8125);
const tampered=structuredClone(saved);tampered.actors[0].dayPlan.task.stationId="city_001.infra003.s1";assert.equal(createCityBackground(city,1,tampered)[0].routine,null);
const movedSave=structuredClone(saved);Object.assign(movedSave.actors[0],position(start));assert.equal(createCityBackground(city,1,movedSave)[0].routine,null);
const old=structuredClone(saved);delete old.actors[0].dayPlan;assert.equal(createCityBackground(city,1,old)[0].routine,null);
const rested=fixture(bench.cell,{hydration:100,rest:20,satiety:100}),r=rested[0];stepCityBackground(city,rested,player,{},0,night);assert.equal(r.routine.stationId,bench.id);assert.equal(r.routine.phase,"perform");assert.equal(r.routine.remaining,60);
assert.equal(advance(rested,{day:1,hour:23,minute:30},30,night),0);assert.equal(r.routine.remaining,30);near(r.vitals.rest,18.5);
assert.equal(advance(rested,{day:2,hour:0,minute:0},30,{day:1,hour:23,minute:30}),1);assert.equal(r.routine,null);near(r.vitals.rest,29);
const shopper=fixture(stall.cell,{hydration:100,rest:100,satiety:20}),buyer=shopper[0];assert.equal(chooseCityRoutine(graph,buyer,shopper,night,new Set([at(buyer),pCell])),null);
stepCityBackground(city,shopper,player,{},0,morning);assert.equal(buyer.routine.kind,"browse");assert.equal(buyer.routine.phase,"perform");assert.equal(advance(shopper,{...morning,minute:5},5,morning),1);assert.equal(buyer.routine,null);assert.ok(buyer.vitals.satiety<20);assert.equal(buyer.marketAfter,485+CITY_ROUTINE_RULES.marketCooldown);
const blocked=fixture(graph.pool.find(k=>well.distances[k]===-1),{hydration:0,rest:0,satiety:0})[0];assert.equal(chooseCityRoutine(graph,blocked,[blocked],morning,new Set([at(blocked)])),null);
const two=fixture(start,{hydration:0,rest:100,satiety:100},2),other=two[1];other.x=well.x;other.y=well.y;beginCityRoutine(other,well);assert.notEqual(chooseCityRoutine(graph,two[0],two,morning,new Set(two.map(at)))?.id,well.id);
const dup=exportCityBackground(city,two);dup.actors[0].dayPlan.task={kind:"drink",stationId:well.id,phase:"travel",remaining:3};const dupRestored=createCityBackground(city,2,dup);assert.equal(dupRestored.filter(n=>n.routine?.stationId===well.id).length,1);
const distant=fixture(start,{hydration:0,rest:100,satiety:100});beginCityRoutine(distant[0],well);stepCityBackground(city,distant,{map:s.id,floor:0,x:0,y:0},{},0,morning);assert.equal(distant[0].routine,null);
const impossible=new Set(graph.neighbors(at(two[0])));assert.deepEqual(cityRoutineSegment(graph,two[0],well,impossible),[]);
const preempt=fixture(stall.cell,{hydration:0,rest:100,satiety:20}),q=preempt[0];beginCityRoutine(q,stall);stepCityBackground(city,preempt,player,{},0,morning);assert.equal(q.routine.kind,"drink");
console.log("City NPC R4 PASS",JSON.stringify({stations:index.stations.length,publicWells:1,benches:1,stalls:3,moved,drinkMinutes:3,restMinutes:60,marketSatietyGain:0,restore:true,priorityPreemption:true}));
