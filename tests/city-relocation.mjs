import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground,stepCityBackground,advanceCityAway,cityBackgroundRestoreClock} from "../engine/city-runtime.js";
import {cityClockAt} from "../engine/city-npc.js";
import {homesFor,homeView} from "../engine/city-home.js?v=1.4.0";
import {depots,syncProfession} from "../engine/city-trade.js?v=1.7.0";
import {layout,open} from "../engine/city-interior.js?v=1.1.0";
import {reviewHousing,HOUSING_RULES} from "../engine/city-relocation.js?v=1.0.0";
import {CITY_HOME_IDS} from "../engine/city-residents.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {greetResident} from "../engine/city-player.js?v=1.1.0";
import {askResident} from "../engine/city-dialogue.js?v=1.9.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))}));
city.namedHomeIds=CITY_HOME_IDS;registerMfs(city);
const graph=cityPublicNavigation(city),street=graph.scene,homes=homesFor(city,graph),points=depots(city,graph),bakery=points.find(p=>p.type==="bakery");
assert.ok(bakery);
const clock=(day,hour=20)=>({day,hour,minute:0});
const minute=(day,hour=20)=>(day-1)*1440+hour*60;
const pos=k=>({map:street.id,x:k%street.width,y:Math.floor(k/street.width),floor:0});
const review=(actors,day,hour=20,doors={},external=[],player=null)=>reviewHousing(city,graph,actors,clock(day,hour),homes,points,{doors,external,player});
const wealth=actors=>actors.reduce((s,n)=>s+n.account.cash+n.account.reserve,actors[0].market.cash);
function setup(day=7){
 const actors=createCityBackground(city,24),family=[actors[3],actors[9]];
 for(const n of actors){
  n.home.nights=2;n.account.cash=0;
  Object.assign(n.vitals,{rest:85,hydration:85,satiety:85});
 }
 for(const n of family){
  n.account.cash=100;n.account.reserve=8;n.account.paid=day;n.account.jobs=4;n.account.practice=3;
  n.account.career.employer=bakery.id;syncProfession(n,points);
  n.account.labor={applied:day,closed:day,missed:0,permit:false};
 }
 return {actors,family,old:homes.find(h=>h.id===family[0].home.id)};
}
const {actors,family,old}=setup();
const before=wealth(actors),ids=family.map(n=>[n.id,n.appearanceId,n.family.kin,n.account.jobs,n.account.practice,n.account.cash,n.account.reserve,n.home.food,n.home.water,n.home.pantry,n.home.cistern,n.home.nights,n.x,n.y]);
assert.equal(review(actors,6),0);
assert.equal(review(actors,7,19),0);
family[0].account.parcel={day:7,from:points[0].id,to:bakery.id,kind:3};assert.equal(review(actors,7),0);family[0].account.parcel=null;
family[1].work={phase:"perform"};assert.equal(review(actors,7),0);delete family[1].work;
family[1].account.labor.permit=true;assert.equal(review(actors,7),0);family[1].account.labor.permit=false;
assert.equal(review(actors,7),2,"the two sisters relocate as one household");
const target=homes.find(h=>h.id===family[0].home.id);
assert.notEqual(target.id,old.id);assert.ok(!CITY_HOME_IDS.has(target.id));assert.ok(open(layout(city,target),{}));
assert.ok(bakery.distances[old.cell]-bakery.distances[target.cell]>=HOUSING_RULES.minSavingTiles);
assert.equal(family[1].home.id,target.id);assert.equal(family[1].family.house,target.id);assert.notEqual(family[0].home.bed,family[1].home.bed);
assert.ok(!actors.some(n=>!family.includes(n)&&n.home.id===target.id));
assert.ok(family.every(n=>n.home.relocation.pending&&n.home.relocation.from===old.id&&n.returning));
assert.deepEqual(family.map(n=>[n.id,n.appearanceId,n.family.kin,n.account.jobs,n.account.practice,n.account.cash,n.account.reserve,n.home.food,n.home.water,n.home.pantry,n.home.cistern,n.home.nights,n.x,n.y]),ids,"move changes address and route only, not stock, wealth, ID, or coordinates");
assert.equal(wealth(actors),before);
assert.match(homeView(family[0],true),/nowego domu.*[\s\S]*Przeprowadzka/);
const neighbor=graph.neighbors(family[0].y*street.width+family[0].x)[0];
const state={clock:clock(7),player:{...pos(neighbor),vitals:{hp:30}}};
assert.ok(greetResident(state,family[0]).ok);
assert.match(askResident(state,family[0],actors,"plans").message,/Przeprowadzam/);
const raw=exportCityBackground(city,actors);
const payload=loadGame(JSON.stringify(serializeGame({player:{...city.spawn,floor:0,vitals:{hp:100}},clock:clock(7),camera:{zoom:1},inventory:[],equipment:{},cityBackgroundState:{...raw,simMinute:minute(7)}})));
assert.ok(payload);
const copy=createCityBackground(city,24,payload.cityBackgroundState,null,cityBackgroundRestoreClock(city,payload.cityBackgroundState,clock(7)));
assert.deepEqual(exportCityBackground(city,copy),raw);
const changed=copy.filter(n=>family.some(a=>a.id===n.id));
const player={map:street.id,x:-1000,y:-1000,floor:0};
// Real street and interior movement, including a save while the household is on the way.
let stepped=false;
for(let i=0;i<1800&&changed.some(n=>n.home.relocation.pending);i++){
 const prior=changed.map(n=>({map:n.map,x:n.x,y:n.y}));
 stepCityBackground(city,copy,player,{},i*1200,clock(7),null,null,[],null,false);
 for(let j=0;j<changed.length;j++){
  const n=changed[j],p=prior[j];
  if(n.map===street.id&&p.map===street.id){
   const distance=Math.abs(p.x-n.x)+Math.abs(p.y-n.y);
   assert.ok(distance<=1);if(distance)stepped=true;
  }
 }
}
assert.ok(stepped);assert.ok(changed.every(n=>!n.home.relocation.pending&&n.home.sleep),"both reached the reserved new address");
assert.equal(wealth(copy),before);
assert.equal(new Set(copy.map(n=>n.home.bed)).size,24);
// All new entries are locked: no reservation, no stock loss, no change of bed.
const blocked=setup(),doors=Object.fromEntries(homes.flatMap(h=>{const door=layout(city,h).door;return door?[[door.id,"locked"]]:[];}));
assert.equal(review(blocked.actors,7,20,doors),0);
assert.ok(blocked.family.every(n=>n.home.id===blocked.old.id));
assert.equal(review(blocked.actors,7),0,"weekly review is not repeated by unlocking a door immediately");
const poor=setup();poor.family[0].account.cash=23;assert.equal(review(poor.actors,7),0);
const unoccupied=setup(),unrelated=unoccupied.actors.find(n=>!unoccupied.family.includes(n));
unrelated.family={house:unoccupied.old.id};assert.equal(review(unoccupied.actors,7),0,"legacy household claim is protected");
// S2 calls exactly the same planner on the campaign clock. Keep actors on the street
// at the decision boundary; no fake day of income, housing or currency is created.
const cooldown=setup();assert.equal(review(cooldown.actors,7),2);
const secondAddress=homes.find(h=>h.id===cooldown.family[0].home.id);
const busy=new Set(cooldown.actors.map(n=>n.home.id));
const alternate=points.filter(p=>p.distances[secondAddress.cell]>=0).sort((a,b)=>{
 const gain=p=>p.distances[secondAddress.cell]-Math.min(...homes.filter(h=>!busy.has(h.id)&&h.beds.length>=2&&open(layout(city,h),{})).map(h=>p.distances[h.cell]).filter(x=>x>=0));
 return gain(b)-gain(a);
})[0];
for(const n of cooldown.family){
 n.home.relocation.pending=false;n.account.career.role=0;n.account.career.employer=alternate.id;n.account.paid=14;
}
assert.equal(review(cooldown.actors,14),0,"fourteen-day minimum residence prevents weekly churn");
for(const n of cooldown.family)n.account.paid=21;
assert.equal(review(cooldown.actors,21),2,"after the residence period, a new viable job may justify another move");
const offmap=setup();
const offmoney=wealth(offmap.actors),start=minute(7)-15,end=minute(7);
advanceCityAway(city,offmap.actors,start,end);
assert.ok(offmap.family.every(n=>n.home.relocation?.day===7&&n.home.id!==offmap.old.id));
assert.equal(wealth(offmap.actors),offmoney);
const offraw={...exportCityBackground(city,offmap.actors),simMinute:end};
const restored=createCityBackground(city,24,offraw,null,cityClockAt(end));
assert.deepEqual(exportCityBackground(city,restored),exportCityBackground(city,offmap.actors));
const moved=restored.filter(n=>offmap.family.some(a=>a.id===n.id));
assert.ok(moved.every(n=>n.home.id===offmap.family[0].home.id));
// Corrupt history is removed rather than creating a non-existent home or a pending move.
const corrupt=structuredClone(raw);corrupt.actors[3].home.relocation.from="no-such-house";
const repaired=createCityBackground(city,24,corrupt,null,clock(7))[3];
assert.equal(repaired.home.relocation.pending,false);assert.equal(repaired.home.relocation.from,null);
console.log("PASS weekly housing review, whole household, real access and shorter commute, no teleport, unchanged wealth, S1/S2, save/load, old record safety");
