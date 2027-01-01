import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate} from "../engine/brzezina-life.js";
import {marketState,deliveryProspects,quote} from "../engine/brzezina-market.js";
import {normalizeInventory} from "../systems/inventory.js";
import {planVillageSupply,approachVillageSupply,finishVillageSupply} from "../engine/migration-supply-routing.js";
import {MIGRATION_TERMS,expireMigrationAgreements} from "../engine/migration-agreement.js";
import {renewVillageContract,markVillageContractFinished,restoreVillageEconomy,villageSupplyProspect,buyVillageSupply,villageWaterProspect,drawVillageWater} from "../engine/migration-village-economy.js";

const DAY=1440,clock=minute=>({day:Math.floor(minute/DAY)+1,hour:Math.floor(minute%DAY/60),minute:minute%60});
const firstAt=7*DAY+10*60,minute=firstAt+DAY;
const t=MIGRATION_TERMS,home="brzezina_001.b033.f0";
const historical={version:1,home,bed:home+".o2",host:"smith",source:"local9",recipient:"saw",signed:firstAt-DAY,expires:firstAt-DAY+t.duration,deposit:t.deposit,wage:t.wage};
const migrant=()=>({id:"city-bg-1",map:"brzezina_001",floor:0,x:12,y:12,vitals:{hp:100,hydration:80,satiety:70,rest:75},home:{id:home,food:1,water:0,pantry:0,cistern:0},account:{cash:75,spent:0,jobs:1,practice:1,earned:3},settlement:{terms:structuredClone(historical),since:firstAt,from:"city_001.b1",position:{map:"brzezina_001",x:12,y:12},complete:true}});
const coins=(n,m)=>n.account.cash+(n.migrationAgreement?.deposit||0)+(n.migrationAgreement?.wage||0)+(n.settlement?.cargo?.price||0)+Object.values(m.shops).reduce((s,r)=>s+r.cash,0)+Object.values(m.people).reduce((s,r)=>s+r.cash,0);
const before=(n,m)=>JSON.stringify([n,m]);
const failUnchanged=(n,m,fn)=>{const copy=before(n,m);assert.equal(fn(),false);assert.equal(before(n,m),copy);};
let n=migrant(),m=marketState();
assert.ok(deliveryProspects(m).some(j=>j.source===historical.source&&j.quantity>0));
failUnchanged(n,m,()=>renewVillageContract(n,m,firstAt));
failUnchanged(n,m,()=>renewVillageContract(n,m,minute-10*60));
const firstWallet=n.account.cash,firstEmployer=m.shops[historical.source].cash,total=coins(n,m);
assert.equal(renewVillageContract(n,m,minute),true);
assert.equal(coins(n,m),total);assert.equal(n.account.cash,firstWallet-t.deposit);
assert.equal(m.shops[historical.source].cash,firstEmployer-t.wage);assert.equal(n.settlement.complete,false);
assert.deepEqual(n.settlement.terms,historical,"historical residence signature remains unchanged");
assert.equal(n.account.jobs,1);assert.equal(n.account.earned,3);
assert.equal(n.migrationAgreement.signed,minute);
assert.equal(n.migrationAgreement.expires,minute+t.duration);
assert.equal(n.settlement.economy.contractDay,Math.floor(minute/DAY));
failUnchanged(n,m,()=>renewVillageContract(n,m,minute+60));

// A new reload retains both the escrow and renewal cap. Expiration refunds
// once, no income is earned, and a later-day contract can be tried again.
n=JSON.parse(JSON.stringify(n));m=marketState(JSON.parse(JSON.stringify(m)));
n.settlement.economy=restoreVillageEconomy(n.settlement.economy,minute+60);
const expired=n.migrationAgreement.expires;
assert.equal(expireMigrationAgreements([n],m,expired),1);
assert.equal(expireMigrationAgreements([n],m,expired+1),0);
assert.equal(n.account.cash,firstWallet);assert.equal(m.shops[historical.source].cash,firstEmployer);assert.equal(coins(n,m),total);
assert.equal(n.account.jobs,1);
assert.equal(renewVillageContract(n,m,expired+60),true);
assert.equal(coins(n,m),total);assert.equal(n.migrationAgreement.signed,expired+60);
assert.deepEqual(n.settlement.terms,historical);

