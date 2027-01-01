// Permanent residence belongs to the original city identity. The village
// scheduler borrows that object, rather than constructing a second resident.
import {restoreMigrationAgreement} from "./migration-agreement.js?v=1.0.0";
import {migrationHousing,migrationWork} from "./migration-admission.js?v=1.0.0";
import {stepDay} from "./npc-day.js?v=1.2.0";
import {gameMinute,cityNpcNeedPace} from "./city-npc-needs.js?v=1.0.0";
import {advanceNeeds} from "../systems/vitals.js?v=1.3.4";
import {advanceHousehold} from "./city-home.js?v=1.4.0";
import {deliveryProspects} from "./brzezina-market.js?v=1.3.0";
import {takeStock,putStock,restoreLots} from "../systems/market-goods.js?v=1.0.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
const village="brzezina_001",same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;
const position=a=>({map:a.map,x:a.x,y:a.y});
const count=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const route=a=>roster.find(r=>r.id===a.source)?.shop.delivery;
export function restoreSettlement(raw,minute){
 const terms=restoreMigrationAgreement(raw?.terms,minute);
 if(!terms||!count(raw.since,Number.MAX_SAFE_INTEGER)||raw.since<terms.signed||raw.since>=terms.expires||minute!==null&&raw.since>minute||
   typeof raw.from!=="string"||!/^city_001\.b\d+$/.test(raw.from))return null;
 const p=raw.position;
 const pos=p&&typeof p.map==="string"&&/^brzezina_001(?:\.b\d{3}\.f0)?$/.test(p.map)&&count(p.x,447)&&count(p.y,447)?position(p):null;
 const settled={terms,since:raw.since,from:raw.from,position:pos,complete:raw.complete===true};
 if(!settled.complete&&raw.cargo){
  const [,item,,price]=route(terms),lots=restoreLots(raw.cargo.lots,{[item]:1});
  if(raw.cargo.price===price&&count(raw.cargo.bulk,1)&&raw.cargo.bulk+lots.reduce((s,n)=>s+n.quantity,0)===1)
   settled.cargo={price,bulk:raw.cargo.bulk,lots};
 }
 return settled;
}
export function settlementSave(n){return {...structuredClone(n.settlement),position:position(n)};}
export function restoreVillageResident(n,s){
 n.settlement=s;n.map=s.position?.map||village;n.x=s.position?.x??0;n.y=s.position?.y??0;n.floor=0;
 n.home.id=s.terms.home;n.home.bed=s.terms.bed;n.home.sleep=null;delete n.home.relocation;
 n.account.career.employer=null;n.account.parcel=null;n.account.labor.permit=false;
 n.profession="Kurier w Brzezinie";n.employerName=roster.find(r=>r.id===s.terms.source)?.name;
 n.activity="Mieszkaniec Brzeziny";n.path=[];n.route=[];n.started=-1;n.travel=null;
}
const available=n=>n&&!n.danger&&!n.hostile&&(n.vitals?.hp??1)>0&&Math.min(n.vitals?.hydration??100,n.vitals?.satiety??100,n.vitals?.rest??100)>=25&&n.map?.startsWith(village);
// Only the return visit following the signing trip may complete the address
// transfer. Re-evaluate the exact reserved home and delivery before releasing
// the city bed, and preserve the original wallet, supplies and skill history.
export function settleVisitor(bundle,runtime,market,n,actors,clock,doors={},external=[]){
 const a=n.migrationAgreement,at=gameMinute(clock);
 if(!a||at===null||at>=a.expires||n.settlement||n.travel?.phase!=="visiting"||n.map!==village||
   !count(n.travel.start,Number.MAX_SAFE_INTEGER)||n.travel.start<=a.signed||n.travel.start>at||at>=n.travel.due||n.family||n.work||n.account.parcel||n.account.labor.permit||
   !n.home.food||!n.home.water||!available(n)||actors.some(o=>o!==n&&o.settlement))return false;
 const home=migrationHousing(bundle,runtime,doors,external).find(h=>h.map===a.home&&h.bed===a.bed&&h.reachable);
 const job=migrationWork(bundle,runtime,market,doors).find(w=>w.source===a.source&&w.recipient===a.recipient&&w.viable);
 if(!home||!job||![a.host,a.source,a.recipient].every(id=>available(runtime.day.residents.find(p=>p.id===id))))return false;
 const old=n.home.id;
 restoreVillageResident(n,{terms:{...a},since:at,from:old,position:position(n),complete:false});
 return true;
}
function free(runtime,p,others){
 const sc=runtime.day.scenes.get(p?.map);
 if(!sc||!count(p.x,sc.width-1)||!count(p.y,sc.height-1))return false;
 const k=p.y*sc.width+p.x;
 return !sc.blocked(p.x,p.y)&&!sc.portals.has(k)&&!sc.doors.has(k)&&!sc.objects.has(k)&&!others.some(a=>same(a,p));
}
function nearSpot(runtime,p,others){
 return [[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>({map:p.map,x:p.x+x,y:p.y+y})).find(t=>free(runtime,t,others));
}
export function villageMigrants(bundle,runtime,actors,external=[]){
 if(!runtime?.day)return [];
 const out=[];
 for(const n of actors.filter(a=>a.settlement)){
  const s=n.settlement,t=s.terms,home=bundle.scenes.get(t.home),bed=home?.records.get(t.bed),station=bed?.stations?.find(a=>a.action==="sleep");
  if(!station?.approach)continue;
  const others=[...runtime.actors,...external,...out];
  if(!n.bed){
   n.bed={map:t.home,...station.approach};
   const g=bed.geometry;n.bedFurniture={...g,objectId:bed.id,stationId:station.id,map:t.home,clip:"sleep",x:g.x+g.w/2,y:g.y+g.h/2,depth:g.y+g.h+.02,direction:"south",rotation:((bed.rotation||0)-90)*Math.PI/180};
   const source=runtime.day.residents.find(a=>a.id===t.source);
   if(!source?.job||!source.errand)continue;
   const reserved=runtime.day.residents.flatMap(a=>[a.bed,a.job,a.errand,a.table,a.seat].filter(Boolean));
   n.job=nearSpot(runtime,source.job,[...others,...reserved]);n.errand=nearSpot(runtime,source.errand,[...others,...reserved]);
   if(!n.job||!n.errand){delete n.bed;continue;}
   n.seat=nearSpot(runtime,n.bed,[...others,...reserved])||n.bed;n.table=n.seat;n.breakSpot=n.bed;n.offset=0;n.outside=village;n.errandKind="delivery";n.route=[];n.wait=0;
  }
  if(!free(runtime,n,others)){
   // On a reloaded occupied tile, wait for the real position to become free.
   // Do not teleport the migrant or regenerate a second representation.
   continue;
  }
  out.push(n);
 }
 return out;
}
function pickup(n,market,minute){
 const a=n.migrationAgreement,s=n.settlement;
 if(!a||minute>=a.expires||s.cargo||s.complete)return false;
 const job=deliveryProspects(market).find(x=>x.source===a.source&&x.recipient===a.recipient&&x.quantity>0);
 if(!job)return false;
 const source=market.shops[a.source],buyer=market.shops[a.recipient];
 if(!count(buyer.cash)||buyer.cash<job.unit)return false;
 const goods=takeStock(source,job.item,1);
 buyer.cash-=job.unit;s.cargo={...goods,price:job.unit};return true;
}
function finish(n,market,minute){
 const a=n.migrationAgreement,s=n.settlement,c=s.cargo;
 if(!a||!c)return false;
 const [,item]=route(a),source=market.shops[a.source],buyer=market.shops[a.recipient];
 if(minute>=a.expires){
  if(source.stock[item]>=99||!count(buyer.cash+c.price))return false;
  putStock(source,item,c,"brzezina.market."+a.source);buyer.cash+=c.price;delete s.cargo;return true;
 }
 if(buyer.stock[item]>=99||!count(source.cash+c.price)||!count(n.account.cash+a.deposit+a.wage,10000000))return false;
 putStock(buyer,item,c,"brzezina.market."+a.recipient);source.cash+=c.price;
 n.account.cash+=a.deposit+a.wage;n.account.earned+=a.wage;n.account.jobs++;n.account.practice++;
 delete n.migrationAgreement;delete s.cargo;s.complete=true;
 return true;
}
export function stepVillageMigrants(bundle,runtime,market,actors,player,clock,now,focus,path,doors,external=[]){
 const minute=gameMinute(clock);if(minute===null||!market)return false;
 const migrants=villageMigrants(bundle,runtime,actors,[player,...external]);let changed=false;
 for(const n of migrants){
  const s=n.settlement,a=n.migrationAgreement,night=clock.hour>=21||clock.hour<6;
  const phase=s.cargo&&a?(a&&minute>=a.expires?"work":"errand"):a&&!s.complete&&!night&&minute<a.expires?"work":night?"sleep":"rest";
  const v={actors:[n],day:{...runtime.day,residents:[n]}},q={market,routines:{}};
  changed=stepDay(v,q,player,clock,now,focus,path,doors,null,[...runtime.actors,...external,...migrants.filter(o=>o!==n)],()=>phase)||changed;
  if(n.id===focus||!n.arrived||!a)continue;
  if(phase==="work"&&s.cargo&&minute>=a.expires)changed=finish(n,market,minute)||changed;
  else if(phase==="work")changed=pickup(n,market,minute)||changed;
  else if(phase==="errand")changed=finish(n,market,minute)||changed;
 }
 return changed;
}
export function advanceMigrantNeeds(actors,from,to){
 for(const n of actors.filter(a=>a.settlement)){
  for(let t=Math.max(from,n.settlement.since);t<to;){
   const next=Math.min(to,t+15-t%15),dt=next-t;
   advanceNeeds(n,dt,n.sleeping?"low":"normal");advanceHousehold(n,dt,next);
   if(n.sleeping){n.vitals.rest=Math.min(100,n.vitals.rest+dt*.28);
    for(const [bag,store] of [["food","pantry"],["water","cistern"]]){const amount=Math.min(5-n.home[bag],n.home[store]);n.home[bag]+=amount;n.home[store]-=amount;}
   }
   n.needPace=cityNpcNeedPace(n.vitals);t=next;
  }
 }
}
