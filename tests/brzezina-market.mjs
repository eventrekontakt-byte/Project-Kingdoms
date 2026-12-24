import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const {bundle,data}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate,walk} from "../engine/brzezina-life.js";
import {marketState,settle,offers,quote,exchange} from "../engine/brzezina-market.js";
import {normalizeVitals,consumeItem} from "../systems/vitals.js?v=1.3.4";
import {normalizeInventory,definition} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {findRoute} from "../engine/pathfinding.js";
registerMfs(bundle);
const clock=t=>({day:1+Math.floor(t/1440),hour:Math.floor(t/60)%24,minute:t%60});
const p={...bundle.spawn,floor:0};
p.vitals=normalizeVitals({},p);
const q=villageState(),v=populate(bundle,q,p,clock(0)),m=q.market;
const money=m=>[...Object.values(m.shops),...Object.values(m.people)].reduce((s,r)=>s+r.cash,0);
const initial=money(m),deliveries=new Set();
let saved=false;
for(let i=0;i<1440*2*5;i++){
 const c=clock(Math.floor(i/2));walk(v,q,p,c,i*500);
 assert.equal(money(m),initial);
 if(m.log[0]?.includes("→"))deliveries.add(m.log[0].split(" · ")[1]);
 if(!saved&&m.people.local1.cargo){
  const payload=serializeGame({brzezina:q,player:p,inventory:[],equipment:{},camera:{zoom:1},clock:c});
  const loaded=loadGame(JSON.stringify(payload)),copy=villageState(loaded.brzezina);
  assert.deepEqual(copy.market,m);
  const resumed=populate(bundle,copy,loaded.player,c);
  settle(copy.market,resumed.day.residents,c);
  assert.deepEqual(copy.market,m);saved=true;
 }
 if(i%2880===2879){
  for(const r of Object.values(m.people)){
   assert.equal(r.paid,c.day);assert.equal(r.missed,0);
   for(const k of ["breakfast","lunch","supper"])assert.equal(r.marks[k],c.day);
  }
  for(const s of Object.values(m.shops)){
   assert.ok(s.cash>=0);
   for(const [k,n] of Object.entries(s.stock))assert.ok(definition(k)&&Number.isInteger(n)&&n>=0&&n<=99);
  }
 }
}
assert.ok(saved);assert.equal(deliveries.size,6);
console.log("PASS 5 days · 95 wages, 285 meals, 6 routes, cash conserved, cargo reload");
const fresh=villageState(),sim=populate(bundle,fresh,p,clock(480)),market=fresh.market;
const vendor=id=>sim.actors.find(a=>a.id===id);
const state={player:p,clock:clock(480),inventory:normalizeInventory([{itemId:"coins",quantity:15},{itemId:"coins",quantity:85}]),equipment:{},brzezina:fresh};
const coins=()=>state.inventory.filter(r=>r.itemId==="coins").reduce((s,r)=>s+r.quantity,0);
const get=(a,k,buy)=>offers(state,a).find(o=>o.k===k&&o.buy===buy);
const stand=a=>{
 const gate=sim.day.entries.get(a.map),start=gate?gate.inside:bundle.spawn;
 const blocked=(x,y)=>sim.actors.some(n=>n.map===a.map&&n.x===x&&n.y===y);
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const x=a.x+dx,y=a.y+dy;
  const last=findRoute({...start,floor:0},{x,y},{},{},{extraBlocked:blocked}).path.at(-1);
  if(last?.x===x&&last?.y===y){Object.assign(p,{map:a.map,x,y});return;}
 }
 assert.fail("Cannot approach "+a.id);
};
for(const id of Object.keys(market.shops)){
 const a=vendor(id);stand(a);assert.ok(offers(state,a).length);
}
const originalShop=structuredClone(market.shops.inn_merchant);
const guest=vendor("inn_merchant");stand(guest);
const offer=get(guest,"bandage",true),before=coins();
assert.ok(offer);assert.match(exchange(state,sim,guest,offer),/Kupiono/);
assert.equal(coins(),before-offer.price);
const restored=loadGame(JSON.stringify(serializeGame({...state,camera:{zoom:1}})));
assert.equal(villageState(restored.brzezina).market.shops.inn_merchant.stock.bandage,5);
const after=structuredClone(state);exchange(state,sim,guest,offer);assert.deepEqual(state,after);
market.shops.inn_merchant=originalShop;
state.inventory=normalizeInventory([{itemId:"coins",quantity:15},{itemId:"coins",quantity:85}]);
const smith=vendor("smith");stand(smith);
const old=get(smith,"axe",true),trade=(a,o)=>exchange(state,sim,a,o);
const reject=(a,o)=>{const copy=structuredClone(state);trade(a,o);assert.deepEqual(state,copy);};
state.paused=true;reject(smith,old);state.paused=false;
state.clock=clock(1350);reject(smith,old);state.clock=clock(480);
state.inventory[1].legal="stolen";reject(smith,old);state.inventory[1].legal="legal";
assert.match(trade(smith,old),/Kupiono/);assert.equal(coins(),100-old.price);
assert.equal(quote(market,"smith","axe",true),0);reject(smith,old);
const axe=state.inventory.find(r=>r.itemId==="axe"),bid=get(smith,"axe",false);
state.equipment.mainHand=axe.uid;reject(smith,bid);delete state.equipment.mainHand;
axe.condition=50;reject(smith,bid);axe.condition=100;
const funds=market.shops.smith.cash;market.shops.smith.cash=0;reject(smith,bid);market.shops.smith.cash=funds;
assert.match(trade(smith,bid),/Sprzedano/);
assert.ok(coins()<100);assert.equal(money(market)+coins(),initial+100);
const healer=vendor("herbal");stand(healer);
const salve=get(healer,"salve",true);market.shops.herbal.stock.salve=1;
reject(healer,salve);assert.ok(get(healer,"salve",true).price>salve.price);
trade(healer,get(healer,"salve",true));p.vitals.hp=1;
consumeItem(state,state.inventory.find(r=>r.itemId==="salve").uid);assert.equal(p.vitals.hp,13);
const trial=marketState();trial.shops.local7.stock.grain=0;
settle(trial,[vendor("local7")],clock(480));
assert.equal(trial.shops.local7.stock.flour+trial.people.local7.cargo,10);
assert.ok(trial.log.some(x=>x.includes("brakuje")));
const cargo=trial.people.local7.cargo;
settle(trial,[vendor("local7")],clock(480));assert.equal(trial.people.local7.cargo,cargo);
console.log("PASS 12 accessible shops, price changes, split coins, no double sale, stock, salve, missing materials");
const empty=marketState(),baker=vendor("local4"),person=empty.people.local4;
for(const shop of Object.values(empty.shops))shop.cash=0;
settle(empty,[baker],clock(480));assert.equal(person.paid,0);
empty.shops.inn.stock={bread:0,"cooked-fish":0,cheese:0};
const simulated={...baker,activity:"obiad",phase:"lunch"};
const savings=person.cash;
settle(empty,[simulated],clock(750));assert.equal(person.missed,1);assert.equal(person.cash,savings);
const halted=marketState(),r=halted.people.local4;
settle(halted,[baker],clock(480));
const parcel=r.cargo;
assert.ok(parcel>0);
const courier={...baker,activity:"czeka na przejście",phase:"errand",waiting:true};
settle(halted,[courier],clock(610));assert.equal(r.cargo,parcel);
assert.equal(halted.shops.inn.stock.bread,22);
const loaded=marketState(halted);
Object.assign(courier,{activity:"dostawa",waiting:false,errandReady:true},baker.errand);
settle(loaded,[courier],clock(620));settle(loaded,[courier],clock(620));
assert.equal(loaded.shops.inn.stock.bread,22+parcel);assert.equal(loaded.people.local4.cargo,0);
console.log("PASS empty treasury, meal shortage, delayed delivery and single settlement");
