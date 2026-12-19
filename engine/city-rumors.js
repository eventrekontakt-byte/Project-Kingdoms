// Public observations only. Hearing news never grants a reward, friendship or a personal experience.
export const RUMOR_RULES=Object.freeze({capacity:6,lifetime:2880,maxHops:3});
const reports={
 drink:"ktoś zaczerpnął wody ze studni na rynku",
 rest:"ktoś odpoczywał na ławce na rynku",
 browse:"ktoś oglądał towary przy kramie",
 hydration:"ktoś dostał od ciebie wodę",
 satiety:"ktoś dostał od ciebie jedzenie"
};
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const key=r=>r.route[0]+"/"+r.kind+"/"+r.minute;
const fresh=(r,now)=>natural(r.minute)&&r.minute<=now&&now-r.minute<=RUMOR_RULES.lifetime;
function compact(rows){
 const unique=new Map();
 for(const row of rows){
  const prior=unique.get(key(row));
  if(!prior||prior.confidence<row.confidence)unique.set(key(row),row);
 }
 return [...unique.values()].sort((a,b)=>b.minute-a.minute||b.confidence-a.confidence||key(a).localeCompare(key(b))).slice(0,RUMOR_RULES.capacity);
}
export function restoreRumors(raw,owner,ids,now){
 if(!Array.isArray(raw))return [];
 const safe=[];
 for(const r of raw.slice(0,RUMOR_RULES.capacity)){
  if(!r||!Object.hasOwn(reports,r.kind)||typeof r.kind!=="string"||!natural(r.minute)||!natural(r.heard)||r.heard<r.minute||
     r.heard-r.minute>RUMOR_RULES.lifetime||now!==null&&(r.heard>now||!fresh(r,now))||
     !Array.isArray(r.route)||!r.route.length||r.route.length>RUMOR_RULES.maxHops||
     new Set(r.route).size!==r.route.length||r.route.includes(owner)||!r.route.every(id=>ids.has(id))||
     !Number.isInteger(r.confidence)||r.confidence<1||r.confidence>100-10*r.route.length)continue;
  safe.push({kind:r.kind,minute:r.minute,heard:r.heard,route:[...r.route],confidence:r.confidence});
 }
 return compact(safe);
}
function firsthand(a){
 const facts=[];
 if(a.lastStop)facts.push({kind:a.lastStop.kind,minute:a.lastStop.minute});
 for(const kind of ["hydration","satiety"])if(a.playerMemory?.[kind])facts.push({kind,minute:a.playerMemory[kind].last});
 return facts.map(f=>({...f,route:[],confidence:100}));
}
function tell(a,b,minute){
 const relation=a.contacts.find(c=>c.id===b.id);
 if(relation?.liking<=-10)return null;
 const origins=new Map(b.rumors.map(r=>[key(r),r.confidence]));
 const trust=b.contacts.find(c=>c.id===a.id)?.trust||0;
 const loss=10+Math.round((100-trust)/10);
 const candidates=[...firsthand(a),...a.rumors].filter(r=>fresh(r,minute)&&r.route.length<RUMOR_RULES.maxHops&&!r.route.includes(b.id)&&(!r.heard||r.heard<=minute))
  .map(r=>({kind:r.kind,minute:r.minute,heard:minute,route:[...r.route,a.id],confidence:r.confidence-loss}))
  .filter(r=>r.confidence>(origins.get(key(r))||0));
 return compact(candidates)[0];
}
export function exchangeRumors(a,b,minute){
 // Snapshot both directions before either participant learns anything.
 const ab=tell(a,b,minute),ba=tell(b,a,minute);
 if(ab)b.rumors=compact([...b.rumors,ab]);
 if(ba)a.rumors=compact([...a.rumors,ba]);
}
export function heardNews(n,actors,now,reveal){
 const r=n.rumors.find(x=>fresh(x,now)&&x.heard<=now);
 if(!r)return {ok:true,message:"Nie dotarły do mnie żadne świeże wieści."};
 const sender=actors.find(a=>a.id===r.route.at(-1)),origin=actors.find(a=>a.id===r.route[0]);
 const age=Math.floor(now/1440)-Math.floor(r.minute/1440);
 const when=age===0?"dziś":age===1?"wczoraj":"dwa dni temu";
 const source=reveal&&sender&&origin?" Wiadomość przekazuje "+sender.name+"."+(origin!==sender?" Pierwsze źródło to "+origin.name+".":""):"";
 const hint=r.route.length===1?"Wiem to od osoby, której to dotyczy.":"To wiadomość przekazywana przez kilka osób.";
 return {ok:true,message:"Podobno "+when+" "+reports[r.kind]+". "+hint+source,
  minute:r.minute,hearsay:true,confidence:r.confidence,hops:r.route.length,...(reveal?{sourceId:sender?.id,originId:origin?.id}:{})};
}
