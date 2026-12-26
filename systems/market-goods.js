// Shared merchant inventory and quote rules (M07/M18).
// "stock" remains the aggregate seen by the economy. "lots" stores the
// physical merchandise that has individual quality/provenance; the difference
// is anonymous standard stock from legacy saves and abstract production.
import {QUALITY,QUALITY_LABELS} from "../assets/catalogs/items/item-catalog.js?v=1.3.5";
import {definition,itemName,conditionMultiplier,normalizeInventory,addItems} from "./inventory.js?v=1.2.0";
export const MAX_STOCK=99;
const nsum=rows=>rows.reduce((n,r)=>n+r.quantity,0);
export const bulkQuantity=(shop,k)=>Math.max(0,(shop.stock[k]||0)-nsum((shop.lots||[]).filter(r=>r.itemId===k)));
export const itemTradable=(row,state)=>!!definition(row?.itemId)&&row.itemId!=="coins"&&!definition(row.itemId).waterCapacity&&row.legal==="legal"&&Number.isFinite(row.condition)&&row.condition>0&&row.condition<=100&&Object.hasOwn(QUALITY,row.quality)&&!row.legacy&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state?.equipment||{}).includes(row.uid);
export const coinTradable=(row,state)=>row.itemId==="coins"&&row.legal==="legal"&&row.condition===100&&row.quality==="normal"&&!row.customName&&!row.engraving&&!row.workHistory?.length&&!row.legacy&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state?.equipment||{}).includes(row.uid);
const generic=row=>row.quality==="normal"&&row.condition===100&&!row.customName&&!row.creator&&!row.engraving&&!row.workHistory?.length;
export const playerOfferId=row=>generic(row)?row.itemId:row.itemId+"@"+row.uid;
export const lotOfferId=row=>row.itemId+"@lot."+row.uid;
// Keep ordinary stacks as one familiar slot; every distinct named, crafted,
// worn or non-standard row retains an exact UID-specific offer.
export function inventoryTradeGroups(inventory){
 const groups=new Map();
 for(const r of inventory||[]){
  const id=playerOfferId(r),g=groups.get(id)||{id,k:r.itemId,name:itemName(r),quality:r.quality,condition:r.condition,creator:r.creator,origin:r.origin,engraving:r.engraving,rows:[],n:0};
  g.n+=r.quantity;g.rows.push(r);if(g.rows.length>1&&g.origin!==r.origin)g.origin=null;groups.set(id,g);
 }
 return [...groups.values()];
}
export const tradeLabel=row=>row.name||definition(row.k)?.name||row.k;
export const tradeDetails=row=>[QUALITY_LABELS[row.quality]||"—",Number.isFinite(row.condition)?Math.round(row.condition*10)/10+"%":"—",row.creator?"Twórca: "+row.creator:"",row.engraving?"Napis: "+row.engraving:"",row.origin?"Pochodzenie: "+row.origin:""].filter(Boolean).join(" · ");
export function restoreLots(raw,limits){
 const list=[],counts={};
 if(!Array.isArray(raw))return list;
 for(const row of normalizeInventory(raw.slice(0,10000))){
  if(!itemTradable(row)||!Object.hasOwn(limits,row.itemId))continue;
  const n=Math.min(row.quantity,Math.max(0,limits[row.itemId]-(counts[row.itemId]||0)));
  if(!n)continue;counts[row.itemId]=(counts[row.itemId]||0)+n;list.push({...row,quantity:n});
 }
 return list;
}
export function firstStock(shop,k){if(bulkQuantity(shop,k)>0)return {quality:"normal",condition:100};return (shop.lots||[]).find(r=>r.itemId===k)||null;}
// Exact selection for players, bulk-first for autonomous NPC consumption/transport.
// Returns only the explicit lots; the remainder is ordinary stock.
export function takeStock(shop,k,n,uid=null){
 if(!Number.isSafeInteger(n)||n<0||n>(shop.stock[k]||0))throw Error("Brak towaru w magazynie.");
 shop.lots||=[];
 const b=uid===null||uid==="bulk"?Math.min(bulkQuantity(shop,k),n):0;
 let rem=n-b;const lots=[];
 if(uid==="bulk"&&rem)throw Error("Brak zwykłego towaru.");
 const candidates=shop.lots.filter(row=>row.itemId===k&&(uid===null||row.uid===uid));
 if(nsum(candidates)<rem)throw Error("Partia towaru zmieniła się.");
 for(const row of candidates){if(!rem)break;const qty=Math.min(rem,row.quantity);lots.push({...row,quantity:qty});row.quantity-=qty;rem-=qty;}
 shop.lots=shop.lots.filter(r=>r.quantity>0);shop.stock[k]-=n;
 return {bulk:b,lots};
}
export function putStock(shop,k,{bulk=0,lots=[]},owner){
 const total=bulk+nsum(lots);
 if(!Number.isSafeInteger(total)||total<0||!Object.hasOwn(shop.stock,k)||shop.stock[k]+total>MAX_STOCK||lots.some(r=>r.itemId!==k||!itemTradable(r)))throw Error("Nieprawidłowa dostawa.");
 shop.lots||=[];addItems(shop.lots,lots.map(row=>({...row,owner:owner??row.owner})));shop.stock[k]+=total;
}
export function quoteModel(k,supply,demand,buy,row={},rate=100){
 const def=definition(k);if(!def)return null;
 return {base:def.baseValue,supply,demand,buy,quality:QUALITY[row.quality]??1,condition:conditionMultiplier(row.condition??100),rate:buy?rate:100};
}
// Each successive unit is priced against the changing local supply. This
// prevents a large sale at a scarcity price and immediate cheap repurchase.
export function unitPrice(model,offset=0){
 if(!model)return 0;
 const {base,supply,demand,buy,quality,condition,rate}=model;
 const stock=buy?supply-offset:supply+offset+1;
 if(buy&&stock<=0)return 0;
 const ratio=Math.max(.5,Math.min(3,demand/Math.max(1,stock))),value=base*quality*condition*ratio;
 return buy?Math.max(1,Math.ceil(Math.ceil(value*1.15)*rate/100)):Math.max(1,Math.floor(value*.75));
}
export const tradeIdentity=line=>line.id??line.k;
export const tradeKey=line=>(line.buy?"buy:":"sell:")+tradeIdentity(line);
// Sort independently of UI insertion order, share the marginal supply offset
// across variants of the same item on each side, and use identical math in UI/backend.
export function pricedBasket(lines){
 const offsets=new Map(),prices=new Map();let buy=0,sell=0;
 const factor=row=>(row.model?.quality??1)*(row.model?.condition??1);
 const sideItem=row=>(row.buy?"buy:":"sell:")+row.k;
 // Price lesser grades first: changing UID order cannot improve a round trip.
 const sorted=[...lines].sort((a,b)=>sideItem(a).localeCompare(sideItem(b),"en")||factor(a)-factor(b)||tradeKey(a).localeCompare(tradeKey(b),"en"));
 for(const row of sorted){
  const key=(row.buy?"buy:":"sell:")+row.k,offset=offsets.get(key)||0;
  let amount=0;
  for(let i=0;i<row.quantity;i++)amount+=row.model?unitPrice(row.model,offset+i):row.price;
  offsets.set(key,offset+row.quantity);prices.set(tradeKey(row),amount);
  if(row.buy)buy+=amount;else sell+=amount;
 }
 return {buy,sell,balance:buy-sell,prices};
}
// Exact lot fingerprint. Quantity included so an old quote cannot silently
// substitute a different row or source after an NPC transaction or reload.
const sortedValue=v=>Array.isArray(v)?v.map(sortedValue):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sortedValue(v[k])])):v;
export const quoteToken=(model,rows)=>JSON.stringify([model,rows.map(sortedValue)]);
