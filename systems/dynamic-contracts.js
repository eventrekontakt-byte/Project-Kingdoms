import {recordProfessionDelivery} from "./professions.js?v=1.0.0";
// M13: persistent shortage episodes backed by the actual Brzezina marketplace.
import {roster} from "../engine/brzezina-residents.js?v=1.1.0";
import {CITY_RESIDENTS} from "../engine/city-residents.js?v=1.0.0";
import {marketFor} from "../engine/npc-market.js?v=1.2.0";
import {supplyNeeds} from "../engine/brzezina-market.js?v=1.0.0";
import {definition,addItems} from "./inventory.js?v=1.2.0";
import {itemTradable,putStock} from "./market-goods.js?v=1.0.0";
import {updateQuests,expireQuestDeadlines,resolveQuestExternally} from "./quests.js?v=1.1.0";
const cityMarket=marketFor(CITY_RESIDENTS,"city_001.meria","city_001.market",s=>s.cityEconomy);
const residents=new Map([...roster,...CITY_RESIDENTS].map(r=>[r.id,r]));
const maxOrders=192,idFor=(n,town="brzezina_001")=>"side."+(town==="city_001"?"city-supply":"supply")+"."+n+".v1",keyFor=o=>o.shop+":"+o.item;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const clockStamp=c=>integer(c?.day,1,1000000000)&&integer(c.hour,0,23)&&integer(c.minute,0,59)?{day:c.day,hour:c.hour,minute:c.minute}:null;
const townFor=o=>o.shop.startsWith("city_001.")?"city_001":"brzezina_001";
const context=(s,town)=>town==="city_001"?s.cityEconomy:s.brzezina;
const shopFor=(s,o)=>context(s,townFor(o))?.market?.shops?.[o.shop];
const needsFor=(s,town)=>town==="city_001"?cityMarket.supplyNeeds(context(s,town)?.market):supplyNeeds(context(s,town)?.market);
const stock=(s,o)=>shopFor(s,o)?.stock?.[o.item]??0;
const orders=s=>[...Object.values(s.brzezina?.contracts?.orders||{}),...Object.values(s.cityEconomy?.contracts?.orders||{})];
const findOrder=(s,id)=>s.brzezina?.contracts?.orders?.[id]||s.cityEconomy?.contracts?.orders?.[id];
const activeQuest=r=>["accepted","in_progress","suspended","discovered"].includes(r?.status);
const material=(s,item)=>(s.inventory||[]).filter(r=>r.itemId===item&&itemTradable(r,s)&&r.quality!=="poor"&&r.condition===100);
const count=rows=>rows.reduce((n,r)=>n+r.quantity,0);
const amount=(s,item)=>count(material(s,item));
const name=o=>residents.get(o.shop)?.name||o.shop;
const itemName=o=>definition(o.item)?.name||o.item;
const title=o=>"Dostawa: "+itemName(o)+" — "+name(o);

