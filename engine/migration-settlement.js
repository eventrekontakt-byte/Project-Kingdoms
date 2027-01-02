// Permanent residence belongs to the original city identity. The village
// scheduler borrows that object, rather than constructing a second resident.
import {restoreMigrationAgreement,expireMigrationAgreements} from "./migration-agreement.js?v=1.0.0";
import {migrationHousing,migrationWork} from "./migration-admission.js?v=1.0.0";
import {stepDay} from "./npc-day.js?v=1.2.0";
import {gameMinute,cityNpcNeedPace} from "./city-npc-needs.js?v=1.0.0";
import {advanceNeeds} from "../systems/vitals.js?v=1.3.4";
import {checkDeadline} from "./city-reputation.js?v=1.2.0";
import {advanceHousehold} from "./city-home.js?v=1.4.0";
import {deliveryProspects} from "./brzezina-market.js?v=1.3.0";
import {takeStock,putStock,restoreLots} from "../systems/market-goods.js?v=1.0.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
import {restoreVillageEconomy,renewVillageContract,markVillageContractFinished} from "./migration-village-economy.js?v=1.0.0";
import {planVillageSupply,approachVillageSupply,finishVillageSupply} from "./migration-supply-routing.js?v=1.0.0";
const village="brzezina_001",same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;
const position=a=>({map:a.map,x:a.x,y:a.y});
const count=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const route=a=>roster.find(r=>r.id===a.source)?.shop.delivery;
export function restoreSettlement(raw,minute,legacyMinute=minute){
 const terms=restoreMigrationAgreement(raw?.terms,minute);
 if(!terms||!count(raw.since,Number.MAX_SAFE_INTEGER)||raw.since<terms.signed||raw.since>=terms.expires||minute!==null&&raw.since>minute||
   typeof raw.from!=="string"||!/^city_001\.b\d+$/.test(raw.from))return null;
 const p=raw.position;
 const pos=p&&typeof p.map==="string"&&/^brzezina_001(?:\.b\d{3}\.f[01])?$/.test(p.map)&&(!p.map.endsWith(".f1")||p.map===terms.home)&&count(p.x,447)&&count(p.y,447)?position(p):null;
 // v0.5.1.7 had city-owned needs, and did not store a separate migrant
 // cursor. Preserve the needs already processed; never invent past deliveries.
 const simMinute=count(raw.simMinute,Number.MAX_SAFE_INTEGER)&&raw.simMinute>=raw.since&&(minute===null||raw.simMinute<=minute)
   ?raw.simMinute:Math.max(raw.since,count(legacyMinute,Number.MAX_SAFE_INTEGER)&&(minute===null||legacyMinute<=minute)?legacyMinute:raw.since);
 const settled={terms,since:raw.since,from:raw.from,position:pos,complete:raw.complete===true,simMinute,...(raw.economy?{economy:restoreVillageEconomy(raw.economy,minute)}:{})};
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
 if(!home||home.owners.length!==1||home.owners[0]!==a.host||!job||![a.host,a.source,a.recipient].every(id=>available(runtime.day.residents.find(p=>p.id===id))))return false;
 const old=n.home.id;
 restoreVillageResident(n,{terms:{...a},since:at,from:old,position:position(n),complete:false,simMinute:at});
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
   // Keep the choice stable across S1/S2, saves and instantaneous
   // occupancy changes. Existing resident stations always have priority.
   const fixed=runtime.actors.filter(a=>!runtime.day.residents.some(r=>r.id===a.id));
   n.job=nearSpot(runtime,source.job,[...fixed,...out,...reserved]);n.errand=nearSpot(runtime,source.errand,[...fixed,...out,...reserved]);
   if(!n.job||!n.errand){delete n.bed;continue;}
   n.seat=nearSpot(runtime,n.bed,[...fixed,...out,...reserved])||n.bed;n.table=n.seat;n.breakSpot=n.bed;n.offset=0;n.outside=village;n.errandKind="delivery";n.route=[];n.wait=0;
   // Load only the physical position; a sleeping resident resumes sleeping
   // at the actual bed without an extra period of active needs on reload.
   const hour=Math.floor((s.simMinute??s.since)%1440/60);
   n.sleeping=same(n,n.bed)&&(hour>=21||hour<6)&&!s.cargo;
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
 delete n.migrationAgreement;delete s.cargo;s.complete=true;markVillageContractFinished(n,minute);
 return true;
}
export function stepVillageMigrants(bundle,runtime,market,actors,player,clock,now,focus,path,doors,external=[]){
 const minute=gameMinute(clock);if(minute===null||!market)return false;
 const migrants=villageMigrants(bundle,runtime,actors,[player,...external]);let changed=false;
 // A migrant uses the village cursor, even when the city has a backlog.
 const ready=new Set(actors.filter(a=>a.settlement&&syncMigrantNeeds(a,minute)));
 for(const n of migrants){
  if(!ready.has(n))continue;
  const s=n.settlement,night=clock.hour>=21||clock.hour<6;
  if(n.id!==focus&&!night)changed=renewVillageContract(n,market,minute)||changed;
  const a=n.migrationAgreement,sellers=runtime.actors;
  const supply=n.id!==focus&&!night&&!s.cargo?planVillageSupply(bundle,n,market,minute,clock,sellers,[player,...external,...migrants.filter(o=>o!==n)]):null;
  if(n.id!==focus)changed=approachVillageSupply(n,supply)||changed;
  const phase=s.cargo&&a?(minute>=a.expires?"work":"errand"):supply?"supply":a&&!s.complete&&!night&&minute<a.expires?"work":night?"sleep":"rest";
  const v={actors:[n],day:{...runtime.day,residents:[n]}},q={market,routines:{}};
  changed=stepDay(v,q,player,clock,now,focus,path,doors,null,[...runtime.actors,...external,...migrants.filter(o=>o!==n)],()=>phase)||changed;
  if(n.id===focus||!n.arrived)continue;
  if(phase==="supply"){changed=finishVillageSupply(n,supply,market,minute,clock,sellers)||changed;continue;}
  if(!a)continue;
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
   n.needPace=cityNpcNeedPace(n.vitals);checkDeadline(n,next);t=next;
  }
 }
}

