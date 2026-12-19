import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,advanceCityBackgroundRoutines,exportCityBackground} from "../engine/city-runtime.js";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.2.0";
import {socialView,meetNeighbors} from "../engine/city-social.js?v=1.6.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
registerMfs(city);
const g=cityPublicNavigation(city),s=g.scene,stations=cityRoutineIndex(g).stations;
import {advanceHousehold} from "../engine/city-home.js?v=1.4.0";
import {updateLabor,depots} from "../engine/city-trade.js?v=1.7.0";
import {createCityNeedsClock} from "../engine/city-npc-needs.js?v=1.0.0";
import {robBread} from "../engine/city-crime.js?v=1.0.0";
import {reputation} from "../engine/city-reputation.js?v=1.1.0";
const points=depots(city,g),crew=createCityBackground(city,24);
const clock={day:1,hour:12,minute:0};
const worker=crew[0];
worker.vitals.satiety=worker.vitals.hydration=5;
advanceHousehold(worker,1,720);
assert.equal(worker.home.food,4);
const snap=exportCityBackground(city,crew);
const restored=createCityBackground(city,24,snap,null,clock);
advanceHousehold(restored[0],1,720);
assert.equal(restored[0].home.food,4);assert.equal(restored[0].home.water,4);
advanceHousehold(restored[0],15,735);assert.equal(restored[0].home.food,3);
// The runtime reuses the same array across campaign switches.
updateLabor(crew,clock,720,points);
crew.splice(0,crew.length,...createCityBackground(city,24));
for(const a of crew)a.home.nights=1;
updateLabor(crew,clock,720,points);
assert.ok(crew.every(a=>a.account.labor.permit));
const saved=exportCityBackground(city,crew);
for(const elapsed of [-1,0,Infinity,NaN,0.5])assert.equal(advanceCityBackgroundRoutines(city,crew,elapsed,clock),0);
assert.deepEqual(exportCityBackground(city,crew),saved);
for(const k of g.pool){
 const list=g.neighbors(k);
 assert.ok(Object.isFrozen(list));assert.equal(list,g.neighbors(k));
 for(const next of list)assert.ok(g.neighbors(next).includes(k));
}
// Check versioned NPC module references against the offline shell.
const shell=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
const modules=new Set(["game.js"]);
for(const f of modules){
 const src=await readFile(new URL("../engine/"+f,import.meta.url),"utf8");
 for(const [,path] of src.matchAll(/from "\.\/(city-[a-z-]+\.js\?v=[0-9.]+)"/g)){
  if(path.startsWith("city-interiors.js")||path.startsWith("city-render")){assert.ok(shell.includes(path));continue;}
  assert.ok(shell.includes('"./engine/'+path+'"'),path);
  modules.add(path.split("?")[0]);
 }
}
assert.ok(modules.size>=20);
// Rob a resident, interrupt the day with a second alarm and save every 10 minutes.
const pop=createCityBackground(city,24),occupied=new Set(pop.map(a=>a.y*s.width+a.x));
const k=g.neighbors(pop[0].y*s.width+pop[0].x).find(v=>!occupied.has(v));
const player={map:s.id,floor:0,x:k%s.width,y:Math.floor(k/s.width),vitals:{hp:30}};
let state={clock,player,inventory:[],equipment:{},doors:{}};
assert.ok(robBread(state,pop,pop[0],s).ok);
const timer=createCityNeedsClock();
let snapshots=0;
for(let t=720;t<3600;t++){
 const c=state.clock={day:Math.floor(t/1440)+1,hour:Math.floor(t/60)%24,minute:t%60};
 const alarm=t>=2100&&t<2110?player:null;
 advanceCityBackgroundRoutines(city,pop,timer.sync(pop,c,{active:true,player}),c,alarm);
 for(let j=0;j<4;j++)stepCityBackground(city,pop,player,{},t*1000+j*250,c,null,alarm);
 const cells=new Set([player,...pop].map(n=>n.map+"/"+n.x+"/"+n.y));
 assert.equal(cells.size,25);
 if(t%10===0){
  const before=exportCityBackground(city,pop);
  const payload=serializeGame({...state,camera:{...player,zoom:1},objects:{},cityBackgroundState:before});
  const data=loadGame(JSON.stringify(payload));
  pop.splice(0,pop.length,...createCityBackground(city,24,data.cityBackgroundState,player,c));
  assert.deepEqual(exportCityBackground(city,pop),before);
  assert.equal(data.inventory[0].quantity,1);snapshots++;
 }
}
assert.equal(reputation(pop[0],3599),-10);
assert.ok(pop.every(n=>n.home.nights>=2));
assert.equal(pop.reduce((sum,n)=>sum+n.account.cash+n.account.reserve,pop[0].market.cash),6960);
console.log("R24 PASS",g.pool.length,"cells",modules.size,"modules",snapshots,"reloads",pop.reduce((sum,n)=>sum+n.account.jobs,0),"jobs");
