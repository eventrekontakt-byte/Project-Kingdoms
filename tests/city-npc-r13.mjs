import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {depots,courier,deliver,order} from "../engine/city-trade.js?v=1.1.0";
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
function stop(n,day){
 const p=courier(n,day,12,points);
 assert.ok(p);
 return deliver(n,day,12,points,p.cell,n.market);
}
function job(n,day){
 assert.ok(stop(n,day));assert.ok(stop(n,day));
 assert.equal(courier(n,day,12,points),null);
}
const group=setup(),m=group[0].market;
assert.equal(new Set(group.map(n=>n.profession)).size,6);
m.food=0;m.water=0;
job(group[1],1);assert.equal(m.grain,32);
assert.ok(stop(group[2],1));assert.ok(stop(group[8],1));
const snap=exportCityBackground(city,group);
const copy=createCityBackground(city,24,snap,null,{day:1,hour:12,minute:0});
assert.deepEqual(exportCityBackground(city,copy),snap);
assert.ok(stop(copy[2],1));assert.equal(copy[2].market.flour,32);
assert.ok(stop(group[2],1));assert.equal(stop(group[8],1),false);
assert.equal(group[8].account.cash,40);
assert.deepEqual([m.grain,m.flour],[0,32]);
job(group[3],1);assert.deepEqual([m.flour,m.loaves],[0,32]);
job(group[4],1);assert.deepEqual([m.loaves,m.food],[0,32]);
job(group[5],1);assert.equal(m.water,32);
const partial=setup()[3];partial.market.flour=8;partial.market.loaves=253;
job(partial,1);
assert.deepEqual([partial.market.flour,partial.market.loaves],[5,256]);
const failed=setup()[2];failed.market.grain=16;
assert.ok(stop(failed,1));assert.equal(courier(failed,1,18,points),null);
assert.deepEqual([failed.market.grain,failed.market.flour,failed.account.cash],[16,0,40]);
const low=setup()[0];low.market.cash=15;job(low,1);assert.equal(low.market.cash,1);
assert.equal(courier(low,2,12,points),null);
// Isolated annual ledger stress test. Complete endpoints directly, without pathfinding.
let population=setup();
population[0].market.food=population[0].market.water=0;
for(let day=1;day<=365;day++){
 const market=population[0].market;
 for(const n of population)job(n,day);
 for(const n of population){
  n.home.pantry-=4;n.home.cistern-=4;
  order(n,day,market);
  assert.deepEqual([n.home.pantry,n.home.cistern],[12,12]);
 }
 assert.equal(market.cash+population.reduce((v,n)=>v+n.account.cash,0),6960);
 assert.equal(market.harvested,market.grain+market.flour+market.loaves+market.food+market.sold);
 assert.equal(market.imported,market.water+market.drawn);
 if(day%30===0)population=createCityBackground(city,24,exportCityBackground(city,population),null,{day,hour:21,minute:0});
}
assert.equal(population[0].market.sold,365*24*4);
assert.equal(population[0].market.drawn,365*24*4);
console.log("R13 PASS: production, competing deliveries, reload, annual ledger",population[0].market);
