// Day contracts. A permit reserves payroll, not a particular load or station.
export function laborRecord(raw,day){
 const valid=x=>Number.isSafeInteger(x)&&x>=0&&x<=(day??10000000);
 const applied=valid(raw?.applied)?raw.applied:0;
 const closed=valid(raw?.closed)&&raw.closed<=applied?raw.closed:0;
 const missed=Number.isSafeInteger(raw?.missed)&&raw.missed>=0&&raw.missed<=closed?raw.missed:0;
 return {applied,closed,missed,permit:applied>closed&&raw?.permit===true};
}
export function closeShift(a){
 const r=a.labor;
 if(!r||r.closed>=r.applied)return;
 r.closed=r.applied;r.permit=false;
 r.missed=a.paid===r.applied?0:r.missed+1;
}
const recent=new WeakMap();
export function hire(actors,clock,minute,basePay,specialty){
 if(minute===null||!actors.length)return;
 const {day,hour}=clock,cash=actors[0].market.cash;
 const last=recent.get(actors);
 if(last?.market===actors[0].market&&last.minute===minute&&last.cash===cash&&last.count===actors.length)return;
 recent.set(actors,{minute,cash,count:actors.length,market:actors[0].market});
 const candidates=[];
 for(const n of actors){
  const a=n.account,r=a.labor;
  if(r.applied<day||hour>=18)closeShift(a);
  if(n.travel?.phase||n.travel?.excusedDay===day||hour<8||hour>=18||a.paid>=day||!n.home.nights)continue;
  const contract=a.parcel?.day===day;
  const ready=!n.home.sleep&&!n.danger&&Math.min(n.vitals.rest,n.vitals.hydration,n.vitals.satiety)>=25;
  if(!contract&&!ready){r.permit=false;continue;}
  r.applied=day;
  candidates.push(n);
 }
 // In a cash shortage, protect accepted loads before ranking new applicants.
 const places=Math.floor(cash/basePay);
 if(places>0&&places<candidates.length){
  const score=n=>Number(n.account.parcel?.day===day)*1e9+
   Math.min(n.account.labor.missed,9999)*10000+Number(n.account.cash<24)*1000+
   Number(specialty(n))*100+Number(n.account.labor.permit)*50;
  const scores=new Map(candidates.map(n=>[n,score(n)]));
  candidates.sort((a,b)=>scores.get(b)-scores.get(a)||a.account.cash-b.account.cash||a.id.localeCompare(b.id));
 }
 candidates.forEach((n,i)=>n.account.labor.permit=i<places);
}
export function laborStatus(n,clock){
 const a=n.account,r=a?.labor;
 if(!r)return "";
 if(n.travel?.phase||n.travel?.excusedDay===clock.day)return "Podróż · poza zmianą";
 if(a.paid===clock.day)return "Rozliczono dniówkę";
 if(clock.hour>=18||r.applied!==clock.day)return r.missed?"Bez dniówki · "+r.missed+" zmian":"Poza naborem";
 if(a.parcel?.day===clock.day)return a.parcel.kind?"Praca w zawodzie":"Przesyłka";
 return r.permit?"Przyjęto na zmianę":"Oczekuje na zlecenie";
}
