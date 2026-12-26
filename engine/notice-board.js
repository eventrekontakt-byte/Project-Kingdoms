import {dynamicNotices,acceptDynamic,syncDynamicContracts} from "../systems/dynamic-contracts.js?v=1.0.0";
import {BOARD_CONTRACTS,BOARD_QUEST_IDS,NOTICE_ACTOR,noticeTaken,QUESTS,CITY_BOARD_CONTRACTS,CITY_BOARD_QUEST_IDS,CITY_NOTICE_ACTOR,cityNoticeTaken,admittedCity} from "../story/chapter-city.js?v=1.0.9";
import {beginDialogue,rememberDialogueChoice} from "../systems/dialogue.js?v=1.0.0";
import {questConditionMet,updateQuests,questAvailable} from "../systems/quests.js?v=1.1.0";
import {normalizeJournal} from "../systems/journal.js?v=1.2.0";
import {calendarAt} from "../systems/environment.js?v=1.0.0";
export const NOTICE_BOARD_ID="brzezina_001.noticeboard";
export const BOARD_POINT=Object.freeze({map:"brzezina_001",floor:0,x:54,y:46});
export const CITY_BOARD_POINT=Object.freeze({map:"city_001",floor:0,x:99,y:109});
export const CITY_NOTICE_BOARD_ID="city_001.noticeboard";
export {BOARD_QUEST_IDS,CITY_BOARD_QUEST_IDS};
export const isNoticeBoard=id=>id===NOTICE_BOARD_ID||id===CITY_NOTICE_BOARD_ID;
const pointFor=map=>map===CITY_BOARD_POINT.map?CITY_BOARD_POINT:map===BOARD_POINT.map?BOARD_POINT:null;
export const boardName=map=>map==="city_001"?"Koronogród":"Brzezina";
export function registerNoticeBoard(bundle){
 const point=pointFor(bundle.manifest.mapId);if(!point)return;const scene=bundle.scenes.get(point.map),{x,y}=point,k=y*scene.width+x,id=point===CITY_BOARD_POINT?CITY_NOTICE_BOARD_ID:NOTICE_BOARD_ID;
 if(scene.records.has(id))return;
 if(scene.objects.has(k)||scene.portals?.has(k)||scene.doors?.has(k)||scene.blocked(x,y))throw Error("Kolizja tablicy ogłoszeń");
 const o={id,name:"Tablica ogłoszeń",type:"notice_board",kind:"notice_board",geometry:{type:"point",x,y},blocking:false};
 scene.records.set(o.id,o);scene.objects.set(k,o);scene.places.push({...point,id:o.id,name:o.name,kind:"Ogłoszenia"});
}
export function boardNear(s){const p=s.player,point=pointFor(p?.map);return !!point&&p.floor===0&&Math.abs(p.x-point.x)+Math.abs(p.y-point.y)<=1&&!s.paused&&!s.worldMode&&!s.encounter?.active&&p.vitals?.hp>0;}
const questId=id=>"side."+id+".v1";
const birthdays=[["Wera",2],["Olek",5],["Ada",32],["Nadzieja",66],["Jaromir",126],["Ida",194],["Witek",252],["Gaja",316]];
export function notices(s){
 if(s.player?.map===CITY_BOARD_POINT.map){
  const cards=(admittedCity(s)||!s.player?.prologue)?CITY_BOARD_CONTRACTS.filter(d=>!s.quests?.[questId(d.id)]&&!questConditionMet(QUESTS.find(q=>q.id===questId(d.id)).discover,s)):[];
  const info=[{id:"city-market",kind:"info",title:"Hala targowa",issuer:"Magistrat",text:"Handel odbywa się w porze pracy kupców. Dostawy mąki i zboża zależą od pracy miejskich gospodarstw."},
   {id:"city-guard",kind:"info",title:"Porządek w murach",issuer:"Straż Koronogrodu",text:"Przy bramie zachodniej wartownicy sprawdzają podróżnych. Zachowuj spokój w obrębie murów."}];
  const day=calendarAt(s.clock).yearDay;
  for(const [name,birthday] of [["Meria",11],["Neris",43],["Linna",95],["Hagan",201]]){const delta=(birthday-day+360)%360;if(delta<=6)info.push({id:"city-birthday-"+name,kind:"info",title:"Urodziny — "+name,issuer:"Mieszkańcy Koronogrodu",text:delta===0?name+" świętuje dziś urodziny.":name+" obchodzi urodziny za "+delta+" dni."});}
  return [...cards,...dynamicNotices(s),...info];
 }
 if(s.player?.map!==BOARD_POINT.map)return [];

 const cards=BOARD_CONTRACTS.filter(d=>questAvailable(s,QUESTS.find(q=>q.id===questId(d.id)))&&!s.quests?.[questId(d.id)]&&!questConditionMet(noticeTaken(d.id),s)&&(!d.field||!s.brzezina?.[d.field])&&!questConditionMet(QUESTS.find(q=>q.id===questId(d.id)).discover,s));
 const info=[...(!s.quests?.[questId("planks")]&&!questAvailable(s,QUESTS.find(q=>q.id===questId("planks")))?[{id:"workshop-trust",kind:"info",title:"Warsztat — zamówienia",issuer:"Witek",text:"Nowe zamówienia powierzam osobom, którym ufam. Popraw reputację w Brzezinie do co najmniej −3."}]:[]),{id:"market",kind:"info",title:"Wieści z targu",issuer:"Sołectwo",text:"Handlarze rozstawiają stragany za dnia. Zaopatrzenie zależy od pracy rzemieślników i dostaw mieszkańców."},
 {id:"road-news",kind:"info",title:s.brzezina?.stage>=4?"Trakt znów otwarty":"Ostrożnie na trakcie",issuer:"Straż Brzeziny",text:s.brzezina?.stage>=4?"Poborcy już nie zatrzymują wozów. Kupcy mogą znów podróżować.":"Podróżni powinni zachować ostrożność i zgłaszać straży niepokojące zdarzenia."}];
 const date=calendarAt(s.clock);
 for(const [name,day] of birthdays){const delta=(day-date.yearDay+360)%360;if(delta<=6)info.push({id:"birthday-"+name,kind:"info",title:"Urodziny — "+name,issuer:"Mieszkańcy Brzeziny",text:delta===0?name+" świętuje dziś urodziny. Sąsiedzi składają życzenia.":name+" obchodzi urodziny "+(delta===1?"jutro":"za "+delta+" dni")+". Pamiętajcie o życzeniach!"});}
 if(s.quests?.["ch1.brzezina.mill.v1"]?.status==="success")info.push({id:"property",kind:"info",title:"Domy i działki",issuer:"Sołtys Dobromir",text:"Osoby zainteresowane nabyciem nieruchomości mogą zwrócić się do sołtysa."});
 return [...cards,...dynamicNotices(s),...info];
}
export function takeNotice(s,id,onUpdate=()=>updateQuests(s,QUESTS)){
 if(!boardNear(s))return {ok:false,message:"Podejdź do tablicy ogłoszeń."};
 const city=s.player.map===CITY_BOARD_POINT.map;
 syncDynamicContracts(s,{create:true});if(/^side\.(city-)?supply\./.test(id))return acceptDynamic(s,id);
 const d=notices(s).find(n=>n.id===id&&n.kind!=="info");if(!d)return {ok:false,message:"Ogłoszenie nie jest już dostępne."};
 if(Object.keys(s.quests||{}).length>=512)return {ok:false,message:"Dziennik jest pełny."};
 const entry=beginDialogue(s.dialogueMemory??={},city?CITY_NOTICE_ACTOR:NOTICE_ACTOR,s.clock.day);
 rememberDialogueChoice(entry,"take",{id,remember:true});
 if(!questConditionMet(city?cityNoticeTaken(id):noticeTaken(id),s))return {ok:false,message:"Nie można zapisać ogłoszenia."};
 onUpdate();
 if(!s.quests?.[questId(id)]){delete entry.choices["take:"+id];return {ok:false,message:"Nie udało się dodać zadania."};}
 s.journal??=normalizeJournal();s.journal.tracked=questId(id);
 return {ok:true,id:questId(id),message:"Dodano do dziennika: "+d.title};
}
export function drawNoticeBoard(ctx,cx,cy,w,h,size,map="brzezina_001"){
 const point=pointFor(map);if(!point)return;
 ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);ctx.translate(point.x,point.y);
 const rect=(color,x,y,a,b)=>{ctx.fillStyle=color;ctx.fillRect(x,y,a,b);};
 rect("#291e17",.13,.14,.12,.87);rect("#291e17",.77,.14,.12,.87);
 rect("#4e3826",.05,.05,.91,.65);rect("#78583a",.09,.09,.83,.57);
 rect("#4a3121",.09,.27,.83,.035);rect("#4a3121",.09,.47,.83,.035);
 rect("#e7cb91",.16,.14,.23,.29);rect("#efdfb2",.45,.12,.35,.22);rect("#d8b981",.49,.38,.28,.22);
 rect("#7f3830",.3,.16,.045,.045);rect("#7f3830",.61,.14,.045,.045);rect("#7f3830",.61,.4,.045,.045);
 ctx.restore();
}
