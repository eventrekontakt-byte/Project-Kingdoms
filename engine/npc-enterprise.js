// M19/M21 pilot: one self-employed bakery proprietor reinvests in actual production.
// This does not create a company treasury, virtual labor, or a parallel stock ledger.
import {mfsScene} from "./mfs/core.js?v=0.3.29";
import {onDuty} from "./npc-day.js?v=1.2.0";
import {recipeById,missingMaterial} from "../systems/crafting-catalog.js?v=1.0.0";
import {takeStock,putStock} from "../systems/market-goods.js?v=1.0.0";
import {stationClaimFor} from "../systems/station-access.js?v=1.0.0";

// A real authored recipe, owner, commercial route and MFS facility are mandatory.
// Extra pay is a discretionary transfer from the owner's actual shop till.
export const BAKERY_ENTERPRISE=Object.freeze({owner:"local4",recipe:"bread",bonus:2,reserve:10});
const whole=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;

export function enterprisePilot(config,{shops,recipes,routes,origin,note}){
 if(!config)return null;
 const {owner,bonus,reserve}=config,recipe=recipeById(config.recipe),route=routes[owner];
 const steps=recipes[owner]||[],spec=steps.find(({spec,level})=>spec[1]===recipe?.output&&level===null)?.spec;
 if(!recipe||recipe.vendor!==owner||!spec||!route||route[1]!==recipe.output||!whole(bonus,1,99)||!whole(reserve,0,999))throw Error("Nieprawidłowy pilotaż przedsiębiorstwa");
 const [buyer,item,,unit]=route,[,,quantity,max]=spec,minutes=recipe.minutes;
 // Derive demand threshold from the authored customer's ordinary stocking goal.
 const buyerTarget=shops[buyer][1][item]*2;
 const map=recipe.pilot.split(".o")[0],id=recipe.pilot;
 const state=(raw,currentDay)=>{
  const completedDay=raw?.version===1&&whole(raw?.completedDay,0,currentDay)?raw.completedDay:0,a=raw?.version===1?raw.active:null;
  const active=a&&whole(a.day,completedDay+1,currentDay)&&whole(a.start,0,1439)&&whole(a.last,a.start,1439)&&a.last-a.start<minutes?{day:a.day,start:a.start,last:a.last}:null;
  return {version:1,completedDay,active};
 };
 // Real paid demand: account for stock and bread already carried by suppliers,
 // plus the cash committed to their incoming deliveries. Do not promise sales.
 function canInvest(m){
  const s=m.shops[owner],b=m.shops[buyer],worker=m.people[owner];
  if(!s||!b||!worker||s.cash<reserve+bonus||s.stock[item]+quantity>max||missingMaterial(recipe.inputs,k=>s.stock[k]))return false;
  let pending=0,cost=0;
  for(const [supplier,[recipient,goods,,price]] of Object.entries(routes))if(recipient===buyer){
   const cargo=m.people[supplier]?.cargo||0;cost+=cargo*price;if(goods===item)pending+=cargo;
  }
  // The actual bakery stock (not just one day's quota) must be insufficient
  // to cover this buyer's real remaining demand. An empty bread shelf is not
  // considered commercial demand if the buyer cannot pay for the extra batch.
  const demand=Math.min(buyerTarget-b.stock[item]-pending,Math.floor((b.cash-cost)/unit));
  return demand>=s.stock[item]+quantity;
 }
 function operatorAvailable(actors,clock,focus){
  const a=actors.find(a=>a.id===owner);
  if(!a||a.id===focus||a.arrived!==true||a.waiting||a.danger||a.hostile||a.departed||a.escaped||(a.vitals?.hp??1)<=0||!onDuty(a,clock))return false;
  const scene=mfsScene(map),o=scene?.records.get(id),st=o?.stations?.find(s=>s.action===recipe.station&&s.capacity>0&&same(a,{...s.approach,map}));
  return !!st&&o.type===recipe.type&&stationClaimFor(actors,scene,o,st,{exclude:a}).status==="free";
 }
 function settle(m,actors,clock,focus){
  const e=m.enterprise,day=clock.day,t=clock.hour*60+clock.minute;
  if(!e||!whole(day,1,1000000)||!whole(t,0,1439)||e.completedDay>=day)return;
  let a=e.active;
  if(a&&a.day===day&&t<=a.last)return; // same time after reload or repeated frame
  if(a&&(a.day!==day||t-a.last>15||!operatorAvailable(actors,clock,focus)||!canInvest(m))){e.active=null;a=null;}
  if(!a){
   if(canInvest(m)&&operatorAvailable(actors,clock,focus))e.active={day,start:t,last:t};
   return;
  }
  if(t-a.start<minutes){a.last=t;return;}
  // Revalidation above and synchronous transaction: consume real lots/bulk and
  // credit actual bread stock and operator's wallet only when worked time ends.
  const s=m.shops[owner],worker=m.people[owner];
  for(const [k,n] of Object.entries(recipe.inputs))takeStock(s,k,n);
  putStock(s,item,{bulk:quantity},origin+"."+owner);
  s.cash-=bonus;worker.cash+=bonus;
  e.completedDay=day;e.active=null;
  note(m,shops[owner][0]+" · dodatkowy wypiek: chleb ×"+quantity+", premia "+bonus+" monety z kasy piekarni");
 }
 function status(m){
  if(!m?.enterprise)return null;
  const {active,completedDay}=m.enterprise;
  return {owner,recipe:recipe.id,station:id,minutes,bonus,completedDay,active:active?{...active,progress:active.last-active.start}:null,
   label:active?"Piekarnia · dodatkowy wypiek ("+(active.last-active.start)+"/"+minutes+" min)":completedDay>0&&completedDay===m.day?"Piekarnia · dodatkowy wypiek zakończony dziś":canInvest(m)?"Piekarnia · popyt na dodatkowy wypiek przy wolnym stanowisku":"Piekarnia · brak finansowanego popytu lub zasobów do dodatkowego wypieku"};
 }
 return {state,settle,status};
}
