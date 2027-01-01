import {awardGeneralXP,perkBonus} from "../systems/progression.js?v=1.0.0";
import {craftQuality,materialScore} from "../systems/brzezina-crafting.js?v=1.0.0";
import {marketRecipe,missingMaterial} from "../systems/crafting-catalog.js?v=1.0.0";
import {canRob,robBread} from "./city-crime.js?v=1.1.0";
import {terms} from "./npc-social.js?v=1.1.0";
import {onDuty,errandWindow} from "./npc-day.js?v=1.2.0";
import {definition,addItems,inventorySummary,itemName,normalizeInventory} from "../systems/inventory.js?v=1.2.0";

import {bulkQuantity,itemTradable,coinTradable,inventoryTradeGroups,lotOfferId,restoreLots,firstStock,takeStock,putStock,quoteModel,unitPrice,pricedBasket,tradeIdentity,quoteToken,tradeDetails} from "../systems/market-goods.js?v=1.0.0";

// Configured once per settlement. Item definitions and inventory transactions stay global.
export function createMarket({shops,recipes={},routes={},purchases={},ids,guests=[],kitchen,origin,ledger}){
 recipes=Object.fromEntries(Object.entries(recipes).map(([id,raw])=>{
  const steps=raw?.steps??[raw];if(!Array.isArray(steps)||!steps.length||steps.length>12)throw Error("Nieprawidłowa produkcja "+id);
  return [id,steps.map(step=>{const spec=marketRecipe(step),level=step?.level??null;if(!spec||level!==null&&(!Number.isInteger(level)||level<0||level>100))throw Error("Nieznana receptura "+id);return {spec,level};})];
 }));
 const units=n=>Number.isInteger(n)&&n>=1&&n<=99;
 for(const [id,[label,stock]] of Object.entries(shops)){
  if(!ids.includes(id)||!label||!Object.keys(stock).length)throw Error("Niepoprawny sklep "+id);
  for(const [k,n] of Object.entries(stock)){
   if(!definition(k)||k==="coins"||!units(n)||definition(k).waterCapacity)throw Error("Niepoprawny towar "+k);
  }
  for(const {spec} of recipes[id]||[]){
   const [inputs,out,n,max,runs=1]=spec;
   if(!stock[out]||!units(n)||!units(max)||!units(runs)||Object.entries(inputs).some(([k,q])=>!stock[k]||!units(q)))
    throw Error("Niepoprawna receptura "+id);
  }
  if(routes[id]){
   const [buyer,k,n,price]=routes[id];
   if(buyer===id||!stock[k]||!shops[buyer]?.[1]?.[k]||!units(n)||!units(price))throw Error("Niepoprawna dostawa "+id);
  }
 }
 for(const [id,buyer] of Object.entries(purchases))
  if(!ids.includes(id)||id===buyer||!shops[buyer]?.[1]?.bread||routes[id])throw Error("Niepoprawne zaopatrzenie "+id);
 if(kitchen&&!shops[kitchen])throw Error("Nieznana kuchnia");
const count=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
const phases=["work0","work1","errand0","errand1","breakfast","lunch","supper"];
function marketState(raw){
 const saved=raw?.version===1;
 const m={version:1,shops:{},people:{},portions:count(raw?.portions,3),day:count(raw?.day),log:[],deliverySerial:count(raw?.deliverySerial),deliveries:{}};
 for(const [id,[,start]] of Object.entries(shops)){
  const s=raw?.shops?.[id],stock={};
  for(const [k,n] of Object.entries(start))stock[k]=saved&&s&&Object.hasOwn(s.stock||{},k)?count(s.stock[k],99):n;
  m.shops[id]={cash:saved&&s?count(s.cash):150,stock,lots:saved?restoreLots(s?.lots,stock):[]};
 }
 ids.filter(id=>!guests.includes(id)).forEach((id,i)=>{
  const r=raw?.people?.[id],marks={};
  for(const k of phases)marks[k]=count(r?.marks?.[k]);
  m.people[id]={cash:saved&&r?count(r.cash):10+i*3,marks,paid:count(r?.paid),missed:count(r?.missed),
   cargo:routes[id]?count(r?.cargo,routes[id][2]):0,provisions:purchases[id]?count(r?.provisions,1):0};
  m.people[id].cargoLots=routes[id]?restoreLots(r?.cargoLots,{[routes[id][1]]:m.people[id].cargo}):[];
 });
 if(saved)for(const [id,[buyer,item]] of Object.entries(routes)){const k=buyer+":"+item,r=raw?.deliveries?.[k];if(r?.npc===id&&count(r.serial)&&r.serial<=m.deliverySerial)m.deliveries[k]={npc:id,serial:r.serial,stockAfter:count(r.stockAfter,99)};}
 if(saved&&Array.isArray(raw.log))m.log=raw.log.filter(t=>typeof t==="string"&&t.length<180).slice(0,8);
 return m;
}
const name=k=>definition(k).name;
function note(m,msg){m.log.unshift("Dzień "+m.day+" · "+msg);m.log.length=Math.min(8,m.log.length);}
function manufacture(m,id){
 const shop=m.shops[id];if(!shop)return;
 const stock=shop.stock;
 for(const {spec,level} of recipes[id]||[]){
  const [inputs,out,n,max,runs=1]=spec;
  for(let i=0;i<runs&&stock[out]+n<=max;i++){
   const missing=missingMaterial(inputs,k=>stock[k]);
   if(missing){note(m,shops[id][0]+" · brakuje surowca („"+name(missing[0])+"”)");break;}
   let score=0,materials=0;
   for(const [k,c] of Object.entries(inputs)){
    const goods=takeStock(shop,k,c);materials+=c;score+=goods.bulk*30+goods.lots.reduce((sum,row)=>sum+materialScore(row)*row.quantity,0);
   }
   if(level===null){stock[out]+=n;continue;}
   const quality=craftQuality(level,materials?score/materials:30).quality,creator=origin+"."+id;
   const lots=normalizeInventory([{itemId:out,quantity:n,quality,condition:100,creator,origin:creator+".production",owner:creator,legal:"legal"}]);
   putStock(shop,out,{lots},creator);
  }
 }
}
function dispatchQuantity(m,id){
 if(!routes[id])return 0;
 const [buyer,k,limit,unit]=routes[id],source=m.shops[id],target=m.shops[buyer];
 if(!source||!target)return 0;
 return Math.min(limit,source.stock[k],Math.max(0,shops[buyer][1][k]*2-target.stock[k]),Math.floor(target.cash/unit));
}
// Read-only view for migration/employment. A funded delivery is commercial
// demand, not a vacant job: the existing carrier still owns their assignment.
function deliveryProspects(m){
 if(!m?.shops||!m?.people)return [];
 return Object.entries(routes).map(([id,[buyer,item,limit,unit]])=>{
  const source=m.shops[id],target=m.shops[buyer],carrier=m.people[id];
  if(!source||!target||!carrier)return null;
  const pending=Object.entries(routes).filter(([,route])=>route[0]===buyer&&route[1]===item)
   .reduce((n,[worker])=>n+count(m.people[worker]?.cargo,routes[worker][2]),0);
  const committedCash=Object.entries(routes).filter(([,route])=>route[0]===buyer).reduce((n,[worker,route])=>n+count(m.people[worker]?.cargo,route[2])*route[3],0);
  const targetBudget=Math.max(0,Math.floor((count(target.cash)-committedCash)/unit));
  const demand=Math.max(0,shops[buyer][1][item]*2-count(target.stock?.[item],99)-pending);
  const quantity=Math.max(0,Math.min(count(dispatchQuantity(m,id),limit),targetBudget,demand));
  return {source:id,recipient:buyer,sourceName:shops[id][0],recipientName:shops[buyer][0],item,limit,unit,quantity,pending,carrierCargo:count(carrier.cargo,limit),sourceCash:count(source.cash),targetCash:count(target.cash),contractRequired:true};
 }).filter(Boolean);
}
function dispatch(m,id,r,limit=99){
 if(!routes[id]||r.cargo)return;
 const [,k]=routes[id],source=m.shops[id];
 r.cargo=Math.min(limit,dispatchQuantity(m,id));
 r.cargoLots=takeStock(source,k,r.cargo).lots;
}
function deliver(m,id,r){
 if(!r.cargo)return;
 const [buyer,k,,unit]=routes[id],s=m.shops[id],b=m.shops[buyer];
 const n=Math.min(r.cargo,Math.floor(b.cash/unit),99-b.stock[k]);
 if(!n){note(m,shops[id][0]+" · dostawa wstrzymana (brak miejsca lub monet)");return;}
 const cargo={stock:{[k]:r.cargo},lots:r.cargoLots||[]},goods=takeStock(cargo,k,n);
 putStock(b,k,goods,origin+"."+buyer);r.cargo=cargo.stock[k];r.cargoLots=cargo.lots;
 b.cash-=unit*n;s.cash+=unit*n;
 m.deliverySerial=(m.deliverySerial||0)+1;m.deliveries??={};m.deliveries[buyer+":"+k]={npc:id,serial:m.deliverySerial,stockAfter:b.stock[k]};
 note(m,shops[id][0]+" → "+shops[buyer][0]+" · "+name(k)+" ×"+n+" za "+n*unit);
}
function purchase(m,id,r,a){
 const seller=purchases[id],s=m.shops[seller];
 if(!s||r.provisions>=1)return;
 const price=quote(m,seller,"bread",true,firstStock(s,"bread"));
 if(!price||r.cash<price){note(m,a.name+" · brak chleba lub monet w "+shops[seller][0]);return;}
 takeStock(s,"bread",1);s.cash+=price;r.cash-=price;r.provisions++;
 note(m,a.name+" ← "+shops[seller][0]+" · chleb ×1 za "+price);
}
function eat(m,r,a){
 if(r.provisions){r.provisions--;a.justAte=true;return;}
 const inn=m.shops[kitchen];
 if(!inn)return;
 if(!m.portions&&r.cash){
  const k=["bread","cooked-fish","cheese"].find(k=>inn.stock[k]>0);
  if(k){takeStock(inn,k,1);m.portions=k==="bread"?4:2;}
 }
 if(r.cash&&m.portions){a.justAte=true;m.portions--;r.cash--;inn.cash++;}
 else {r.missed++;note(m,a.name+" · brak posiłku ("+(r.cash?"pusta spiżarnia":"brak monet")+")");}
}
function settle(m,residents,clock,focus){
 const day=count(clock?.day);if(!day||day<m.day)return;
 m.day=day;
 for(const a of residents){
  const r=m.people[a.id];
  if(!r||a.id===focus||a.arrived===false||a.waiting||a.activity?.startsWith("w drodze"))continue;
  const phase=a.phase,work=phase==="work",errand=phase==="errand";
  const k=work?phase+(clock.hour*60+clock.minute-a.offset<720?0:1):errand?errandWindow(a,clock):phase;
  if(!k||!Object.hasOwn(r.marks,k)||r.marks[k]>=day)continue;
  if(errand&&(!a.errandReady||a.map!==a.errand?.map||a.x!==a.errand.x||a.y!==a.errand.y))continue;
  r.marks[k]=day;
  if(work){
   if(r.paid<day){
    // Village cooperative draws one wage from the most liquid till.
    const payer=Object.values(m.shops).reduce((a,b)=>a.cash>=b.cash?a:b);
    if(payer.cash>=3){payer.cash-=3;r.cash+=3;r.paid=day;}
    else note(m,a.name+" · brak środków na wypłatę");
   }
   manufacture(m,a.id);dispatch(m,a.id,r);
  }else if(errand){
   if(routes[a.id])deliver(m,a.id,r);
   else if(purchases[a.id])purchase(m,a.id,r,a);
  }else eat(m,r,a);
 }
}
// Supplemental migrant courier: a single item from the existing stock, the
// existing route and buyer's real money. No separate merchant or wage ledger.
function migrantMarketStep(m,a,clock,focus=null,virtual=null){
 const r=a.migrationResidence,n=virtual||a,minute=(clock.day-1)*1440+clock.hour*60+clock.minute;
 if(!r||clock.day<m.day||minute<r.moved||a.id===focus||!n.arrived||n.waiting||n.activity?.startsWith("w drodze")||!routes[r.source]||routes[r.source][0]!==r.recipient)return false;
 const s=m.shops?.[r.source],b=m.shops?.[r.recipient];
 if(!s||!b)return false;
 if(r.wage&&!r.cargo&&minute>=r.expires&&s.cash+r.wage<=1000000){s.cash+=r.wage;r.wage=0;}
 if(n.phase==="work"&&n.map===a.job?.map&&n.x===a.job.x&&n.y===a.job.y&&!r.cargo&&r.paidDay<clock.day){
  const offer=deliveryProspects(m).find(p=>p.source===r.source&&p.recipient===r.recipient);
  if(!offer?.quantity||!r.wage&&s.cash<9)return false;
  dispatch(m,r.source,r,1);
  if(!r.cargo)return false;
  if(!r.wage){s.cash-=3;r.wage=3;r.expires=minute+7*1440;}
  return true;
 }
 if(n.phase==="errand"&&n.errandReady&&r.cargo===1&&r.wage===3&&a.account.cash<=9999997&&n.map===a.errand?.map&&n.x===a.errand.x&&n.y===a.errand.y){
  deliver(m,r.source,r);
  if(r.cargo)return false;
  a.account.cash+=r.wage;a.account.jobs=Math.min(10000000,a.account.jobs+1);a.account.earned=Math.min(10000000,(a.account.earned||0)+r.wage);r.wage=0;r.paidDay=clock.day;
  return true;
 }
 if(["breakfast","lunch","supper"].includes(n.phase)){
  const mark=clock.day+"."+n.phase;if(r.lastMeal===mark)return false;
  r.lastMeal=mark;
  if(a.vitals.satiety>=80&&a.vitals.hydration>=80)return false;
  const purse={cash:a.account.cash,provisions:0,missed:0},meal={name:a.name};eat(m,purse,meal);a.account.cash=purse.cash;
  if(meal.justAte){a.vitals.satiety=Math.min(100,a.vitals.satiety+30);a.vitals.hydration=Math.min(100,a.vitals.hydration+45);return true;}
 }
 return false;
}
function pricing(m,id,k,buy,variant,rate=100){
 const shop=m.shops[id];if(!shop||!Object.hasOwn(shop.stock,k))return null;
 let stock=0,demand=0;
 for(const [seller,s] of Object.entries(m.shops))if(Object.hasOwn(s.stock,k)){stock+=s.stock[k];demand+=shops[seller][1][k];}
 return quoteModel(k,stock,demand,buy,variant||{},rate);
}
function quote(m,id,k,buy,variant){
 if(buy&&!m.shops[id]?.stock[k])return 0;
 return unitPrice(pricing(m,id,k,buy,variant));
}
const amount=state=>state.inventory.reduce((sum,r)=>sum+(coinTradable(r,state)?r.quantity:0),0);
function openShop(a,clock){return Object.hasOwn(shops,a.id)&&(guests.includes(a.id)?!a.sleeping&&!a.home?.sleep:!!a.working&&onDuty(a,clock));}
function offers(state,a){
 const m=ledger(state)?.market,s=m?.shops[a.id],{rate}=terms(a,state.clock);
 if(!s||!openShop(a,state.clock)||!rate)return [];
 const rows=[];
 function offer(k,buy,id,n,variant,source){
  if(!n)return;
  const effectiveRate=Math.round(rate*(1-perkBonus(state.player,"buyDiscount")/100));
  const model=pricing(m,a.id,k,buy,variant,effectiveRate),price=unitPrice(model);
  const {quality="normal",condition=100,creator=null,origin=null,engraving=null}=variant;
  rows.push({k,buy,id,price,n,model,token:quoteToken(model,source),name:variant.name||name(k),quality,condition,creator,origin,engraving});
 }
 for(const [k,n] of Object.entries(s.stock)){
  offer(k,true,k,bulkQuantity(s,k),{quality:"normal",condition:100},[{bulk:bulkQuantity(s,k)}]);
  for(const row of s.lots||[])if(row.itemId===k)offer(k,true,lotOfferId(row),row.quantity,{...row,name:itemName(row)},[row]);
 }
 for(const g of inventoryTradeGroups(state.inventory)){
  if(!Object.hasOwn(s.stock,g.k)||s.stock[g.k]>=99)continue;
  const eligible=g.rows.filter(row=>itemTradable(row,state));
  offer(g.k,false,g.id,Math.min(eligible.reduce((n,r)=>n+r.quantity,0),99-s.stock[g.k]),g,eligible);
 }
 return rows;
}
function tradeInfo(state,a){
 const m=ledger(state)?.market,s=m?.shops[a.id],{rate,label}=terms(a,state.clock);
 const open=!!s&&openShop(a,state.clock),allowed=open&&rate>0;
 return {shop:shops[a.id]?.[0]||a.name,wallet:amount(state),cash:s?.cash||0,allowed,
  message:!open?"Sklep jest zamknięty. Handel jest dostępny podczas pracy kupca.":[label,allowed&&perkBonus(state.player,"buyDiscount")?"Atuty handlowe · rabat "+perkBonus(state.player,"buyDiscount")+"%":""].filter(Boolean).join(" · "),
  stock:{...s?.stock},offers:allowed?offers(state,a):[],canSteal:open&&canRob(state,a,s.stock)};
}
function available(state,v,a){
 const p=state.player,q=ledger(state);
 return !!q?.market&&(guests.includes(a.id)?v.actors?.includes(a):v.day.residents.includes(a))&&p.map===a.map&&p.floor===0&&Math.abs(p.x-a.x)+Math.abs(p.y-a.y)===1&&
  !state.paused&&!state.worldMode&&!state.encounter?.active&&!q.fight&&p.vitals?.hp>0&&!p.vitals.statusEffects?.stun&&!p.vitals.statusEffects?.knockdown;
}
// All lines use the live unit quotes. Simulate the complete barter on copies,
// then commit once; a stale quote, unavailable item or insolvent party changes nothing.
function exchangeBasket(state,v,a,lines,str=10){
 const reject=message=>({ok:false,message});
 if(!available(state,v,a))return reject("Handel niedostępny.");
 if(!Array.isArray(lines)||!lines.length||lines.length>100)return reject("Wybierz towary do wymiany.");
 const m=ledger(state).market,s=m.shops[a.id],fresh=offers(state,a),selected=[],seen=new Set();
 if(!s||!fresh.length)return reject("Sklep jest zamknięty lub kupiec odmówił handlu.");
 for(const line of lines){
  if(!line||typeof line.buy!=="boolean"||!units(line.quantity)||typeof line.k!=="string")return reject("Nieprawidłowa pozycja oferty.");
  const key=tradeIdentity(line);
  // Opposite ordinary bulk positions are mutually exclusive. Different
  // physical lots, including two qualities of the same item, can be exchanged.
  if(seen.has(key))return reject("Nieprawidłowa lub powtórzona pozycja oferty.");
  seen.add(key);
  const row=fresh.find(o=>o.buy===line.buy&&o.k===line.k&&o.id===key&&o.price===line.price&&o.token===line.token);
  if(!row||line.quantity>row.n)return reject("Oferta wygasła. Sprawdź dostępność i cenę.");
  selected.push({...row,quantity:line.quantity});
 }
 const {buy:buyTotal,sell:sellTotal,balance}=pricedBasket(selected);
 if(balance>amount(state))return reject("Brakuje monet.");
 if(-balance>s.cash)return reject("Kupiec nie ma tylu monet.");
 const inv=structuredClone(state.inventory),shop=structuredClone(s),meta={origin,owner:"gracz",legal:"legal"};
 // Net stock capacity is shared by every grade of the same item. Validate
 // before moving any row, then reserve purchases from the pre-trade stock.
 const tally={...shop.stock};
 for(const row of selected)tally[row.k]+=row.buy?-row.quantity:row.quantity;
 if(Object.values(tally).some(n=>!Number.isInteger(n)||n<0||n>99))return reject("Brak miejsca na towar w magazynie kupca.");
 const received=[];
 for(const row of selected.filter(r=>r.buy)){
  const lot=shop.lots.find(r=>lotOfferId(r)===row.id);
  const goods=takeStock(shop,row.k,row.quantity,lot?.uid||"bulk");
  if(goods.bulk)received.push({itemId:row.k,quantity:goods.bulk,...meta});
  for(const item of goods.lots)received.push({...item,owner:"gracz",legal:"legal"});
 }
 for(const row of selected.filter(r=>!r.buy)){
  const group=inventoryTradeGroups(inv).find(g=>g.id===row.id&&g.k===row.k);
  let remaining=row.quantity;const lots=[];
  for(const item of group?.rows||[])if(remaining&&itemTradable(item,state)){
   const qty=Math.min(remaining,item.quantity);item.quantity-=qty;remaining-=qty;lots.push({...item,quantity:qty});
  }
  if(remaining)return reject("Brakuje legalnego towaru do sprzedaży.");
  putStock(shop,row.k,{lots},origin+"."+a.id);
 }
 if(balance>0){
  let remaining=balance;
  for(const row of inv)if(remaining&&coinTradable(row,state)){const qty=Math.min(remaining,row.quantity);row.quantity-=qty;remaining-=qty;}
  if(remaining)return reject("Brakuje monet.");
 }
 const next=inv.filter(r=>r.quantity>0);
 for(const row of received){
  if(definition(row.itemId).stackable)addItems(next,[row],meta);
  else addItems(next,Array.from({length:row.quantity},()=>({...row,quantity:1})),meta);
 }
 if(balance<0)addItems(next,[{itemId:"coins",quantity:-balance}],meta);
 const after=inventorySummary(next,str);
 if(!after.movable&&after.mass>=inventorySummary(state.inventory,str).mass)return reject("Za duży ciężar. Odłóż część ekwipunku.");
 state.inventory.splice(0,state.inventory.length,...next);Object.assign(s.stock,shop.stock);s.lots=shop.lots;s.cash+=balance;
 m.day=Math.max(m.day,count(state.clock.day));
 const message=selected.length===1?(selected[0].buy?"Kupiono":"Sprzedano")+" · "+selected[0].name+" ×"+selected[0].quantity+" za "+(buyTotal||sellTotal)+" monet.":"Wymiana zakończona · zakup "+buyTotal+" · sprzedaż "+sellTotal+" monet.";
 note(m,message);awardGeneralXP(state,"trade:"+state.player.map+":"+a.id,5);return {ok:true,message,balance,buyTotal,sellTotal};
}
function exchange(state,v,a,offer,str=10){
 if(!available(state,v,a))return "Handel niedostępny.";
 if(offer?.action==="stealBread"){
  const shop=ledger(state).market.shops[a.id];
  if(!shop||!openShop(a,state.clock))return "Sklep jest zamknięty.";
  const result=robBread(state,v.day.residents,a,v.day.scenes.get(a.map),{...shop.stock},firstStock(shop,"bread"));
  if(result.ok)takeStock(shop,"bread",1);
  return result.ok?result.message+" Świadkowie · "+result.witnesses:result.message;
 }
 return exchangeBasket(state,v,a,[{...offer,quantity:1}],str).message;
}
// Derived from live recipe inputs, not a random quest generator.
function supplyNeeds(m){
 const needs=new Map();if(!m?.shops)return [];
 for(const [id,steps] of Object.entries(recipes)){const shop=m.shops[id];if(!shop)continue;
  for(const {spec:[inputs,out,n,max]} of steps){if(shop.stock[out]+n>max)continue;
   for(const [item,target] of Object.entries(inputs)){const current=shop.stock[item];if(current>=target)continue;
    const k=id+":"+item,old=needs.get(k);if(old&&old.target>=target)continue;
    const quantity=target-current,marketSupply=Object.entries(m.shops).filter(([seller])=>seller!==id).reduce((sum,[,s])=>sum+bulkQuantity(s,item)+(s.lots||[]).filter(r=>r.itemId===item&&r.quality!=="poor"&&r.condition===100).reduce((a,r)=>a+r.quantity,0),0);
    const price=Array.from({length:quantity},(_,i)=>unitPrice(pricing(m,id,item,false,{quality:"normal",condition:100}),i)).reduce((a,b)=>a+b,0);
    needs.set(k,{shop:id,item,target,quantity,price,marketSupply});
   }
  }
 }
 return [...needs.values()];
}
function marketPanel(panel,make,button,state,v,a,trade){
 const m=ledger(state).market;
 if(!m)return;
 if(!a){
  const people=Object.values(m.people);
  panel.append(make("h4","Gospodarka wsi"),make("p","Wypłaty dziś · "+people.filter(r=>r.paid===state.clock.day).length+"/"+people.length+" · Pominięte posiłki od początku · "+people.reduce((s,r)=>s+r.missed,0)));
  const missing=[];
  for(const [id,steps] of Object.entries(recipes))for(const {spec:[inputs,output,,max]} of steps){
   const stock=m.shops[id].stock;
   if(stock[output]>=max)continue;
   for(const [k,n] of Object.entries(inputs))if(stock[k]<n)missing.push(shops[id][0]+" · "+name(k)+" ×"+(n-stock[k]));
  }
  if(missing.length)panel.append(make("p","Do wznowienia produkcji potrzeba"),...missing.map(text=>make("p",text)));
  for(const t of m.log.slice(0,4))panel.append(make("p",t));
  return;
 }
 const r=m.people[a.id],s=m.shops[a.id];
 if(!r||a.sleeping)return;
 panel.append(make("p","Oszczędności · "+r.cash+" monet"+(r.cargo?" · W drodze "+name(routes[a.id][1])+" ×"+r.cargo:"")+(r.provisions?" · Zapasy osobiste: chleb ×"+r.provisions:"")));
 if(!s)return;
 if(!openShop(a,state.clock)){panel.append(make("p",shops[a.id][0]+" · handel tylko przy pracy"));return;}
 if(canRob(state,a,s.stock)){
  const warning=make("details","");
  warning.append(make("summary","Wrogie działanie · kradzież"),make("p","Kupiec cię rozpozna. Świadkowie mogą ostrzec innych kupców."),
   button("Kradnę 1 chleb",()=>trade({action:"stealBread"})));
  panel.append(warning);
 }
 const {rate,label}=terms(a,state.clock);
 if(label)panel.append(make("p",label));
 if(!rate)return;
 panel.append(make("h4",shops[a.id][0]+" · handel"),make("p","Twoje monety · "+amount(state)+" | Kasa · "+s.cash),
  make("p","Skup legalnych, niezałożonych i niezniszczonych towarów. Cena zależy od jakości, stanu i podaży."));
 for(const o of offers(state,a))panel.append(button((o.buy?"Kup":"Sprzedaj")+" · "+o.name+" · "+tradeDetails(o)+" · "+o.price+" monet (×"+o.n+" dostępnych)",()=>trade(o)));
 for(const {spec:[inputs,out,n]} of recipes[a.id]||[])if(Object.keys(inputs).length){
  panel.append(make("p","Produkcja · "+Object.entries(inputs).map(([k,c])=>name(k)+" ×"+c).join(" + ")+" → "+name(out)+" ×"+n));
 }
 const empty=Object.keys(s.stock).filter(k=>!s.stock[k]);
 if(empty.length)panel.append(make("p","Braki · "+empty.map(name).join(", ")));
}

 return {marketState,settle,supplyNeeds,quote,openShop,offers,exchange,exchangeBasket,tradeInfo,marketPanel,deliveryProspects,migrantMarketStep};
}

export function marketFor(rows,kitchen,origin,ledger){
 const shops={},recipes={},routes={},purchases={};
 for(const r of rows)if(r.errandShop){
  if(!r.errand)throw Error("Zakup bez trasy "+r.id);
  purchases[r.id]=r.errandShop;
 }
 for(const r of rows)if(r.shop){
  shops[r.id]=[r.shop.name||r.name,r.shop.stock];
  if(r.shop.recipes)recipes[r.id]={steps:r.shop.recipes};
  else if(r.shop.recipe)recipes[r.id]=r.shop.recipe;
  if(r.shop.delivery){
   if(!r.errand)throw Error("Dostawa bez trasy "+r.id);
   routes[r.id]=r.shop.delivery;
  }
 }
 if(!Object.keys(shops).length)return null;
 return createMarket({ids:rows.map(r=>r.id),guests:rows.filter(r=>r.innGuest).map(r=>r.id),shops,recipes,routes,purchases,kitchen,origin,ledger});
}
