// CH1-002, continuation of the immutable 0.4.2.0 story definition.
import {QUESTS as BASE,VILLAGE,SHELTER_ID,MILL_ID,GROUP_IDS,MAIN_PROLOGUE_ID,FINALE_READY,admittedBrzezina,villageJasonGraph as baseVillageGraph} from "./chapter-one.js?v=1.0.0";
import {OLD_MILL,MILL_ROOM,MILL_CRATE,isOldMillMap} from "../engine/mfs/old-mill.js?v=1.0.0";
import {FIRST_MANIFESTATION_COST,revealMagic,normalizeMagic} from "../systems/magic.js?v=1.0.0";
export {VILLAGE,SHELTER_ID,MILL_ID,GROUP_IDS,MAIN_PROLOGUE_ID,FINALE_READY,admittedBrzezina,OLD_MILL,MILL_ROOM,MILL_CRATE,isOldMillMap};
export {survivorDialogue,jasonFollowup,villageTopic,canDepart,planArrival} from "./chapter-one.js?v=1.0.0";
export const GOGOS_ID="ch1.gogos.v1";
const JASON=GROUP_IDS[0],said=(choice)=>({kind:"dialogue",actor:JASON,choice}),flag=name=>({kind:"object_flag",id:MILL_CRATE,flag:name}),visit=map=>({kind:"location",map,floor:0}),done=id=>({kind:"quest",id,status:"success"});
const goal=(id,label,condition,type="investigate",reveal)=>({id,label,condition,type,role:"required",...(reveal?{reveal}:{})});
export const QUESTS=Object.freeze([...BASE.map(q=>q.id!==MILL_ID?q:{...q,deferred:false,goals:[
 ...q.goals.filter(g=>g.id!=="old_mill"),
 goal("old_mill","Wyrusz z Jasonem do starego młyna",visit(OLD_MILL),"visit",said("village_mill:discuss")),
 goal("seal","Wejdź do młyna i zbadaj skrzynię",flag("inspected"),"investigate",said("village_mill:discuss")),
 goal("manifest","Rozpoznaj i przełam runiczną pieczęć",flag("opened"),"puzzle",flag("inspected")),
 goal("ledger","Przeczytaj kartę przewozową w skrzyni",{kind:"observation",id:MILL_CRATE},"investigate",flag("opened")),
 goal("explain","Wyjdź z młyna i porozmawiaj z Jasonem o tym, co się stało",said("mill_revelation:understand"),"talk",{kind:"observation",id:MILL_CRATE})
 ]}),{
 id:GOGOS_ID,title:"Droga do Gogosa",category:"main",giver:JASON,source:"Jason Woolf",priority:10,difficulty:2,location:VILLAGE,participants:[JASON],deadline:null,reward:null,consequences:null,dependencies:[MILL_ID],discover:done(MILL_ID),autoAccept:true,deferred:true,
 goals:[goal("return","Wróć z Jasonem do Brzeziny",visit(VILLAGE),"visit"),goal("gogos","Odnajdź Gogosa w Koronogrodzie (dalsza droga w przygotowaniu)",{kind:"dialogue",actor:"city_001.gogos",choice:"training:introduction"},"talk",visit(VILLAGE))]
}]);
const has=(s,key)=>(s.dialogueMemory?.[JASON]?.choices?.[key]||0)>0;
const rec=s=>s.objects?.[MILL_CRATE]||{};
export function admittedMill(s){return admittedBrzezina(s)&&s.quests?.[SHELTER_ID]?.status==="success"&&["in_progress","success"].includes(s.quests?.[MILL_ID]?.status)&&has(s,"village_mill:discuss");}
function ready(s,map){
 const p=s.player,j=s.encounter?.actors?.[JASON];
 return p?.map===map&&p.floor===0&&!s.worldMode&&!s.paused&&!s.encounter?.active&&p.vitals?.hp>0&&s.encounter?.members?.includes(JASON)&&j?.map===map&&j.floor===0&&j.vitals?.hp>0&&Math.abs(j.x-p.x)+Math.abs(j.y-p.y)<=2;
}
export function canMillTravel(s,destination){return admittedMill(s)&&((destination===OLD_MILL&&ready(s,VILLAGE)&&s.quests[MILL_ID].status==="in_progress")||(destination===VILLAGE&&ready(s,OLD_MILL)));}
export function planMillTravel(snapshot,spawn,scene,reserved=[]){
 if(!canMillTravel(snapshot,spawn.map)||spawn.floor!==0||scene?.id!==spawn.map||scene.blocked(spawn.x,spawn.y))throw Error("Podejdź do Jasona; podróż nie jest teraz dostępna.");
 // Prefer real neighboring walkable tiles, not a portal, resident or rescued traveler.
 const used=new Set([...reserved,...Object.values(snapshot.encounter.actors).filter(a=>a.map===spawn.map&&a.id!==JASON&&a.vitals.hp>0)].map(p=>p.x+","+p.y));
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.blocked(x,y)&&!scene.portals?.has(y*scene.width+x)&&!used.has(x+","+y);
 const pairs=[];
 for(let radius=0;radius<=3;radius++)for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++){
  if(Math.abs(dx)+Math.abs(dy)!==radius)continue;const x=spawn.x+dx,y=spawn.y+dy;if(!free(x,y))continue;
  for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]])if(free(x+a,y+b))pairs.push([{x,y},{x:x+a,y:y+b}]);
 }
 if(!pairs.length)throw Error("Brak wolnego miejsca na przybycie.");
 const out=structuredClone(snapshot),[p,j]=pairs[0];Object.assign(out.player,spawn,p,{z:scene.elevation?.[p.y*scene.width+p.x]||0});Object.assign(out.encounter.actors[JASON],{map:spawn.map,floor:0,...j,order:"follow",cooldown:0});out.camera={x:p.x+.5,y:p.y+.5,zoom:1};out.worldMode=false;return out;
}
const choice=(id,label,next,remember=false)=>({id,label,next,...(remember?{remember:true}:{})});
const leave=choice("leave","Zakończ rozmowę",null);
const node=(text,choices)=>({text,choices});
export function villageJasonGraph(s){
 const graph=baseVillageGraph(s);
 if(s.quests?.[MILL_ID]?.status==="success")return {start:"gogos",nodes:{gogos:node("Moja droga prowadzi do innych śladów Kryształów Adanosa. Gogos mieszka w Koronogrodzie. Powiedz mu, że przysyła cię Jason Woolf. Najpierw wracajmy do osady. Przygotuję wskazówki do drogi.",[leave])}};
 if(!admittedMill(s))return graph;
 return {...graph,nodes:{...graph.nodes,village_start:{...graph.nodes.village_start,choices:[choice("travel_mill","Wyruszmy do starego młyna.",null),...graph.nodes.village_start.choices]}}};
}
export function millJasonGraph(s){
 const revealed=normalizeMagic(s.player.magic,s.player)&&rec(s).opened===true;
 const read=revealed&&rec(s).observation?.source===MILL_CRATE;
 return {start:"mill_start",nodes:{
  mill_start:node(read?"Wyczuwam, że wydarzyło się coś niezwykłego. Co odkryłeś?":revealed?"Poczułem impuls energii. Wróć do skrzyni, zobacz, co skrywa.":"Młyn wygląda na opuszczony. Zostałem przy wejściu. Sprawdź środek — może pozostawiono ślad ładunku.",[...(read?[choice("explain","Pieczęć pękła, gdy jej dotknąłem. W skrzyni była karta przewozowa.","mill_revelation")]:[]),choice("return_village","Wróćmy do Brzeziny.",null),leave]),
  mill_revelation:{text:"To, co opisujesz, nie jest zwyczajnym przypadkiem.",pages:["To, co opisujesz, nie jest zwyczajnym przypadkiem. Masz predyspozycje do magii. Nie próbuj jeszcze powtarzać tego na ludziach — bez nauki możesz zrobić krzywdę sobie albo komuś innemu.","Karta przewozowa wspomina o dostawie fragmentu kamienia i znaku równowagi. Szukam Kryształów Adanosa. Nie wiem jeszcze, czy przewożono jeden z nich, ale ślad jest ważny.","Nie mogę teraz zostać twoim nauczycielem. W Koronogrodzie mieszka mój przyjaciel Gogos. Powiedz mu, że cię przysyłam. On nauczy cię podstaw. Spotkamy się ponownie, gdy będziesz gotów."],choices:[choice("understand","Znajdę Gogosa. Wróćmy najpierw do osady.",null,true),choice("back","Jeszcze chwilę zostańmy.","mill_start")]}
 }};
}
export function storyActors(s){return Object.values(s.encounter?.actors||{}).filter(a=>GROUP_IDS.includes(a.id)&&a.map===s.player.map&&a.vitals?.hp>0);}
export const MILL_NOTE={basic:"Karta przewozowa: skrzynia miała trafić do opuszczonego młyna, skąd odebrał ją posłaniec. Spisano fragment kamienia i znak równowagi. Miejsce dalszej dostawy zostało wydrapane.",detail:"Pieczęć na karcie nie odpowiada znakowi żadnego znanego przewoźnika z karawany."};
export function millActions(s,o){
 if(o?.id!==MILL_CRATE)return null;
 if(!admittedMill(s)||s.player.map!==MILL_ROOM||s.paused||s.encounter?.active||!(s.player.vitals?.hp>0))return [];
 const r=rec(s);
 return [{id:"mill_inspect",label:"Zbadaj runiczną pieczęć"},...(r.inspected&&!r.opened?[{id:"mill_manifest",label:"Dotknij pieczęci — skup się na pulsowaniu"}]:[]),...(r.opened&&normalizeMagic(s.player.magic,s.player)?[{id:"mill_read",label:"Przeczytaj kartę przewozową"}]:[])];
}
// Called ONLY with the actual adjacent object; the seal cannot be toggled or cast at remotely.
export function useMillAction(s,o,action,observe){
 const g=o?.geometry,p=s.player;
 if(!g||Math.abs(p.x-g.x)+Math.abs(p.y-g.y)>1||!millActions(s,o)?.some(a=>a.id===action))return "Ta czynność nie jest dostępna.";
 s.objects||={};const r=s.objects[MILL_CRATE]||=( {inspected:false,opened:false} );
 if(action==="mill_inspect"){r.inspected=true;return r.opened?"Pieczęć jest pęknięta. Wieko ustąpiło.":"Na wieku drży blady znak. Gdy wyciągasz dłoń, czujesz ciepło pod skórą. Zamek nie ma otworu na klucz.";}
 if(action==="mill_manifest"){
  if(r.opened||normalizeMagic(p.magic,p)||!revealMagic(p))return "Nie możesz ponownie wyzwolić tego impulsu.";
  r.opened=true;return "Błysk przeskakuje z twoich palców na runę. Pieczęć pęka, a wieko odskakuje. Ujawniono potencjał magii · −"+FIRST_MANIFESTATION_COST+" many. W środku leży karta przewozowa.";
 }
 if(action==="mill_read"){const o2=observe(s,o,r);return o2?.basic||MILL_NOTE.basic;}
 return "Nieznana czynność.";
}