// Simulate the cap set by the normal delivery settlement; it must suppress a
// new same-day job but permit a later day with newly funded demand.
n=migrant();m=marketState();assert.ok(markVillageContractFinished(n,minute));
assert.deepEqual(restoreVillageEconomy(n.settlement.economy,minute),n.settlement.economy);
failUnchanged(n,m,()=>renewVillageContract(n,m,minute+60));
assert.equal(renewVillageContract(n,m,minute+DAY),true);
assert.deepEqual(restoreVillageEconomy({contractDay:99999,supplySlot:-2},minute),{});
assert.deepEqual(restoreVillageEconomy({contractDay:1,supplySlot:2,garbage:true},minute),{contractDay:1,supplySlot:2});

// No funded demand, no stock, no funds, ineligible resident or existing
// physical cargo: leave every ledger and state field untouched.
for(const breakCondition of [
 (n,m)=>{n.account.cash=t.deposit+t.visitorReserve-1;},
 (n,m)=>{m.shops[historical.source].cash=t.wage+t.shopReserve-1;},
 (n,m)=>{m.shops[historical.recipient].cash=0;},
 (n,m)=>{m.shops[historical.source].stock.wood=0;},
 (n,m)=>{n.danger=true;},
 (n,m)=>{n.settlement.cargo={bulk:1,lots:[],price:1};},
]){n=migrant();m=marketState();breakCondition(n,m);failUnchanged(n,m,()=>renewVillageContract(n,m,minute));}

// Bring up the authored village to use an actual bakery employee and the
// actual public well; no alternate economy or invented commodity is created.
const fetcher=async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))});
const {bundle}=await loadBrzezinaDev("maps/",fetcher);
registerMfs(bundle);
const q=villageState(),runtime=populate(bundle,q,bundle.spawn,clock(minute));
const sell=(id,n)=>{const r=runtime.day.residents.find(a=>a.id===id);assert.ok(r);const s={...r,...r.job,phase:"work",working:true,floor:0};
 Object.assign(n,{map:s.map,x:s.x+1,y:s.y,floor:0});return s;};
n=migrant();m=marketState();
const bread=villageSupplyProspect(n,m,minute,["local4"]);
assert.equal(bread.seller,"local4");assert.equal(bread.kind,"food");assert.equal(bread.item,"bread");
assert.equal(bread.price,quote(m,bread.seller,bread.item,true,{quality:"normal",condition:100}));
const seller=sell(bread.seller,n),stock=m.shops[bread.seller].stock.bread,cash=n.account.cash,spend=n.account.spent,sum=coins(n,m);
failUnchanged(n,m,()=>buyVillageSupply(n,m,{...seller,x:seller.x+20},clock(minute)));
failUnchanged(n,m,()=>buyVillageSupply(n,m,{...seller,working:false},clock(minute)));
assert.equal(buyVillageSupply(n,m,seller,clock(minute)),true);
assert.equal(n.home.food,2);assert.equal(m.shops[bread.seller].stock.bread,stock-1);assert.equal(n.account.cash,cash-bread.price);assert.equal(n.account.spent,spend+bread.price);
assert.equal(coins(n,m),sum);
failUnchanged(n,m,()=>buyVillageSupply(n,m,seller,clock(minute)));

// Even with another purchase request after reload, the same time slot
// cannot charge twice. Anonymous stock and explicit lots are still finite.
n.home.food=1; // household used one existing portion
n=JSON.parse(JSON.stringify(n));n.settlement.economy=restoreVillageEconomy(n.settlement.economy,minute);
failUnchanged(n,m,()=>buyVillageSupply(n,m,seller,clock(minute+1)));
assert.equal(buyVillageSupply(n,m,seller,clock(minute+15)),true);
assert.equal(m.shops[bread.seller].stock.bread,stock-2);assert.equal(coins(n,m),sum);
m.shops[bread.seller].stock.bread=0;n.home.food=0;
failUnchanged(n,m,()=>buyVillageSupply(n,m,seller,clock(minute+30)));
n.account.cash=0;
assert.equal(villageSupplyProspect(n,m,minute+30),null);

