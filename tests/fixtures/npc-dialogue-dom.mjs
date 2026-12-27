import {INN_ADVENTURER,innRecruitmentView,recruitInnAdventurer} from "../../systems/party-combat.js";
import {employmentOffers,completeEmployment} from "../../systems/employment.js";
import {professionExams,certifyProfession} from "../../systems/professions.js";
import {trainingLessons,trainSkill} from "../../systems/training.js";
import {isNewCity} from "../../engine/city-runtime.js";
import {admittedCity,cityTopics,applyCityTopic,canCityTravel} from "../../story/chapter-city.js";
import {dynamicTopics,applyDynamicTopic} from "../../systems/dynamic-contracts.js";
import * as residentText from "../../engine/resident-dialogue.js";
import {gameMinute} from "../../engine/city-npc-needs.js";
import {pledgeOption,promiseLabel} from "../../engine/city-reputation.js";
// A small DOM adapter for the actual shared resident dialogue content.
// Handlers remain valid only while their rendered choice generation exists,
// matching showNPCDialogue's connected-button guard in the browser.
export function dialogueHarness(ui){
 let generation=0,buttons=[],speech;
 Object.assign(ui,residentText,{INN_ADVENTURER,innRecruitmentView,recruitInnAdventurer,dynamicTopics,applyDynamicTopic,gameMinute,pledgeOption,promiseLabel,employmentOffers,completeEmployment,professionExams,certifyProfession,trainingLessons,trainSkill,activeNpc:null});
 function el(tag,label){
  return {tag,tagName:tag.toUpperCase(),children:[],dataset:{},textContent:label||"",
   append(...nodes){this.children.push(...nodes);},
   querySelectorAll(t){const list=[];for(const c of this.children){if(c.tag===t)list.push(c);list.push(...c.querySelectorAll(t));}return list;},
   querySelector(t){return this.querySelectorAll(t)[0]||null;}
  };
 }
 const create=ui.document.createElement;
 ui.document.createDocumentFragment=()=>el("fragment");
 ui.showNPCDialogue=(n,topic="hello",page=0,message="")=>{
  ui.closeObjectPanel?.();
  if(ui.activeNpc!==n){topic="hello";message="";n.met=(n.met||0)+1;}
  ui.activeNpc=n;const serial=++generation;buttons=[];speech=el("speech");
  ui.document.createElement=tag=>el(tag);
  try{ui.renderResidentDialogue(n,topic,message,speech,(label,fn,id)=>buttons.push({label,id,click:()=>{if(serial===generation&&ui.activeNpc===n)fn();}}));}
  finally{ui.document.createElement=create;}
 };
 ui.closeNPCDialogue=()=>{ui.activeNpc=null;generation++;buttons=[];};
 ui.cityBackground??=[];
 ui.activeCampaignId??=null;
 for(const [key,value] of Object.entries({isNewCity,admittedCity,cityTopics,applyCityTopic,canCityTravel,labActive:()=>false}))ui[key]??=value;
 ui.refreshQuests??=()=>[];
 ui.npcGreeting??=n=>n.line||"Witaj";

 return {button(label){const b=buttons.find(b=>b.label.startsWith(label));if(!b)throw Error("Missing "+label+": "+buttons.map(b=>b.label));return b.click;},text:()=>speech?.children.map(c=>c.textContent).join(" "),choices:()=>buttons.map(b=>b.label)};
}
