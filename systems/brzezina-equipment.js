import {stationAccess} from "./station-access.js?v=1.0.0";
// R2A: actual equipment use, not a grant of property ownership.
// Inn room 1 is the only commissioned lodging/deposit service in this alpha.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeInventory,addItems} from "./inventory.js?v=1.2.0";
import {restParty} from "./party-combat.js?v=1.8.30";
import {campaignMinute} from "./world-items.js?v=1.3.1";
export const GUEST_ROOM=Object.freeze({bed:"brzezina_001.b001.f1.o1",chest:"brzezina_001.b001.f1.o14",fee:2,minutes:480,accessMinutes:1440});
const BEDS=new Set(["bed_single","bed_double","bed","bedroll"]);
export const isBrzezinaObject=o=>typeof o?.id==="string"&&o.id.startsWith("brzezina_001.");
const hasStation=(o,action)=>Array.isArray(o?.stations)&&o.stations.some(s=>s.action===action&&s.capacity>0);
export const isBrzezinaStorage=o=>hasStation(o,"storage");
export const isBrzezinaBed=o=>BEDS.has(o?.type)&&hasStation(o,"sleep");
const allowedOwner=o=>["gracz","publiczny"].includes(o.owner??o.ownerId);
const fail=message=>({ok:false,put:false,message});
export function equipmentAccess(state,object,action){
 const s=stationAccess(state,object,action);
 if(!s.ok)return fail(s.message);
 const o=s.o;
 if(action==="storage"&&!isBrzezinaStorage(o)||action==="sleep"&&!isBrzezinaBed(o))return fail("Ta czynność nie jest dostępna.");
 if(allowedOwner(o))return {ok:true,put:true,message:"Masz prawo korzystać z wyposażenia."};
 // Only the authored guest-room pair. Null owner is never a public permission.
 if(action==="sleep"&&o.id===GUEST_ROOM.bed&&!o.owner&&!o.ownerId)return {ok:true,put:false,fee:GUEST_ROOM.fee,message:"Pokój gościnny: "+GUEST_ROOM.fee+" monety za nocleg (8 godz.)."};
 if(action==="storage"&&o.id===GUEST_ROOM.chest&&!o.owner&&!o.ownerId){
  const now=campaignMinute(state.clock),bed=state.objects?.[GUEST_ROOM.bed],rec=state.objects?.[o.id];
  if(now!==null&&Number.isSafeInteger(bed?.lodgingUntil)&&now<bed.lodgingUntil)return {ok:true,put:true,message:"Skrzynia gościnna: depozyt dostępny w ramach noclegu."};
  if(rec?.guestDeposit===true&&rec.lootCanonical===true&&rec.loot?.length)return {ok:true,put:false,message:"Nocleg wygasł. Możesz odebrać wcześniej zdeponowane rzeczy."};
  return fail("Skrzynia gościnna wymaga opłaconego noclegu.");
 }
 return fail("Brak przyznanego prawa dostępu do wyposażenia.");
}
export function equipmentNotice(state,o){
 if(isBrzezinaStorage(o))return equipmentAccess(state,o,"storage").message;
 if(isBrzezinaBed(o))return equipmentAccess(state,o,"sleep").message;
 return "";
}
export function sleepAtEquipment(state,object){
 const access=equipmentAccess(state,object,"sleep");if(!access.ok)return access.message;
 const now=campaignMinute(state.clock);if(now===null)return "Nieprawidłowy zegar kampanii.";
 const fee=access.fee||0,inventory=normalizeInventory(state.inventory);
 const eligible=inventory.filter(r=>r.itemId==="coins"&&r.legal!=="stolen"&&!Object.values(state.equipment||{}).includes(r.uid));
 if(eligible.reduce((n,r)=>n+r.quantity,0)<fee)return "Brakuje "+fee+" monet na nocleg.";
 // The established rest routine advances needs, the campaign clock and party time.
 const result=restParty(state,GUEST_ROOM.minutes,{restNearby:false});if(!result.ok)return result.message;
 if(fee){
  state.objects||={};const rec=state.objects[object.id]||={};
  rec.receipts||=[];let remaining=fee;
  for(const row of eligible){if(!remaining)break;const n=Math.min(remaining,row.quantity);
   addItems(rec.receipts,[{...row,quantity:n,owner:"brzezina.inn.service",origin:object.id,legal:"legal"}]);row.quantity-=n;remaining-=n;
  }
  state.inventory=inventory.filter(r=>r.quantity>0);
  rec.lodgingUntil=now+GUEST_ROOM.accessMinutes;
  return result.message+" Zapłacono "+fee+" monety. Skrzynia gościnna dostępna przez pozostały czas doby.";
 }
 return result.message;
}
