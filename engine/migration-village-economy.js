// Supplemental employment and provisioning for the one canonical settled migrant.
// Reuse the exact village market, household portions, item prices and the
// existing migration agreement format.  No resident/market ledger is duplicated.
import {MIGRATION_TERMS,restoreMigrationAgreement} from "./migration-agreement.js?v=1.0.0";
import {deliveryProspects,quote,openShop} from "./brzezina-market.js?v=1.3.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
import {takeStock,firstStock,itemTradable} from "../systems/market-goods.js?v=1.0.0";
import {consumableEffects,wellAccess,PUBLIC_WELL_ID,isBrzezinaWell} from "../systems/vitals.js?v=1.3.4";
import {gameMinute,cityNpcNeedPace} from "./city-npc-needs.js?v=1.0.0";

const DAY=1440,SLOT=15,VILLAGE="brzezina_001";
const count=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const validMinute=minute=>count(minute,Number.MAX_SAFE_INTEGER);
const day=minute=>Math.floor(minute/DAY);
const slot=minute=>Math.floor(minute/SLOT);
const living=n=>n&&!n.danger&&!n.hostile&&Number.isFinite(n.vitals?.hp)&&n.vitals.hp>0;
const available=n=>living(n)&&typeof n.map==="string"&&n.map.startsWith(VILLAGE);
const marketSeller=n=>n&&!n.danger&&!n.hostile&&(n.vitals?.hp??1)>0&&typeof n.map==="string"&&n.map.startsWith(VILLAGE);
const sameSpace=(n,o)=>n&&o&&n.map===o.map&&(n.floor??0)===(o.floor??0)&&Math.abs(n.x-o.x)+Math.abs(n.y-o.y)===1;
const residentShops=roster.filter(r=>r.home&&r.shop);
const hydrateItems=["berry-juice","blueberry-juice","mint-berry-drink"];
function settlementAt(n,minute){
 const s=n?.settlement;
 return validMinute(minute)&&validMinute(s?.since)&&s.since<=minute&&restoreMigrationAgreement(s.terms,minute)?s:null;
}
// Old saves have no economy marker. Unknown/future markers cannot suppress
// activity forever or grant a wage.  The historical lodging terms are untouched.
export function restoreVillageEconomy(raw,minute=null){
 const latest=validMinute(minute)?minute:Number.MAX_SAFE_INTEGER;
 const out={};
 if(count(raw?.contractDay,day(latest)))out.contractDay=raw.contractDay;
 if(count(raw?.supplySlot,slot(latest)))out.supplySlot=raw.supplySlot;
 return out;
}
function state(s,minute){return restoreVillageEconomy(s.economy,minute);}
function remember(s,e,mark,value){s.economy={...e,[mark]:value};}

