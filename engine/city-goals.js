// M21: individual milestones, separate from the current navigation target.
const targets={savings:[80,120,160],career:[40,60,80,100],family:[12]};
const titles={savings:"Oszczędności",career:"Awans",family:"Rezerwa rodzinna"};
const valid=(kind,t)=>Object.hasOwn(targets,kind)&&targets[kind].includes(t);
export function restoreGoals(raw){
 const completed={};
 for(const k of Object.keys(targets))completed[k]=valid(k,raw?.completed?.[k])?raw.completed[k]:0;
 const kind=raw?.kind,target=raw?.target;
 if(typeof kind==="string"&&valid(kind,target)&&target>completed[kind])return {kind,target,completed};
 return {kind:null,target:0,completed};
}
export function progress(n,score){
 const a=n.account;
 return {career:score,family:a.reserve,savings:a.cash};
}
export function reviewGoals(n,score){
 const g=n.account.goals,p=n.personality,values=progress(n,score);
 const shared=n.family&&n.family.house===n.home.id;
 if(g.kind==="family"&&!shared){g.kind=null;g.target=0;}
 if(g.kind&&values[g.kind]<g.target)return;
 // Re-evaluate only after household costs. No award for a transient payday balance.
 for(const k of Object.keys(targets)){
  if(k==="family"&&!shared)continue;
  for(const t of targets[k])if(values[k]>=t)g.completed[k]=Math.max(g.completed[k],t);
 }
 const priorities={career:p.ambition,savings:100-p.generosity,family:shared?(p.loyalty+p.altruism)/2:-1};
 const kinds=Object.keys(priorities).filter(k=>priorities[k]>=0&&targets[k].some(t=>t>g.completed[k]));
 kinds.sort((a,b)=>priorities[b]-priorities[a]);
 g.kind=kinds[0]??null;
 g.target=g.kind?targets[g.kind].find(t=>t>g.completed[g.kind]):0;
}
export function goalView(n,score){
 const g=n.account?.goals;
 if(!g?.kind)return "";
 return titles[g.kind]+" · "+progress(n,score)[g.kind]+" / "+g.target;
}
export function goalReply(n,privateDetails){
 const g=n.account?.goals;
 if(!g)return "Jeszcze się zastanawiam.";
 if(Math.min(n.vitals.satiety,n.vitals.hydration,n.vitals.rest)<25)return "Najpierw muszę dojść do siebie. Plany poczekają.";
 if(n.account.parcel)return "Najpierw muszę dostarczyć powierzony mi ładunek.";
 if(n.account.cash<24)return privateDetails?"Brakuje mi pieniędzy. Wezmę pierwsze dostępne zlecenie.":"Najważniejsze jest teraz znaleźć płatne zajęcie.";
 if(!g.kind)return g.completed.career===100?"Teraz chcę utrzymać to, co udało mi się osiągnąć.":"Po powrocie do domu zdecyduję, co dalej.";
 if(g.kind==="career")return "Chcę awansować. Najbardziej zależy mi na pracy w moim fachu.";
 if(!privateDetails)return "Chcę odłożyć trochę pieniędzy na przyszłość.";
 if(g.kind==="family")return "Odkładam na wspólne zakupy. Chcę mieć w domowej rezerwie "+g.target+" monet.";
 return "Chcę mieć "+g.target+" monet po opłaceniu zakupów. Dlatego wcześnie szukam zleceń.";
}
