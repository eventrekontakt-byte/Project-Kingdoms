import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs,mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate,walk} from "../engine/brzezina-life.js";
import {marketState,settle,enterpriseStatus,supplyNeeds,tradeInfo} from "../engine/brzezina-market.js";
import {residentAwayPhase} from "../engine/npc-day.js?v=1.2.0";
import {recipeById} from "../systems/crafting-catalog.js?v=1.0.0";
import {serializeGame,loadGame} from "../save/storage.js";

const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);
const clock=(t,day=1)=>({day,hour:Math.floor(t/60),minute:t%60});
const p={...bundle.spawn,floor:0};
const q=villageState(),v=populate(bundle,q,p,clock(480));
const baker=v.day.residents.find(n=>n.id==="local4"),recipe=recipeById("bread"),scene=mfsScene(baker.job.map),stove=scene.records.get(recipe.pilot);
assert.ok(stove.stations.some(s=>s.action===recipe.station&&s.capacity>0&&s.approach.x===baker.job.x&&s.approach.y===baker.job.y));
assert.ok(baker.working&&baker.arrived);
const money=m=>[...Object.values(m.shops),...Object.values(m.people)].reduce((s,r)=>s+r.cash,0);
const shortage=()=>{
 const m=marketState();m.shops.local4.stock.bread=3;m.shops.inn.stock.bread=2;
 // A previously performed ordinary morning shift: the new pilot is not the
 // existing fixed production quota. Everything else is the actual market.
 m.people.local4.marks.work0=1;m.people.local4.paid=1;return m;
};
const m=shortage(),initial=money(m),stock=m.shops.local4.stock,cash=m.shops.local4.cash,person=m.people.local4.cash,flour=stock.flour;
settle(m,[baker],clock(480));
assert.ok(m.enterprise.active);
assert.equal(stock.bread,3);assert.equal(stock.flour,flour);assert.equal(m.shops.local4.cash,cash);
const first=structuredClone(m);settle(m,[baker],clock(480));assert.deepEqual(m,first);
settle(m,[baker],clock(490));assert.equal(enterpriseStatus(m).active.progress,10);
assert.match(tradeInfo({player:p,clock:clock(490),inventory:[],brzezina:{market:m}},baker).message,/10\/25 min/);
const payload=serializeGame({brzezina:{...q,market:m},player:p,inventory:[],equipment:{},camera:{zoom:1},clock:clock(490)});
const loaded=loadGame(JSON.stringify(payload)),resumed=villageState(loaded.brzezina),copy=resumed.market;
assert.deepEqual(copy,m);settle(copy,[baker],clock(490));assert.deepEqual(copy,m);
settle(copy,[baker],clock(504));assert.equal(copy.shops.local4.stock.bread,3);
settle(copy,[baker],clock(505));
assert.equal(copy.shops.local4.stock.bread,3+recipe.quantity);
assert.equal(copy.shops.local4.stock.flour,flour-recipe.inputs.flour);
assert.equal(copy.shops.local4.cash,cash-2);assert.equal(copy.people.local4.cash,person+2);
assert.equal(copy.enterprise.completedDay,1);assert.equal(copy.enterprise.active,null);
assert.equal(money(copy),initial);assert.ok(copy.log[0].includes("dodatkowy wypiek"));
const final=structuredClone(copy);settle(copy,[baker],clock(505));settle(copy,[baker],clock(510));assert.deepEqual(copy,final);
console.log("PASS authored Gaja/MFS stove · time · S1 stock and till · reload · same-day idempotency");

