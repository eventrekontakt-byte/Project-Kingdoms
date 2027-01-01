import {settledReply} from "./migration-residence.js?v=1.0.0";
import {goalReply} from "./city-goals.js?v=1.0.0";
import {opinion,reputation,checkDeadline} from "./city-reputation.js?v=1.1.0";
import {bond} from "./city-bonds.js?v=1.0.0";
import {career,role} from "./city-trade.js?v=1.7.0";
import {heardNews} from "./city-rumors.js?v=1.0.0";
// R9. Answers are derived from the speaker's own records, never the other NPC's attitude.
import {canGreet,greetResident} from "./city-player.js?v=1.2.0";
import {cityNpcNeedsView,gameMinute} from "./city-npc-needs.js?v=1.0.0";

export const QUESTIONS=Object.freeze({
 plans:"Jakie masz plany?",
 work:"Jak ci idzie w pracy?",
 needs:"Czego ci potrzeba?",
 reputation:"Co o mnie myślisz?",
 family:"Masz tu rodzinę?",
 people:"Kogo tu znasz?",
 news:"Co u ciebie słychać?",
 rumors:"Co mówią w mieście?"
});
const needs={
 hydration:["Przydałoby mi się trochę wody.","Strasznie chce mi się pić. Masz może trochę wody?"],
 satiety:["Chętnie coś zjem.","Głód nie daje mi spokoju. Masz coś do jedzenia?"],
 rest:["Przydałaby mi się chwila odpoczynku.","Ledwie trzymam się na nogach. Muszę odpocząć."]
};
const stops={
 drink:"Udało mi się napić wody ze studni.",
 rest:"Udało mi się odpocząć na ławce.",
 browse:"Przy kramie skończyło się na oglądaniu towaru."
};
function recentContacts(n,actors,now){
 return n.contacts.filter(c=>c.minute<=now&&actors.some(p=>p.id===c.id))
  .sort((a,b)=>b.minute-a.minute||a.id.localeCompare(b.id));
}
function when(minute,now){
 const days=Math.floor(now/1440)-Math.floor(minute/1440);
 if(!days&&now-minute<30)return "Przed chwilą";
 return days===0?"Dzisiaj":days===1?"Wczoraj":days+" dni temu";
}
export function askResident(state,n,actors,topic){
 if(!Object.hasOwn(QUESTIONS,topic)||!actors.includes(n)||!n.playerMemory||!canGreet(state,n))
  return {ok:false,message:"Najpierw podejdź i przywitaj się w wolnej chwili."};
 const now=gameMinute(state.clock),m=n.playerMemory;
 checkDeadline(n,now);
 const confidence=m.trust+Math.min(0,reputation(n,now));
 const names=confidence>=(n.personality.opennessToTrust<35?5:3),privateDetails=confidence>=10;
 const contacts=recentContacts(n,actors,now);
 const name=c=>actors.find(p=>p.id===c.id).name;
 const answer=(message,minute=now)=>({ok:true,message,sourceId:n.id,minute});
 // A return conversation counts as a visit, but questions never grant relationship points.
 greetResident(state,n);
 if(topic==="reputation")return answer(opinion(n,now));
 if(topic==="rumors")return heardNews(n,actors,now,names);
 if(topic==="plans"){
  if(n.migrationResidence)return answer(settledReply(n));
  if(n.travel?.phase==="departing")return answer("Wybieram się do Brzeziny królewskim traktem. Wieczorem chcę wrócić do domu.");
  if(n.travel?.phase==="visiting")return answer("Przyjechałem z Koronogrodu. Rozejrzę się po osadzie i wrócę do domu.");
  if(n.home?.relocation?.pending)return answer("Przeprowadzam się. Teraz będę mieszkać bliżej pracy.");
  return answer(goalReply(n,privateDetails));
 }
 if(topic==="work"){
  const r=n.migrationResidence;
  if(r)return answer("Pracuję przy dostawach dla: "+n.employerName+". "+(r.cargo?"Mam ładunek i idę do odbiorcy.":r.paidDay===state.clock.day?"Dzisiejsza dostawa została opłacona.":"Sprawdzam, czy jest towar i środki na następną dostawę."));
  if(n.travel?.phase)return answer("Dzisiaj nie biorę zleceń w mieście. Jestem w podróży.");
  if(!n.account||!n.home)return answer("Dopiero rozglądam się za pracą.");
  const a=n.account,profile=career(n),{hour,day}=state.clock;
  const trade=["Roznoszę przesyłki.","Wożę zboże do spichlerza.","Mielę zboże na mąkę.","Piekę chleb.","Zaopatruję halę targową w chleb.","Dowożę wodę na targ."][role(n)];
  let news;
  if(a.paid===day)news="Na dziś praca skończona. Zapłata już w kieszeni.";
  else if(a.parcel?.day===day&&hour<18)news=["Dziś niosę przesyłkę.","Wiozę zboże do spichlerza.","Z ziarnem idę do młyna.","Niosę mąkę do piekarni.","Niosę świeży chleb na targ.","Wiozę wodę do hali targowej."][a.parcel.kind];
  else if(hour>=18)news=a.labor?.closed===day&&a.labor.missed?"Dziś bez zarobku. Jutro spróbuję ponownie.":"Na dziś koniec zleceń.";
  else if(!n.home.nights)news="Pierwszą zmianę zacznę po nocy w domu.";
  else if(Math.min(n.vitals.hydration,n.vitals.satiety,n.vitals.rest)<25)news="Najpierw muszę dojść do siebie.";
  else if(a.labor?.applied===day&&!a.labor.permit)news="Czekam na wolne zlecenie. Miasto ma ograniczony budżet na wypłaty.";
  else if(n.delivery)news="Idę po ładunek. Miejsce odbioru to "+n.delivery+".";
  else if(profile.urgent&&privateDetails)news="Krucho u mnie z pieniędzmi. Wezmę też zwykłą przesyłkę.";
  else if(hour<profile.start)news="Zaczynam o "+profile.start+".00.";
  else if(profile.wait&&hour<12)news="Do południa wolę poczekać na pracę w swoim fachu.";
  else news="Jeśli trzeba, podejmę się też zwykłej dostawy.";
  return answer(trade+(n.employerName?" Moje miejsce pracy: "+n.employerName+".":"")+" "+news+(privateDetails?" Mój stopień w zawodzie to "+profile.title.toLowerCase()+".":""));
 }
 if(topic==="needs"){
  const key=cityNpcNeedsView(n).priority;
  return answer(key?needs[key][Number(n.vitals[key]<=25)]:"Dziękuję, na razie niczego mi nie brakuje.");
 }
 if(topic==="family"){
  if(!privateDetails)return answer("O rodzinie rozmawiam tylko z bliskimi znajomymi.");
  const kin=n.family?.kin.filter(k=>actors.some(p=>p.id===k.id))||[];
  if(!kin.length)return answer("Nie mam tu nikogo z rodziny.");
  const lines=kin.map(k=>name(k)+" to "+(["żona","siostra","matka"].includes(k.relation)?"moja ":"mój ")+k.relation+".");
  const shared=kin.every(k=>actors.find(p=>p.id===k.id).home.id===n.home.id);
  return answer(lines.join(" ")+(shared?" Mieszkamy razem i wspólnie odkładamy na jedzenie.":" Jeszcze nie wszyscy mieszkamy razem."));
 }
 if(topic==="people"){
  if(!names)return answer("Jeszcze za słabo się znamy. Wolę nie mówić o innych.");
  if(!contacts.length)return answer("Nie mam jeszcze o kim opowiadać.");
  const c=privateDetails?contacts.find(row=>bond(n,actors.find(p=>p.id===row.id))!=="ordinary")||contacts[0]:contacts[0],peer=name(c);
  const tie=bond(n,actors.find(p=>p.id===c.id));
  if(privateDetails&&tie==="friend")return answer(peer+" i ja się przyjaźnimy. Mogę na tę osobę liczyć.",c.minute);
  if(privateDetails&&tie==="conflict")return answer(peer+" i ja mamy ze sobą na pieńku. Wolę na razie trzymać się z daleka.",c.minute);
  const detail=c.liking<=-10?"Wolę unikać kolejnej rozmowy.":c.liking>=10?"Zawsze chętnie rozmawiam z tą osobą.":
   c.count===1?"Znamy się z jednej rozmowy.":"Mamy już za sobą kilka rozmów.";
  return answer(peer+" i ja rozmawialiśmy ostatnio."+(privateDetails?" "+detail:""),c.minute);
 }
 const events=[];
 for(const c of contacts){
  const gift=c.gift;if(!gift||gift.minute>now)continue;
  const item=gift.item==="water"?"wodę":"chleb";
  const text=gift.from===n.id?(names?""+name(c)+" ma teraz "+item+" ode mnie.":"Udało mi się podzielić zapasami."):
   (names?name(c)+" dzieli się ze mną zapasami. Mam teraz "+item+".":"Ktoś podzielił się ze mną zapasami.");
  events.push({minute:gift.minute,text});
 }
 const stop=n.lastStop;
 if(stop&&Object.hasOwn(stops,stop.kind))events.push({minute:stop.minute,text:stops[stop.kind]});
 if(contacts.length){
  const c=contacts[0];
  events.push({minute:c.minute,text:names?name(c)+" i ja zamieniliśmy kilka słów.":"Była okazja zamienić z kimś kilka słów."});
 }
 for(const key of ["hydration","satiety"])if(m[key])events.push({minute:m[key].last,
  text:key==="hydration"?"Dziękuję za wodę.":"Dziękuję za jedzenie."});
 const event=events.filter(e=>e.minute<=now&&now-e.minute<=2880).sort((a,b)=>b.minute-a.minute)[0];
 return event?answer(when(event.minute,now)+" — "+event.text,event.minute):answer("Nie mam teraz żadnych nowin.");
}
