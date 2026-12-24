// GMS M13, STORY-001B. Keep the existing personal exploration quest first.
const obj=id=>"prologue_001.obj."+id;
const clue=(id,detail=false)=>({kind:"observation",id:obj(id),detail});
const any=(...conditions)=>({kind:"any",conditions});
const wreck=any(clue("wreck1"),clue("wreck2"));
const tracks=any(clue("tracks1"),clue("tracks2"),clue("tracks3"));
const awake={kind:"awakening"},party={kind:"party",id:obj("jason")};
const heard=(choice)=>({kind:"dialogue",actor:obj("survivor"),choice});
const met=any(heard("survivor_start:help"),heard("survivor_start:ask"));
const aid=heard("survivor_aid:aid"),account=any(heard("survivor_account:acknowledge"),{kind:"escort",id:obj("survivor")});
const scout=any({kind:"neutralized",id:obj("scout")},{kind:"escort",id:obj("survivor")});
const rescued={kind:"all",conditions:[1,2,3].map(n=>({kind:"escort",id:obj("prisoner"+n)}))};
const camp={kind:"all",conditions:[1,2,3,4].map(n=>({kind:"neutralized",id:obj("orc"+n)}))};
const escorted={kind:"all",conditions:[rescued,{kind:"escort",id:obj("survivor")}]};
export const FINALE_READY={kind:"all",conditions:[awake,party,wreck,met,aid,account,scout,camp,escorted,{kind:"safe_group"},...["jason","prisoner1","prisoner2","prisoner3","survivor"].map(id=>({kind:"near_actor",id:obj(id),radius:6}))]};
const finaleTalk={kind:"dialogue",actor:obj("jason"),choice:"rescue_finale:confirm_departure"};
export const MAIN_PROLOGUE_ID="prologue.crossroads.v1";
export const QUESTS=Object.freeze([{
 id:"prologue.explore-ambush.v1",title:"Ślady zasadzki",category:"personal",giver:null,source:"Własne obserwacje",priority:1,difficulty:1,location:"prologue_001",participants:[],deadline:null,reward:null,consequences:null,dependencies:[],
 discover:any(wreck,tracks),autoAccept:true,
 goals:[
  {id:"wreck",type:"investigate",role:"required",label:"Zbadaj jeden z wraków karawany",condition:wreck},
  {id:"tracks",type:"investigate",role:"required",label:"Zbadaj dowolne ślady na ziemi",condition:tracks},
  {id:"detail",type:"discover",role:"optional",label:"Rozpoznaj dodatkowy szczegół śladów",condition:any(clue("tracks1",true),clue("tracks2",true),clue("tracks3",true))}
 ]
},{
 id:MAIN_PROLOGUE_ID,title:"Na rozdrożu",category:"main",giver:obj("jason"),source:"Rozmowa z Jasonem",priority:10,difficulty:2,location:"prologue_001",participants:[obj("jason")],deadline:null,reward:null,consequences:null,dependencies:[],
 discover:{kind:"all",conditions:[awake,{kind:"location",map:"prologue_001",floor:0}]},autoAccept:true,deferred:true,
 goals:[
  {id:"awaken",type:"talk",role:"required",label:"Porozmawiaj z Jasonem po przebudzeniu",condition:awake},
  {id:"party",type:"recruit",role:"required",label:"Wyrusz razem z Jasonem",condition:party},
  {id:"wreck",type:"investigate",role:"required",label:"Zbadaj wraki karawany",condition:wreck},
  {id:"baggage",type:"find",role:"optional",label:"Odzyskaj osobisty dobytek",condition:{kind:"baggage",id:obj("baggage")}},
  {id:"tracks",type:"investigate",role:"optional",label:"Zbadaj ślady podróżnych",condition:tracks,reveal:wreck},
  {id:"survivor",type:"talk",role:"required",label:"Odszukaj i porozmawiaj z ocalałym",condition:met,reveal:any(wreck,tracks)},
  {id:"aid",type:"protect",role:"required",label:"Udziel rannemu pierwszej pomocy",condition:aid,reveal:met},
  {id:"account",type:"discover",role:"required",label:"Dowiedz się, co stało się z pozostałymi",condition:account,reveal:met},
  {id:"scout",type:"defeat",role:"required",label:"Pokonaj lub zmuś do poddania orkijskiego zwiadowcę",condition:scout,reveal:account},
  {id:"camp",type:"defeat",role:"required",label:"Unieszkodliw czterech Orków w obozie",condition:camp,reveal:scout},
  {id:"hostages",type:"protect",role:"required",label:"Uwolnij trzech zakładników z klatki",condition:rescued,reveal:camp,live:true},
  {id:"escort",type:"protect",role:"required",label:"Wróć po rannego i dołącz go do ocalałych",condition:{kind:"escort",id:obj("survivor")},reveal:rescued,live:true},
  {id:"regroup",type:"protect",role:"required",label:"Zbierz Jasona i wszystkich czterech ocalałych",condition:FINALE_READY,reveal:escorted,live:true},
  {id:"finale",type:"talk",role:"required",label:"Ustal z Jasonem dalszą podróż do Brzeziny",condition:finaleTalk,reveal:FINALE_READY}
 ]
}]);
