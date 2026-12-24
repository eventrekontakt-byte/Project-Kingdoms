// Chapter I, Iskra pośród popiołów — campaign continuation, no new save schema.
// The Brzezina r7 map remains a review revision; admission is restricted to story arrival.
import {QUESTS as PROLOGUE_QUESTS,MAIN_PROLOGUE_ID,FINALE_READY} from "./quest-catalog.js?v=1.4.1";
import {survivorDialogue as baseSurvivor} from "./survivor-dialogue.js?v=1.0.0";
import {jasonFollowup as baseFollowup} from "./jason-awakening.js?v=1.2.0";
export {MAIN_PROLOGUE_ID,FINALE_READY};
export const VILLAGE="brzezina_001",SHELTER_ID="ch1.brzezina.shelter.v1",MILL_ID="ch1.brzezina.mill.v1";
export const GROUP_IDS=["jason","prisoner1","prisoner2","prisoner3","survivor"].map(n=>"prologue_001.obj."+n);
const JASON=GROUP_IDS[0],arrive={kind:"location",map:VILLAGE,floor:0};
const done=id=>({kind:"quest",id,status:"success"});
const heard=(id,choice)=>({kind:"dialogue",actor:"ch1.brzezina."+id,choice:"story:"+choice});
const goal=(id,label,condition,type="talk",role="required")=>({id,label,condition,type,role});
const main=(id,title,dependency,goals,extra={})=>({id,title,category:"main",giver:JASON,source:"Jason Woolf",priority:10,difficulty:2,location:VILLAGE,participants:[JASON],deadline:null,reward:null,consequences:null,dependencies:[dependency],discover:done(dependency),autoAccept:true,goals,...extra});
export const QUESTS=Object.freeze([
 ...PROLOGUE_QUESTS.map(q=>q.id!==MAIN_PROLOGUE_ID?q:{...q,deferred:false,goals:[...q.goals,{...goal("arrival","Doprowadź Jasona i ocalałych do Brzeziny",arrive,"visit"),reveal:{kind:"dialogue",actor:JASON,choice:"rescue_finale:confirm_departure"}}]}),
 main(SHELTER_ID,"Schronienie nad Nyrą",MAIN_PROLOGUE_ID,[
  goal("wera","Porozmawiaj z Werą o schronieniu dla ocalałych",heard("inn","shelter")),
  goal("nadzieja","Poproś Nadzieję o pomoc rannemu podróżnemu",heard("herbal","aid")),
  goal("dobromir","Zgłoś napad Dobromirowi",heard("elder","report")),
 ]),
 main(MILL_ID,"Młyn, który umilkł",SHELTER_ID,[
  goal("ida","Porozmawiaj z młynarką Idą o podejrzanym ładunku",heard("local7","mill")),
  goal("jason","Przekaż Jasonowi informacje od Idy",{kind:"dialogue",actor:JASON,choice:"village_mill:discuss"}),
  goal("old_mill","Zbadaj stary młyn za osadą (dalsza lokacja w przygotowaniu)",{kind:"location",map:"old_mill_001",floor:0},"visit")
 ],{deferred:true})
]);
const nodes=baseSurvivor.nodes;
export const survivorDialogue={...baseSurvivor,nodes:{...nodes,survivor_account:{...nodes.survivor_account,pages:[...nodes.survivor_account.pages.slice(0,2),"Przed napaścią jeden z pasażerów pilnował skrzyni bardziej niż pieniędzy. Napastnicy zabrali właśnie ją, choć porzucili część cennego ładunku. Nie wiem, co było w środku.",...nodes.survivor_account.pages.slice(2)]}}};
const choice=(id,label,next,remember=false)=>({id,label,next,...(remember?{remember:true}:{})});
const node=(text,choices)=>({text,choices});
const leave=choice("leave","Zakończ rozmowę",null);
export function jasonFollowup(joined,ready=false,confirmed=false){
 const graph=baseFollowup(joined,ready);
 if(!ready||!joined)return graph;
 return {...graph,nodes:{...graph.nodes,wake_hub:{...graph.nodes.wake_hub,choices:[...(confirmed?[choice("depart_now","Wyrusz do Brzeziny",null)]:[]),...graph.nodes.wake_hub.choices]},rescue_departure:node("Wyruszmy razem do Brzeziny. Na miejscu znajdziemy schronienie dla rannych. Sprawa tej zabranej skrzyni nie daje mi jednak spokoju.",[choice("depart_now","Wyrusz do Brzeziny",null),choice("back","Jeszcze nie. Muszę się przygotować.","wake_hub")])}};
}
export function villageJasonGraph(state){
 const know=(state.dialogueMemory?.["ch1.brzezina.local7"]?.choices?.["story:mill"]||0)>0;
 return {start:"village_start",nodes:{
  village_start:node("Dotarliśmy bezpiecznie do Brzeziny. Najpierw porozmawiaj z Werą, Nadzieją i sołtysem Dobromirem. Zadbajmy o ludzi, których uratowaliśmy.",[...(know?[choice("mill","Ida widziała ludzi ze skradzioną skrzynią.","village_mill")]:[]),choice("cargo","Dlaczego napastnicy interesowali się skrzynią?","village_cargo"),leave]),
  village_cargo:node("Nie znam jeszcze odpowiedzi. Warto ustalić, komu zależało na ładunku. Nie oskarżajmy całego ludu o czyny tych, którzy na was napadli.",[choice("back","Wróć do rozmowy","village_start"),leave]),
  village_mill:node("Ślad prowadzi do starego młyna poza Brzeziną. Zbadamy go, gdy będziemy gotowi. Jeśli dokumenty przetrwały, dowiemy się, czego szukali napastnicy.",[choice("discuss","Sprawdzimy to razem.",null,true),choice("back","Wróć do rozmowy","village_start")])
 }};
}
export const VILLAGE_TOPICS=Object.freeze({
 inn:{id:"shelter",quest:SHELTER_ID,label:"Czy możesz dać schronienie uratowanym podróżnym?",reply:"Oczywiście. Przygotowałam im miejsce w karczmie. Nadzieja zajmie się rannym. Nie martw się o opłatę za ratunek."},
 herbal:{id:"aid",quest:SHELTER_ID,label:"Przybyliśmy z rannym z karawany. Potrzebuje pomocy.",reply:"Zajmę się nim. Opatrunek chroni ranę, ale musi odpocząć. Powiadomię Werę, by przygotowała miejsce; dziękuję, że go nie zostawiliście."},
 elder:{id:"report",quest:SHELTER_ID,label:"Karawana została napadnięta. Musisz o tym wiedzieć.",reply:"Lena i Radek sprawdzą trakt. Ostatnio ginie coraz więcej ładunków. Nie oskarżę nikogo bez dowodów. Wera pomoże podróżnym, a Ida może wiedzieć coś o przewozie towarów."},
 local7:{id:"mill",quest:MILL_ID,label:"Słyszałaś o skrzyni z napadniętej karawany?",reply:"Widziałam obcych z ciężką skrzynią. Nie przyszli do mojego młyna; pytali o stary, nieczynny młyn za osadą, o którym opowiadał mi ojciec. Poszli dalej traktem. Powiedz o tym Jasonowi."}
});
export function villageTopic(state,npcId){
 const t=VILLAGE_TOPICS[npcId];return t&&state.quests?.[t.quest]?.status==="in_progress"&&!(state.dialogueMemory?.["ch1.brzezina."+npcId]?.choices?.["story:"+t.id]>0)?t:null;
}
export function admittedBrzezina(state){return state?.quests?.[MAIN_PROLOGUE_ID]?.status==="success"&&state.player?.prologue?.awakening==="complete";}
export function villageActors(state){return Object.values(state.encounter?.actors||{}).filter(a=>GROUP_IDS.includes(a.id)&&a.map===VILLAGE&&a.vitals?.hp>0);}
export function canDepart(state,met){
 return state?.player?.map==="prologue_001"&&state.player.floor===0&&met(FINALE_READY,state)&&met({kind:"dialogue",actor:JASON,choice:"rescue_finale:confirm_departure"},state)&&state.quests?.[MAIN_PROLOGUE_ID]?.status==="in_progress";
}
// Prepare a detached snapshot. Only the five real rescued/party actors move.
// The caller advances the clock, validates the completed quest and commits once.
export function planArrival(snapshot,spawn,scene,reserved=[],met){
 if(!canDepart(snapshot,met)||spawn?.map!==VILLAGE||spawn.floor!==0||scene?.id!==VILLAGE||scene.blocked(spawn.x,spawn.y))throw Error("Nie można rozpocząć podróży.");
 const positions=[],used=new Set([spawn.x+","+spawn.y,...reserved.map(p=>p.x+","+p.y)]),seen=new Set([spawn.x+","+spawn.y]),queue=[{x:spawn.x,y:spawn.y}];
 for(let i=0;i<queue.length&&positions.length<GROUP_IDS.length;i++){
  const p=queue[i];
  for(const [dx,dy] of [[-1,0],[0,-1],[0,1],[1,0]]){
   const x=p.x+dx,y=p.y+dy,k=x+","+y;
   if(seen.has(k)||x<0||y<0||x>=scene.width||y>=scene.height||scene.blocked(x,y)||scene.portals?.has(y*scene.width+x)||Math.abs(x-spawn.x)+Math.abs(y-spawn.y)>4)continue;
   seen.add(k);queue.push({x,y});if(!used.has(k)){positions.push({x,y});used.add(k);}
  }
 }
 if(positions.length<GROUP_IDS.length)throw Error("Brak wolnego miejsca dla całej grupy w Brzezinie.");
 const out=structuredClone(snapshot);
 Object.assign(out.player,spawn,{z:scene.elevation?.[spawn.y*scene.width+spawn.x]||0});
 out.camera={x:spawn.x+.5,y:spawn.y+.5,zoom:1};out.worldMode=false;out.paused=false;
 for(let i=0;i<GROUP_IDS.length;i++){
  const a=out.encounter.actors[GROUP_IDS[i]];
  Object.assign(a,{map:VILLAGE,floor:0,...positions[i],cooldown:0});
  if(i===0)a.order="follow";
 }
 return out;
}

// Retain informational topics and their original memory keys after the prologue.
export function withJasonHistory(graph){
 const old=baseFollowup(true,false),hub=old.nodes.wake_hub;
 const history={...hub,choices:[...hub.choices.filter(c=>!["recruit","rescue_finale","leave","plan","next"].includes(c.id)&&c.next!=="wake_plan"),choice("return_current","Wróć do bieżących spraw.",graph.start),leave]};
 const start=graph.nodes[graph.start];
 return {...graph,nodes:{...old.nodes,...graph.nodes,wake_hub:history,[graph.start]:{...start,choices:[...start.choices.filter(c=>c.id!=="leave"),choice("history","Chcę wrócić do wcześniejszej rozmowy.","wake_hub"),...start.choices.filter(c=>c.id==="leave")]}}};
}