// S2 evaluates the same authored timetable and genuine markets in 15-minute
// steps; it does not mint currency even if the player is away.
const away=shortage(),awayCash=money(away),awayAt=t=>residentAwayPhase(baker,clock(t),away);
for(const t of [480,495,510])settle(away,[awayAt(t)],clock(t));
assert.equal(away.enterprise.completedDay,1);assert.equal(away.shops.local4.stock.bread,5);assert.equal(money(away),awayCash);
const blocked=[
 ["no flour",m=>{m.shops.local4.stock.flour=0;},baker],
 ["shop cannot afford bonus",m=>{m.shops.local4.cash=11;},baker],
 ["unfunded buyer",m=>{m.shops.inn.cash=0;},baker],
 ["no real demand",m=>{m.shops.inn.stock.bread=44;},baker],
 ["demand already met by existing stock",m=>{m.shops.local4.stock.bread=29;m.shops.inn.stock.bread=10;},baker],
 ["inflight delivery already fills demand",m=>{m.people.local4.cargo=9;m.shops.inn.stock.bread=35;},baker],
 ["away from station",()=>{}, {...baker,x:baker.x+1}],
 ["not arrived",()=>{}, {...baker,arrived:false}],
 ["danger",()=>{}, {...baker,danger:true}],
];
for(const [msg,setup,actor] of blocked){const test=shortage();setup(test);settle(test,[actor],clock(480));assert.equal(test.enterprise.active,null,msg);assert.equal(test.enterprise.completedDay,0,msg);}
const occupied=shortage();settle(occupied,[baker],clock(480),null,[baker,{id:"player",map:baker.map,x:baker.x,y:baker.y}]);assert.equal(occupied.enterprise.active,null);
const focused=shortage();settle(focused,[baker],clock(480),baker.id);assert.equal(focused.enterprise.active,null);
const cancelled=shortage();settle(cancelled,[baker],clock(480));settle(cancelled,[{...baker,working:false}],clock(490));assert.equal(cancelled.enterprise.active,null);settle(cancelled,[baker],clock(491));assert.equal(cancelled.enterprise.active.start,491);
cancelled.shops.local4.stock.flour=0;settle(cancelled,[baker],clock(505));assert.equal(cancelled.enterprise.active,null);assert.ok(supplyNeeds(cancelled).some(n=>n.shop==="local4"&&n.item==="flour"));
const gap=shortage();settle(gap,[baker],clock(480));settle(gap,[baker],clock(510));assert.equal(gap.enterprise.active.start,510);assert.equal(gap.shops.local4.stock.bread,3);
const malformed=marketState({...structuredClone(m),enterprise:{version:1,completedDay:500,active:{day:500,start:0,last:0}}});assert.deepEqual(malformed.enterprise,{version:1,completedDay:0,active:null});
console.log("PASS S2 · funding, demand, cargo, shortage, station claims and interruption gates");

// Normal game entry point: use all residents (not a direct market helper) and
// let the owner react to existing shortage at the bakery after ordinary sales.
const live=villageState(),liveSim=populate(bundle,live,p,clock(480)),liveMoney=money(live.market);
live.market.shops.local4.stock.bread=0;live.market.shops.inn.stock.bread=0;
for(let t=480;t<=507;t++)walk(liveSim,live,p,clock(t),(t-480)*1000);
assert.equal(live.market.enterprise.completedDay,1,"actual village walk must execute the pilot without test-only wiring");
assert.equal(money(live.market),liveMoney);
console.log("PASS actual village gameplay tick activates autonomous company decision");

// Exercise the real world simulation tier/cursor, with same village background
// adapter as the game (no tile teleporting for an off-map order).
const {createNpcWorld}=await import("../engine/npc-world.js");
const off={player:{...bundle.spawn},clock:clock(480),inventory:[],equipment:{},camera:{zoom:1},doors:{},brzezina:villageState()};
off.brzezina.market.shops.local4.stock.bread=0;off.brzezina.market.shops.inn.stock.bread=0;
const world=createNpcWorld();
const offMoney=money(off.brzezina.market);let phases=0;
world.register(bundle,()=>{
 const runtime=populate(bundle,off.brzezina,off.player,off.clock);
 return {scheduled:true,localMeals:true,actors:()=>runtime.actors,residents:()=>runtime.day.residents,
  background:(actors,when)=>{const rows=actors.map(n=>residentAwayPhase(n,when,off.brzezina.market)).filter(Boolean);const owner=rows.find(n=>n.id===baker.id);if(owner?.working){assert.deepEqual({map:owner.map,x:owner.x,y:owner.y},baker.job);phases++;}settle(off.brzezina.market,rows,when);return rows;},
  tick:(s,now,f,path)=>walk(runtime,s.brzezina,s.player,s.clock,now,f,path,s.doors)};
});
world.tick(off,0);off.player.map="elsewhere";off.clock=clock(510);world.syncInactive(off);
assert.ok(phases>=2);assert.equal(world.save().maps.brzezina_001.simMinute,510);
assert.equal(off.brzezina.market.enterprise.completedDay,1);assert.equal(money(off.brzezina.market),offMoney);
const offAfter=structuredClone(off.brzezina.market);world.syncInactive(off);assert.deepEqual(off.brzezina.market,offAfter);
console.log("PASS real S2 world cursor and authored schedule operate the bakery off-map exactly once");

// Authored opening economy needs no forced fixture shortage: a normal day of
// its actual meals, stock flows, wages and deliveries creates viable demand.
const ordinary=villageState(),ordinaryCash=money(ordinary.market);
for(let t=0;t<1440;t+=15){const when=clock(t);settle(ordinary.market,v.day.residents.map(n=>residentAwayPhase(n,when,ordinary.market)),when);}
assert.equal(ordinary.market.enterprise.completedDay,1);
assert.equal(money(ordinary.market),ordinaryCash);
console.log("PASS ordinary authored first-day economy autonomously generates a funded supplemental batch");
