import {createItemDrag} from "./item-drag.js?v=1.0.0";
import {CATEGORIES,QUALITY_LABELS} from "../assets/catalogs/items/item-catalog.js?v=1.3.2";
import {definition} from "../systems/inventory.js?v=1.2.0";
import {itemIcon} from "./item-art.js?v=1.0.0";

import {inventoryTradeGroups,tradeKey,tradeDetails,tradeLabel,pricedBasket} from "../systems/market-goods.js?v=1.0.0";
export {tradeKey};
export const tradeTotals=lines=>{const {buy,sell,balance}=pricedBasket(lines);return {buy,sell,balance};};
export function changeTradeCart(cart,offer,delta){
 const key=tradeKey(offer),opposite=tradeKey({...offer,buy:!offer.buy});
 if(delta>0&&cart.has(opposite))cart.delete(opposite);
 const old=cart.get(key)?.quantity||0;const quantity=Math.min(offer.n??old,99,Math.max(0,old+delta));
 if(quantity)cart.set(key,{...offer,quantity});else cart.delete(key);
}
export function closeTradeWindow(){const d=document.getElementById("tradePanel");if(d){d.itemDragController?.destroy();if(d.open)d.close();d.remove();}}
export function openTradeWindow({state,merchant,info,commit,valid,onClose,steal}){
 closeTradeWindow();
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 const button=(label,cls,action)=>{const b=make("button",cls,label);b.type="button";b.onclick=action;return b;};
 const cart=new Map(),d=make("dialog","trade-window");d.id="tradePanel";d.setAttribute("aria-labelledby","tradeTitle");
 let dead=false,processing=false,stealArmed=false;
 function finish(){if(dead)return;dead=true;closeTradeWindow();onClose?.();}
 const header=make("header","trade-header"),heading=make("div","trade-title-wrap"),title=make("h2","trade-title","Handel · "+merchant.name);title.id="tradeTitle";
 const subtitle=make("span","trade-subtitle");heading.append(title,subtitle);
 const exit=button("Wróć do rozmowy","trade-exit",finish);header.append(heading,exit);
 const shelves=make("div","trade-shelves");
 function shelf(buy){
  const pane=make("section","trade-shelf "+(buy?"merchant-shelf":"player-shelf"));pane.dataset.tradeShelf=buy?"buy":"sell";const head=make("div","trade-shelf-head"),name=make("h3","",buy?"Towary kupca":"Twój ekwipunek"),wallet=make("span","trade-wallet");wallet.dataset.wallet=buy?"merchant":"player";head.append(name,wallet);
  const filter=make("select","trade-filter");filter.setAttribute("aria-label",buy?"Kategoria towarów kupca":"Kategoria ekwipunku");filter.append(new Option("Wszystkie kategorie","all"),...Object.entries(CATEGORIES).map(([id,label])=>new Option(label,id)));
  const grid=make("div","trade-grid");grid.dataset.side=buy?"buy":"sell";grid.setAttribute("aria-label",buy?"Towary do kupienia":"Przedmioty gracza");const empty=make("p","trade-empty");
  pane.append(head,filter,grid,empty);shelves.append(pane);filter.onchange=()=>render();return {buy,pane,wallet,filter,grid,empty};
 }
 const left=shelf(true),right=shelf(false);
 const selection=make("section","trade-selection");selection.setAttribute("aria-label","Koszyk transakcji");
 function basket(buy){const p=make("div","trade-basket");p.dataset.tradeBasket=buy?"buy":"sell";const head=make("div","trade-basket-head"),name=make("h3","",buy?"Otrzymasz":"Oddasz"),sum=make("span","trade-basket-sum");head.append(name,sum);const list=make("div","trade-basket-list");list.dataset.basket=buy?"buy":"sell";p.append(head,list);return {p,list,sum,buy};}
 const bBuy=basket(true),bSell=basket(false),checkout=make("div","trade-checkout"),balance=make("strong","trade-balance"),balanceLabel=make("span","trade-balance-label"),actions=make("div","trade-checkout-actions");
 const clear=button("Wyczyść","trade-clear",()=>{if(dead)return;cart.clear();status.textContent="Koszyk wyczyszczony.";render();});const confirm=button("Handluj","trade-confirm",transact);confirm.id="tradeConfirm";actions.append(clear,confirm);checkout.append(balanceLabel,balance,actions);selection.append(bBuy.p,checkout,bSell.p);
 const footer=make("footer","trade-footer"),status=make("p","trade-status","Ceny kolejnych sztuk zależą od podaży. Kliknij lub przeciągnij towar do koszyka.");status.id="tradeStatus";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const theft=button("Kradzież…","trade-theft",()=>{
  if(dead||!d.isConnected||!d.open||!valid())return;
  if(!stealArmed){stealArmed=true;status.textContent="Ryzykujesz utratę zaufania i rozpoznanie przez świadków. Kliknij ponownie, aby ukraść chleb.";theft.textContent="Potwierdź kradzież";return;}
  stealArmed=false;cart.clear();status.textContent=steal?.()||"Nie można ukraść chleba.";render();
 });footer.append(status,theft);d.append(header,shelves,selection,footer);document.body.appendChild(d);
 function art(id){const def=definition(id),wrap=make("span","trade-art"),src=itemIcon(def);if(src){const img=make("img");img.src=src;img.alt="";img.draggable=false;wrap.append(img);}else wrap.textContent="?";return wrap;}
 const grade=row=>QUALITY_LABELS[row.quality]||"—";
 const shortGrade=row=>({excellent:"Dosk.",masterwork:"Mistrz.",legendary:"Legend."})[row.quality]||grade(row);
 const condition=row=>Number.isFinite(row.condition)?Math.round(row.condition*10)/10+"%":"—";
 const sameQuote=(o,row)=>tradeKey(o)===tradeKey(row)&&o.price===row.price&&o.token===row.token;
 function inventoryRows(offers){return inventoryTradeGroups(state.inventory).map(g=>({...g,offer:offers.find(o=>!o.buy&&o.id===g.id)}));}
 function add(offer){if(dead||!d.isConnected||!d.open||processing||!valid())return;
  if(!offer){status.textContent="Kupiec nie skupuje tego przedmiotu lub nie spełnia on warunków sprzedaży.";return;}
  if((cart.get(tradeKey(offer))?.quantity||0)>=Math.min(offer.n,99)){status.textContent="Osiągnięto dostępną ilość towaru.";return;}
  changeTradeCart(cart,offer,1);status.textContent=(offer.buy?"Do kupienia: ":"Do sprzedaży: ")+tradeLabel(offer)+" ×"+cart.get(tradeKey(offer)).quantity+" · "+tradeDetails(offer);render();
 }
 function drawShelf(s,items){
  const previous=s.grid.scrollTop,filter=s.filter.value,active=document.activeElement?.dataset?.tradeItem;
  const rows=items.filter(r=>filter==="all"||definition(r.k)?.category===filter).sort((a,b)=>a.name.localeCompare(b.name,"pl")||a.id.localeCompare(b.id,"en"));
  s.grid.replaceChildren();let focus;
  for(const r of rows){const o=r.offer,q=o?cart.get(tradeKey(o))?.quantity||0:0,available=o?o.n-q:0,id=(s.buy?"buy:":"sell:")+r.id;
   const b=button("","trade-slot",()=>add(o));b.dataset.tradeItem=id;b.dataset.itemId=r.k;b.dataset.quality=r.quality||"";b.dataset.condition=String(r.condition??"");b.dataset.creator=r.creator||"";b.dataset.action=s.buy?"buy":"sell";b.dataset.available=String(available);b.dataset.selected=String(q);if(o&&available>0){b.dataset.itemDrag="trade-shelf";b.dataset.price=String(o.price);b.dataset.quoteToken=o.token||"";}
   b.setAttribute("aria-label",(s.buy?"Kup ":"Sprzedaj ")+r.name+"; "+tradeDetails(r)+"; "+r.n+" szt."+(o?"; pierwsza sztuka "+o.price+" monet":"; niedostępne do sprzedaży"));b.title=b.getAttribute("aria-label");b.setAttribute("aria-disabled",String(!o||available<=0));
   if(!o)b.classList.add("trade-unavailable");if(q)b.classList.add("trade-chosen");
   const visual=make("span","trade-slot-visual");visual.append(art(r.k),make("span","trade-count",String(r.n)));if(q)visual.append(make("span","trade-reserved","−"+q));
   const name=make("span","trade-item-name",r.name),quality=make("span","trade-quality",shortGrade(r)+" "+condition(r)),price=make("span","trade-price",o?o.price+" m":"—");b.append(visual,name,quality,price);s.grid.append(b);if(active===id)focus=b;
  }
  s.empty.textContent=rows.length?"":"Brak przedmiotów w tej kategorii.";s.grid.scrollTop=previous;focus?.focus({preventScroll:true});
 }
 function drawBasket(b,total,offers,prices){
  const scroll=b.list.scrollLeft;b.list.replaceChildren();b.sum.textContent=total+" m";
  for(const row of cart.values())if(row.buy===b.buy){const offer=offers.find(o=>sameQuote(o,row)),entry=make("div","trade-basket-item");entry.dataset.line=tradeKey(row);entry.dataset.itemDrag="trade-basket";entry.dataset.quality=row.quality||"";entry.title=tradeLabel(row)+" · "+tradeDetails(row);
   const details=make("div","trade-basket-label");details.append(make("span","",tradeLabel(row)),make("span","trade-basket-quality",grade(row)+" · "+condition(row)),make("strong","",(prices.get(tradeKey(row))||0)+" m"));
   const controls=make("div","trade-quantity"),minus=button("−","",()=>{changeTradeCart(cart,row,-1);render();}),qty=make("input","");qty.type="number";qty.inputMode="numeric";qty.min="1";qty.max=String(Math.min(offer?.n||row.quantity,99));qty.value=String(row.quantity);qty.setAttribute("aria-label","Liczba sztuk: "+tradeLabel(row));qty.onchange=()=>{const n=Math.max(0,Math.min(Number(qty.max),Math.floor(Number(qty.value)||0)));changeTradeCart(cart,offer||row,n-row.quantity);render();};
   const plus=button("+","",()=>{if(offer)add(offer);});plus.disabled=!offer||row.quantity>=Math.min(offer.n,99);minus.setAttribute("aria-label","Usuń jedną sztukę: "+tradeLabel(row));plus.setAttribute("aria-label","Dodaj jedną sztukę: "+tradeLabel(row));controls.append(minus,qty,plus);entry.append(art(row.k),details,controls);b.list.append(entry);
  }
  if(!b.list.children.length)b.list.append(make("span","trade-basket-placeholder","Pusto"));b.list.scrollLeft=scroll;
 }
 function render(){if(dead)return;const v=info(),offers=v.offers||[];subtitle.textContent=v.shop+(v.message?" · "+v.message:"");left.wallet.textContent=v.cash+" monet";right.wallet.textContent=v.wallet+" monet";
  drawShelf(left,offers.filter(o=>o.buy).map(o=>({...o,name:tradeLabel(o),offer:o})));drawShelf(right,inventoryRows(offers));
  const totals=pricedBasket([...cart.values()]);drawBasket(bBuy,totals.buy,offers,totals.prices);drawBasket(bSell,totals.sell,offers,totals.prices);
  balanceLabel.textContent=totals.balance>0?"Dopłacasz":totals.balance<0?"Otrzymujesz":"Bilans";balance.textContent=Math.abs(totals.balance)+" monet";balance.dataset.direction=totals.balance>0?"debit":totals.balance<0?"credit":"even";
  const solvent=totals.balance<=v.wallet&&-totals.balance<=v.cash,live=[...cart.values()].every(row=>offers.some(o=>sameQuote(o,row)&&o.n>=row.quantity));
  const stock={...v.stock};for(const row of cart.values())if(Object.hasOwn(stock,row.k))stock[row.k]+=row.buy?-row.quantity:row.quantity;
  const fits=Object.values(stock).every(n=>n>=0&&n<=99);
  confirm.disabled=processing||!cart.size||!v.allowed||!solvent||!live||!fits;clear.disabled=!cart.size;theft.hidden=!v.canSteal||typeof steal!=="function";theft.textContent=stealArmed?"Potwierdź kradzież":"Kradzież…";
  if(cart.size&&!live)status.textContent="Oferta zmieniła się. Wyczyść koszyk i wybierz towary ponownie.";else if(cart.size&&!fits)status.textContent="Brak miejsca w magazynie kupca na wszystkie wybrane towary.";else if(cart.size&&!solvent)status.textContent=totals.balance>v.wallet?"Brakuje ci monet na tę wymianę.":"Kupiec nie ma wystarczającej liczby monet.";
 }
 function transact(){if(dead||!d.isConnected||!d.open||processing||!cart.size||confirm.disabled||!valid())return;processing=true;confirm.disabled=true;const lines=[...cart.values()].map(r=>({...r}));try{const result=commit(lines);cart.clear();status.textContent=result?.message||"Transakcja niedostępna.";}catch{status.textContent="Nie można zakończyć transakcji. Sprawdź ofertę.";cart.clear();}finally{processing=false;render();}}
 // Dragging a shelf card reserves one unit; returning a basket card removes
 // that whole offer line. Only Handluj can commit the actual exchange.
 d.itemDragController=createItemDrag(d,{
  readSource(el){
   if(dead||processing||!valid())return null;
   if(el.dataset.itemDrag==="trade-shelf")return {kind:"shelf",key:el.dataset.tradeItem,side:el.dataset.action,price:Number(el.dataset.price),token:el.dataset.quoteToken};
   const row=cart.get(el.dataset.line);return row?{kind:"basket",key:el.dataset.line,side:row.buy?"buy":"sell"}:null;
  },
  readTarget(payload,el){
   if(payload.kind==="shelf"){const basket=el.closest("[data-trade-basket]");return basket?.dataset.tradeBasket===payload.side?{el:basket}:null;}
   const shelf=el.closest("[data-trade-shelf]");return shelf?.dataset.tradeShelf===payload.side?{el:shelf}:null;
  },
  onDrop(payload){
   if(dead||processing||!d.open||!valid())return;
   if(payload.kind==="shelf"){const live=info().offers.find(o=>tradeKey(o)===payload.key&&o.price===payload.price&&o.token===payload.token);
    if(live)add(live);else{status.textContent="Oferta się zmieniła. Sprawdź aktualną cenę.";render();}
   }else if(cart.delete(payload.key)){status.textContent="Przedmiot został wycofany z koszyka.";render();}
  },
  onInvalid(payload){if(!dead&&d.open)status.textContent=payload.kind==="shelf"?"Przeciągnij towar do odpowiedniego koszyka (Otrzymasz / Oddasz).":"Przeciągnij pozycję z powrotem do jej siatki towarów.";}
 });
 d.addEventListener("cancel",e=>{e.preventDefault();finish();});render();d.showModal();return d;
}