// A crafted lot is not anonymous stock: price its grade, remove precisely
// its real inventory row and count the bread only once in the household.
n=migrant();m=marketState();
const bakery=sell("local4",n),shop=m.shops.local4;
shop.stock.bread=1;
shop.lots=normalizeInventory([{itemId:"bread",quantity:1,quality:"excellent",condition:100,creator:"local4",owner:"brzezina.market.local4",legal:"legal"}]);
const lot=shop.lots[0],specific=villageSupplyProspect(n,m,minute,["local4"]),sumLot=coins(n,m);
assert.equal(specific.price,quote(m,"local4","bread",true,lot));
assert.equal(buyVillageSupply(n,m,bakery,clock(minute)),true);
assert.equal(shop.stock.bread,0);assert.equal(shop.lots.some(r=>r.itemId==="bread"),false);assert.equal(n.home.food,2);
assert.equal(coins(n,m),sumLot);

// Real juice affects hydration immediately and never makes water stock.
n=migrant();m=marketState();
n.vitals.hydration=35;
const drink=villageSupplyProspect(n,m,minute),inn=sell(drink.seller,n);
assert.equal(drink.kind,"drink");assert.equal(drink.seller,"inn");
const juiceBefore=m.shops.inn.stock[drink.item],sum2=coins(n,m);
assert.equal(buyVillageSupply(n,m,inn,clock(minute)),true);
assert.ok(n.vitals.hydration>35);assert.equal(n.home.water,0);
assert.equal(m.shops.inn.stock[drink.item],juiceBefore-1);assert.equal(coins(n,m),sum2);

// A public well was already an authorized water source, but physical
// adjacency and household carrying limits still govern provisioning.
n=migrant();n.home.water=0;
const point=villageWaterProspect(n,bundle,minute);assert.ok(point);
assert.equal(drawVillageWater(n,minute),false);
Object.assign(n,{map:point.map,x:point.x,y:point.y});
assert.equal(drawVillageWater(n,minute),true);assert.equal(n.home.water,1);
assert.equal(drawVillageWater(n,minute),false);
assert.equal(drawVillageWater(n,minute+15),true);assert.equal(n.home.water,2);
assert.equal(drawVillageWater(n,minute+30),false);
console.log("PASS renewable migrant contract, expiry and daily cap, physical supply purchases, finite stocks, actual public well");

// Shared renderer-independent planning chooses only real, unoccupied stations,
// never charges before the path arrives, and clears stale route on a new goal.
n=migrant();m=marketState();
const waterTarget=villageWaterProspect(n,bundle,minute);assert.ok(waterTarget);
const wellPlan=planVillageSupply(bundle,n,m,minute,clock(minute),[]);assert.equal(wellPlan.kind,"water");
assert.equal(planVillageSupply(bundle,n,m,minute,clock(minute),[],[waterTarget]),null);
n.route=[{x:1,y:1}];assert.equal(approachVillageSupply(n,wellPlan),true);assert.deepEqual(n.route,[]);
n.phase="supply";n.arrived=false;assert.equal(finishVillageSupply(n,wellPlan,m,minute,clock(minute),[]),false);
Object.assign(n,{...wellPlan.target,arrived:true});assert.equal(finishVillageSupply(n,wellPlan,m,minute,clock(minute),[]),true);
assert.equal(n.home.water,1);assert.equal(finishVillageSupply(n,wellPlan,m,minute,clock(minute),[]),false);
n=migrant();n.home.water=5;n.home.cistern=35;m=marketState();
const baker=sell("local4",n);const foodPlan=planVillageSupply(bundle,n,m,minute,clock(minute),[baker]);
assert.ok(foodPlan);assert.equal(foodPlan.seller,baker.id);assert.equal(foodPlan.kind,"food");
assert.equal(planVillageSupply(bundle,n,m,minute,clock(minute),[{...baker,working:false}]),null);
n.phase="supply";n.arrived=true;Object.assign(n,foodPlan.target);
const cashSum=coins(n,m);assert.equal(finishVillageSupply(n,foodPlan,m,minute,clock(minute),[baker]),true);
assert.equal(n.home.food,2);assert.equal(coins(n,m),cashSum);
assert.equal(finishVillageSupply(n,foodPlan,m,minute,clock(minute),[baker]),false);
console.log("PASS supply route targets and actual active/projected shop transaction");
