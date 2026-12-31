import {received} from "./city-reputation.js?v=1.2.0";
// R11. L0 households: route to the public doorstep, simulate the interior off street.
import {waterPortions} from "../systems/inventory.js?v=1.2.0";
import {consumableEffects,vitalLimits} from "../systems/vitals.js?v=1.3.4";
import {canSupplyCityNpc,gameMinute,cityNpcNeedPace} from "./city-npc-needs.js?v=1.1.0";
const cache=new WeakMap();
const gain=(id,key)=>consumableEffects({itemId:id}).find(v=>v.stat===key).amount;
const bread=gain("bread","satiety"),water=gain("water-flask","hydration");
export function homesFor(city,g){
 if(cache.has(city))return cache.get(city);
 const homes=[],w=g.scene.width;
 for(const b of city.buildings.values()){
  if(city.namedHomeIds?.has(b.id)||!["house","large_house","tenement","hut"].includes(b.type))continue;
  const floor=city.scenes.get(b.floorIds[0]);
  const exit=[...floor.portals.values()].find(p=>p.map===g.scene.id);
  const beds=b.floorIds.flatMap(id=>[...city.scenes.get(id).records.values()]).flatMap(o=>o.stations||[]).filter(t=>t.action==="sleep"&&t.capacity>0).map(t=>t.id);
  if(!exit||!beds.length)continue;
  const cell=g.pool.find(k=>Math.abs(k%w-exit.x)+Math.abs(Math.floor(k/w)-exit.y)===1&&!homes.some(h=>h.cell===k));
  if(cell===undefined)continue;
  const distances=new Int32Array(g.legal.length).fill(-1),q=[cell];distances[cell]=0;
  for(let i=0;i<q.length;i++)for(const n of g.neighbors(q[i]))if(distances[n]<0){distances[n]=distances[q[i]]+1;q.push(n);}
  homes.push({id:b.id,name:b.name,bed:beds[0],beds,cell,distances});
 }
 cache.set(city,homes);return homes;
}
const count=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
export function household(home,raw,minute=null){
 // Starter stock is finite. Neither midnight nor a reload creates provisions.
 const init=raw===undefined;
 return {id:home.id,bed:home.bed,food:init?5:count(raw?.food,5),water:init?5:count(raw?.water,5),
  pantry:init?30:count(raw?.pantry,30),cistern:init?35:count(raw?.cistern,35),
  ...(Number.isSafeInteger(raw?.mealSlot)&&raw.mealSlot>=0&&(minute===null||raw.mealSlot<=Math.floor(minute/15))?{mealSlot:raw.mealSlot}:{}),
  nights:count(raw?.nights,99999),sleep:null};
}
export function enterHome(n,minute){
 const h=n.home;
 for(const [bag,store] of [["food","pantry"],["water","cistern"]]){
  const amount=Math.min(5-h[bag],h[store]);h[bag]+=amount;h[store]-=amount;
 }
 h.sleep={since:minute,minutes:0};
 n.map=h.id+".sleep";n.path=[];n.goal=null;n.goalName=null;n.started=-1;n.nextMove=0;
}
export function advanceHousehold(n,elapsed,minute){
 const h=n.home;if(!h||!Number.isSafeInteger(elapsed)||elapsed<1||minute===null)return;
 const v=n.vitals,s=h.sleep;
 if(s&&!s.walk){
  const delta=Math.min(480-s.minutes,elapsed,Math.max(0,minute-s.since-s.minutes));
  s.minutes+=delta;
  v.rest=Math.min(100,v.rest+delta*12/60);
  if(s.minutes===480)v.energy=vitalLimits(n).energy;
 }
 const slot=Math.floor(minute/15);
 if(!n.talk&&!n.routine&&(!s||s.minutes===480)&&slot!==h.mealSlot&&slot>Math.floor((minute-elapsed)/15)){
  h.mealSlot=slot;
  // Eat/drink before a service becomes urgent. No purchases or automatic restocking.
  if(v.satiety<=70&&h.food>0){h.food--;v.satiety=Math.min(100,v.satiety+bread);}
  if(v.hydration<=65&&h.water>0){h.water--;v.hydration=Math.min(100,v.hydration+water);}
 }
 n.needPace=cityNpcNeedPace(v);
}
export function homeView(n,dev){
 const h=n.home;if(!h)return "";
 return (h.relocation?.pending?"Przeprowadzka do nowego domu w toku. ":n.returning?"W drodze do domu. ":"")+"Prowiant · chleb "+h.food+" · woda "+h.water+
  (dev?"\n"+h.id+" · zapasy w domu "+h.pantry+" / "+h.cistern+" · przespane noce "+h.nights+(h.relocation?.day?"\nPrzeprowadzka · dzień "+h.relocation.day+" · z "+h.relocation.from:""):"");
}

// Provisions are separate from immediate aid. They never award trust.
export function provisionOptions(state,n){
 const h=n.home,options=[];
 if(!h||h.sleep)return options;
 for(const row of state.inventory||[]){
  if(row?.legal==="stolen"||!row?.uid||!Number.isSafeInteger(row.quantity)||row.quantity<1||!Number.isFinite(row.condition)||row.condition<=0)continue;
  const bag=row.itemId==="bread"&&!Object.values(state.equipment||{}).includes(row.uid)?"food":
   row.itemId==="water-flask"&&row.quantity===1&&waterPortions(row)>0?"water":null;
  if(!bag||h[bag]>=5||options.some(o=>o.bag===bag))continue;
  options.push({uid:row.uid,bag,label:bag==="food"?"Daj na później · 1 chleb":"Daj na później · 1 porcja wody"});
 }
 return options;
}
export function giveProvision(state,n,choice){
 const fail={ok:false,message:"Nie można teraz przekazać zapasów."};
 if(!canSupplyCityNpc(state,n)||state.cityTask||gameMinute(state.clock)===null)return fail;
 const option=provisionOptions(state,n).find(o=>o.uid===choice.uid&&o.bag===choice.bag);
 if(!option||state.inventory.filter(r=>r?.uid===option.uid).length!==1)return fail;
 const row=state.inventory.find(r=>r.uid===option.uid);
 if(option.bag==="water")row.waterPortions=waterPortions(row)-1;
 else if(--row.quantity===0)state.inventory.splice(state.inventory.indexOf(row),1);
 n.home[option.bag]++;
 const reply=received(n,option.bag,gameMinute(state.clock));
 return {ok:true,reply,message:n.name+" ma teraz dodatkową porcję na później."};
}
