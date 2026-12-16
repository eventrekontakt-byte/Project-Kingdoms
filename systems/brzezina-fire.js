// R2C: fire is a campaign-local, clock-driven state, never a renderer flag.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeInventory,addItems} from "./inventory.js?v=1.2.0";
import {campaignMinute} from "./world-items.js?v=1.3.1";
import {GUEST_ROOM} from "./brzezina-equipment.js?v=1.0.1";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const INN_FIRE=Object.freeze({id:"brzezina_001.b001.f0.o2",fuel:"wood",burnMinutes:120,warmMinutes:10,comfortGain:5,price:2,initialStock:12,maxMinutes:480});
const types=new Set(["stove","fireplace","hearth","campfire","brazier"]);
const actions=new Set(["cook","light","warm","heat","fire"]);
export const isBrzezinaFire=o=>typeof o?.id==="string"&&o.id.startsWith("brzezina_001.")&&types.has(o.type)&&o.stations?.some(s=>actions.has(s.action)&&s.capacity>0);
const fail=message=>({ok:false,message});
export function fireMinutes(state,id){
 const now=campaignMinute(state.clock),until=state.objects?.[id]?.fireUntil;
 return now===null||!Number.isSafeInteger(until)?0:Math.max(0,until-now);
}
function stock(state,id){
 const n=state.objects?.[id]?.fireStock;
 return Number.isSafeInteger(n)?Math.min(INN_FIRE.initialStock,Math.max(0,n)):INN_FIRE.initialStock;
}
export function fireAccess(state,object){
 const p=state?.player;
 if(!p||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz korzystać z paleniska.");
 const sc=mfsScene(p.map),o=sc?.records.get(object?.id);
 if(!isBrzezinaFire(o)||sc.blocked(p.x,p.y)||!o.stations.some(s=>actions.has(s.action)&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y))return fail("Podejdź do właściwego stanowiska paleniska.");
 if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<sc.width&&y<sc.height&&sc.objects.get(y*sc.width+x)?.id===o.id;}))return fail("Podejdź do paleniska.");
 const owner=o.owner??o.ownerId,now=campaignMinute(state.clock),until=state.objects?.[GUEST_ROOM.bed]?.lodgingUntil;
 const guest=o.id===INN_FIRE.id&&!owner&&now!==null&&Number.isSafeInteger(until)&&now<until;
 if(!guest&&!["gracz","publiczny"].includes(owner))return fail(o.id===INN_FIRE.id?"Piec karczmy: wymagany opłacony nocleg.":"Brak prawa korzystania z paleniska.");
 return {ok:true,guest,message:"Możesz korzystać z paleniska."};
}
export function fireNotice(state,o){
 if(!isBrzezinaFire(o))return "";
 const access=fireAccess(state,o),left=fireMinutes(state,o.id);
 return (left?"Rozpalone · pozostało "+left+" min.":"Wygaszone.")+" "+access.message+(access.guest?" Opał karczmy: "+stock(state,o.id)+" szt.":"");
}
const usable=(state,row,id)=>row.itemId===id&&row.condition>0&&row.legal!=="stolen"&&!Object.values(state.equipment||{}).includes(row.uid);
export function fireActions(state,o){
 if(!isBrzezinaFire(o)||!fireAccess(state,o).ok)return [];
 const left=fireMinutes(state,o.id),list=[];
 if(fireAccess(state,o).guest&&stock(state,o.id)>0)list.push({id:"fire_buy",label:"Kup drewno — 2 monety"});
 if(!left)list.push({id:"fire_light",label:"Rozpal — 1 drewno"});
 else{if(left+INN_FIRE.burnMinutes<=INN_FIRE.maxMinutes)list.push({id:"fire_add",label:"Dołóż drewno — 1 szt."});if(left>=INN_FIRE.warmMinutes)list.push({id:"fire_warm",label:"Ogrzej się (10 min)"});list.push({id:"fire_out",label:"Zgaś palenisko"});}
 return list;
}
export function useFire(state,object,action){
 const access=fireAccess(state,object);if(!access.ok)return access.message;
 const now=campaignMinute(state.clock),id=object.id,left=fireMinutes(state,id);
 if(now===null)return "Nieprawidłowy zegar kampanii.";
 if(action==="fire_warm"){
  if(left<INN_FIRE.warmMinutes)return "Za mało żaru, dołóż opał.";
  const v=normalizeVitals(state.player.vitals,state.player);if(v.comfort>=100)return "Komfort jest już maksymalny.";
  if(!advanceEncounterClock(state,INN_FIRE.warmMinutes,"low",INN_FIRE.warmMinutes*60))return "Nie można przesunąć zegara.";
  const after=normalizeVitals(state.player.vitals,state.player);
  if(after.hp>0)after.comfort=Math.min(100,after.comfort+INN_FIRE.comfortGain);
  state.player.vitals=after;return "Ogrzewanie: 10 minut · Komfort "+(after.hp>0?"+ "+Math.round((after.comfort-v.comfort)*10)/10:"bez zmian")+".";
 }
 if(action==="fire_out"){
  if(!left)return "Palenisko już wygasło.";
  state.objects[id].fireUntil=now;return "Wygaszono palenisko. Zużyty opał nie wraca.";
 }
 const inventory=normalizeInventory(state.inventory);
 if(action==="fire_buy"){
  if(!access.guest||stock(state,id)<1)return "Brak dostępnego opału w sprzedaży.";
  const coins=inventory.filter(r=>usable(state,r,"coins"));
  if(coins.reduce((n,r)=>n+r.quantity,0)<INN_FIRE.price)return "Brakuje 2 monet na drewno.";
  const remainingStock=stock(state,id)-1;
  state.objects||={};const rec=state.objects[id]||={};rec.fireReceipts||=[];
  let due=INN_FIRE.price;
  for(const row of coins){if(!due)break;const n=Math.min(due,row.quantity);addItems(rec.fireReceipts,[{...row,quantity:n,owner:"brzezina.inn.service",origin:id,legal:"legal"}]);row.quantity-=n;due-=n;}
  rec.fireStock=remainingStock;
  const rows=inventory.filter(r=>r.quantity>0);addItems(rows,[{itemId:INN_FIRE.fuel}],{owner:"gracz",origin:id,legal:"legal"});
  state.inventory=rows;return "Kupiono 1 drewno za 2 monety.";
 }
 if(action!=="fire_light"&&action!=="fire_add")return "Nieznana czynność.";
 if(action==="fire_light"&&left||action==="fire_add"&&!left)return "Stan paleniska się zmienił.";
 if(left+INN_FIRE.burnMinutes>INN_FIRE.maxMinutes)return "Nie można dołożyć więcej opału.";
 const wood=inventory.find(r=>usable(state,r,INN_FIRE.fuel));
 if(!wood)return "Potrzebujesz 1 szt. drewna.";
 wood.quantity--;state.inventory=inventory.filter(r=>r.quantity>0);
 state.objects||={};const rec=state.objects[id]||={};rec.fireUntil=now+left+INN_FIRE.burnMinutes;
 return action==="fire_light"?"Rozpalono palenisko na 120 minut.":"Dołożono drewno: +120 minut.";
}
// Cache the immutable list per scene; no scan of all objects each frame.
const fireIndex=new WeakMap();
export function activeFires(state,scene){
 if(!scene||!scene.id.startsWith("brzezina_001"))return [];
 if(!fireIndex.has(scene))fireIndex.set(scene,[...scene.records.values()].filter(isBrzezinaFire));
 return fireIndex.get(scene).filter(o=>fireMinutes(state,o.id)>0);
}
