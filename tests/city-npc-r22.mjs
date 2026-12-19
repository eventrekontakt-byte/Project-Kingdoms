import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {depots,courier,deliver,updateLabor} from "../engine/city-trade.js?v=1.6.0";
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
import {stepCityBackground} from "../engine/city-runtime.js";
import {greetResident} from "../engine/city-player.js?v=1.1.0";
import {askResident} from "../engine/city-dialogue.js?v=1.7.0";
import {laborStatus} from "../engine/city-labor.js?v=1.0.0";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
registerMfs(city);
const time=(day,hour=12,minute=0)=>({day,hour,minute});
function duty(group,day,hour=12,minute=0){
 updateLabor(group,time(day,hour,minute),(day-1)*1440+hour*60+minute,points);
 return group.filter(n=>n.account.labor.permit);
}
const group=setup(),m=group[0].market;
m.cash=13;
assert.equal(duty(group,1).length,0);
const b=group[3],k=g.neighbors(b.y*g.scene.width+b.x)[0];
const state={clock:time(1),player:{map:b.map,floor:0,x:k%g.scene.width,y:Math.floor(k/g.scene.width),vitals:{hp:30}}};
assert.ok(greetResident(state,b).ok);
assert.match(askResident(state,b,group,"work").message,/Czekam/);
m.cash=14;m.flour=32;
b.account.cash=2;
assert.deepEqual(duty(group,1),[b]);
assert.equal(courier(group[0],1,12,points),null);
const pickup=courier(b,1,12,points);
assert.ok(deliver(b,1,12,points,pickup.cell,m));
group[2].account.cash=0;
assert.deepEqual(duty(group,1,13),[b]);
assert.equal(m.cash,14);
const snapshot=exportCityBackground(city,group);
const data=loadGame(JSON.stringify(serializeGame({player:{...city.spawn},camera:{...city.spawn,zoom:1},objects:{},clock:time(1,13),inventory:[],equipment:{},cityBackgroundState:snapshot})));
const copy=createCityBackground(city,24,data.cityBackgroundState,null,data.clock);
assert.deepEqual(exportCityBackground(city,copy),snapshot);
assert.equal(duty(copy,1,13)[0].id,b.id);
assert.equal(duty(group,1,18).length,0);duty(group,1,19);
assert.ok(group.every(n=>n.account.labor.missed===1));
state.clock=time(1,18);
assert.match(askResident(state,b,group,"work").message,/bez zarobku/);
delete snapshot.actors[0].account.labor;
snapshot.actors[2].account.labor={applied:999,closed:55,missed:500,permit:true};
for(const i of [0,2])assert.deepEqual(createCityBackground(city,24,snapshot,null,time(1))[i].account.labor,{applied:0,closed:0,missed:0,permit:false});
// Isolate recruitment from travel. Four funded jobs for 24 applicants per day.
const crew=setup();
for(let day=1;day<=12;day++){
 const funds=crew[0].market;
 funds.cash=56;
 const hired=duty(crew,day);
 assert.equal(hired.length,4);
 for(const n of hired){
  for(let i=0;i<2;i++){
   const stop=courier(n,day,12,points,null,crew);
   assert.ok(deliver(n,day,12,points,stop.cell,funds,crew));
  }
  assert.equal(n.account.labor.missed,0);
  assert.equal(laborStatus(n,time(day)),"Rozliczono dniówkę");
  assert.equal(courier(n,day,12,points),null);
 }
 assert.equal(funds.cash,0);
 duty(crew,day,18);
 assert.ok(crew.every(n=>n.account.labor.missed<=5));
}
assert.ok(crew.every(n=>n.account.jobs===2&&n.account.earned===28));
// Live route with zero payroll, then enough money for exactly one courier.
const n=setup()[0],solo=[n],player={...city.spawn,floor:0};
n.market.cash=0;
stepCityBackground(city,solo,player,{},0,time(2));
assert.ok(!n.delivery&&!n.account.labor.permit);
n.market.cash=14;
for(let i=1;i<900&&!n.account.jobs;i++)stepCityBackground(city,solo,player,{},i*2500,time(2,12,1));
assert.equal(n.account.jobs,1);assert.equal(n.market.cash,0);
console.log("R22 PASS · 48 shifts, 24 applicants, scarce payroll, real route, dialogue, reload");
import {advanceCityBackgroundRoutines} from "../engine/city-runtime.js";
const live=setup(),budget=live[0].market;
budget.cash=56;
for(let minute=480;minute<=1080;minute++){
 const clock=time(2,Math.floor(minute/60),minute%60);
 advanceCityBackgroundRoutines(city,live,1,clock);
 for(let tick=0;tick<4;tick++){
  stepCityBackground(city,live,player,{},minute*1000+tick*250,clock);
  assert.ok(live.filter(a=>a.account.labor.permit).length<=Math.floor(budget.cash/14));
 }
}
assert.equal(budget.cash,0);
assert.equal(live.filter(a=>a.account.paid===2).length,4);
assert.equal(live.filter(a=>a.account.labor.missed===1).length,20);
assert.equal(live.reduce((sum,a)=>sum+a.account.cash,0),24*40+56);
console.log("R22 live day PASS · four paid, twenty waiting for next shift");
