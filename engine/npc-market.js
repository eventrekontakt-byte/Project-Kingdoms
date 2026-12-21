import {canRob,robBread} from "./city-crime.js?v=1.1.0";
import {terms} from "./npc-social.js?v=1.1.0";
import {onDuty,errandWindow} from "./npc-day.js?v=1.2.0";
import {definition,addItems,inventorySummary} from "../systems/inventory.js?v=1.2.0";

// Configured once per settlement. Item definitions and inventory transactions stay global.
export function createMarket({shops,recipes={},routes={},purchases={},ids,kitchen,origin,ledger}){
 const units=n=>Number.isInteger(n)&&n>=1&&n<=99;
 for(const [id,[label,stock]] of Object.entries(shops)){
  if(!ids.includes(id)||!label||!Object.keys(stock).length)throw Error("Niepoprawny sklep "+id);
  for(const [k,n] of Object.entries(stock)){
   if(!definition(k)||k==="coins"||!units(n)||definition(k).waterCapacity)throw Error("Niepoprawny towar "+k);
  }
  if(recipes[id]){
   const [inputs,out,n,max,runs=1]=recipes[id];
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
 const m={version:1,shops:{},people:{},portions:count(raw?.portions,3),day:count(raw?.day),log:[]};
 for(const [id,[,start]] of Object.entries(shops)){
  const s=raw?.shops?.[id],stock={};
  for(const [k,n] of Object.entries(start))stock[k]=saved&&s&&Object.hasOwn(s.stock||{},k)?count(s.stock[k],99):n;
  m.shops[id]={cash:saved&&s?count(s.cash):150,stock};
 }
 ids.forEach((id,i)=>{
  const r=raw?.people?.[id],marks={};
  for(const k of phases)marks[k]=count(r?.marks?.[k]);
  m.people[id]={cash:saved&&r?count(r.cash):10+i*3,marks,paid:count(r?.paid),missed:count(r?.missed),
   cargo:routes[id]?count(r?.cargo,routes[id][2]):0,provisions:purchases[id]?count(r?.provisions,1):0};
 });
 if(saved&&Array.isArray(raw.log))m.log=raw.log.filter(t=>typeof t==="string"&&t.length<180).slice(0,8);
 return m;
}
const name=k=>definition(k).name;
function note(m,msg){m.log.unshift("Dzień "+m.day+" · "+msg);m.log.length=Math.min(8,m.log.length);}
function manufacture(m,id){
 const recipe=recipes[id];if(!recipe)return;
 const [inputs,out,n,max,runs=1]=recipe,stock=m.shops[id].stock;
 for(let i=0;i<runs&&stock[out]+n<=max;i++){
  const missing=Object.keys(inputs).find(k=>stock[k]<inputs[k]);
  if(missing){note(m,shops[id][0]+" · brakuje surowca („"+name(missing)+"”)");break;}
  for(const [k,c] of Object.entries(inputs))stock[k]-=c;
  stock[out]+=n;
 }
}
function dispatch(m,id,r){
 if(!routes[id]||r.cargo)return;
 const [buyer,k,limit,unit]=routes[id],source=m.shops[id],target=m.shops[buyer];
 r.cargo=Math.min(limit,source.stock[k],Math.max(0,shops[buyer][1][k]*2-target.stock[k]),Math.floor(target.cash/unit));
 source.stock[k]-=r.cargo;
}
function deliver(m,id,r){
 if(!r.cargo)return;
 const [buyer,k,,unit]=routes[id],s=m.shops[id],b=m.shops[buyer];
 const n=Math.min(r.cargo,Math.floor(b.cash/unit),99-b.stock[k]);
 if(!n){note(m,shops[id][0]+" · dostawa wstrzymana (brak miejsca lub monet)");return;}
 b.cash-=unit*n;s.cash+=unit*n;b.stock[k]+=n;r.cargo-=n;
 note(m,shops[id][0]+" → "+shops[buyer][0]+" · "+name(k)+" ×"+n+" za "+n*unit);
}
function purchase(m,id,r,a){
 const seller=purchases[id],s=m.shops[seller];
 if(!s||r.provisions>=1)return;
 const price=quote(m,seller,"bread",true);
 if(!price||r.cash<price){note(m,a.name+" · brak chleba lub monet w "+shops[seller][0]);return;}
 s.stock.bread--;s.cash+=price;r.cash-=price;r.provisions++;
 note(m,a.name+" ← "+shops[seller][0]+" · chleb ×1 za "+price);
}
function eat(m,r,a){
 if(r.provisions){r.provisions--;a.justAte=true;return;}
 const inn=m.shops[kitchen];
 if(!inn)return;
 if(!m.portions&&r.cash){
  const k=["bread","cooked-fish","cheese"].find(k=>inn.stock[k]>0);
  if(k){inn.stock[k]--;m.portions=k==="bread"?4:2;}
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
function quote(m,id,k,buy){
 const shop=m.shops[id];
 if(!shop||!Object.hasOwn(shop.stock,k))return 0;
 let stock=0,demand=0;
 for(const [seller,s] of Object.entries(m.shops))if(Object.hasOwn(s.stock,k)){
  stock+=s.stock[k];demand+=shops[seller][1][k];
 }
 if(buy&&!shop.stock[k])return 0;
 const ratio=Math.max(.5,Math.min(3,demand/(stock+(buy?0:1))));
 const base=definition(k).baseValue*ratio;
 return buy?Math.ceil(base*1.15):Math.max(1,Math.floor(base*.75));
}
function usable(state,row,k){
 return row.itemId===k&&row.legal==="legal"&&row.condition===100&&row.quality==="normal"&&
  !row.customName&&!row.legacy&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&
  !Object.values(state.equipment||{}).includes(row.uid);
}
const amount=(state,k)=>state.inventory.reduce((sum,r)=>sum+(usable(state,r,k)?r.quantity:0),0);
function openShop(a,clock){
 return Object.hasOwn(shops,a.id)&&a.working&&onDuty(a,clock);
}
function offers(state,a){
 const m=ledger(state).market,s=m.shops[a.id];
 const {rate}=terms(a,state.clock);
 if(!s||!openShop(a,state.clock)||!rate)return [];
 const rows=[];
 for(const [k,n] of Object.entries(s.stock)){
  if(n)rows.push({k,buy:true,price:Math.ceil(quote(m,a.id,k,true)*rate/100),n});
  const owned=amount(state,k);
  if(owned&&n<99)rows.push({k,buy:false,price:quote(m,a.id,k,false),n:owned});
 }
 return rows;
}
function exchange(state,v,a,offer,str=10){
 const p=state.player,q=ledger(state);
 if(!q?.market||!v.day.residents.includes(a)||p.map!==a.map||p.floor!==0||Math.abs(p.x-a.x)+Math.abs(p.y-a.y)!==1||
  state.paused||state.worldMode||state.encounter?.active||q.fight||!(p.vitals?.hp>0)||p.vitals.statusEffects?.stun||p.vitals.statusEffects?.knockdown)
  return "Handel niedostępny.";
 if(offer?.action==="stealBread"){
  const stock=q.market.shops[a.id]?.stock;
  if(!stock||!openShop(a,state.clock))return "Sklep jest zamknięty.";
  const result=robBread(state,v.day.residents,a,v.day.scenes.get(a.map),stock);
  return result.ok?result.message+" Świadkowie · "+result.witnesses:result.message;
 }
 const row=offers(state,a).find(o=>o.buy===offer?.buy&&o.k===offer.k&&o.price===offer.price);
 if(!row)return "Oferta wygasła. Sprawdź dostępność i cenę.";
 const {buy,k,price}=row,m=q.market,s=m.shops[a.id];
 if(!buy&&s.cash<price)return "Kupiec nie ma tylu monet.";
 const from=buy?"coins":k,to=buy?k:"coins",inv=structuredClone(state.inventory);
 let need=buy?price:1;
 for(const r of inv)if(usable(state,r,from)){
  const n=Math.min(need,r.quantity);r.quantity-=n;need-=n;if(!need)break;
 }
 if(need)return "Brakuje monet lub towaru.";
 const next=inv.filter(r=>r.quantity!==0);
 addItems(next,[{itemId:to,quantity:buy?1:price}],{origin,owner:"gracz",legal:"legal"});
 const after=inventorySummary(next,str);
 if(!after.movable&&after.mass>=inventorySummary(state.inventory,str).mass)return "Za duży ciężar. Odłóż część ekwipunku.";
 state.inventory.splice(0,state.inventory.length,...next);
 s.cash+=buy?price:-price;s.stock[k]+=buy?-1:1;
 m.day=Math.max(m.day,count(state.clock.day));
 const msg=(buy?"Kupiono":"Sprzedano")+" · "+name(k)+" ×1 za "+price+" monet.";
 note(m,msg);return msg;
}
function marketPanel(panel,make,button,state,v,a,trade){
 const m=ledger(state).market;
 if(!m)return;
 if(!a){
  const people=Object.values(m.people);
  panel.append(make("h4","Gospodarka wsi"),make("p","Wypłaty dziś · "+people.filter(r=>r.paid===state.clock.day).length+"/"+ids.length+" · Pominięte posiłki od początku · "+people.reduce((s,r)=>s+r.missed,0)));
  const missing=[];
  for(const [id,[inputs,output,,max]] of Object.entries(recipes)){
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
 panel.append(make("h4",shops[a.id][0]+" · handel"),make("p","Twoje monety · "+amount(state,"coins")+" | Kasa · "+s.cash),
  make("p","Skup obejmuje legalne, niezałożone towary zwykłej jakości w pełnym stanie."));
 for(const o of offers(state,a))panel.append(button((o.buy?"Kup":"Sprzedaj")+" · "+name(o.k)+" · "+o.price+" monet (×"+o.n+" dostępnych)",()=>trade(o)));
 const recipe=recipes[a.id];
 if(recipe&&Object.keys(recipe[0]).length){
  const [inputs,out,n]=recipe;
  panel.append(make("p","Produkcja · "+Object.entries(inputs).map(([k,c])=>name(k)+" ×"+c).join(" + ")+" → "+name(out)+" ×"+n));
 }
 const empty=Object.keys(s.stock).filter(k=>!s.stock[k]);
 if(empty.length)panel.append(make("p","Braki · "+empty.map(name).join(", ")));
}

 return {marketState,settle,quote,openShop,offers,exchange,marketPanel};
}

export function marketFor(rows,kitchen,origin,ledger){
 const shops={},recipes={},routes={},purchases={};
 for(const r of rows)if(r.errandShop){
  if(!r.errand)throw Error("Zakup bez trasy "+r.id);
  purchases[r.id]=r.errandShop;
 }
 for(const r of rows)if(r.shop){
  shops[r.id]=[r.shop.name||r.name,r.shop.stock];
  if(r.shop.recipe)recipes[r.id]=r.shop.recipe;
  if(r.shop.delivery){
   if(!r.errand)throw Error("Dostawa bez trasy "+r.id);
   routes[r.id]=r.shop.delivery;
  }
 }
 if(!Object.keys(shops).length)return null;
 return createMarket({ids:rows.map(r=>r.id),shops,recipes,routes,purchases,kitchen,origin,ledger});
}
