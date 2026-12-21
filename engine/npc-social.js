import {SOCIAL_RULES,pairReady,completeMeeting,saveMeetings,restoreMeetings,socialView} from "./city-social.js?v=1.7.0";
import {restoreRumors,heardNews,RUMOR_RULES} from "./city-rumors.js?v=1.0.0";
import {reputation,checkDeadline,pledgeOption,promiseLabel,promise,opinion} from "./city-reputation.js?v=1.2.0";
import {canGreet} from "./city-player.js?v=1.3.0";
import {gameMinute} from "./city-npc-needs.js?v=1.1.0";

const nearby=(a,b)=>a.map===b.map&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
const awake=a=>a.vitals?.hp>0&&!a.sleeping&&!a.waiting;
const key=(map,x,y)=>map+":"+x+","+y;
function release(a,b){a.talk=null;if(b)b.talk=null;}
export function createMeetings(actors,raw,clock){
 const byId=new Map(actors.map(a=>[a.id,a])),ids=new Set(byId.keys()),minute=gameMinute(clock);
 restoreMeetings(null,actors,{meetings:raw?.meetings},new Set(),clock);
 for(const a of actors){
  a.rumors=restoreRumors(raw?.news?.[a.id],a.id,ids,minute);
  if(a.familyId)a.family={kin:actors.filter(b=>a!==b&&a.familyId===b.familyId).map(b=>({id:b.id,name:b.name}))};
 }
 if(Array.isArray(raw?.talks))for(const t of raw.talks.slice(0,actors.length>>1)){
  const a=byId.get(t?.first),b=byId.get(t?.second);
  if(!a||!b||a.talk||b.talk||!awake(a)||!awake(b)||!nearby(a,b)||!pairReady(a,b,minute)||
    !Number.isInteger(t.remaining)||t.remaining<1||t.remaining>SOCIAL_RULES.minutes)continue;
  a.talk=b.talk={first:a.id,second:b.id,remaining:t.remaining};
 }
 function interrupt(a){
  const t=a?.talk;
  if(t&&byId.get(a.id)===a)release(a,byId.get(a.id===t.first?t.second:t.first));
 }
 function tick(clock,elapsed,focus){
  const now=gameMinute(clock);
  if(now===null)return;
  interrupt(byId.get(focus));
  if(!elapsed)return;
  const occupied=new Map();
  for(const a of actors){
   checkDeadline(a,now);
   if(a.rumors.length)a.rumors=a.rumors.filter(r=>now-r.minute<=RUMOR_RULES.lifetime);
   const t=a.talk;
   if(!t||t.first!==a.id)continue;
   const b=byId.get(t.second);
   if(elapsed!==1||!awake(a)||!awake(b)||!nearby(a,b)){release(a,b);continue;}
   if(--t.remaining>0)continue;
   completeMeeting(a,b,now);release(a,b);
  }
  // Do not infer meetings while skipping time. One conversation per person.
  if(elapsed!==1)return;
  for(const a of actors){
   // Residents now walk home at lunch rather than linger artificially next
   // to their jobs. A brief greeting on an actual street encounter preserves
   // social life without stopping traffic inside narrow rooms or on errands.
   const traveling=!!a.route?.length||a.activity?.startsWith("w drodze");
   if(a.talk||a.id===focus||!awake(a)||["errand","sleep"].includes(a.phase)||traveling&&a.map!==a.outside)continue;
   for(const [x,y] of [[a.x-1,a.y],[a.x+1,a.y],[a.x,a.y-1],[a.x,a.y+1]]){
    const b=occupied.get(key(a.map,x,y));
    if(!b||b.talk||!pairReady(a,b,now))continue;
    a.talk=b.talk={first:b.id,second:a.id,remaining:SOCIAL_RULES.minutes};break;
   }
   occupied.set(key(a.map,a.x,a.y),a);
  }
 }
 return {tick,interrupt,save:()=>({...saveMeetings(actors),news:Object.fromEntries(actors.filter(a=>a.rumors.length).map(a=>[a.id,a.rumors]))})};
}
export function conversation(world,state,a,action){
 if(!world.canContact(state)||!world.adjacent(state).includes(a)||!awake(a)||!canGreet(state,a))return "Rozmowa niedostępna.";
 const now=gameMinute(state.clock);checkDeadline(a,now);
 if(action==="news")return heardNews(a,world.actors(state),now,false).message;
 if(action==="opinion")return opinion(a,now);
 return promise(a,now,action)||"Ta prośba nie jest już aktualna.";
}
export function conversationPanel(world,state,a,panel,make,button,callback){
 if(!a.reputation||!a.contacts||!a.rumors)return;
 const now=gameMinute(state.clock);
 checkDeadline(a,now);
 const text=socialView(a,world.actors(state));
 if(text)panel.append(make("p",text));
 if(a.family?.kin?.length)panel.append(make("p","Rodzina · "+a.family.kin.map(k=>k.name||world.actors(state).find(n=>n.id===k.id)?.name).filter(Boolean).join(", ")));
 const what=pledgeOption(a,now),label=promiseLabel(a,now);
 if(what)panel.append(button(label,()=>callback(what)));
 else if(label)panel.append(make("p",label));
 panel.append(button("Co słychać w okolicy?",()=>callback("news")),button("Co o mnie myślisz?",()=>callback("opinion")));
}
export function terms(a,clock){
 const minute=gameMinute(clock);
 if(!a.reputation||minute===null)return {rate:100,label:""};
 const score=reputation(a,minute);
 if(score<=-6)return {rate:0,label:"Odmawiam handlu. Musisz odzyskać moje zaufanie."};
 if(score<0)return {rate:110,label:"Nieufność · ceny zakupu wyższe o 10%"};
 if(score>=4)return {rate:90,label:"Zaufanie · rabat 10% przy zakupie"};
 if(score>=2)return {rate:95,label:"Życzliwość · rabat 5% przy zakupie"};
 return {rate:100,label:""};
}