// The village owns a single persisted clock for this actor. Limit every
// consumption pass, including imported saves with extreme gaps. S2 movement
// is sampled on the same quarter-hour grid as the existing village market.
const MIGRANT_NEEDS_BATCH=1440,MIGRANT_STEP_BUDGET=8;
function syncMigrantNeeds(n,minute){
 const s=n.settlement,from=s.simMinute??s.since;
 if(!count(from,Number.MAX_SAFE_INTEGER)||from>minute)return false;
 const end=Math.min(minute,from+MIGRANT_NEEDS_BATCH);
 advanceMigrantNeeds([n],from,end);s.simMinute=end;
 return end===minute;
}
const clockAt=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
const virtualPlayer={map:"away",floor:0,x:-1,y:-1};
// Receives actual chronological village scheduler slices, not wall time.
// Named actors use their existing virtual schedule positions for collision;
// their saved/visible positions remain untouched. Only migrants move here.
export function advanceVillageMigrantsAway(bundle,runtime,market,actors,from,to,doors={},rows=null,external=[],player=virtualPlayer){
 if(!runtime?.day||!market||!count(from,Number.MAX_SAFE_INTEGER)||!count(to,Number.MAX_SAFE_INTEGER)||to<=from||to-from>15)return false;
 const eligible=actors.filter(n=>n.settlement&&(n.settlement.simMinute??n.settlement.since)<to);
 if(!eligible.length)return false;
 const named=new Set(runtime.day.residents.map(a=>a.id));
 const virtual=rows?{...runtime,actors:[...runtime.actors.filter(a=>!named.has(a.id)),...rows]}:runtime;
 villageMigrants(bundle,virtual,eligible,[player,...external]);
 // Expired uncollected contracts refund before any attempted pickup.
 expireMigrationAgreements(eligible,market,to);
 const ready=eligible.filter(n=>syncMigrantNeeds(n,to));
 let changed=false;
 if(to%15===0&&ready.length){
  // Eight real graph edges at most per quarter; each uses the original
  // pathfinder/door/portal/occupancy checks. No target teleport or instant sale.
  for(const n of ready){n.started=-1;n.wait=0;n.errandStarted=null;}
  for(let i=0;i<MIGRANT_STEP_BUDGET;i++)
   changed=stepVillageMigrants(bundle,virtual,market,ready,player,clockAt(to),(i+1)*1000,null,[],doors,external)||changed;
  // Animation time is local-only. Preserve legal position and route, discard
  // virtual timestamps so rendering may resume at any performance.now().
  for(const n of ready){n.started=-1;n.wait=0;n.errandStarted=null;n.fromX=n.x;n.fromY=n.y;}
  expireMigrationAgreements(ready,market,to);
 }
 return changed;
}
