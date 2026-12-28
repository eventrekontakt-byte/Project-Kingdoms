// CH1-003: actual campaign continuation into Koronogród (stable city_001 IDs).
import {followThroughDoor,followsPortal} from "../engine/campaign-polish.js?v=1.0.2";
import {QUESTS as BASE, GOGOS_ID, MILL_ID, MAIN_PROLOGUE_ID, admittedBrzezina, villageJasonGraph as baseVillageGraph, SIDE_TARGETS as BASE_TARGETS} from "./chapter-sidequests.js?v=1.0.6";
import {normalizeMagic,learnSpell,spendMana} from "../systems/magic.js?v=1.0.0";
import {beginDialogue,rememberDialogueChoice} from "../systems/dialogue.js?v=1.2.0";
import {recordHeard} from "../systems/journal.js?v=1.1.0";
import {itemTradable} from "../systems/market-goods.js?v=1.0.0";
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {awardGeneralXP} from "../systems/progression.js?v=1.0.0";
export * from "./chapter-sidequests.js?v=1.0.6";
export const CITY_MAP="city_001",CITY_NAME="Koronogród",GOGOS="city_001.gogos",TRAINING_ID="ch1.training.v1",CITY_TRAVEL_MINUTES=120;
const JASON="prologue_001.obj.jason",VILLAGE="brzezina_001";
const actor=id=>"city_001."+id;
const said=(id,key)=>({kind:"dialogue",actor:id,choice:key});
const done=id=>({kind:"quest",id,status:"success"});
const visit=map=>({kind:"location",map});
const goal=(id,label,condition,type="talk",reveal)=>({id,label,condition,type,role:"required",...(reveal?{reveal}:{})});
const quest=(id,title,giver,source,discover,goals,category="side",dependencies=[])=>({id,title,category,giver,source,priority:category==="main"?10:2,difficulty:2,location:CITY_MAP,participants:[giver],deadline:null,reward:null,consequences:null,dependencies,discover,autoAccept:true,goals});
const training=key=>said(GOGOS,"training:"+key);
export const CITY_SIDE=Object.freeze([
 {id:"city-flour",title:"Mąka przed świtem",giver:"dobromir",source:"Dobromir Wąs",ask:"Czy piekarnia potrzebuje pomocy?",brief:"Dostawa z młyna się spóźnia. Przynieś trzy porcje mąki, żebym mógł rozpocząć następny wypiek. Hagan ma zapasy w młynie na wschodzie.",item:"flour",quantity:3,label:"3 × mąka",reward:16,finish:"Teraz wystarczy na poranne bochny. Dobra robota."},
 {id:"city-herbs",title:"Zioła przed zmrokiem",giver:"elwira",source:"Elwira Venn",ask:"Czy brakuje ci składników?",brief:"Przywieziono rannych z traktu. Potrzebuję trzech porcji rumianku. Zdobędziesz go u Neris albo w Brzezinie.",item:"nature.herb_chamomile",quantity:3,label:"3 × rumianek",reward:18,finish:"Nie będziemy musieli przerywać opatrywania rannych."},
 {id:"city-coal",title:"Żar pod koroną",giver:"radosz",source:"Radosz Żelaznoręki",ask:"Potrzebujesz opału do kuźni?",brief:"Naprawiam okucia miejskiej bramy. Brakuje dwóch porcji węgla drzewnego; zdobądź je od Neris lub dostarcz własne.",item:"charcoal",quantity:2,label:"2 × węgiel drzewny",reward:15,finish:"Żar wrócił do paleniska. Brama będzie gotowa."},
 {id:"city-letter",title:"Pismo spod murów",giver:"oskar",source:"Oskar z Bramy",ask:"Masz jakieś zlecenie?",brief:"Przekaż Iwowi w ratuszu meldunek: nocna warta widziała podejrzane wozy na zachodnim trakcie. Wróć z jego odpowiedzią.",contact:"iwo",contactName:"Iwo Srebrnopióry",contactAsk:"Przynoszę meldunek Oskara.",contactReply:"Zapiszę go w księdze. Niech Oskar sprawdza oznaczenia wozów, a nie zatrzymuje wszystkich podróżnych.",reward:14,finish:"Zrozumiałem. Od dziś wartownicy sprawdzą oznaczenia."},
 {id:"city-account",title:"Rachunek Pod Koroną",giver:"meria",source:"Meria",ask:"Dlaczego jesteś zatroskana?",brief:"Neris nie rozliczyła ostatniej dostawy do karczmy. Zapytaj, czy otrzymała mój rachunek — bez grożenia jej.",contact:"neris",contactName:"Neris",contactAsk:"Meria pyta o rachunek za dostawę.",contactReply:"Rachunek zaginął w księdze dostaw. Przekaż, że sprawdziłam wpis; rozliczę należność najbliższego ranka.",reward:16,finish:"Dobrze, wystarczy mi jej słowo. Nie trzeba było kłótni."},
 {id:"city-notes",title:"Zeszyt Linny",giver:"linna",source:"Linna",ask:"Czego szukasz?",brief:"Zostawiłam zeszyt po lekcjach. Gogos sprzątał salę; zapytaj, czy go znalazł.",contact:"gogos",contactName:"Gogos",contactAsk:"Linna szuka swojego zeszytu.",contactReply:"Znalazłem go pod ławą. Leży w szafie z księgami; Linna może zabrać go po lekcji.",reward:10,finish:"Wiedziałam, że nigdzie stąd nie zniknął. Dziękuję!"}
]);
const sideId=d=>"side."+d.id+".v1",sideKey=(d,step)=>"city:"+d.id+"_"+step;
const sideCondition=(d,who,step)=>said(actor(who),sideKey(d,step));
export const CITY_NOTICE_ACTOR="notice.city_001";
export const cityNoticeTaken=id=>said(CITY_NOTICE_ACTOR,"take:"+id);
export const CITY_BOARD_QUEST_IDS=new Set(CITY_SIDE.map(sideId));
export const CITY_BOARD_CONTRACTS=Object.freeze(CITY_SIDE.map(d=>({id:d.id,title:d.title,kind:d.item?"contract":"quest",issuer:d.source,text:d.brief,requirement:d.label,rewardText:d.reward+" monet"})));
const citySideQuests=CITY_SIDE.map(d=>({...quest(sideId(d),d.title,actor(d.giver),d.source,{kind:"any",conditions:[sideCondition(d,d.giver,"accept"),cityNoticeTaken(d.id)]},[
 {...goal("briefing","Porozmawiaj z: "+d.source,sideCondition(d,d.giver,"accept")),retroactive:true},
 ...(d.item?[{...goal("deliver","Dostarcz "+d.label+" — "+d.source,sideCondition(d,d.giver,"finish"),"deliver"),requires:["briefing"]}]:[
  {...goal("contact","Porozmawiaj z: "+d.contactName,sideCondition(d,d.contact,"contact")),requires:["briefing"]},
  {...goal("return","Wróć do: "+d.source,sideCondition(d,d.giver,"finish")),requires:["contact"]}])
 ]),reward:{legacy:true},summary:d.brief}));
