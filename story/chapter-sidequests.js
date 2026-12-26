// CH1-SIDE-001. Optional stories, no dependencies from the main quest.
import {QUESTS as BASE,admittedMill,canMillTravel as baseCan,planMillTravel as basePlan,villageJasonGraph as baseGraph,OLD_MILL,MILL_ROOM,MILL_ID,GROUP_IDS} from "./chapter-mill.js?v=1.0.3";
export * from "./chapter-mill.js?v=1.0.3";
const pro="prologue_001.obj.",village="brzezina_001",mill=MILL_ROOM+".";
const obs=id=>({kind:"observation",id}),heard=(npc,id)=>({kind:"dialogue",actor:"side.brzezina."+npc,choice:"side:"+id});
export const NOTICE_ACTOR="notice.brzezina";
export const noticeTaken=id=>({kind:"dialogue",actor:NOTICE_ACTOR,choice:"take:"+id});
const all=(...conditions)=>({kind:"all",conditions}),any=(...conditions)=>({kind:"any",conditions});
const visit=map=>({kind:"location",map}),awake={kind:"awakening"};
const goal=(id,label,condition,type="investigate")=>({id,label,condition,type,role:"required"});
const quest=(id,title,source,location,discover,goals,difficulty=1,giver=null)=>({id:"side."+id+".v1",title,category:"side",giver,source,priority:2,difficulty,location,participants:giver?[giver]:[],deadline:null,reward:null,consequences:null,dependencies:[],discover,autoAccept:true,goals});
const corpse=[2,3,5,7,8].map(n=>pro+"corpse"+n);
const bodyClues=corpse.map(obs);
const pair=any(...bodyClues.flatMap((a,i)=>bodyClues.slice(i+1).map(b=>all(a,b))));
const captive=choice=>({kind:"dialogue",actor:pro+"scout",choice});
export const SIDE_MILLSTONE=mill+"millstone",SIDE_SACK=mill+"sack";
export const SIDE_OBSERVATIONS={
 [SIDE_MILLSTONE]:{basic:"Na obrzeżu żaren wyryto literę I i niewielki kłos. Między kamieniami zalega stara mąka. Ktoś przerwał pracę, zanim przemielił ostatnią porcję ziarna.",detail:"Na kamieniu widać ślady wieloletnich napraw ręcznie wycinanym klinem."},
 [SIDE_SACK]:{basic:"Na spodzie płóciennego worka zachował się znak kłosa oraz wyblakłe litery: I. i M. Obok leży rozsypane ziarno, od dawna niezdatne do przemiału.",detail:"Worek był łatany tą samą lnianą nicią w kilku miejscach; należał raczej do miejscowej rodziny niż wielkiego kupca."}
};
export const SIDE_CONTACTS={herbal:"Nadzieja",saw:"Olek",smith:"Jaromir",inn:"Wera",local0:"Ada",local7:"Ida",local2:"Witek",local4:"Gaja"};
export const SUPPLIES=Object.freeze([
 {id:"herbs",npc:"herbal",title:"Zioła dla rannych",item:"nature.herb_chamomile",quantity:3,unit:"3 × rumianek",ask:"Czy potrzebujesz ziół dla ocalałych?",offer:"W noc po waszym przybyciu opatrywałam rannych. Zabrakło mi rumianku do przemywania ran. Przynieś trzy porcje; rośnie w okolicy, a jeśli masz już zapas, nie musisz wychodzić z osady.",deliver:"Mam rumianek dla rannych.",reply:"Dobrze, wystarczy na kolejne opatrunki. Tym razem nikt nie będzie musiał czekać do rana."},
 {id:"wood",npc:"saw",title:"Belki na zimę",item:"wood",quantity:3,unit:"3 × drewno",ask:"Czy tartak potrzebuje pomocy?",offer:"Pękła belka przy szopie, a niedługo przyjdą deszcze. Przynieś trzy kawałki drewna. Możesz kupić je od drwala lub pozyskać sam, jeśli masz odpowiedni topór.",deliver:"Przyniosłem drewno na naprawę.",reply:"Dobre, ciężkie drewno. Witek dorobi z niego belkę; szopa wytrzyma kolejną zimę. Masz moje uznanie."},
 {id:"coal",npc:"smith",title:"Ogień w kuźni",item:"charcoal",quantity:2,unit:"2 × węgiel drzewny",ask:"Słyszałem, że kuźnia ma kłopot z opałem.",offer:"Odkąd trakt jest niebezpieczny, dostawy przychodzą jak chcą. Mam naprawić okucia wozu, lecz potrzebuję dwóch porcji węgla drzewnego. Wytwórz je albo zdobądź w handlu.",deliver:"Mam węgiel drzewny.",reply:"W samą porę. Bez ognia nie ma żelaza, a bez żelaza nie będzie wozów. Wreszcie mogę dokończyć robotę."},
 {id:"planks",npc:"local2",title:"Deski do warsztatu",item:"plank",quantity:3,unit:"3 × deska",ask:"Widziałem zamówienie na deski.",offer:"Potrzebuję trzech desek na zamówione drzwi. Przygotuj je w tartaku albo zdobądź w handlu.",deliver:"Mam deski.",reply:"Dobre deski. Mogę zabrać się za drzwi."},
 {id:"flour",npc:"local4",title:"Mąka dla piekarni",item:"flour",quantity:3,unit:"3 × mąka",ask:"Czy nadal potrzebujesz mąki?",offer:"Zapas mąki się kończy. Dostarcz trzy porcje z młyna, żebym mogła upiec chleb dla mieszkańców.",deliver:"Przyniosłem mąkę.",reply:"Dzięki. Jeszcze dziś rozpalę piec."}
]);
export const CONTRACT_DEADLINES=Object.freeze({
 herbs:{minutes:2880,outcome:"expired",penalty:-3},
 wood:{minutes:5760,outcome:"expired",penalty:-2},
 coal:{minutes:4320,outcome:"expired",penalty:-3},
 planks:{minutes:4320,outcome:"expired",penalty:-2},
 flour:{minutes:2880,outcome:"expired",penalty:-3},
 orchard:{minutes:1440,outcome:"failure",penalty:-2}
});
export const contractDeadlineText=id=>{const d=CONTRACT_DEADLINES[id];return d?"Termin: "+(d.minutes===1440?"1 dzień":d.minutes/1440+" dni")+" od przyjęcia. Niedotrzymanie: reputacja "+d.penalty+". Terminowo: reputacja +2.":"";};
const legacy=[
 {id:"board-road",title:"Myto na trakcie",npc:"scout",name:"Lena",field:"stage",steps:[[1,"Porozmawiaj z Leną","scout"],[2,"Ostrzeż sołtysa Dobromira","elder"],[3,"Zatrzymaj Kruka","thug"],[4,"Rozwiąż sprawę Sęka","chief"],[5,"Wróć do sołtysa","elder"]],text:"Kupcy donoszą o bezprawnym mycie. Szukamy odważnej osoby do wyjaśnienia sprawy."},
 {id:"board-fish",title:"Kolacja dla warty",npc:"inn",name:"Wera",field:"fish",steps:[[1,"Porozmawiaj z Werą","inn"],[2,"Dostarcz Werze rybę lub uzgodniony zamiennik","inn"]],text:"Potrzeba świeżej ryby dla strażników. W karczmie czeka potrzebny sprzęt."},
 {id:"board-seal",title:"Pieczęć straży",npc:"smith",name:"Jaromir",field:"letter",steps:[[1,"Porozmawiaj z Jaromirem","smith"],[2,"Zanieś rozkaz Radkowi","guard"],[3,"Wróć z pieczęcią do kowala","smith"]],text:"Kowal prosi o pomoc w sprawdzeniu podejrzanego rozkazu straży."}
];
const progress=(d,min)=>({kind:"village_progress",field:d.field,min});
const contact=(npc,name,id)=>goal("contact","Porozmawiaj z: "+name,heard(npc,id+"_accept"),"talk");
const after=(g,reveal,requires)=>({...g,reveal,requires:[requires]});
export const BOARD_CONTRACTS=Object.freeze([
 ...SUPPLIES.map(d=>({id:d.id,title:d.title,kind:"contract",issuer:SIDE_CONTACTS[d.npc],text:d.offer,requirement:d.unit,deadlineText:contractDeadlineText(d.id)})),
 {id:"orchard",title:"Wieści z sadu",kind:"quest",issuer:"Wera",text:"Potrzebuję posłańca, który przekaże Adzie wiadomość w sprawie dostawy owoców.",deadlineText:contractDeadlineText("orchard")},
 ...legacy.map(d=>({id:d.id,title:d.title,kind:d.id==="board-fish"?"contract":"quest",issuer:d.name,text:d.text,field:d.field}))
]);
export const BOARD_QUEST_IDS=new Set(BOARD_CONTRACTS.map(d=>"side."+d.id+".v1"));
const qs=[
 quest("fallen","Pamięć o poległych","Własne obserwacje","prologue_001",all(awake,visit("prologue_001"),any(...bodyClues)),[
  goal("bodies","Zbadaj dwóch różnych poległych podróżnych z karawany",pair),
  goal("shelter","Zbadaj kryjówkę, w której mogli szukać schronienia",obs(pro+"shelter"))
 ]),
 quest("captivity","Ci, których zabrano","Ślady zasadzki","prologue_001",all(awake,visit("prologue_001"),any(obs(pro+"cage"),obs(pro+"weapon"),captive("hello:ask_role"))),[
  goal("evidence","Zbadaj porzuconą broń i klatkę albo zapytaj rozbrojonego jeńca o rolę i zasadzkę",any(all(obs(pro+"weapon"),obs(pro+"cage")),all(captive("hello:ask_role"),captive("hello:ask_ambush"))))
 ],2),
 ...SUPPLIES.map(d=>({...quest(d.id,d.title,SIDE_CONTACTS[d.npc],village,any(heard(d.npc,d.id+"_accept"),noticeTaken(d.id)),[contact(d.npc,SIDE_CONTACTS[d.npc],d.id),after(goal("deliver","Dostarcz "+d.unit+" — "+SIDE_CONTACTS[d.npc],heard(d.npc,d.id+"_deliver"),"deliver"),heard(d.npc,d.id+"_accept"),"contact")],1,"side.brzezina."+d.npc),deadline:CONTRACT_DEADLINES[d.id],abandonable:true,successReputation:2,...(d.id==="planks"?{availability:{kind:"local_reputation",min:-3}}:{})})),
 {...quest("orchard","Wieści z sadu","Wera",village,any(heard("inn","orchard_accept"),noticeTaken("orchard")),[
  contact("inn","Werą","orchard"),
  after(goal("ada","Przekaż Adzie prośbę Wery o późniejszą dostawę owoców",heard("local0","orchard_message"),"talk"),heard("inn","orchard_accept"),"contact"),
  after(goal("wera","Wróć do Wery z odpowiedzią Ady",heard("inn","orchard_return"),"talk"),heard("local0","orchard_message"),"ada")
 ],2,"side.brzezina.inn"),deadline:CONTRACT_DEADLINES.orchard,abandonable:true,successReputation:2},
 ...legacy.map(d=>({...quest(d.id,d.title,d.name,village,any(noticeTaken(d.id),progress(d,1)),d.steps.map(([min,label],i)=>({...goal("step"+min,label,progress(d,min),"talk"),...(i?{reveal:progress(d,min-1),requires:["step"+(min-1)]}:{})})),1,d.npc),reward:{legacy:true}})),
 quest("mill-memory","Młyn, który pamiętał","Ślady w starym młynie",OLD_MILL,any(obs(SIDE_MILLSTONE),obs(SIDE_SACK)),[
  goal("stone","Zbadaj stare żarna",obs(SIDE_MILLSTONE)),
  goal("sack","Zbadaj porzucony worek",obs(SIDE_SACK)),
  goal("ida","Pokaż Idzie znaki, które odkryłeś w młynie",heard("local7","mill_memory"),"talk")
 ],2,"side.brzezina.local7")
];
export const SIDE_QUESTS=Object.freeze(qs);
export const QUESTS=Object.freeze([...BASE,...SIDE_QUESTS]);
export const SIDE_TARGETS={
 "side.fallen.v1":{bodies:corpse,shelter:[pro+"shelter"]},
 "side.captivity.v1":{evidence:[pro+"weapon",pro+"cage",pro+"scout"]},
 ...Object.fromEntries(SUPPLIES.map(d=>["side."+d.id+".v1",{contact:[d.npc],deliver:[d.npc]}])),
 "side.orchard.v1":{contact:["inn"],ada:["local0"],wera:["inn"]},
 ...Object.fromEntries(legacy.map(d=>["side."+d.id+".v1",Object.fromEntries(d.steps.map(([min,label,npc])=>["step"+min,[npc]]))])),
 "side.mill-memory.v1":{stone:[SIDE_MILLSTONE],sack:[SIDE_SACK],ida:["local7"]}
};
// The old planner is immutable. It requires the active main quest; reuse its
// geometry/party validations on a private copy for optional revisits only.
export function canMillTravel(s,destination){
 if(baseCan(s,destination))return true;
 if(destination!==OLD_MILL||s.quests?.[MILL_ID]?.status!=="success"||!admittedMill(s))return false;
 const view={...s,quests:{...s.quests,[MILL_ID]:{...s.quests[MILL_ID],status:"in_progress"}}};
 return baseCan(view,destination);
}
export function planMillTravel(s,spawn,scene,reserved=[]){
 if(baseCan(s,spawn.map))return basePlan(s,spawn,scene,reserved);
 if(!canMillTravel(s,spawn.map))throw Error("Podejdź do Jasona; podróż nie jest teraz dostępna.");
 const view={...s,quests:{...s.quests,[MILL_ID]:{...s.quests[MILL_ID],status:"in_progress"}}};
 const result=basePlan(view,spawn,scene,reserved);result.quests[MILL_ID].status="success";return result;
}
export function villageJasonGraph(s){
 const graph=baseGraph(s);
 if(s.quests?.[MILL_ID]?.status!=="success")return graph;
 return {...graph,nodes:{...graph.nodes,gogos:{...graph.nodes.gogos,choices:[{id:"travel_mill",label:"Wróćmy jeszcze do starego młyna.",next:null},...graph.nodes.gogos.choices]}}};
}
// The chapter transition is one-way. No optional task can block rescue/departure.
export function closePrologueSideQuests(s){
 for(const q of SIDE_QUESTS.filter(q=>q.location==="prologue_001")){
  const r=s.quests?.[q.id];if(r&&["discovered","accepted","in_progress","suspended"].includes(r.status)){r.status="expired";r.resolvedAt={day:s.clock.day,hour:s.clock.hour,minute:s.clock.minute};}
 }
}
