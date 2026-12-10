// GMS M13, QUEST-001A. Self-directed exploration pilot, not the main prologue quest.
const obj=id=>"prologue_001.obj."+id;
const clue=(id,detail=false)=>({kind:"observation",id:obj(id),detail});
const any=(...conditions)=>({kind:"any",conditions});
const wreck=any(clue("wreck1"),clue("wreck2"));
const tracks=any(clue("tracks1"),clue("tracks2"),clue("tracks3"));
export const QUESTS=Object.freeze([{
 id:"prologue.explore-ambush.v1",title:"Ślady zasadzki",category:"personal",giver:null,source:"Własne obserwacje",priority:1,difficulty:1,location:"prologue_001",participants:[],deadline:null,reward:null,consequences:null,dependencies:[],
 discover:any(wreck,tracks),autoAccept:true,
 goals:[
  {id:"wreck",type:"investigate",role:"required",label:"Zbadaj jeden z wraków karawany",condition:wreck},
  {id:"tracks",type:"investigate",role:"required",label:"Zbadaj dowolne ślady na ziemi",condition:tracks},
  {id:"detail",type:"discover",role:"optional",label:"Rozpoznaj dodatkowy szczegół śladów",condition:any(clue("tracks1",true),clue("tracks2",true),clue("tracks3",true))}
 ]
}]);
