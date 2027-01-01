// Canonical permanent resident record. The original city roster owns identity,
// wallet, memories and provisions; the settlement owns the physical schedule.
import {roster} from "./brzezina-residents.js?v=1.1.0";
import {MIGRATION_TERMS,restoreMigrationAgreement} from "./migration-agreement.js?v=1.0.0";
import {restoreLots} from "../systems/market-goods.js?v=1.0.0";
import {advanceNeeds} from "../systems/vitals.js?v=1.3.4";
import {checkDeadline} from "./city-reputation.js?v=1.1.0";
import {advanceHousehold} from "./city-home.js?v=1.4.0";
import {cityNpcNeedPace} from "./city-npc-needs.js?v=1.1.0";
const point=p=>({map:p.map,x:p.x,y:p.y});
const whole=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function restoreMigrationResidence(raw,minute=null){
 const t=MIGRATION_TERMS,max=minute??Number.MAX_SAFE_INTEGER;
 if(!raw||raw.version!==1||!whole(raw.moved,0,max)||typeof raw.from!=="string"||!/^city_001\.b\d+$/.test(raw.from))return null;
 const signed=raw.moved;
 const checked=restoreMigrationAgreement({...raw,version:1,signed,expires:signed+t.duration,deposit:t.deposit,wage:t.wage},max);
 if(!checked||![0,t.wage].includes(raw.wage)||!whole(raw.cargo,0,1)||raw.cargo&&!raw.wage||!whole(raw.paidDay,0,Math.floor(max/1440)+1))return null;
 const item=roster.find(r=>r.id===raw.source).shop.delivery[1],p=raw.position;
 const position=p&&typeof p.map==="string"&&/^brzezina_001(?:\.b\d{3}\.f0)?$/.test(p.map)&&whole(p.x,0,447)&&whole(p.y,0,447)?point(p):null;
 return {version:1,home:checked.home,bed:checked.bed,host:checked.host,source:checked.source,recipient:checked.recipient,moved:raw.moved,from:raw.from,
  wage:raw.wage,cargo:raw.cargo,cargoLots:restoreLots(raw.cargoLots,{[item]:raw.cargo}),paidDay:raw.paidDay,
  expires:whole(raw.expires,raw.moved,Number.MAX_SAFE_INTEGER)?raw.expires:raw.moved+t.duration,
  lastMeal:typeof raw.lastMeal==="string"&&/^\d+\.(breakfast|lunch|supper)$/.test(raw.lastMeal)?raw.lastMeal:"",position};
}
export function residenceSave(actor){
 const r=actor.migrationResidence;if(!r)return null;
 return {...structuredClone(r),position:actor.map?.startsWith("brzezina_001")?point(actor):r.position};
}
export function migrationProfession(actor){actor.role="Dostawca";actor.profession="Dostawca w Brzezinie";actor.employerName=roster.find(r=>r.id===actor.migrationResidence.source)?.shop?.name;}
export function settledReply(actor){
 const r=actor.migrationResidence,host=roster.find(n=>n.id===r.host),job=roster.find(n=>n.id===r.source);
 return "Zamieszkałem w Brzezinie u "+host.name+". Opuściłem dom w Koronogrodzie. Pracuję przy dostawach dla: "+job.shop.name+". "+(r.paidDay?"Otrzymałem już zapłatę za wykonaną dostawę.":"Zapłatę otrzymam po dostarczeniu towaru.");
}
// Needs continue exactly once via the canonical city clock even if the village
// is not loaded. The household stocks are carried, never reset on migration.
export function advanceMigrants(actors,from,to,player=null){
 for(const a of actors){
  const r=a.migrationResidence;if(!r)continue;
  for(let t=Math.max(from,r.moved);t<to;){
   const next=Math.min(to,t+15-t%15),dt=next-t,daytime=next%1440;
   advanceNeeds(a,dt,"low");
   if((daytime<360||daytime>=1290)&&(!player?.map?.startsWith("brzezina_001")||a.sleeping)){
    a.vitals.rest=Math.min(100,a.vitals.rest+dt*.22);
    for(const [bag,store] of [["food","pantry"],["water","cistern"]]){
     const n=Math.min(5-a.home[bag],a.home[store]);a.home[bag]+=n;a.home[store]-=n;
    }
   }
   advanceHousehold(a,dt,next);checkDeadline(a,next);a.needPace=cityNpcNeedPace(a.vitals);t=next;
  }
 }
}

// Release unearned payroll once a contract expires, even with no rendered village.
export function expireMigrantPayroll(actors,market,minute){
 if(!Number.isSafeInteger(minute))return 0;let count=0;
 for(const a of actors){const r=a.migrationResidence,s=market?.shops?.[r?.source];
  if(!r?.wage||r.cargo||minute<r.expires||!whole(s?.cash,0,1000000-r.wage))continue;
  s.cash+=r.wage;r.wage=0;count++;
 }return count;
}