export const QUESTS=Object.freeze([...BASE.map(q=>q.id!==GOGOS_ID?q:{...q,deferred:false,goals:[...q.goals.filter(g=>g.id==="return"),goal("city","Dotrzyj do Koronogrodu",visit(CITY_MAP),"visit"),goal("gogos","Znajdź Gogosa w miejskiej szkole",training("introduction"))]}),{...quest(TRAINING_ID,"Pierwsza lekcja Formistów",GOGOS,"Gogos",training("theory"),[
 goal("theory","Poznaj zasadę przepływu Esencji Dusz",training("theory")),
 goal("spark","Naucz się Iskry",training("spark")),
 goal("practice_spark","Wykonaj ćwiczenie z Iskrą",training("practice_spark")),
 goal("heal","Naucz się Opatrzenia",training("heal")),
 goal("practice_heal","Wykonaj ćwiczenie z Opatrzeniem",training("practice_heal")),
 goal("finish","Zakończ szkolenie u Gogosa",training("finish"))
],"side",[GOGOS_ID]),reward:{legacy:true}},...citySideQuests]);
export const SIDE_TARGETS={...BASE_TARGETS,[TRAINING_ID]:Object.fromEntries(["theory","spark","practice_spark","heal","practice_heal","finish"].map(id=>[id,[GOGOS]])),...Object.fromEntries(CITY_SIDE.map(d=>[sideId(d),d.item?{briefing:[actor(d.giver)],deliver:[actor(d.giver)]}:{briefing:[actor(d.giver)],contact:[actor(d.contact)],return:[actor(d.giver)]}]))};
export const admittedCity=s=>admittedBrzezina(s)&&s.quests?.[MILL_ID]?.status==="success"&&!!normalizeMagic(s.player?.magic,s.player);
export function canCityTravel(s,destination){
 const p=s.player,j=s.encounter?.actors?.[JASON];if(!admittedCity(s)||!p||p.floor!==0||s.worldMode||s.paused||s.encounter?.active||!(p.vitals?.hp>0))return false;
 if(destination===CITY_MAP)return p.map===VILLAGE&&j?.map===VILLAGE&&j.floor===p.floor&&!j.escaped&&!j.departed&&s.encounter?.members?.includes(JASON)&&j.vitals?.hp>0&&Math.abs(j.x-p.x)+Math.abs(j.y-p.y)<=2;
 return destination===VILLAGE&&p.map===CITY_MAP&&p.x<=13&&Math.abs(p.y-75)<=3;
}
export function planCityTravel(snapshot,spawn,scene,reserved=[]){
 if(!canCityTravel(snapshot,spawn.map)||scene?.id!==spawn.map||spawn.floor!==0)throw Error("Podróż nie jest jeszcze dostępna.");
 const used=new Set([...reserved,...Object.values(snapshot.encounter?.actors||{}).filter(a=>a.map===spawn.map&&!a.escaped&&!a.departed&&a.vitals?.hp>0)].filter(a=>a.x!=null).map(a=>a.x+","+a.y));
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.blocked(x,y)&&!scene.portals?.has(y*scene.width+x)&&!scene.doors?.has(y*scene.width+x)&&!used.has(x+","+y);
 let target=null;for(let r=0;r<=4&&!target;r++)for(let dx=-r;dx<=r&&!target;dx++)for(let dy=-r;dy<=r&&!target;dy++)if(Math.abs(dx)+Math.abs(dy)===r&&free(spawn.x+dx,spawn.y+dy))target={x:spawn.x+dx,y:spawn.y+dy};
 if(!target)throw Error("Nie ma bezpiecznego miejsca przybycia.");
 const out=structuredClone(snapshot);Object.assign(out.player,spawn,target,{z:scene.elevation?.[target.y*scene.width+target.x]||0});out.camera={x:target.x+.5,y:target.y+.5,zoom:1};out.worldMode=false;out.cityTask=null;
 for(const id of out.encounter?.members||[]){
  const a=out.encounter.actors[id];
  if(id===JASON||!followsPortal(a,snapshot.player))continue;
  if(!followThroughDoor(out,a,snapshot.player,out.player,scene,reserved.map(n=>({...n,map:spawn.map}))))
   throw Error("Brak wolnego miejsca dla drużyny przy wejściu.");
 }
 // Jason remains at Brzezina to prepare his separate search for the jewels.
 const j=out.encounter?.actors?.[JASON];if(j&&spawn.map===CITY_MAP)j.order="hold";if(j&&spawn.map===VILLAGE)j.order="follow";
 return out;
}
export function villageJasonGraph(s){
 const graph=baseVillageGraph(s);if(!admittedCity(s))return graph;
 return {start:"gogos",nodes:{gogos:{text:s.quests?.[GOGOS_ID]?.status==="success"?"Dotarłeś do Gogosa. To najważniejsze. Zostań w Koronogrodzie tyle, ile potrzebujesz — nie musimy się spieszyć.": "Koronogród leży przy królewskim trakcie. Gogos — krasnoludzki mistrz Formistów — uczy w miejskiej szkole. Powiedz mu, że przysyła cię Jason Woolf. Ja uzupełnię zapasy w Brzezinie, zanim ruszę tropem Klejnotów Adanosa.",choices:[{id:"travel_city",label:"Wyruszam do Koronogrodu.",next:null},{id:"leave",label:"Jeszcze nie teraz.",next:null}]}}};
}
// Find the first real portal toward a target in another interior/exterior.
export function questPortalPoint(from,target,sceneFor,doorStates={}){
 if(!from||!target)return null;if(from.map===target.map&&from.floor===(target.floor||0))return target;
 const initial=sceneFor(from.map);if(!initial)return null;
 const queue=[{map:from.map,first:null}],seen=new Set([from.map]);
 for(let i=0;i<queue.length&&i<256;i++){
  const cur=queue[i],scene=sceneFor(cur.map);if(!scene)continue;
  const portals=[...(scene.portals||[])];
  if(!cur.first)portals.sort((a,b)=>Math.abs(a[0]%scene.width-from.x)+Math.abs(Math.floor(a[0]/scene.width)-from.y)-(Math.abs(b[0]%scene.width-from.x)+Math.abs(Math.floor(b[0]/scene.width)-from.y)));
  for(const [k,d] of portals){const door=scene.doors?.get(k);if(!d?.map||seen.has(d.map)||door&&(doorStates[door.id]||door.initial)==="locked")continue;const first=cur.first||{x:k%scene.width,y:Math.floor(k/scene.width)};if(d.map===target.map)return first;seen.add(d.map);queue.push({map:d.map,first});}
 }
 return null;
}
const known=(s,id,key)=>(s.dialogueMemory?.[id]?.choices?.[key]||0)>0;
function mark(s,n,key,reply){const [node,choice]=key.split(":");rememberDialogueChoice(beginDialogue(s.dialogueMemory??={},n.id,s.clock.day),node,{id:choice,remember:true});if(!known(s,n.id,key))return false;recordHeard(s,n.id,key,reply);return true;}
const action=(id,label,reply)=>({id,label,reply});
const lessons=[
 action("introduction","Jason Woolf przysłał mnie do ciebie.","Jason Woolf? Dawno go nie widziałem. Usiądź, opowiedz mi o młynie. Skoro pieczęć odpowiedziała na twój dotyk, masz dar kształtowania Esencji. Jason słusznie cię do mnie przysłał. Jesteś tu bezpieczny — odpocznij i poznaj miasto. Gdy zechcesz, pokażę ci podstawy magii. Nie musisz podejmować tej decyzji teraz."),
 action("theory","Chciałbym poznać podstawy magii.","Esencja Dusz tkwi w istotach i świecie. Formista nie rozkazuje bogom: skupia własną wolę i rozum, prowadząc przepływ. Mana jest ograniczona; nie wymuszaj cudu, gdy jej zabraknie."),
 action("spark","Naucz mnie Iskry.","Iskra — pierwszy impuls magii przemiany. Kosztuje 8 MP. Użyjesz jej na wrogim stworzeniu w zasięgu czterech pól; ściana zatrzyma energię."),
 action("practice_spark","Spróbuję skierować Iskrę w kamień ćwiczebny (8 MP).","Dobrze. Udało ci się uwolnić impuls bez rozpraszania energii. Powtórzenie przyjdzie z praktyką."),
 action("heal","Naucz mnie Opatrzenia.","Opatrzenie — podstawowa magia leczenia. Kosztuje 8 MP i przywraca część zdrowia. Nie usunie wszystkich urazów; nie zastąpi odpoczynku i lekarza."),
 action("practice_heal","Przeprowadzę ćwiczenie Opatrzenia (8 MP).","Zapanowałeś nad przepływem. Umiejętność leczenia wymaga jeszcze więcej cierpliwości niż atak."),
 action("finish","Czy jestem gotów na dalszą drogę?","Opanowałeś podstawy. Pamiętaj, by używać ich rozważnie. Jason poszukuje Klejnotów Adanosa — nie ujawniaj tego każdemu. Na razie ćwicz w swoim tempie i poznawaj Koronogród. Nie musisz podejmować kolejnego zadania.")
];
const activeQuest=r=>["accepted","in_progress"].includes(r?.status);
const canStartQuest=(s,id)=>s.quests?.[id]?["discovered","accepted","in_progress"].includes(s.quests[id].status):Object.keys(s.quests||{}).length<512;
export function cityTopics(s,n){
 if(!(admittedCity(s)||!s.player?.prologue&&s.dialogueMemory?.[CITY_NOTICE_ACTOR]?.visits)||!n?.id?.startsWith("city_001.")||!s.player.map.startsWith("city_001"))return [];
 const out=[];
 if(n.id===GOGOS&&admittedCity(s)){const next=lessons.find(a=>!known(s,GOGOS,"training:"+a.id));if(next&&(next.id==="introduction"?activeQuest(s.quests?.[GOGOS_ID]):s.quests?.[GOGOS_ID]?.status==="success"&&(next.id==="theory"?canStartQuest(s,TRAINING_ID):activeQuest(s.quests?.[TRAINING_ID]))))out.push({...next,id:"training:"+next.id});}
 for(const d of CITY_SIDE){
  const accepted=known(s,actor(d.giver),sideKey(d,"accept")),finished=known(s,actor(d.giver),sideKey(d,"finish"));
  if(finished||!(accepted?activeQuest(s.quests?.[sideId(d)]):canStartQuest(s,sideId(d))))continue;
  if(n.id===actor(d.giver)){
   if(!accepted)out.push(action(sideKey(d,"accept"),d.ask,d.brief));
   else if(d.item||known(s,actor(d.contact),sideKey(d,"contact")))out.push(action(sideKey(d,"finish"),d.item?"Przyniosłem "+d.label+".":"Wracam z odpowiedzią.",d.finish));
  }
  if(accepted&&d.contact&&n.id===actor(d.contact)&&!known(s,n.id,sideKey(d,"contact")))out.push(action(sideKey(d,"contact"),d.contactAsk,d.contactReply));
 }
 return out;
}
export function applyCityTopic(s,n,id){
 const p=s.player;if(!p||!n||s.paused||s.worldMode||s.encounter?.active||!(p.vitals?.hp>0)||n.sleeping||n.home?.sleep||n.vitals?.hp===0||n.escaped||n.map!==p.map||(n.floor||0)!==p.floor||Math.abs(n.x-p.x)+Math.abs(n.y-p.y)!==1)return {ok:false,reply:"Podejdź do rozmówcy, gdy będzie dostępny."};
 const t=cityTopics(s,n).find(a=>a.id===id);if(!t)return {ok:false,reply:"Nie ma teraz takiej sprawy."};
 // Prepare a detached transaction: a rejected dialogue must not teach a spell,
 // drain mana, consume goods, pay coins or advance dialogue counters.
 const sim={...s,player:structuredClone(p),dialogueMemory:structuredClone(s.dialogueMemory||{}),journal:structuredClone(s.journal||{tracked:null,statements:{}}),inventory:structuredClone(s.inventory||[])};
 const d=CITY_SIDE.find(d=>sideKey(d,"finish")===id),rows=d?.item?sim.inventory.filter(r=>r.itemId===d.item&&itemTradable(r,sim)):[];
 if(d?.item&&rows.reduce((a,r)=>a+r.quantity,0)<d.quantity)return {ok:false,reply:"Potrzebuję jeszcze "+d.label+" legalnego towaru."};
 if(!mark(sim,n,id,t.reply))return {ok:false,reply:"Nie udało się zapisać rozmowy."};
 if(id==="training:spark"||id==="training:heal"){if(!learnSpell(sim.player,id.split(":")[1]))return {ok:false,reply:"Najpierw opanuj podstawy."};}
 if(id.startsWith("training:practice_")&&(!normalizeMagic(sim.player.magic,sim.player)?.known.includes(id.split("_")[1])||!spendMana(sim.player,8)))return {ok:false,reply:"Brakuje ci many. Odpocznij chwilę i spróbuj ponownie."};
 if(d){
  if(d.item){let left=d.quantity;for(const r of rows){const q=Math.min(left,r.quantity);r.quantity-=q;left-=q;if(!left)break;}sim.inventory=sim.inventory.filter(r=>r.quantity>0);}
  addItems(sim.inventory,[{itemId:"coins",quantity:d.reward}]);awardGeneralXP(sim,sideId(d),30,{repeatable:false});
 }
 if(id==="training:finish")awardGeneralXP(sim,TRAINING_ID,100,{repeatable:false});
 s.dialogueMemory=sim.dialogueMemory;s.journal=sim.journal;
 if(id==="training:spark"||id==="training:heal"||id.startsWith("training:practice_"))p.magic=sim.player.magic;
 if(d||id==="training:finish")p.progression=sim.player.progression;
 if(d)s.inventory=sim.inventory;
 return {ok:true,reply:t.reply+(d?" Otrzymujesz "+d.reward+" monet.":"")};
}
