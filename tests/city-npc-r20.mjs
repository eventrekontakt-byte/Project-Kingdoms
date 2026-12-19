import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
registerMfs(city);
import {homesFor,advanceHousehold,provisionOptions,giveProvision} from "../engine/city-home.js?v=1.2.0";
import {stepCityBackground,cityBackgroundAt,cityBackgroundSummary} from "../engine/city-runtime.js";
const g=cityPublicNavigation(city),homes=homesFor(city,g),group=createCityBackground(city,24);
import {layout} from "../engine/city-interior.js?v=1.0.0";
import {canGreet} from "../engine/city-player.js?v=1.1.0";
const clock={day:1,hour:21,minute:0},morning={day:2,hour:5,minute:0};
const street=k=>({map:g.scene.id,floor:0,x:k%g.scene.width,y:Math.floor(k/g.scene.width)});
const loc=n=>({map:n.map,x:n.x,y:n.y});
const walkable=n=>{
 const f=city.scenes.get(n.map);
 assert.ok(f&&!f.blocked(n.x,n.y)&&!f.portals.has(n.y*f.width+n.x));
};
function legalStep(old,n){
 const f=city.scenes.get(old.map);
 if(old.map===n.map)assert.ok(Math.abs(old.x-n.x)+Math.abs(old.y-n.y)<=1);
 else assert.ok([...f.portals].some(([k,p])=>Math.abs(k%f.width-old.x)+Math.abs(Math.floor(k/f.width)-old.y)===1&&p.map===n.map&&p.x===n.x&&p.y===n.y));
}
let beds=0,upper=0;
for(const h of homes){
 const house=layout(city,h),player=street(g.neighbors(h.cell)[0]);
 for(const bed of h.beds){
  const n=structuredClone(group[0]);delete n.family;n.returning=true;Object.assign(n,street(h.cell));n.vitals.rest=30;
  Object.assign(n.home,{id:h.id,bed});
  const list=[n],target=house.beds.get(bed);
  const tick=(i,p=player,doors={},time=clock)=>stepCityBackground(city,list,p,doors,i*1000,time);
  tick(0,player,{[house.door.id]:"closed"});assert.ok(!n.home.sleep);
  tick(1,{...house.entry,floor:0});assert.ok(!n.home.sleep);
  tick(2);assert.deepEqual(loc(n),house.entry);
  assert.equal(cityBackgroundAt(list,player,n.x,n.y),null);
  assert.equal(cityBackgroundAt(list,{...house.entry,floor:0},n.x,n.y),n);
  assert.equal(canGreet({clock,player:{...loc(n),floor:0}},n),false);
  for(let i=3;i<105&&n.home.sleep.walk;i++){
   const old=loc(n);tick(i);walkable(n);legalStep(old,n);
  }
  assert.ok(!n.home.sleep.walk);assert.deepEqual(loc(n),target);
  advanceHousehold(n,480,1740);assert.equal(n.home.sleep.minutes,480);
  for(let i=106;i<210;i++){
   const old=loc(n);tick(i,street(h.cell),{},morning);walkable(n);legalStep(old,n);
   if(n.map===house.entry.map&&n.x===house.entry.x&&n.y===house.entry.y)break;
  }
  assert.deepEqual(loc(n),house.entry);
  tick(211,street(h.cell),{},morning);assert.ok(n.indoor);
  tick(212,player,{[house.door.id]:"closed"},morning);assert.ok(n.indoor);
  tick(213,player,{},morning);assert.ok(!n.indoor);assert.equal(n.home.nights,1);
  assert.deepEqual(loc(n),loc(street(h.cell)));
  beds++;if(target.map!==house.entry.map)upper++;
 }
}
assert.ok(upper>0);
const h=homes.find(t=>t.id===group[0].home.id),house=layout(city,h);
const p=street(g.neighbors(h.cell)[0]);
let residents=group.slice(0,7);
for(const i of [0,5,6]){
 const n=residents[i];Object.assign(n,street(h.cell));n.vitals.rest=30;
 // Start each family member at the threshold only after the previous one entered.
 stepCityBackground(city,[n],p,{},0,clock);
 for(let j=1;j<100&&n.home.sleep.walk;j++){
  const saved=exportCityBackground(city,residents);
  const copy=createCityBackground(city,7,saved,p,clock);
  assert.deepEqual(exportCityBackground(city,copy),saved);
  stepCityBackground(city,[n],p,{},j*1000,clock);
 }
 assert.deepEqual(loc(n),house.beds.get(n.home.bed));
}
const snap=exportCityBackground(city,residents);
const payload=serializeGame({player:{...city.spawn},camera:{...city.spawn,zoom:1},objects:{},clock,inventory:[],equipment:{},cityBackgroundState:snap});
const data=loadGame(JSON.stringify(payload));
residents=createCityBackground(city,7,data.cityBackgroundState,p,clock);
assert.deepEqual(exportCityBackground(city,residents),snap);
const malformed=structuredClone(snap);
malformed.actors[0].room={map:"prologue_001",x:-1,y:9999,walk:true};
assert.deepEqual(loc(createCityBackground(city,7,malformed,p,clock)[0]),house.beds.get(h.bed));
delete malformed.actors[0].room;
assert.deepEqual(loc(createCityBackground(city,7,malformed,p,clock)[0]),house.beds.get(h.bed));
const family=[residents[0],residents[5],residents[6]];
for(const n of family)advanceHousehold(n,480,1740);
for(let i=0;i<150&&family.some(n=>n.indoor);i++){
 stepCityBackground(city,family,p,{},i*1000,morning);
 assert.equal(new Set(family.map(n=>JSON.stringify(loc(n)))).size,3);
}
assert.ok(family.every(n=>n.home.nights===1&&!n.indoor));
console.log("R20 PASS",homes.length,"homes",beds,"bed stations",upper,"upstairs, doors, stairs, family, saves");
