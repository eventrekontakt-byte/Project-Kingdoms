import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate,walk} from "../engine/brzezina-life.js";
import {localStepDuration,stepProgress} from "../engine/movement.js?v=1.1.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {definition} from "../systems/inventory.js?v=1.2.0";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);
const clock=(hour,minute=0)=>({day:1,hour,minute});
const p={...bundle.spawn,floor:0};
const key=a=>[a.map,a.x,a.y].join(":");
const q=villageState(),v=populate(bundle,q,p,clock(8));
const by=id=>v.day.residents.find(n=>n.id===id);
const jarek=by("local9"),olek=by("saw"),buyer=q.market.shops.saw,r=q.market.people.local9;
assert.equal(jarek.errandRecipient,olek.id);
assert.equal(jarek.errand.map,olek.job.map);
assert.ok(Math.abs(jarek.errand.x-olek.job.x)+Math.abs(jarek.errand.y-olek.job.y)<=6);
walk(v,q,p,clock(8),0);
const cargo=r.cargo,baseline=buyer.stock.wood;
assert.ok(cargo>0);
const cash=()=>[...Object.values(q.market.shops),...Object.values(q.market.people)].reduce((s,n)=>s+n.cash,0);
const total=cash(),t=clock(8,50);
let diagonal=0,steps=0,arrivedAt=null,deliveredAt=null,returnedAt=null,prev={...jarek},crossings=0;
for(let now=40;now<80000;now+=40){
 walk(v,q,p,t,now);
 assert.equal(cash(),total);
 if(key(jarek)!==key(prev)){
  if(jarek.map===prev.map){
   const dx=jarek.x-prev.x,dy=jarek.y-prev.y;
   assert.ok(Math.max(Math.abs(dx),Math.abs(dy))<=1);
   assert.equal(jarek.duration,localStepDuration(dx,dy,1));
   assert.ok(stepProgress(jarek.started,jarek.duration,jarek.started+jarek.duration/2)===.5);
   if(dx&&dy){diagonal++;const scene=bundle.scenes.get(jarek.map);
    assert.ok(!scene.blocked(jarek.x,prev.y)&&!scene.blocked(prev.x,jarek.y));}
   steps++;
  }else crossings++;
 }
 if(arrivedAt===null&&jarek.errandStarted!=null&&jarek.phase==="errand")arrivedAt=now;
 if(deliveredAt===null&&!r.cargo){
  deliveredAt=now;
  assert.equal(key(jarek),key(jarek.errand));
  assert.ok(jarek.errandReady&&r.marks.errand0===t.day);
  assert.equal(buyer.stock.wood,baseline+cargo);
  assert.ok(deliveredAt-arrivedAt>=1000&&deliveredAt-arrivedAt<=1100);
  assert.ok(q.market.log.some(l=>l.includes("Drwal → Tartak")&&l.includes(definition("wood").name)));
 }
 if(deliveredAt!==null&&jarek.working){returnedAt=now;break;}
 prev={...jarek};
}
assert.ok(diagonal>0&&steps>5&&crossings>0);
assert.ok(deliveredAt!==null&&returnedAt!==null,"delivery and return must occur in the same errand window");
const initialLog=q.market.log.filter(l=>l.includes("Drwal → Tartak")).length;
for(let now=returnedAt+40;now<returnedAt+3000;now+=40)walk(v,q,p,t,now);
assert.equal(r.cargo,0);assert.equal(r.marks.errand0,1);assert.equal(key(jarek),key(jarek.job));
assert.equal(q.market.log.filter(l=>l.includes("Drwal → Tartak")).length,initialLog);
console.log("PASS Jarek actual cargo delivery to Olek and immediate return ·",steps,"steps",diagonal,"diagonals",crossings,"doors; interaction",deliveredAt-arrivedAt,"ms");
// The completed visit is saved in the economic ledger, not repeated after reload.
const loaded=loadGame(JSON.stringify(serializeGame({brzezina:q,player:p,clock:t,inventory:[],equipment:{},camera:{zoom:1}})));
const restored=villageState(loaded.brzezina),copy=populate(bundle,restored,p,t);
assert.equal(restored.market.people.local9.marks.errand0,1);
for(let now=0;now<2000;now+=40)walk(copy,restored,p,t,now);
assert.equal(restored.market.people.local9.cargo,0);
assert.equal(restored.market.people.local9.marks.errand0,1);
assert.ok(copy.day.residents.find(n=>n.id==="local9").working);
console.log("PASS completed delivery idempotent after save/reload");

// A personal supply purchase uses a real shop, actual cash and stock, and
// consumes that bread at the next meal rather than spending another coin.
const fresh=villageState(),world=populate(bundle,fresh,p,clock(8)),ada=world.day.residents.find(n=>n.id==="local0"),gaja=world.day.residents.find(n=>n.id==="local4");
assert.equal(ada.errandRecipient,gaja.id);assert.equal(ada.errand.map,gaja.job.map);
walk(world,fresh,p,clock(8),0);
const person=fresh.market.people.local0,seller=fresh.market.shops.local4;
let bought=false,finished=false;
for(let now=40;now<80000;now+=40){
 const cash=person.cash,stock=seller.stock.bread;
 walk(world,fresh,p,clock(8,16),now);
 if(!bought&&person.provisions===1){
  assert.equal(key(ada),key(ada.errand));assert.ok(person.cash<cash);assert.equal(seller.stock.bread,stock-1);bought=true;
 }
 if(bought&&ada.working){finished=true;break;}
}
assert.ok(bought&&finished);
const savedCash=person.cash;
for(let now=90000;now<170000;now+=40){
 walk(world,fresh,p,clock(12,50),now);
 if(person.marks.lunch===1)break;
}
assert.equal(person.provisions,0);assert.equal(person.cash,savedCash);assert.equal(person.marks.lunch,1);
console.log("PASS physical bread shopping and consumption, conserved personal wallet");
