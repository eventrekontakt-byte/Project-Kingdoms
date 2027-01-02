// Conditional migration commitments; escrow is held by the canonical city NPC,
// not an additional market or duplicate actor. No wages are earned before work.
import {roster} from "./brzezina-residents.js?v=1.1.0";
export const MIGRATION_TERMS=Object.freeze({deposit:6,wage:3,duration:7*1440,visitorReserve:24,shopReserve:6,hostReserve:4});
// Authored free single beds in the four verified private households.
const pilotHomes=Object.freeze({
 "brzezina_001.b033.f0":{host:"smith",beds:["o2","o3"]},
 "brzezina_001.b013.f1":{host:"local1",beds:["o2"]},
 "brzezina_001.b017.f1":{host:"local9",beds:["o2"]},
 "brzezina_001.b021.f1":{host:"local7",beds:["o2"]}
});
const householdOf=map=>map?.replace(/\.f\d+$/,"");
const allowedHome=a=>Object.hasOwn(pilotHomes,a?.home)&&pilotHomes[a.home].host===a.host&&pilotHomes[a.home].beds.some(b=>a.bed===a.home+"."+b);
const routeOf=id=>roster.find(r=>r.id===id)?.shop?.delivery;
const coins=(v,max=1000000)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
export function restoreMigrationAgreement(raw,minute=null){
 const t=MIGRATION_TERMS;
 if(!raw||raw.version!==1||!allowedHome(raw)||
    !routeOf(raw.source)||routeOf(raw.source)[0]!==raw.recipient||
    raw.deposit!==t.deposit||raw.wage!==t.wage||
    !Number.isSafeInteger(raw.signed)||raw.signed<0||!Number.isSafeInteger(raw.expires)||raw.expires!==raw.signed+t.duration||
    minute!==null&&raw.signed>minute)return null;
 return {version:1,home:raw.home,bed:raw.bed,host:raw.host,source:raw.source,recipient:raw.recipient,signed:raw.signed,expires:raw.expires,deposit:t.deposit,wage:t.wage};
}
export function migrationReserved(actors,home,job){
 return actors.some(n=>{const a=n.migrationAgreement||n.settlement?.terms;return a&&(a.bed===home?.bed||home&&householdOf(a.home)===householdOf(home.map)||a.source===job?.source);});
}
// A single-owner household in this pilot can accept a lodger if resources
// permit; employers can commit only a supplemental paid slot, not the
// existing worker's job. All validation precedes both debits.
export function reserveMigrationAgreement(actor,actors,market,pair,residents,minute){
 const t=MIGRATION_TERMS,{home,job}=pair||{};
 if(!home?.reachable||!job?.viable||!Number.isSafeInteger(minute)||minute<0||
    actor.migrationAgreement||actor.settlement||actors.some(n=>n!==actor&&(n.migrationAgreement||n.settlement))||!actors.includes(actor)||actor.travel?.phase!=="visiting"||
    home.owners?.length!==1||migrationReserved(actors,home,job))return false;
 const host=residents.find(n=>n.id===home.owners[0]),employer=residents.find(n=>n.id===job.source);
 const available=n=>n&&typeof n.map==="string"&&n.map.startsWith("brzezina_001")&&!n.danger&&!n.hostile&&
   (n.vitals?.hp??1)>0&&Math.min(n.vitals?.hydration??100,n.vitals?.satiety??100,n.vitals?.rest??100)>=25;
 const householdWallet=market?.people?.[host?.id],shop=market?.shops?.[job.source],wallet=actor.account;
 if(!available(host)||!available(employer)||!available(residents.find(n=>n.id===job.recipient))||
    !coins(householdWallet?.cash)||householdWallet.cash<t.hostReserve||
    !coins(shop?.cash)||shop.cash<t.wage+t.shopReserve||
    !coins(wallet?.cash,10000000)||wallet.cash<t.deposit+t.visitorReserve||
    market.people?.[job.source]?.cargo!==0)return false;
 const agreement=restoreMigrationAgreement({version:1,home:home.map,bed:home.bed,host:host.id,source:job.source,recipient:job.recipient,signed:minute,expires:minute+t.duration,deposit:t.deposit,wage:t.wage},minute);
 if(!agreement)return false;
 wallet.cash-=t.deposit;shop.cash-=t.wage;actor.migrationAgreement=agreement;
 return true;
}
// Refund once, even if the village is not rendered. If its ledger is not
// available or a wallet cannot accept the refund yet, preserve the escrow.
export function expireMigrationAgreements(actors,market,minute){
 if(!Number.isSafeInteger(minute)||!market)return 0;
 let count=0;
 for(const actor of actors){
  const a=actor.migrationAgreement;
  if(!a||minute<a.expires||actor.settlement?.cargo)continue;
  const shop=market.shops?.[a.source],wallet=actor.account;
  if(!coins(shop?.cash)||!coins(shop.cash+a.wage)||!coins(wallet?.cash,10000000)||!coins(wallet.cash+a.deposit,10000000))continue;
  wallet.cash+=a.deposit;shop.cash+=a.wage;delete actor.migrationAgreement;count++;
 }
 return count;
}
export function migrationAgreementReply(actor){
 const a=actor?.migrationAgreement;if(!a)return null;
 const host=roster.find(r=>r.id===a.host),employer=roster.find(r=>r.id===a.source);
 return host.name+" zgodził się zarezerwować dla mnie łóżko. Uzgodniłem też z "+employer.name+" zapłatę za przyszłą dostawę. Odłożyłem "+a.deposit+" monet zwrotnej zaliczki. Najpierw muszę uporządkować swoje sprawy w Koronogrodzie.";
}
