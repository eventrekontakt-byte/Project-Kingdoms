// Actual adjacent resident interactions; resources move out of inventory exactly once.
import {admittedBrzezina,SIDE_CONTACTS,SUPPLIES,SIDE_MILLSTONE,SIDE_SACK} from "../story/chapter-sidequests.js?v=1.0.3";
import {beginDialogue,rememberDialogueChoice} from "./dialogue.js?v=1.0.0";
import {recordHeard} from "./journal.js?v=1.0.0";
import {questConditionMet} from "./quests.js?v=1.1.0";
const questId=id=>"side."+id+".v1",actor=npc=>"side.brzezina."+npc;
const heard=(s,npc,id)=>(s.dialogueMemory?.[actor(npc)]?.choices?.["side:"+id]||0)>0;
const open=(s,id)=>["accepted","in_progress"].includes(s.quests?.[questId(id)]?.status);
const fresh=(s,id)=>!s.quests?.[questId(id)];
const village=map=>map==="brzezina_001"||map?.startsWith("brzezina_001.");
const eligible=(s,n)=>(admittedBrzezina(s)||(!s.player?.prologue&&s.dialogueMemory?.["notice.brzezina"]?.visits))&&!!SIDE_CONTACTS[n?.id]&&village(s.player?.map)&&n.map===s.player.map&&n.floor===s.player.floor&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&Math.abs(n.x-s.player.x)+Math.abs(n.y-s.player.y)<=1&&!s.paused&&!s.worldMode&&!s.encounter?.active&&s.player.vitals?.hp>0&&!n.sleeping&&!n.home?.sleep;
const materialRows=(s,item)=>(s.inventory||[]).filter(r=>r.itemId===item&&r.legal==="legal"&&r.condition>0&&Number.isSafeInteger(r.quantity)&&r.quantity>0&&!Object.values(s.equipment||{}).includes(r.uid));
const enough=(s,d)=>materialRows(s,d.item).reduce((a,r)=>a+r.quantity,0)>=d.quantity;
export function sideTopics(s,n){
 if(!eligible(s,n))return [];
 const npc=n.id,out=[];
 for(const d of SUPPLIES.filter(d=>d.npc===npc)){
  if((fresh(s,d.id)||open(s,d.id))&&!heard(s,npc,d.id+"_accept"))out.push({id:d.id+"_accept",label:d.ask,reply:d.offer});
  if(open(s,d.id)&&heard(s,npc,d.id+"_accept")&&!heard(s,npc,d.id+"_deliver"))out.push({id:d.id+"_deliver",label:d.deliver+(enough(s,d)?"":" ("+d.unit+")"),reply:d.reply,material:d});
 }
 if(npc==="inn"&&(fresh(s,"orchard")||open(s,"orchard"))&&!heard(s,npc,"orchard_accept"))out.push({id:"orchard_accept",label:"Czy mogę pomóc poza karczmą?",reply:"Ada z sadu miała przynieść owoce. Po ataku na karawanę mam dużo rannych gości i nie chcę, żeby szła po zmroku. Powiedz jej, że zaczekam do jutra. Wróć z jej odpowiedzią."});
 if(npc==="local0"&&open(s,"orchard")&&heard(s,"inn","orchard_accept")&&!heard(s,npc,"orchard_message"))out.push({id:"orchard_message",label:"Wera prosi, żebyś nie szła dziś z owocami po zmroku.",reply:"Nareszcie rozsądna wiadomość. Po ostatnim napadzie boję się wędrować sama. Powiedz Werze, że dostarczę owoce jutro rano, gdy trakt będzie bezpieczniejszy."});
 if(npc==="inn"&&open(s,"orchard")&&heard(s,"local0","orchard_message")&&!heard(s,npc,"orchard_return"))out.push({id:"orchard_return",label:"Ada przyjdzie jutro rano, za dnia.",reply:"To dobrze. Przynajmniej jednej osobie oszczędzimy strachu. Zrobiłeś dla nas więcej, niż myślisz."});
 if(npc==="local7"&&open(s,"mill-memory")&&[SIDE_MILLSTONE,SIDE_SACK].every(id=>questConditionMet({kind:"observation",id},s))&&!heard(s,npc,"mill_memory"))out.push({id:"mill_memory",label:"W starym młynie znalazłem znaki kłosa i litery I. oraz M.",reply:"To były znaki mojej matki i ojca. Ojciec, Maksym, wyrył kłos, gdy po raz pierwszy uruchomili żarna. Uciekliśmy stamtąd po wielkiej powodzi. Myślałam, że woda zabrała wszystko. Dziękuję, że przypomniałeś mi, że coś po nich zostało."});
 return out;
}
export function applySideTopic(s,n,id){
 const t=sideTopics(s,n).find(t=>t.id===id);if(!t)return {ok:false,reply:"Ta rozmowa nie jest teraz dostępna."};
 if(t.material&&!enough(s,t.material))return {ok:false,reply:"Potrzebuję jeszcze: "+t.material.unit+". Przynieś własne, legalnie pozyskane i zdatne do użycia surowce."};
 s.dialogueMemory||={};const key=actor(n.id),entry=beginDialogue(s.dialogueMemory,key,s.clock.day);
 rememberDialogueChoice(entry,"side",{id,remember:true});
 if(!heard(s,n.id,id))return {ok:false,reply:"Nie udało się zapisać rozmowy — nic nie zostało przekazane."};
 if(t.material){let remaining=t.material.quantity;for(const row of materialRows(s,t.material.item)){const count=Math.min(remaining,row.quantity);row.quantity-=count;remaining-=count;if(!row.quantity)s.inventory.splice(s.inventory.indexOf(row),1);if(!remaining)break;}}
 recordHeard(s,key,id,t.reply);
 return {ok:true,reply:t.reply};
}
