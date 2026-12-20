// DNS-CITY R3 — M10 needs, based on the single campaign clock.
// The 24 L0 pedestrians have basic vitals, not a fully simulated life/economy.
import {normalizeVitals,advanceNeeds,needLevel,conditionEffects,consumableEffects,consumeItem,VITAL_LABELS,vitalLimits} from "../systems/vitals.js?v=1.3.4";
import {definition,itemName,waterPortions} from "../systems/inventory.js?v=1.2.0";
export const CITY_NPC_NEEDS_VERSION=1;
export const CITY_NPC_NEEDS_KEYS=Object.freeze(["satiety","hydration","rest"]);
const priorityOrder=["hydration","rest","satiety"];
const labels={normal:"zaspokojona",mild:"łagodne skutki",severe:"poważne skutki",critical:"stan krytyczny"};
const needsNames={satiety:"Głód",hydration:"Pragnienie",rest:"Zmęczenie"};
// Author-independent, stable initialization, not based on gender, appearance or movement RNG.
export function cityNpcVitals(id,raw){
 const index=Number(/^city-bg-(\d+)$/.exec(id)?.[1]||0);
 const start={satiety:76+(index*7)%25,hydration:72+(index*11)%29,rest:75+(index*13)%26};
 const v=normalizeVitals({...start,...Object.fromEntries(Object.keys(vitalLimits()).filter(k=>Number.isFinite(raw?.[k])).map(k=>[k,raw[k]]))});
 return v;
}
// Reuse M10 physical penalty as a provisional walking pace factor; do not introduce death or combat here.
export function cityNpcNeedPace(vitals){return Math.max(.6,conditionEffects({vitals:{...vitals,hp:vitalLimits().hp}}).physical);}
export function cityNpcNeedsView(actor){
 const vitals=actor.vitals,limits=vitalLimits(),priority=priorityOrder.filter(k=>vitals[k]<=50).sort((a,b)=>vitals[a]-vitals[b])[0]||null;
 return {rows:Object.keys(limits).map(k=>({key:k,label:VITAL_LABELS[k],value:vitals[k],max:limits[k],level:CITY_NPC_NEEDS_KEYS.includes(k)?needLevel(vitals[k]):null})),
  priority,priorityLabel:priority?needsNames[priority]+" · "+labels[needLevel(vitals[priority])]:"Brak pilnej potrzeby"};
}
export function gameMinute(clock){
 if(!Number.isSafeInteger(clock?.day)||clock.day<1||!Number.isInteger(clock.hour)||clock.hour<0||clock.hour>23||!Number.isInteger(clock.minute)||clock.minute<0||clock.minute>59)return null;
 const n=(clock.day-1)*1440+clock.hour*60+clock.minute;return Number.isSafeInteger(n)?n:null;
}
export function createCityNeedsClock(){
 let previous=null,wasActive=false;
 return {
  // A load/new campaign resets the cursor; never count elapsed storage/wall-clock time.
  reset(){previous=null;wasActive=false;},
  sync(actors,clock,{active=false,player=null}={}){
   const current=gameMinute(clock),elapsed=current!==null&&previous!==null&&wasActive&&active?Math.max(0,current-previous):0;
   previous=current;wasActive=Boolean(active&&current!==null);
   if(!elapsed)return 0;
   // Coarse update for all 24 while the city is active, normal activity only for nearby routed walkers.
   for(const a of actors){
    const local=player?.map===a.map&&!player.floor&&Math.abs(Math.floor(a.x/16)-Math.floor(player.x/16))<=2&&Math.abs(Math.floor(a.y/16)-Math.floor(player.y/16))<=2;
    advanceNeeds(a,elapsed,local&&a.path.length?"normal":"low");a.needPace=cityNpcNeedPace(a.vitals);
   }
   return elapsed;
  }
 };
}
export function canSupplyCityNpc(state,actor){
 const p=state?.player;
 return Boolean(p&&actor?.vitals&&!actor.work&&!actor.home?.sleep&&!actor.danger&&p.map===actor.map&&p.floor===0&&!state.paused&&!state.worldMode&&!state.encounter?.active&&p.vitals?.hp!==0&&Math.abs(p.x-actor.x)+Math.abs(p.y-actor.y)<=1);
}
function supplyType(row,state){
 if(row?.legal==="stolen")return null;
 const def=definition(row?.itemId);
 if(!def||!Number.isSafeInteger(row.quantity)||row.quantity<1||!Number.isFinite(row.condition)||row.condition<=0)return null;
 if(def.waterCapacity)return row.quantity===1&&waterPortions(row)>0?"hydration":null;
 return !Object.values(state.equipment||{}).includes(row.uid)&&def.category==="food"&&consumableEffects(row).some(e=>e.stat==="satiety")?"satiety":null;
}
export function cityNpcSupplies(state,actor){
 const choices=[];
 for(const row of state.inventory||[]){
  const type=supplyType(row,state);if(!type||actor.vitals[type]>=100||choices.some(c=>c.type===type))continue;
  choices.push({uid:row.uid,type,label:type==="hydration"?"Podaj wodę z bukłaka (1 porcja)":"Podaj: "+itemName(row)+" (1 szt.)"});
 }
 return choices;
}
export function supplyCityNpc(state,actor,uid){
 if(!canSupplyCityNpc(state,actor))return {ok:false,message:"Podejdź do NPC i wznów grę poza walką."};
 const row=state.inventory?.find(r=>r.uid===uid),type=supplyType(row,state);
 if(!type)return {ok:false,message:"Nie masz odpowiedniej porcji jedzenia lub wody."};
 // Use the canonical consumption transaction on the NPC's vitals and player's actual inventory.
 // The hero's vitals are never passed into this operation; no new item/container is created.
 const receiver={vitals:actor.vitals},proxy={player:receiver,inventory:state.inventory,equipment:state.equipment};
 const result=consumeItem(proxy,uid);
 if(!result.ok)return result;
 actor.vitals=receiver.vitals;actor.needPace=cityNpcNeedPace(actor.vitals);
 return {ok:true,message:actor.name+" · "+result.message};
}
