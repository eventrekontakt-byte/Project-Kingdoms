// M11: authored personal requests use M13 quest state, M07 transfer and M11 bond events.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {INN_ADVENTURER,KUBA,manageableCompanion,combatActive,transferCompanionItem} from "./party-combat.js?v=1.8.30";
import {terrainBlocked} from "./tactical-grid.js?v=1.0.0";
import {traceShot} from "./ranged-combat.js?v=1.0.1";
import {beginDialogue,rememberDialogueChoice} from "./dialogue.js?v=1.0.0";
import {changeQuestStatus,updateQuests,resolveQuestExternally} from "./quests.js?v=1.1.0";
import {bondEvent} from "./party-bonds.js?v=1.0.0";
const data=Object.freeze([
 {id:"party.marek.supplies.v1",actor:INN_ADVENTURER,title:"Zapasy na dalszą drogę",source:"Marek",recipient:"Markowi",summary:"Marek chce sam zadbać o posiłki podczas wyprawy. Prosi o dwa chleby i kawałek sera.",items:[["bread",2,"chleb ×2"],["cheese",1,"ser ×1"]],difficulty:2},
 {id:"party.kuba.repair.v1",actor:KUBA,title:"Zapas na naprawy",source:"Kuba (DEV)",recipient:"Kubie",summary:"Kuba chce przygotować materiał do drobnych napraw wyposażenia na poligonie. Prosi o jedną deskę.",items:[["plank",1,"deska ×1"]],difficulty:1,dev:true}
]);
const memoryId=d=>"party.mission."+d.actor;
const heard=(d,choice)=>({kind:"dialogue",actor:memoryId(d),choice:"request:"+choice});
const requirements=d=>d.items.map(([, ,label])=>label).join(", ");
const definition=d=>({id:d.id,title:d.title,category:"personal",source:d.source,giver:memoryId(d),summary:d.summary,difficulty:d.difficulty,priority:2,dependencies:[],availability:{kind:"party",id:d.actor},discover:heard(d,"accept"),autoAccept:true,abandonable:true,goals:[
 {id:"agreement",type:"talk",role:"required",label:"Przyjmij osobistą prośbę towarzysza.",condition:heard(d,"accept")},
 {id:"delivery",type:"deliver",role:"required",label:"Przekaż "+d.recipient+": "+requirements(d)+".",requires:["agreement"],condition:heard(d,"deliver")}
]});
export const PARTY_MISSIONS=Object.freeze(data.map(definition));
export const isPartyMission=id=>data.some(d=>d.id===id);
const byActor=id=>data.find(d=>d.actor===id);
const byQuest=id=>data.find(d=>d.id===id);
const quest=d=>PARTY_MISSIONS.find(q=>q.id===d.id);
const active=r=>["accepted","in_progress"].includes(r?.status);
const fail=message=>({ok:false,message});
function member(state,d){
 if(d.dev&&!state.buildingEdits?.labV1)return null;
 const a=state.encounter?.actors?.[d.actor];
 return state.encounter?.members?.includes(d.actor)&&a?.vitals?.hp>0&&!a.escaped?a:null;
}
function contact(state,d,scene){
 const a=member(state,d),p=state.player;if(!a||state.paused||state.worldMode||combatActive(state)||!manageableCompanion(state,d.actor)||scene?.id!==p.map||p.vitals?.hp<=0)return false;
 return (a.x!==p.x||a.y!==p.y)&&traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)},p,a,[]).clear;
}
function plan(state,d){
 const rows=[];for(const [id,count] of d.items){
  let need=count;for(const r of state.inventory||[]){if(!need)break;if(r.itemId!==id||r.legal!=="legal"||!(r.condition>0)||!Number.isSafeInteger(r.quantity)||r.quantity<=0||Object.values(state.equipment||{}).includes(r.uid))continue;
   const amount=Math.min(need,r.quantity);rows.push({uid:r.uid,amount});need-=amount;}
  if(need)return null;
 }return rows;
}
export function partyMissionView(state,id,scene=mfsScene(state.player?.map)){
 const d=byActor(id);if(!d||!member(state,d))return null;
 const r=state.quests?.[d.id],a=member(state,d),near=contact(state,d,scene);
 if(r&&!active(r)&&r.status!=="discovered")return {id:d.id,title:d.title,text:r.status==="success"?"Prośba spełniona.":"Prośba zamknięta.",action:null};
 const accepting=!active(r),ready=accepting?a.loyalty>=40:!!plan(state,d);
 return {id:d.id,title:d.title,text:accepting?d.summary:("Do przekazania: "+requirements(d)+"."),action:accepting?"accept":"deliver",enabled:near&&ready,reason:!near?"Podejdź poza walką.":!ready?(accepting?"Wymagana lojalność 40.":"Brak potrzebnych, legalnych przedmiotów."):""};
}
function mark(sim,d,action){
 const id=memoryId(d),entry=beginDialogue(sim.dialogueMemory,id,sim.clock.day);
 rememberDialogueChoice(entry,"request",{id:action,remember:true});
 return sim.dialogueMemory[id]?.choices?.["request:"+action]>0;
}
export function applyPartyMission(state,id,action,scene=mfsScene(state.player?.map)){
 const d=byActor(id),view=partyMissionView(state,id,scene);
 if(!d||!view||view.action!==action||!view.enabled||!["accept","deliver"].includes(action))return fail(view?.reason||"Ta prośba nie jest dostępna.");
 if(!Number.isSafeInteger(state.clock?.day)||state.clock.day<=0)return fail("Nieprawidłowy zegar.");
 // Simulate on copies first: a partial transfer or a full ledger cannot consume items.
 const sim={...state,player:structuredClone(state.player),inventory:structuredClone(state.inventory||[]),encounter:structuredClone(state.encounter),quests:structuredClone(state.quests||{}),dialogueMemory:structuredClone(state.dialogueMemory||{}),journal:structuredClone(state.journal||{tracked:null,statements:{}})};
 if(action==="deliver"){const moves=plan(sim,d);if(!moves)return fail("Brak przedmiotów.");for(const m of moves){if(!transferCompanionItem(sim,id,"give",m.uid,m.amount).ok)return fail("Nie udało się przekazać zapasów.");}}
 if(!mark(sim,d,action))return fail("Nie udało się zapisać prośby.");
 updateQuests(sim,[quest(d)]);
 const r=sim.quests[d.id];if(action==="accept"?!active(r):r?.status!=="success")return fail("Nie udało się zapisać postępu.");
 if(action==="deliver"){bondEvent(sim.encounter.actors[id],sim.clock.day,"personal_success");if(sim.journal.tracked===d.id)sim.journal.tracked=null;}
 state.quests=sim.quests;state.dialogueMemory=sim.dialogueMemory;state.journal=sim.journal;
 if(action==="deliver"){state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.encounter.actors[id],sim.encounter.actors[id]);state.player.progression=sim.player.progression;}
 return {ok:true,message:action==="accept"?"Przyjęto: "+d.title+".":"Ukończono: "+d.title+". Relacja została zaktualizowana."};
}
export function abandonPartyMission(state,id){
 const d=byQuest(id);if(!d||!["accepted","in_progress","suspended"].includes(state.quests?.[id]?.status)||!changeQuestStatus(state,quest(d),"cancel"))return false;
 const a=state.encounter?.actors?.[d.actor];if(a?.vitals?.hp>0)bondEvent(a,state.clock?.day,"personal_abandon");return true;
}
export function partyMissionTarget(state,id){const d=byQuest(id);return d&&active(state.quests?.[id])?member(state,d):null;}

export function settleDepartedMissions(state){const closed=[];for(const d of data){if(!state.encounter?.actors?.[d.actor]?.departed||!state.quests?.[d.id])continue;if(resolveQuestExternally(state,quest(d),"cancelled",null,"companion_departed"))closed.push(d.id);}return closed;}
