import {exchangeAccounts} from "./city-reputation.js?v=1.1.0";
import {bond,settle,validGift} from "./city-bonds.js?v=1.0.0";
import {exchangeRumors,RUMOR_RULES} from "./city-rumors.js?v=1.0.0";
import {normalizeFeeling,preference,reaction} from "./city-relations.js?v=1.0.0";
// R6: one shared conversation per pair. Only completed meetings create memories.
import {cityRoutineIndex,cityDayPhase,chooseCityRoutine} from "./city-npc-routine.js?v=1.2.0";
import {gameMinute} from "./city-npc-needs.js?v=1.0.0";
export const SOCIAL_RULES=Object.freeze({minutes:3,breakMinutes:30,pairMinutes:180,avoidMinutes:720});
const cell=(g,a)=>a.y*g.scene.width+a.x;
const requests={hydration:"Gdzie znajdę wodę?",satiety:"Wiesz, gdzie można dostać coś do jedzenia?",rest:"Gdzie można na chwilę usiąść?"};
function urgent(a){
 return Object.keys(requests).filter(k=>a.vitals[k]<=50).sort((x,y)=>a.vitals[x]-a.vitals[y])[0];
}
function available(g,a,clock,brief=false){
 const v=a.vitals,k=cell(g,a);
 return !a.routine&&v.hp>0&&(brief||v.hydration>50&&v.satiety>50&&v.rest>(clock?.hour>=18?80:50))
  &&g.neighbors(k).length>=3&&!cityRoutineIndex(g).stations.some(s=>s.cell===k);
}
function adjacent(g,a,b){
 return a!==b&&a.map===b.map&&g.neighbors(cell(g,a)).includes(cell(g,b));
}
function start(a,b,remaining,request=null){
 const talk={first:a.id,second:b.id,remaining};if(request)talk.request=request;
 for(const [self,peer] of [[a,b],[b,a]]){
  self.talk=talk;self.path=[];self.goal=null;self.goalName=null;self.blockedAttempts=0;
  self.direction=peer.x>self.x?"right":peer.x<self.x?"left":peer.y>self.y?"down":"up";
 }
}
function ready(a,b,minute){
 return a.contacts.every(c=>minute-c.minute>=(c.id===b.id?(c.liking<=-10?SOCIAL_RULES.avoidMinutes:SOCIAL_RULES.pairMinutes):SOCIAL_RULES.breakMinutes));
}
export function meetNeighbors(g,actors,clock,now,near,occupied=new Set(actors.map(a=>cell(g,a)))){
 const minute=gameMinute(clock);
 if(minute===null||cityDayPhase(clock)==="night")return false;
 const free=actors.filter(a=>!a.talk&&near(a)&&(a.started<0||now>=a.started+a.duration)&&available(g,a,clock,Boolean(urgent(a))));
 let best=null;
 for(let i=0;i<free.length;i++){
  const a=free[i];
  for(let j=i+1;j<free.length;j++){
   const b=free[j];
   if(!adjacent(g,a,b)||!ready(a,b,minute)||!ready(b,a,minute))continue;
   const request=urgent(a)||urgent(b);
   if(request&&[a,b].some(n=>{
    const goal=chooseCityRoutine(g,n,actors,clock,occupied);
    return urgent(n)&&(goal?.kind==="drink"||goal?.kind==="rest");
   }))continue;
   const score=preference(a,b)+preference(b,a)+(bond(a,b)==="friend"?12:0);
   if(!best||score>best.score)best=request&&!urgent(a)?{a:b,b:a,score,request}:{a,b,score,request};
  }
 }
 if(!best)return false;
 start(best.a,best.b,best.request?1:SOCIAL_RULES.minutes,best.request);return true;
}
function remember(a,b,minute,count,feeling,gift){
 a.contacts=a.contacts.filter(c=>c.id!==b.id);
 a.contacts.push({id:b.id,minute,count,...normalizeFeeling(feeling),...(gift?{gift}:{})});
}
export function pairReady(a,b,minute){
 return ready(a,b,minute)&&ready(b,a,minute);
}
export function completeMeeting(a,b,finished,request=null){
   const count=Math.min(9999,1+(a.contacts.find(c=>c.id===b.id)?.count||0));
   const ab=request?normalizeFeeling(a.contacts.find(c=>c.id===b.id)):reaction(a,b);
   const ba=request?normalizeFeeling(b.contacts.find(c=>c.id===a.id)):reaction(b,a);
   exchangeRumors(a,b,finished);exchangeAccounts(a,b,finished);
   const gift=settle(a,b,finished,request,ab,ba);
   remember(a,b,finished,count,ab,gift);remember(b,a,finished,count,ba,gift);
}
export function advanceTalks(g,actors,elapsed,clock){
 const minute=gameMinute(clock);
 if(minute===null||!Number.isSafeInteger(elapsed)||elapsed<=0)return;
 for(const a of actors){

  const t=a.talk;if(!t||a.id!==t.first)continue;
  const b=actors.find(n=>n.id===t.second);
  if(!b||b.talk!==t){a.talk=null;continue;}
  if(available(g,a,clock,t.request)&&available(g,b,clock,t.request)&&adjacent(g,a,b)&&(!t.request||a.vitals[t.request]<=50)){
   if(elapsed<t.remaining){t.remaining-=elapsed;continue;}
   completeMeeting(a,b,Math.max(0,minute-(elapsed-t.remaining)),t.request);
  }
  a.talk=b.talk=null;
 }
 for(const a of actors)if(a.rumors.length)a.rumors=a.rumors.filter(r=>minute-r.minute<=RUMOR_RULES.lifetime);
}
// One record per unordered pair, at most 276 for the 24 residents.
export function saveMeetings(actors){
 const meetings=[],talks=[];
 for(const a of actors){
  if(a.talk?.first===a.id)talks.push({...a.talk});
  for(const c of a.contacts)if(a.id<c.id){
   const reverse=actors.find(n=>n.id===c.id)?.contacts.find(r=>r.id===a.id);
   meetings.push({first:a.id,second:c.id,minute:c.minute,count:c.count,
    ...(c.gift?{gift:{...c.gift}}:{}),firstToSecond:normalizeFeeling(c),secondToFirst:normalizeFeeling(reverse)});
  }
 }
 return {meetings,talks};
}
export function restoreMeetings(g,actors,raw,accepted,clock){
 const byId=new Map(actors.map(a=>[a.id,a])),minute=gameMinute(clock);
 for(const a of actors){a.contacts=[];a.talk=null;}
 if(Array.isArray(raw?.meetings))for(const r of raw.meetings.slice(0,actors.length*(actors.length-1)/2)){
  const a=byId.get(r?.first),b=byId.get(r?.second);
  if(!a||!b||a===b||!Number.isSafeInteger(r.minute)||r.minute<0||minute!==null&&r.minute>minute||
   !Number.isInteger(r.count)||r.count<1||r.count>9999||a.contacts.some(c=>c.id===b.id))continue;
  const gift=validGift(r.gift,a,b,r.minute);
  remember(a,b,r.minute,r.count,r.firstToSecond,gift);remember(b,a,r.minute,r.count,r.secondToFirst,gift);
 }
 if(Array.isArray(raw?.talks))for(const t of raw.talks.slice(0,12)){
  const a=byId.get(t?.first),b=byId.get(t?.second);
  if(!a||!b||a.talk||b.talk||!accepted.has(actors.indexOf(a))||!accepted.has(actors.indexOf(b))||
   !Number.isInteger(t.remaining)||t.remaining<1||t.remaining>SOCIAL_RULES.minutes||
   (t.request!==undefined&&(typeof t.request!=="string"||!Object.hasOwn(requests,t.request)||t.remaining!==1||a.vitals[t.request]>50))||
   !available(g,a,clock,t.request)||!available(g,b,clock,t.request)||!adjacent(g,a,b))continue;
  if(minute!==null&&(!ready(a,b,minute)||!ready(b,a,minute)))continue;
  start(a,b,t.remaining,t.request);
 }
}
export function socialView(a,actors){
 const t=a.talk,other=t&&(t.first===a.id?t.second:t.first);
 const last=a.contacts.reduce((p,c)=>!p||c.minute>p.minute?c:p,null);
 const id=other||last?.id,peer=actors.find(n=>n.id===id);
 if(!peer)return "";
 const count=a.contacts.find(c=>c.id===id)?.count||0;
 if(!t){
  const tie=bond(a,peer),gift=last.gift;
  const label=tie==="friend"?" · przyjaźń":tie==="conflict"?" · konflikt":"";
  const log=gift?"\nOstatnia pomoc · "+(gift.from===a.id?a.name+" → "+peer.name:peer.name+" → "+a.name)+" · "+(gift.item==="food"?"chleb":"woda")+" · dzień "+(1+Math.floor(gift.minute/1440)):"";
  return "Ostatnia rozmowa · "+peer.name+" · dzień "+(1+Math.floor(last.minute/1440))+" · wspólne rozmowy: "+count+label+log;
 }
 const first=actors.find(n=>n.id===t.first),second=actors.find(n=>n.id===t.second);
 const ab=first.contacts.find(c=>c.id===second.id),ba=second.contacts.find(c=>c.id===first.id);
 if(t.request){
  const known=second.lastStop?.kind;
  if(t.request!=="rest"&&first.home?.[t.request==="satiety"?"food":"water"]===0)
   return "Prośba o pomoc · 1 min gry\n"+first.name+" — "+(t.request==="satiety"?"Masz kawałek chleba?":"Podzielisz się wodą?");
  const reply=t.request==="hydration"&&known==="drink"?"Na rynku jest studnia.":t.request==="rest"&&known==="rest"?"Na rynku stoi ławka.":
   t.request==="satiety"&&known==="browse"?"Na rynku są kramy, ale nie wiem, co dziś sprzedają.":"Niestety, nie wiem.";
  return "Prośba o pomoc · 1 min gry\n"+first.name+" — "+requests[t.request]+"\n"+second.name+" — "+reply;
 }
 const tie=bond(first,second);
 if(tie==="friend"&&Math.min(ab.trust,ba.trust)>=15)return "Rozmowa przyjaciół\n"+first.name+" — Mogę ci się zwierzyć?\n"+second.name+" — Jasne. To zostanie między nami.";
 if(tie==="friend")return "Rozmowa przyjaciół\n"+first.name+" — Jak się trzymasz?\n"+second.name+" — Dobrze, że pytasz. Chodź, porozmawiajmy.";
 if(tie==="conflict")return "Trudna rozmowa\n"+first.name+" — Ostatnio trudno nam się dogadać.\n"+second.name+" — Porozmawiajmy spokojnie.";
 const lines=ab?.liking<=-10?["Nie mam dziś ochoty na długą rozmowę.","Rozumiem. Do widzenia."]:
 ba?.liking<=-10?["Masz chwilę?","Wolę już iść. Żegnaj."]:
 Math.min(ab?.trust??0,ba?.trust??0)>=15?["Dobrze, że cię widzę. Mogę ci się zwierzyć?","Oczywiście. To zostanie między nami."]:
 Math.min(ab?.liking??0,ba?.liking??0)>=10?["Miło cię spotkać! Jak mija dzień?","Teraz już znacznie lepiej!"]:
 count===0?["Chyba się jeszcze nie znamy. Jestem "+first.name+".","A ja "+second.name+". Miło cię poznać!"]:
 count===1?["Pamiętasz mnie z ostatniego spotkania?","Oczywiście! Miło cię znowu widzieć."]:
 ["Znowu się spotykamy! Co u ciebie?","Dobrze. Aż miło na chwilę przystanąć."];
 return "Rozmowa · "+t.remaining+" min gry\n"+first.name+" — "+lines[0]+"\n"+second.name+" — "+lines[1];
}
