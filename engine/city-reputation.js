// R17: keep firsthand experiences separate from local testimony.
const day=1440,life=30*day;
const effects={aid:2,kept:4,broken:-6,late:-1};
const item=k=>k==="water"?"wodę":"jedzenie";
const bag=k=>k==="water"||k==="food";
const validTime=(t,now)=>Number.isSafeInteger(t)&&t>=0&&(now==null||t<=now);
const event=(e,now)=>validTime(e?.at,now)&&bag(e.bag)&&Object.hasOwn(effects,e.kind)&&typeof e.kind==="string";
const fields=e=>({at:e.at,kind:e.kind,bag:e.bag});
export function restoreReputation(raw,id,ids,now){
 const r={pledge:null,deeds:[],reports:[]},p=raw?.pledge;
 if(validTime(p?.at,now)&&bag(p.bag)&&Number.isSafeInteger(p.at+120))r.pledge={at:p.at,bag:p.bag};
 if(Array.isArray(raw?.deeds))for(const e of raw.deeds.slice(0,12)){
  if(event(e,now)&&!r.deeds.some(d=>d.at===e.at&&d.bag===e.bag))r.deeds.push(fields(e));
 }
 if(Array.isArray(raw?.reports))for(const e of raw.reports.slice(0,24)){
  if(!event(e,now)||!ids.has(e.source)||e.source===id||!validTime(e.heard,now)||e.heard<e.at||
    e.heard-e.at>=7*day||r.reports.some(t=>t.source===e.source))continue;
  r.reports.push({...fields(e),source:e.source,heard:e.heard});
 }
 if(Array.isArray(raw?.thefts))for(const e of raw.thefts.slice(0,32)){
  if(!validTime(e?.at,now)||!validTime(e.heard,now)||e.heard<e.at||e.heard-e.at>=7*day||
    !ids.has(e.source)||!ids.has(e.victim)||e.source===id&&e.heard!==e.at||
    e.victim===id&&e.source!==id||r.thefts?.some(t=>t.victim===e.victim))continue;
  (r.thefts??=[]).push({at:e.at,victim:e.victim,source:e.source,heard:e.heard});
 }
 return r;
}
function record(r,e){
 r.deeds=[e,...r.deeds.filter(d=>d.at!==e.at||d.bag!==e.bag)].slice(0,12);
}
// Urban households use their pantry. Residents without a pantry ask for personal needs.
function reserve(n,k){
 if(n.home)return n.home[k];
 const value=n.vitals?.[k==="water"?"hydration":"satiety"];
 return Number.isFinite(value)?value/25:4;
}
export function checkDeadline(n,now){
 const r=n.reputation,p=r?.pledge;
 if(!p||now==null)return;
 if(now>p.at+120){
  record(r,{at:p.at+120,kind:"broken",bag:p.bag});r.pledge=null;
 }else if(reserve(n,p.bag)>=(n.home?5:4))r.pledge=null;
}
export function pledgeOption(n,now){
 const r=n.reputation;
 if(!r||!n.playerMemory||now==null||theftPenalty(n,now)>=6||r.pledge||r.deeds.some(d=>d.kind!=="aid"&&now-d.at<day))return null;
 const choices=["water","food"].filter(k=>reserve(n,k)<=2).sort((a,b)=>reserve(n,a)-reserve(n,b));
 return choices[0]||null;
}
export function promiseLabel(n,now){
 const p=n.reputation?.pledge;
 if(p)return "Obiecana pomoc · "+item(p.bag)+" · pozostało "+Math.max(0,p.at+120-now)+" min gry";
 const choice=pledgeOption(n,now);
 return choice?"Obiecuję przynieść "+item(choice)+" w ciągu 2 godzin gry":"";
}
export function promise(n,now,choice){
 if(!choice||choice!==pledgeOption(n,now))return null;
 n.reputation.pledge={bag:choice,at:now};
 return "Liczę na ciebie. Zaczekam dwie godziny.";
}
export function received(n,key,now,meaningful=false){
 const r=n.reputation;if(!r||now==null)return "";
 // Call after the transfer. Completing a promise takes precedence over a full bag.
 if(r.pledge?.bag===key&&now>=r.pledge.at&&now<=r.pledge.at+120){
  record(r,{at:now,bag:key,kind:"kept"});r.pledge=null;
  return "Dziękuję za dotrzymanie słowa.";
 }
 checkDeadline(n,now);
 const last=r.deeds.find(e=>e.bag===key);
 if(last?.kind==="broken"&&now>=last.at&&now-last.at<=day){
  record(r,{at:now,bag:key,kind:"late"});
  return "Dziękuję. Szkoda, że dopiero teraz.";
 }
 if(meaningful&&(!last||now-last.at>=day))record(r,{at:now,bag:key,kind:"aid"});
 return "";
}
function tell(source,target,now){
 const r=target.reputation;
 if(!r||!source.reputation||source===target)return;
 const contact=target.contacts?.find(c=>c.id===source.id);
 if(target.family?.kin.some(k=>k.id===source.id)||contact?.trust>=5&&contact.liking>=0){
  const crime=source.reputation.thefts?.find(t=>t.source===source.id&&t.at<=now&&now-t.at<7*day&&
   t.victim!==target.id&&!r.thefts?.some(d=>d.victim===t.victim&&(d.at>=t.at||d.source===target.id&&now-d.at<life)));
  if(crime)r.thefts=[{...crime,heard:now},...(r.thefts||[]).filter(t=>t.victim!==crime.victim)];
 }
 const e=source.reputation.deeds.find(d=>d.at<=now&&now-d.at<7*day);
 if(!e)return;
 const known=r.reports.find(t=>t.source===source.id);
 if(known&&known.at>=e.at)return;
 r.reports=[{...e,source:source.id,heard:now},...r.reports.filter(t=>t.source!==source.id)].slice(0,24);
}
export function exchangeAccounts(a,b,now){
 tell(a,b,now);tell(b,a,now);
}
export function theftPenalty(n,now){
 let penalty=0;
 for(const t of n.reputation?.thefts||[]){
  const direct=t.source===n.id;
  if(now<t.heard||now-t.at>=(direct?life:7*day))continue;
  penalty=Math.max(penalty,t.victim===n.id?10:direct?6:2);
 }
 return penalty;
}
export function reputation(n,now){
 const r=n.reputation;if(!r||now==null)return 0;
 let score=0-theftPenalty(n,now);
 const seen=new Set();
 for(const d of r.deeds){
  const age=now-d.at;
  if(age<0||age>=life||seen.has(d.bag))continue;
  seen.add(d.bag);
  score+=effects[d.kind]*(age<7*day?1:0.5);
 }
 for(const t of r.reports){
  if(now<t.heard||now-t.at>=7*day)continue;
  const kin=n.family?.kin.some(k=>k.id===t.source);
  const c=n.contacts?.find(c=>c.id===t.source);
  if(!kin&&(!c||c.liking<0||c.trust<5))continue;
  score+=Math.sign(effects[t.kind])*(kin?2:1);
 }
 return Math.max(-10,Math.min(10,score));
}
export function opinion(n,now){
 const score=reputation(n,now),penalty=theftPenalty(n,now);
 if(penalty===10)return "Nie zapomnę tej kradzieży. To był mój chleb.";
 if(penalty===6)return "Wiem, kto ukradł chleb. To ty.";
 if(penalty===2)return "Podobno zabierasz ludziom chleb. Mam nadzieję, że to tylko pogłoska.";
 const last=n.reputation?.deeds.find(d=>d.at<=now&&now-d.at<life);
 if(last?.kind==="broken")return "Wciąż pamiętam obietnicę. Obiecujesz "+item(last.bag)+", a potem nie przychodzisz.";
 if(last?.kind==="late")return "Pomoc przyszła za późno, ale doceniam, że jednak dotarła.";
 if(last?.kind==="kept")return "Pamiętam, że potrafisz dotrzymać słowa.";
 if(last)return "Pamiętam twoją pomoc. Dziękuję za "+item(last.bag)+".";
 if(score>0)return "Dotarły do mnie dobre wieści o twojej pomocy. Dobrze, że jesteś.";
 if(score<0)return "Podobno nie zawsze dotrzymujesz słowa. Wolę zachować ostrożność.";
 return "Jeszcze za mało o tobie wiem.";
}
export function promiseList(actors,now){
 if(now==null)return [];
 return actors.filter(n=>n.reputation?.pledge&&n.reputation.pledge.at<=now&&now<=n.reputation.pledge.at+120)
  .sort((a,b)=>a.reputation.pledge.at-b.reputation.pledge.at)
  .map(n=>{
   const p=n.reputation.pledge,due=p.at+120;
   return n.name+" · "+(p.bag==="water"?"woda":"jedzenie")+" · dzień "+(1+Math.floor(due/day))+", "+
    String(Math.floor(due/60)%24).padStart(2,"0")+":"+String(due%60).padStart(2,"0");
  });
}
