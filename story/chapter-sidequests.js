// CH1-SIDE-001. Optional stories, no dependencies from the main quest.
import {QUESTS as BASE,admittedMill,canMillTravel as baseCan,planMillTravel as basePlan,villageJasonGraph as baseGraph,OLD_MILL,MILL_ROOM,MILL_ID,GROUP_IDS} from "./chapter-mill.js?v=1.0.0";
export * from "./chapter-mill.js?v=1.0.0";
const pro="prologue_001.obj.",village="brzezina_001",mill=MILL_ROOM+".";
const obs=id=>({kind:"observation",id}),heard=(npc,id)=>({kind:"dialogue",actor:"side.brzezina."+npc,choice:"side:"+id});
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
export const SIDE_CONTACTS={herbal:"Nadzieja",saw:"Olek",smith:"Jaromir",inn:"Wera",local0:"Ada",local7:"Ida"};
export const SUPPLIES=Object.freeze([
 {id:"herbs",npc:"herbal",title:"Zioła dla rannych",item:"nature.herb_chamomile",quantity:3,unit:"3 × rumianek",ask:"Czy potrzebujesz ziół dla ocalałych?",offer:"W noc po waszym przybyciu opatrywałam rannych. Zabrakło mi rumianku do przemywania ran. Przynieś trzy porcje; rośnie w okolicy, a jeśli masz już zapas, nie musisz wychodzić z osady.",deliver:"Mam rumianek dla rannych.",reply:"Dobrze, wystarczy na kolejne opatrunki. Tym razem nikt nie będzie musiał czekać do rana."},
 {id:"wood",npc:"saw",title:"Belki na zimę",item:"wood",quantity:3,unit:"3 × drewno",ask:"Czy tartak potrzebuje pomocy?",offer:"Pękła belka przy szopie, a niedługo przyjdą deszcze. Przynieś trzy kawałki drewna. Możesz kupić je od drwala lub pozyskać sam, jeśli masz odpowiedni topór.",deliver:"Przyniosłem drewno na naprawę.",reply:"Dobre, ciężkie drewno. Witek dorobi z niego belkę; szopa wytrzyma kolejną zimę. Masz moje uznanie."},
 {id:"coal",npc:"smith",title:"Ogień w kuźni",item:"charcoal",quantity:2,unit:"2 × węgiel drzewny",ask:"Słyszałem, że kuźnia ma kłopot z opałem.",offer:"Odkąd trakt jest niebezpieczny, dostawy przychodzą jak chcą. Mam naprawić okucia wozu, lecz potrzebuję dwóch porcji węgla drzewnego. Wytwórz je albo zdobądź w handlu.",deliver:"Mam węgiel drzewny.",reply:"W samą porę. Bez ognia nie ma żelaza, a bez żelaza nie będzie wozów. Wreszcie mogę dokończyć robotę."}
]);
const qs=[
 quest("fallen","Pamięć o poległych","Własne obserwacje","prologue_001",all(awake,visit("prologue_001"),any(...bodyClues)),[
  goal("bodies","Zbadaj dwóch różnych poległych podróżnych z karawany",pair),
  goal("shelter","Zbadaj kryjówkę, w której mogli szukać schronienia",obs(pro+"shelter"))
 ]),
 quest("captivity","Ci, których zabrano","Ślady zasadzki","prologue_001",all(awake,visit("prologue_001"),any(obs(pro+"cage"),obs(pro+"weapon"),captive("hello:ask_role"))),[
  goal("evidence","Zbadaj porzuconą broń i klatkę albo zapytaj rozbrojonego jeńca o rolę i zasadzkę",any(all(obs(pro+"weapon"),obs(pro+"cage")),all(captive("hello:ask_role"),captive("hello:ask_ambush"))))
 ],2),
 ...SUPPLIES.map(d=>quest(d.id,d.title,SIDE_CONTACTS[d.npc],village,heard(d.npc,d.id+"_accept"),[goal("deliver","Dostarcz "+d.unit+" — "+SIDE_CONTACTS[d.npc],heard(d.npc,d.id+"_deliver"),"deliver")],1,"side.brzezina."+d.npc)),
 quest("orchard","Wieści z sadu","Wera",village,heard("inn","orchard_accept"),[
  goal("ada","Przekaż Adzie prośbę Wery o późniejszą dostawę owoców",heard("local0","orchard_message"),"talk"),
  goal("wera","Wróć do Wery z odpowiedzią Ady",heard("inn","orchard_return"),"talk")
 ],2,"side.brzezina.inn"),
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
 ...Object.fromEntries(SUPPLIES.map(d=>["side."+d.id+".v1",{deliver:[d.npc]}])),
 "side.orchard.v1":{ada:["local0"],wera:["inn"]},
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
