import {theftPenalty,received,checkDeadline,reputation,opinion} from "./city-reputation.js?v=1.2.0";
// R8. Per-campaign memory on the resident, independent of NPC-to-NPC contacts.
import {canSupplyCityNpc,cityNpcSupplies,supplyCityNpc,gameMinute} from "./city-npc-needs.js?v=1.1.0";
import {normalizeFeeling} from "./city-relations.js?v=1.0.0";
export const PLAYER_CONTACT=Object.freeze({visitMinutes:30,gratitudeMinutes:180});
const kinds=["hydration","satiety"];
const day=m=>1+Math.floor(m/1440);
const gift=k=>k==="hydration"?"wodę":"jedzenie";
export function restorePlayerMemory(raw,now=null){
 const valid=m=>Number.isSafeInteger(m)&&m>=0&&(now==null||m<=now);
 if(!valid(raw?.lastVisit)||!Number.isInteger(raw.visits)||raw.visits<1||raw.visits>9999)return null;
 const memory={visits:raw.visits,lastVisit:raw.lastVisit,liking:0,trust:0,lastGift:null};
 for(const k of kinds){
  const item=raw[k];
  if(!valid(item?.last)||item.last>raw.lastVisit+PLAYER_CONTACT.visitMinutes-1||
     !Number.isInteger(item.count)||item.count<1||item.count>9999)continue;
  const rewarded=valid(item.rewarded)&&item.rewarded<=item.last?item.rewarded:null;
  memory[k]={last:item.last,count:item.count,rewarded};
  if(!memory.lastGift||item.last>memory[memory.lastGift].last||item.last===memory[memory.lastGift].last&&k===raw.lastGift)memory.lastGift=k;
 }
 if(kinds.some(k=>memory[k]?.rewarded!=null))Object.assign(memory,normalizeFeeling(raw));
 return memory;
}
function visit(n,minute){
 const m=n.playerMemory??={visits:1,lastVisit:minute,liking:0,trust:0,lastGift:null};
 if(minute-m.lastVisit>=PLAYER_CONTACT.visitMinutes){
  m.visits=Math.min(9999,m.visits+1);m.lastVisit=minute;
 }
 return m;
}
export function canGreet(state,n){
 return canSupplyCityNpc(state,n)&&n.vitals.hp>0&&!n.talk&&n.routine?.phase!=="perform"&&!state.cityTask&&gameMinute(state.clock)!==null;
}
export function greetResident(state,n){
 if(!canGreet(state,n))return {ok:false,message:"Podejdź bliżej i zaczekaj na wolną chwilę."};
 const minute=gameMinute(state.clock),m=visit(n,minute);
 checkDeadline(n,minute);
 const cautious=n.personality.opennessToTrust<35;
 let message;
 if(theftPenalty(n,minute))message=opinion(n,minute);
 else if(n.reputation?.deeds[0]?.kind==="broken"&&minute-n.reputation.deeds[0].at<43200)message=opinion(n,minute);
 else if(!m.lastGift&&reputation(n,minute)!==0)message=opinion(n,minute);
 else if(m.lastGift){
  const k=m.lastGift,recent=minute-m[k].last<PLAYER_CONTACT.visitMinutes;
  const thanks=recent?"Dziękuję za "+gift(k)+"!":"Pamiętam twoją pomoc. Dziękuję za "+gift(k)+"!";
  message=m.trust>=10?"Dobrze cię widzieć! Wiem, że mogę na ciebie liczyć. "+thanks:
   cautious&&m.trust<5?thanks+" Wybacz, powoli nabieram zaufania.":thanks;
 }else if(m.visits>1)message=cautious?"Znowu się widzimy. Czego potrzebujesz?":"Witaj ponownie! Jak mija dzień?";
 else message=cautious?"Nie znam cię. O co chodzi?":"Witaj! Jestem "+n.name+".";
 return {ok:true,message};
}
export function offerSupply(state,n,uid){
 const minute=gameMinute(state.clock);
 if(minute===null||state.cityTask)return {ok:false,message:"Teraz nie możesz przekazać zapasów."};
 const type=cityNpcSupplies(state,n).find(c=>c.uid===uid)?.type;
 if(!type)return {ok:false,message:"Ta porcja nie jest teraz potrzebna."};
 const before=n.vitals[type],result=supplyCityNpc(state,n,uid);
 if(!result.ok||n.vitals[type]<=before)return result;
 const m=visit(n,minute),entry=m[type]??={count:0,rewarded:null};
 entry.count=Math.min(9999,entry.count+1);entry.last=minute;m.lastGift=type;
 // A real portion is always remembered. Repeated top-ups give no extra points.
 if(before<=50&&(entry.rewarded===null||minute-entry.rewarded>=PLAYER_CONTACT.gratitudeMinutes)){
  entry.rewarded=minute;
  m.liking=Math.min(100,m.liking+(before<=25?8:4));
  m.trust=Math.min(100,m.trust+1+Math.floor(n.personality.opennessToTrust/25));
 }
 const reply=received(n,type==="hydration"?"water":"food",minute,before<=50);
 return {...result,reply:reply||"Dziękuję za "+gift(type)+"!"+(before<=25?" To dla mnie wielka pomoc.":"")};
}
export function playerMemoryView(n,dev=false){
 const m=n.playerMemory;
 if(!m)return "Jeszcze się nie znacie.";
 const rows=["Spotkania z tobą · "+m.visits];
 for(const k of kinds)if(m[k])rows.push((k==="hydration"?"Woda":"Jedzenie")+" · porcje: "+m[k].count+" · ostatnio w dniu "+day(m[k].last));
 if(dev)rows.push("Sympatia "+m.liking+" · zaufanie "+m.trust);
 return rows.join("\n");
}
