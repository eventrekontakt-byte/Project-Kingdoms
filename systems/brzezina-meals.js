// R2D: explicit inn service and MFS dining stations; physical inventory only.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {definition,itemName,normalizeInventory,addItems,waterPortions} from "./inventory.js?v=1.2.0";
import {consumeItem,normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute} from "./world-items.js?v=1.3.1";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const INN_BAR="brzezina_001.b001.f0.o1";
export const INN_TABLES=Object.freeze(["brzezina_001.b001.f0.o5","brzezina_001.b001.f0.o7","brzezina_001.b001.f0.o15"]);
export const INN_MENU=Object.freeze({bread:Object.freeze({price:3,stock:12}),cheese:Object.freeze({price:4,stock:8}),"fishing-rod":Object.freeze({price:8,stock:2}),grain:Object.freeze({price:3,stock:12})});
export const MEAL_MINUTES=5;
const tableTypes=new Set(["table_large","table_small","table","dining_table","farm_table"]);
const isBrzezina=o=>typeof o?.id==="string"&&o.id.startsWith("brzezina_001.");
const hasStation=(o,action)=>o.stations?.some(s=>s.action===action&&s.capacity>0);
export const isDiningTable=o=>isBrzezina(o)&&tableTypes.has(o.type)&&hasStation(o,"eat");
export const isInnCounter=o=>isBrzezina(o)&&o.id===INN_BAR&&o.type==="bar"&&hasStation(o,"order");
const fail=message=>({ok:false,message});
function actualStation(state,object,action){
 const p=state?.player;
 if(!p||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return null;
 const sc=mfsScene(p.map),o=sc?.records.get(object?.id);
 if(!o||sc.blocked(p.x,p.y)||!o.stations?.some(s=>s.action===action&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y))return null;
 return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<sc.width&&y<sc.height&&sc.objects.get(y*sc.width+x)?.id===o.id;})?o:null;
}
export function mealAccess(state,object){
 const bar=isInnCounter(object),table=isDiningTable(object);
 if(!bar&&!table)return fail("To nie jest stanowisko posiłku.");
 const o=actualStation(state,object,bar?"order":"eat");
 if(!o)return fail("Podejdź do właściwego stanowiska.");
 const owner=o.owner??o.ownerId;
 if(!["gracz","publiczny"].includes(owner)&&!( !owner&&(isInnCounter(o)||INN_TABLES.includes(o.id))))return fail("Brak prawa korzystania z wyposażenia.");
 return {ok:true,bar,message:bar?"Zamów żywność lub wyposażenie przy barze.":"Możesz zjeść własną żywność lub napić się z bukłaka."};
}
export function menuStock(state,id){
 if(!Object.hasOwn(INN_MENU,id))return 0;
 const max=INN_MENU[id].stock,n=state.objects?.[INN_BAR]?.foodStock?.[id];
 return Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):max;
}
export function mealNotice(state,o){
 if(!isInnCounter(o)&&!isDiningTable(o))return "";
 const a=mealAccess(state,o);
 return a.message+(a.ok&&a.bar?" Dostępne: "+Object.keys(INN_MENU).map(id=>definition(id).name+" "+menuStock(state,id)+" szt.").join(", "):"");
}
const usable=(state,row)=>row&&row.condition>0&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state.equipment||{}).includes(row.uid);
const edible=(state,row)=>usable(state,row)&&definition(row.itemId)?.category==="food"&&definition(row.itemId).effects?.some(e=>e.stat==="satiety"&&e.amount>0);
const drinkable=row=>row?.condition>0&&row.quantity===1&&waterPortions(row)>0;
export function mealActions(state,o){
 if(!mealAccess(state,o).ok)return [];
 if(isInnCounter(o))return Object.entries(INN_MENU).filter(([id])=>menuStock(state,id)>0).map(([id,e])=>({id:"meal_buy:"+id,label:"Kup: "+definition(id).name+" — "+e.price+" monety"}));
 return (state.inventory||[]).flatMap(row=>edible(state,row)?[{id:"meal_eat:"+row.uid,label:"Zjedz: "+itemName(row)+" ("+row.quantity+" szt.)"}]:drinkable(row)?[{id:"meal_drink:"+row.uid,label:"Napij się z bukłaka ("+waterPortions(row)+" porcje)"}]:[]);
}
export function useMeal(state,object,action){
 const access=mealAccess(state,object);if(!access.ok)return access.message;
 const [verb,id,...extra]=action.split(":");if(extra.length||!id)return "Nieznana czynność.";
 if(verb==="meal_buy"){
  if(!access.bar||!Object.hasOwn(INN_MENU,id))return "Tego produktu nie można tutaj kupić.";
  const entry=INN_MENU[id],stock=menuStock(state,id);if(!stock)return "Brak produktu w sprzedaży.";
  const inventory=normalizeInventory(state.inventory),coins=inventory.filter(r=>usable(state,r)&&r.itemId==="coins"&&r.legal==="legal");
  if(coins.reduce((n,r)=>n+r.quantity,0)<entry.price)return "Brakuje "+entry.price+" monet.";
  state.objects||={};const rec=state.objects[INN_BAR]||={};rec.foodStock||={};rec.foodReceipts||=[];
  let due=entry.price;
  for(const row of coins){if(!due)break;const n=Math.min(due,row.quantity);addItems(rec.foodReceipts,[{...row,quantity:n,owner:"brzezina.inn.service",origin:INN_BAR,legal:"legal"}]);row.quantity-=n;due-=n;}
  rec.foodStock[id]=stock-1;
  const rows=inventory.filter(r=>r.quantity>0);addItems(rows,[{itemId:id}],{owner:"gracz",origin:INN_BAR,legal:"legal"});state.inventory=rows;
  return "Kupiono: "+definition(id).name+" za "+entry.price+" monety.";
 }
 if(access.bar||!["meal_eat","meal_drink"].includes(verb))return "Ta czynność nie jest dostępna.";
 const row=state.inventory.find(r=>r.uid===id);
 if(verb==="meal_eat"?!edible(state,row):!drinkable(row))return "Nie masz odpowiedniego przedmiotu.";
 const now=campaignMinute(state.clock);if(now===null||!Number.isSafeInteger(now+MEAL_MINUTES))return "Nieprawidłowy zegar kampanii.";
 const result=consumeItem(state,id);if(!result.ok)return result.message;
 advanceEncounterClock(state,MEAL_MINUTES,"low",MEAL_MINUTES*60);
 return result.message+" · Czas posiłku: "+MEAL_MINUTES+" min.";
}