// Daily repeat employment on the original commercial route.  This is a new
// refundable escrow (not another rent or change of address); the old settlement
// terms remain the historical record of when the immigrant obtained residence.
export function renewVillageContract(n,market,minute){
 const s=settlementAt(n,minute),t=MIGRATION_TERMS;
 if(!s||!available(n)||n.migrationAgreement||s.cargo||minute%DAY<6*60||minute%DAY>=18*60)return false;
 const e=state(s,minute),today=day(minute);
 if(today<=Math.max(day(s.since),e.contractDay??-1))return false;
 const old=s.terms,shop=market?.shops?.[old.source],wallet=n.account;
 if(!count(shop?.cash)||shop.cash<t.wage+t.shopReserve||
    !count(wallet?.cash,10000000)||wallet.cash<t.deposit+t.visitorReserve)return false;
 const job=deliveryProspects(market).find(x=>x.source===old.source&&x.recipient===old.recipient&&x.quantity>0);
 if(!job)return false;
 const agreement=restoreMigrationAgreement({...old,signed:minute,expires:minute+t.duration},minute);
 if(!agreement||!validMinute(agreement.expires))return false;
 wallet.cash-=agreement.deposit;shop.cash-=agreement.wage;
 n.migrationAgreement=agreement;s.complete=false;
 remember(s,e,"contractDay",today);
 return true;
}
// Call after physical delivery and its normal settlement; a late completion
// cannot be followed by a second contract earlier in the very same day.
export function markVillageContractFinished(n,minute){
 const s=settlementAt(n,minute);if(!s)return false;
 remember(s,state(s,minute),"contractDay",day(minute));return true;
}
function supplyState(n,minute){
 const s=settlementAt(n,minute),h=n?.home;
 if(!s||!available(n)||s.cargo||!count(h?.food,5)||!count(h?.pantry,30)||!count(h?.water,5)||!count(h?.cistern,35))return null;
 const e=state(s,minute);
 if(e.supplySlot===slot(minute))return null;
 return {s,e,h};
}
function options(n,minute){
 const q=supplyState(n,minute);
 if(!q||!Number.isFinite(n.vitals.hydration))return [];
 const thirst=n.vitals.hydration<=55&&q.h.water+q.h.cistern===0;
 const hunger=q.h.food<=1&&q.h.pantry<=2;
 return [...(thirst?hydrateItems.map(item=>({kind:"drink",item})):[]),...(hunger?[{kind:"food",item:"bread"}]:[])];
}
// Planning is read-only. Rank urgent hydration before bread, then live unit
// quotes and stable roster IDs. Use eligibleSellerIds to restrict reachability
// or recalculate the exact transaction for the seller the migrant reached.
export function villageSupplyProspect(n,market,minute,eligibleSellerIds=null){
 const want=options(n,minute),wallet=n?.account;
 if(!want.length||!count(wallet?.cash,10000000)||!count(wallet?.spent,10000000))return null;
 const offers=[];
 for(const r of residentShops){
  if(eligibleSellerIds&&!eligibleSellerIds.includes(r.id))continue;
  const shop=market?.shops?.[r.id];if(!count(shop?.cash))continue;
  for(const {item,kind} of want){
   if(!Object.hasOwn(r.shop.stock,item)||!count(shop.stock?.[item],99)||shop.stock[item]===0)continue;
   const variant=firstStock(shop,item);
   if(!variant||variant.uid&&!itemTradable(variant))continue;
   const price=quote(market,r.id,item,true,variant);
   if(!count(price)||price===0||wallet.cash<price||!count(shop.cash+price)||!count(wallet.spent+price,10000000))continue;
   offers.push({seller:r.id,item,price,kind});
  }
 }
 offers.sort((a,b)=>(a.kind==="drink"?0:1)-(b.kind==="drink"?0:1)||a.price-b.price||a.seller.localeCompare(b.seller,"en")||a.item.localeCompare(b.item,"en"));
 return offers[0]??null;
}
// Actual merchant must be on duty and adjacent at the time of trade.
// Existing bulk/lot selection and unit-price logic guarantees the same item
// leaves the real shop.  A juice is drunk now, never renamed a water portion.
export function buyVillageSupply(n,market,seller,clock){
 const minute=gameMinute(clock);
 if(!marketSeller(seller)||!sameSpace(n,seller)||!openShop(seller,clock))return false;
 const offer=villageSupplyProspect(n,market,minute,[seller.id]);
 const q=supplyState(n,minute);
 if(!offer||!q)return false;
 const {item,kind,price}=offer,shop=market.shops[seller.id],wallet=n.account;
 const gain=kind==="drink"?consumableEffects({itemId:item}).find(x=>x.stat==="hydration")?.amount:null;
 if(kind==="drink"&&!Number.isFinite(gain))return false;
 // A stale or malformed shop cannot debit cash. takeStock validates quantity
 // and selects the exact bulk or first lot used by the quote.
 takeStock(shop,item,1);
 wallet.cash-=price;wallet.spent+=price;shop.cash+=price;
 if(kind==="food")n.home.food++;
 else{n.vitals.hydration=Math.min(100,n.vitals.hydration+gain);n.needPace=cityNpcNeedPace(n.vitals);}
 remember(q.s,q.e,"supplySlot",slot(minute));return true;
}

// The commissioned public well is a separate established in-world water
// source. NPCs carry finite portions exactly as the household abstraction for
// city residents; never create water at home or claim a private well.
export function villageWaterProspect(n,bundle,minute){
 const q=supplyState(n,minute);
 if(!q||q.h.water>1||q.h.cistern>2)return null;
 const scene=bundle?.scenes?.get(VILLAGE),well=scene?.records.get(PUBLIC_WELL_ID);
 const target=well?.stations?.find(x=>x.action==="draw_water"&&x.capacity>0)?.approach;
 if(!isBrzezinaWell(well)||!target||scene.blocked(target.x,target.y))return null;
 return {map:VILLAGE,x:target.x,y:target.y,station:PUBLIC_WELL_ID};
}
export function drawVillageWater(n,minute){
 const q=supplyState(n,minute);
 if(!q||q.h.water>1||q.h.cistern>2||!wellAccess({player:{...n,floor:n.floor??0}},PUBLIC_WELL_ID).ok)return false;
 q.h.water++;remember(q.s,q.e,"supplySlot",slot(minute));return true;
}
