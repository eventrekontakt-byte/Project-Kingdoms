// R6: one shared conversation per pair. Only completed meetings create memories.
import {cityRoutineIndex,cityDayPhase} from "./city-npc-routine.js?v=1.0.0";
import {gameMinute} from "./city-npc-needs.js?v=1.0.0";
export const SOCIAL_RULES=Object.freeze({minutes:3,breakMinutes:30,pairMinutes:180});
const cell=(g,a)=>a.y*g.scene.width+a.x;
function available(g,a,clock){
 const v=a.vitals,k=cell(g,a);
 return !a.routine&&v.hp>0&&v.hydration>50&&v.satiety>50&&v.rest>(clock?.hour>=18?80:50)
  &&g.neighbors(k).length>=3&&!cityRoutineIndex(g).stations.some(s=>s.cell===k);
}
function adjacent(g,a,b){
 return a!==b&&a.map===b.map&&g.neighbors(cell(g,a)).includes(cell(g,b));
}
function start(a,b,remaining){
 const talk={first:a.id,second:b.id,remaining};
 for(const [self,peer] of [[a,b],[b,a]]){
  self.talk=talk;self.path=[];self.goal=null;self.goalName=null;self.blockedAttempts=0;
  self.direction=peer.x>self.x?"right":peer.x<self.x?"left":peer.y>self.y?"down":"up";
 }
}
function ready(a,b,minute){
 return a.contacts.every(c=>minute-c.minute>=(c.id===b.id?SOCIAL_RULES.pairMinutes:SOCIAL_RULES.breakMinutes));
}
export function meetNeighbors(g,actors,clock,now,near){
 const minute=gameMinute(clock);
 if(minute===null||cityDayPhase(clock)==="night")return false;
 const free=actors.filter(a=>!a.talk&&near(a)&&(a.started<0||now>=a.started+a.duration)&&available(g,a,clock));
 for(let i=0;i<free.length;i++){
  const a=free[i];
  for(let j=i+1;j<free.length;j++){
   const b=free[j];
   if(!adjacent(g,a,b)||!ready(a,b,minute)||!ready(b,a,minute))continue;
   start(a,b,SOCIAL_RULES.minutes);return true;
  }
 }
 return false;
}
function remember(a,b,minute,count){
 a.contacts=a.contacts.filter(c=>c.id!==b.id);
 a.contacts.push({id:b.id,minute,count});
}
export function advanceTalks(g,actors,elapsed,clock){
 const minute=gameMinute(clock);
 if(minute===null||!Number.isSafeInteger(elapsed)||elapsed<=0)return;
 for(const a of actors){
  const t=a.talk;if(!t||a.id!==t.first)continue;
  const b=actors.find(n=>n.id===t.second);
  if(!b||b.talk!==t){a.talk=null;continue;}
  if(available(g,a,clock)&&available(g,b,clock)&&adjacent(g,a,b)){
   if(elapsed<t.remaining){t.remaining-=elapsed;continue;}
   const count=Math.min(9999,1+(a.contacts.find(c=>c.id===b.id)?.count||0));
   remember(a,b,minute,count);remember(b,a,minute,count);
  }
  a.talk=b.talk=null;
 }
}
// One record per unordered pair, at most 276 for the 24 residents.
export function saveMeetings(actors){
 const meetings=[],talks=[];
 for(const a of actors){
  if(a.talk?.first===a.id)talks.push({...a.talk});
  for(const c of a.contacts)if(a.id<c.id)meetings.push({first:a.id,second:c.id,minute:c.minute,count:c.count});
 }
 return {meetings,talks};
}
export function restoreMeetings(g,actors,raw,accepted,clock){
 const byId=new Map(actors.map(a=>[a.id,a])),minute=gameMinute(clock);
 for(const a of actors){a.contacts=[];a.talk=null;}
 if(Array.isArray(raw?.meetings))for(const r of raw.meetings.slice(0,276)){
  const a=byId.get(r?.first),b=byId.get(r?.second);
  if(!a||!b||a===b||!Number.isSafeInteger(r.minute)||r.minute<0||minute!==null&&r.minute>minute||
   !Number.isInteger(r.count)||r.count<1||r.count>9999||a.contacts.some(c=>c.id===b.id))continue;
  remember(a,b,r.minute,r.count);remember(b,a,r.minute,r.count);
 }
 if(Array.isArray(raw?.talks))for(const t of raw.talks.slice(0,12)){
  const a=byId.get(t?.first),b=byId.get(t?.second);
  if(!a||!b||a.talk||b.talk||!accepted.has(actors.indexOf(a))||!accepted.has(actors.indexOf(b))||
   !Number.isInteger(t.remaining)||t.remaining<1||t.remaining>SOCIAL_RULES.minutes||
   !available(g,a,clock)||!available(g,b,clock)||!adjacent(g,a,b))continue;
  if(minute!==null&&(!ready(a,b,minute)||!ready(b,a,minute)))continue;
  start(a,b,t.remaining);
 }
}
export function socialView(a,actors){
 const t=a.talk,other=t&&(t.first===a.id?t.second:t.first);
 const last=a.contacts.reduce((p,c)=>!p||c.minute>p.minute?c:p,null);
 const id=other||last?.id,peer=actors.find(n=>n.id===id);
 if(!peer)return "";
 const count=a.contacts.find(c=>c.id===id)?.count||0;
 if(!t)return "Ostatnia rozmowa · "+peer.name+" · dzień "+(1+Math.floor(last.minute/1440))+" · wspólne rozmowy: "+count;
 const first=actors.find(n=>n.id===t.first),second=actors.find(n=>n.id===t.second);
 const lines=count===0?["Chyba się jeszcze nie znamy. Jestem "+first.name+".","A ja "+second.name+". Miło cię poznać!"]:
 count===1?["Pamiętasz mnie z ostatniego spotkania?","Oczywiście! Miło cię znowu widzieć."]:
 ["Znowu się spotykamy! Co u ciebie?","Dobrze. Aż miło na chwilę przystanąć."];
 return "Rozmowa · "+t.remaining+" min gry\n"+first.name+" — "+lines[0]+"\n"+second.name+" — "+lines[1];
}