export function normalizeContracts(raw,market,town="brzezina_001"){
 const ledger={version:1,next:1,orders:{}};
 if(raw?.version!==1||!raw.orders||typeof raw.orders!=="object")return ledger;
 for(const [id,o] of Object.entries(raw.orders).slice(0,maxOrders)){
  const n=Number(/^side\.(?:city-)?supply\.(\d+)\.v1$/.exec(id)?.[1]);
  if(!integer(n,1,1000000)||id!==idFor(n,town)||!o||typeof o.shop!=="string"||townFor(o)!==town||!residents.get(o.shop)?.shop||!Object.hasOwn(market?.shops?.[o.shop]?.stock||{},o.item)||!definition(o.item)||!integer(o.target,1,99)||!integer(o.quantity,1,o.target)||!integer(o.price,1,1000000)||!clockStamp(o.createdAt))continue;
  const accepted=o.accepted===true,delivered=accepted&&o.delivered===true,closed=o.closed===true||delivered;
  ledger.orders[id]={id,shop:o.shop,item:o.item,target:o.target,quantity:o.quantity,price:o.price,createdAt:clockStamp(o.createdAt),receipt:integer(o.receipt,0,1000000)?o.receipt:0,accepted,contacted:accepted&&o.contacted===true,delivered,closed,released:o.released===true,escrow:accepted&&!closed&&o.escrow===o.price?o.price:0};
  ledger.next=Math.max(ledger.next,n+1);
 }
 if(integer(raw.next,ledger.next,1000001))ledger.next=raw.next;
 return ledger;
}
export function normalizeCityEconomy(raw){if(!raw?.market)return null;const market=cityMarket.marketState(raw.market);return {market,contracts:normalizeContracts(raw.contracts,market,"city_001"),localReputation:integer(raw.localReputation,-100,100)?raw.localReputation:0};}
export function supplyDefinition(o){
 const cond=flag=>({kind:"supply_contract",id:o.id,flag});
 return {id:o.id,title:title(o),category:"dynamic",giver:o.shop,source:name(o),location:townFor(o),priority:2,difficulty:1,dependencies:[],autoAccept:true,discover:cond("accepted"),deadline:{minutes:2880,outcome:"expired",penalty:-2},abandonable:true,successReputation:1,summary:"Brakuje "+itemName(o)+" w magazynie. Dostawa "+o.quantity+" szt. za "+o.price+" monet; zaliczona do rzeczywistego stanu zapasów.",goals:[
  {id:"contact",label:"Porozmawiaj z: "+name(o),type:"talk",role:"required",condition:cond("contacted")},
  {id:"deliver",label:"Dostarcz "+o.quantity+" × "+itemName(o)+" — "+name(o),type:"deliver",role:"required",requires:["contact"],condition:cond("delivered")}
 ]};
}
export const dynamicCatalog=s=>orders(s).filter(o=>o.accepted).map(supplyDefinition);
export const dynamicTarget=(s,id)=>findOrder(s,id)?.shop||null;
export const dynamicNpcName=id=>residents.get(id)?.name||id;
function refund(s,o){
 if(o.escrow){shopFor(s,o).cash+=o.escrow;o.escrow=0;}
}
export function syncDynamicContracts(s,{create=false}={}){
 const events=expireQuestDeadlines(s,dynamicCatalog(s));
 for(const town of ["brzezina_001","city_001"]){
 const b=context(s,town),m=b?.market;if(!m)continue;
 b.contracts??=normalizeContracts(null,m,town);
 const ledger=b.contracts,needs=needsFor(s,town),byKey=new Map(needs.map(n=>[keyFor(n),n]));
 const local=Object.values(ledger.orders);
 for(const o of local){
  const r=s.quests?.[o.id],need=byKey.get(keyFor(o)),receipt=m.deliveries?.[keyFor(o)];
  if(o.closed){if(!need||stock(s,o)>=o.target)o.released=true;continue;}
  if(o.accepted&&!activeQuest(r)){refund(s,o);o.closed=true;continue;}
  const npc=receipt?.serial>o.receipt&&receipt.stockAfter>=o.target?receipt.npc:null;
  if(npc||stock(s,o)>=o.target||!need){
   refund(s,o);o.closed=true;o.released=true;
   if(o.accepted&&resolveQuestExternally(s,supplyDefinition(o),npc?"npc_resolved":"cancelled",npc))events.push({id:o.id,type:npc?"npc_resolved":"cancelled",title:title(o)});
  }
 }
 if(!create||!s.player?.map?.startsWith(town))continue;
 const stamp=clockStamp(s.clock);if(!stamp)continue;
 const blocked=new Set(local.filter(o=>!o.released).map(keyFor));
 for(const n of needs){
  if(blocked.has(keyFor(n))||Object.keys(ledger.orders).length>=maxOrders||ledger.next>1000000||n.price<=0||shopFor(s,n).cash<n.price||n.marketSupply+amount(s,n.item)<n.quantity)continue;
  const id=idFor(ledger.next++,town);ledger.orders[id]={id,shop:n.shop,item:n.item,target:n.target,quantity:n.quantity,price:n.price,createdAt:stamp,receipt:m.deliveries?.[keyFor(n)]?.serial||0,accepted:false,contacted:false,delivered:false,closed:false,released:false,escrow:0};blocked.add(keyFor(n));
 }
 }
 return events;
}
const liveOffer=(s,o)=>!o.accepted&&!o.closed&&stock(s,o)<o.target&&shopFor(s,o)?.cash>=o.price&&needsFor(s,townFor(o)).some(n=>keyFor(n)===keyFor(o)&&n.marketSupply+amount(s,n.item)>=o.quantity);
export function dynamicNotices(s){
 return orders(s).filter(o=>s.player?.map===townFor(o)&&liveOffer(s,o)).map(o=>({id:o.id,kind:"contract",title:title(o),issuer:name(o),text:"Produkcja czeka na surowiec. Zapłata z kasy zleceniodawcy: "+o.price+" monet.",requirement:o.quantity+" × "+itemName(o)+" (jakość co najmniej zwykła, stan 100%)",deadlineText:"Termin: 2 dni od przyjęcia. Porażka: reputacja −2; sukces: +1. Dostawa mieszkańca może wcześniej zamknąć zlecenie."}));
}
export function acceptDynamic(s,id){
 const o=findOrder(s,id);if(!o||s.player?.map!==townFor(o)||!liveOffer(s,o)||Object.keys(s.quests||{}).length>=512)return {ok:false,message:"Zlecenie nie jest już dostępne."};
 const shop=shopFor(s,o);shop.cash-=o.price;o.escrow=o.price;o.accepted=true;
 updateQuests(s,[supplyDefinition(o)]);
 if(!s.quests?.[o.id]){refund(s,o);o.accepted=false;return {ok:false,message:"Nie udało się dodać zadania."};}
 s.journal??={tracked:null,statements:{}};s.journal.tracked=o.id;return {ok:true,id:o.id,message:"Dodano do dziennika: "+title(o)};
}
const near=(s,n)=>!!n&&(s.player?.map?.startsWith("brzezina_001")||s.player?.map?.startsWith("city_001"))&&n.map===s.player.map&&n.floor===s.player.floor&&Math.abs(n.x-s.player.x)+Math.abs(n.y-s.player.y)<=1&&!s.paused&&!s.worldMode&&!s.encounter?.active&&s.player.vitals?.hp>0&&!n.sleeping&&!n.home?.sleep;
export function dynamicTopics(s,n){
 if(!near(s,n))return [];
 return orders(s).filter(o=>s.player.map.startsWith(townFor(o))&&o.shop===n.id&&o.accepted&&!o.closed&&activeQuest(s.quests?.[o.id])&&s.quests[o.id].status!=="suspended").map(o=>({id:o.id,label:o.contacted?"Dostarcz "+o.quantity+" × "+itemName(o)+" za "+o.price+" monet":"Porozmawiaj o zleceniu: "+itemName(o)}));
}
export function applyDynamicTopic(s,n,id){
 if(!near(s,n))return {ok:false,reply:"Podejdź do zleceniodawcy."};
 syncDynamicContracts(s);
 const o=findOrder(s,id);
 if(!o||o.shop!==n.id||!dynamicTopics(s,n).some(t=>t.id===id))return {ok:false,reply:"Zlecenie jest już zamknięte."};
 if(!o.contacted){o.contacted=true;updateQuests(s,[supplyDefinition(o)]);return {ok:true,reply:"Potrzebuję "+o.quantity+" × "+itemName(o)+". Zapłacę "+o.price+" monet po dostawie."};}
 const shop=shopFor(s,o),rows=material(s,o.item);
 if(count(rows)<o.quantity||o.escrow!==o.price||shop.stock[o.item]+o.quantity>99)return {ok:false,reply:"Potrzebny legalny towar o stanie 100% i co najmniej zwykłej jakości."};
 // Prepare complete transfer before committing. Preserve actual item lots.
 const inv=structuredClone(s.inventory),copy=structuredClone(shop),lots=[];let left=o.quantity;
 for(const row of material({...s,inventory:inv},o.item)){const n=Math.min(left,row.quantity);lots.push({...row,quantity:n});row.quantity-=n;left-=n;if(!left)break;}
 if(left)return {ok:false,reply:"Zapas uległ zmianie."};
 try{putStock(copy,o.item,{lots},townFor(o)+".market."+o.shop);const next=inv.filter(r=>r.quantity>0);addItems(next,[{itemId:"coins",quantity:o.escrow}],{origin:townFor(o)+".contract",owner:"gracz",legal:"legal"});s.inventory.splice(0,s.inventory.length,...next);Object.assign(shop,copy);}catch{return {ok:false,reply:"Nie udało się przyjąć dostawy."};}
 o.escrow=0;o.delivered=true;o.closed=true;o.released=stock(s,o)>=o.target;
 const market=context(s,townFor(o)).market;market.log??=[];market.log.unshift("Dzień "+s.clock.day+" · Gracz → "+name(o)+" · "+itemName(o)+" ×"+o.quantity+" za "+o.price);market.log.length=Math.min(8,market.log.length);
 const recognition=recordProfessionDelivery(s,townFor(o),o.item,lots);
 updateQuests(s,[supplyDefinition(o)]);return {ok:true,reply:"Dostawa przyjęta. Zapłaciłem "+o.price+" monet."+(recognition.length?" Reputacja zawodowa +1: "+recognition.join(", ")+".":""),completed:true};
}
