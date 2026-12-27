import {dynamicNpcName} from "./dynamic-contracts.js?v=1.0.0";
import {tollJournal,tollAttemptJournal} from "./toll-resolution.js?v=1.0.0";
// GMS M12/M13/M29: journal projection and campaign-local tracking; no hidden catalog entries.
import {discoveredObservations} from "./observations.js?v=1.0.0";
import {questPresentation,questTrackable,questStatusGroup,questProgress} from "./quests.js?v=1.1.0";
const key=v=>typeof v==="string"&&/^[a-zA-Z0-9_.:-]{1,160}$/.test(v)&&!["__proto__","prototype","constructor"].includes(v);
const stamp=c=>Number.isSafeInteger(c?.day)&&c.day>0&&Number.isInteger(c.hour)&&c.hour>=0&&c.hour<24&&Number.isInteger(c.minute)&&c.minute>=0&&c.minute<60?{day:c.day,hour:c.hour,minute:c.minute}:null;
const text=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const time=c=>c?c.day*1440+c.hour*60+c.minute:0;
const prefix="prologue_001.obj.";
const ACTORS={jason:"Jason Woolf",survivor:"Ranny podróżny",prisoner1:"Uprowadzony podróżny",prisoner2:"Uprowadzony podróżny",prisoner3:"Uprowadzony podróżny"};
const names={tracks1:"Ślady na ziemi",tracks2:"Ślady na ziemi",tracks3:"Ślady na ziemi",wreck1:"Rozbity wóz karawany",wreck2:"Porzucony wóz karawany",weapon:"Porzucona broń",shelter:"Kryjówka",cage:"Klatka jeńców"};
for(let i=1;i<=8;i++)names["corpse"+i]=[1,4,6].includes(i)?"Poległy ork":"Poległy podróżny";
import {SIDE_CONTACTS,SUPPLIES,SIDE_MILLSTONE,SIDE_SACK,BOARD_CONTRACTS} from "../story/chapter-sidequests.js?v=1.0.6";
const SIDE_NAMES=Object.fromEntries(Object.entries(SIDE_CONTACTS).map(([id,name])=>["side.brzezina."+id,name]));
const SIDE_TOPICS={...Object.fromEntries(SUPPLIES.map(d=>["side.brzezina."+d.npc,[d.id+"_accept",d.id+"_deliver",d.id+"_closed"]])),"side.brzezina.inn":["orchard_accept","orchard_return","orchard_closed"],"side.brzezina.local0":["orchard_message"],"side.brzezina.local7":["mill_memory"]};
const VILLAGE_NAMES={"ch1.brzezina.inn":"Wera","ch1.brzezina.herbal":"Nadzieja","ch1.brzezina.elder":"Dobromir","ch1.brzezina.local7":"Ida"};
const VILLAGE_TOPICS={"ch1.brzezina.inn":"shelter","ch1.brzezina.herbal":"aid","ch1.brzezina.elder":"report","ch1.brzezina.local7":"mill"};
const CAPTIVE_NAMES=Object.freeze({"prologue_001.obj.scout":"Ork zwiadowca","prologue_001.dev.orc_a":"Ork testowy A","prologue_001.dev.orc_b":"Ork testowy B"});
const CITY_NAMES=Object.freeze(Object.fromEntries(Object.entries({gogos:"Gogos",elwira:"Elwira Venn",dobromir:"Dobromir Wąs",hagan:"Hagan Młynarz",meria:"Meria",oskar:"Oskar z Bramy",iwo:"Iwo Srebrnopióry",neris:"Neris",radosz:"Radosz Żelaznoręki",linna:"Linna"}).map(([id,name])=>["city_001."+id,name])));
const cityTopic=(actor,topic)=>{
 const id=actor.slice("city_001.".length),training=["introduction","theory","spark","practice_spark","heal","practice_heal","finish"];
 if(id==="gogos"&&training.some(x=>topic==="training:"+x))return true;
 const allowed={dobromir:["city-flour_accept","city-flour_finish"],elwira:["city-herbs_accept","city-herbs_finish"],radosz:["city-coal_accept","city-coal_finish"],oskar:["city-letter_accept","city-letter_finish"],iwo:["city-letter_contact"],meria:["city-account_accept","city-account_finish"],neris:["city-account_contact"],linna:["city-notes_accept","city-notes_finish"],gogos:["city-notes_contact"]};
 return (allowed[id]||[]).some(x=>topic==="city:"+x);
};
const actorName=id=>typeof id==="string"?(Object.hasOwn(CITY_NAMES,id)?CITY_NAMES[id]:Object.hasOwn(SIDE_NAMES,id)?SIDE_NAMES[id]:Object.hasOwn(VILLAGE_NAMES,id)?VILLAGE_NAMES[id]:Object.hasOwn(CAPTIVE_NAMES,id)?CAPTIVE_NAMES[id]:id.startsWith(prefix)&&Object.hasOwn(ACTORS,id.slice(prefix.length))?ACTORS[id.slice(prefix.length)]:null):null;
const validTopic=(actor,topic)=>Object.hasOwn(CITY_NAMES,actor)?cityTopic(actor,topic):Object.hasOwn(SIDE_TOPICS,actor)?SIDE_TOPICS[actor].includes(topic):Object.hasOwn(VILLAGE_TOPICS,actor)?VILLAGE_TOPICS[actor]===topic:actor===prefix+"jason"&&topic==="mill_revelation"?true:Object.hasOwn(CAPTIVE_NAMES,actor)?["captive_role","captive_ambush","captive_intent"].includes(topic):(["name","place","wellbeing"].includes(topic)||actor===prefix+"survivor"&&topic==="survivor_account");
const trackable=questTrackable;
export function normalizeJournal(raw){
 const rows=raw?.statements&&typeof raw.statements==="object"&&!Array.isArray(raw.statements)?Object.entries(raw.statements):[];
 return {tracked:key(raw?.tracked)?raw.tracked:null,statements:Object.fromEntries(rows.filter(([id,r])=>key(id)&&key(r?.actor)&&key(r?.topic)&&id===r.actor+":"+r.topic&&actorName(r.actor)&&validTopic(r.actor,r.topic)&&text(r.text,600)&&stamp(r.at)).slice(0,256).map(([id,r])=>[id,{actor:r.actor,topic:r.topic,text:text(r.text,600).replace(/Kryształ(ów|ach|ami|om|y|u|em|a)? Adanosa/g,"Klejnot$1 Adanosa"),at:stamp(r.at)}]))};
}
// Store the actual displayed authored response, never a choice preview or hidden node.
export function recordHeard(state,actor,topic,spoken){
 if(!actorName(actor)||!validTopic(actor,topic)||!text(spoken,600)||!stamp(state.clock)||!(state.dialogueMemory?.[actor]?.visits>0))return false;
 if(Object.hasOwn(CAPTIVE_NAMES,actor)){const a=state.encounter?.actors?.[actor],p=state.player;if(!a?.captive||!a.surrendered||!a.disarmed||a.released||a.escaped||!(a.vitals?.hp>0)||!(p?.vitals?.hp>0)||state.paused||state.encounter.active||a.map!==p.map||a.floor!==p.floor||Math.abs(a.x-p.x)+Math.abs(a.y-p.y)>1)return false;}
 state.journal||=normalizeJournal();const id=actor+":"+topic;
 if(Object.hasOwn(state.journal.statements,id)||Object.keys(state.journal.statements).length>=256)return false;
 state.journal.statements[id]={actor,topic,text:text(spoken,600),at:stamp(state.clock)};return true;
}
export function trackedQuest(state,catalog){
 const id=state.journal?.tracked;if(!id)return null;
 return questPresentation(state,catalog).find(q=>q.id===id&&trackable(q.status))||null;
}
export function setTrackedQuest(state,catalog,id){
 state.journal||=normalizeJournal();
 if(id===null){state.journal.tracked=null;return true;}
 if(!questPresentation(state,catalog).some(q=>q.id===id&&trackable(q.status)))return false;
 state.journal.tracked=id;return true;
}
const summaries={
 "prologue.crossroads.v1":"Karawana została napadnięta. Jason pomaga ci zorientować się w sytuacji i odnaleźć drogę do cywilizacji.",
 "prologue.explore-ambush.v1":"Pozostałości karawany mogą pomóc ci ustalić przebieg zasadzki.",
 "ch1.brzezina.shelter.v1":"Ocaleni dotarli do Brzeziny. Trzeba znaleźć schronienie, pomóc rannemu i powiadomić sołtysa.",
 "ch1.brzezina.mill.v1":"Jason prosi o wyjaśnienie tajemnicy podejrzanego ładunku, który trafił do starego młyna.",
 "ch1.gogos.v1":"Jason kieruje cię do swego znajomego Gogosa w Koronogrodzie.",
 "ch1.training.v1":"Gogos proponuje naukę podstaw Formizmu."
};
export function journalView(state,catalog){
 const saved=normalizeJournal(state.journal);
 const tasks=questPresentation(state,catalog).map(q=>{const r=state.quests[q.id],def=catalog.find(d=>d.id===q.id);const notice=BOARD_CONTRACTS.find(d=>q.id==="side."+d.id+".v1");const heard=Object.values(saved.statements).find(r=>r.actor===def.giver&&r.topic.includes("_accept"));return {...q,...(q.id==="side.board-road.v1"?{outcomes:tollJournal(state.brzezina),attempts:tollAttemptJournal(state.brzezina)}:q.id==="side.board-fish.v1"?{outcomes:state.brzezina?.fish===2?[{label:state.brzezina.fishRoute==="bread"?"Uzgodniona dostawa chleba":"Dostawa ryby",detail:state.brzezina.fishRoute==="bread"?"Przekazano 3 chleby; reputacja +4.":"Wydano surową rybę; dotychczasowa nagroda."}]:[],attempts:state.brzezina?.fishCheck?[{label:"Wera — Perswazja",detail:(state.brzezina.fishCheck.success?"Sukces":"Niepowodzenie")+" · szansa "+state.brzezina.fishCheck.chance+"%"}]:[]}:{}),summary:heard?.text||notice?.text||summaries[q.id]||def.summary||null,...(q.resolvedBy?{resolvedByName:dynamicNpcName(q.resolvedBy)}:{}),difficulty:def.difficulty,priority:def.priority,discoveredAt:stamp(r.discoveredAt),acceptedAt:stamp(r.acceptedAt),resolvedAt:stamp(r.resolvedAt),trackable:trackable(q.status),statusGroup:questStatusGroup(q.status),progress:questProgress(q)};});
 const knowledge=discoveredObservations(state).flatMap(o=>{const source=o.id==="old_mill_001.b001.f0.sealed_crate"?"Karta przewozowa — stary młyn":o.id===SIDE_MILLSTONE?"Żarna — stary młyn":o.id===SIDE_SACK?"Worek — stary młyn":names[o.id.slice(prefix.length)]||"Obiekt",rows=[{id:o.id+":basic",kind:"observation",source,sourceId:o.id,text:o.basic,at:o.firstSeen,reliability:"Własna obserwacja; interpretacja może być niepełna"}];if(o.detail)rows.push({...rows[0],id:o.id+":detail",text:o.detail,at:o.detailSeen});return rows;});
 for(const [id,r] of Object.entries(saved.statements))knowledge.push({id,kind:"dialogue",source:actorName(r.actor),sourceId:r.actor,text:r.text,at:r.at,reliability:"Relacja rozmówcy – niezweryfikowana"});
 knowledge.sort((a,b)=>time(b.at)-time(a.at)||a.id.localeCompare(b.id));
 const contacts=Object.entries(state.dialogueMemory||{}).filter(([id,r])=>actorName(id)&&r?.visits>0).map(([id,r])=>({id,name:actorName(id),visits:r.visits,lastDay:r.lastDay||null}));
 const events=tasks.flatMap(q=>[["Odkryto",q.discoveredAt],["Przyjęto",q.acceptedAt],[q.failureReason==="deadline"?"Nie dotrzymano terminu":q.failureReason==="abandoned"?"Porzucono":q.failureReason==="supply_withdrawn"?"Potrzeba zniknęła":q.failureReason==="companion_departed"?"Towarzysz odszedł":q.status==="npc_resolved"?"Rozwiązano przez NPC":"Zakończono",q.resolvedAt],...q.goals.filter(g=>g.done&&g.at).map(g=>["Cel wykonany — "+g.label,g.at])].filter(([,at])=>at).map(([label,at])=>({id:q.id+":"+label,text:label+": "+q.title,at}))).sort((a,b)=>time(b.at)-time(a.at));
 return {tasks,knowledge,contacts,events,tracked:trackedQuest(state,catalog)?.id||null};
}
