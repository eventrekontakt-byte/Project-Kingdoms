// M04/M05: reading text is free, studying a title is a one-time learning action.
import {definition} from "./inventory.js?v=1.2.0";
import {awardGeneralXP} from "./progression.js?v=1.0.0";
import {grantStudyXP} from "./training.js?v=1.0.0";
import {combatActive,advanceEncounterClock} from "./party-combat.js?v=1.8.30";
import {normalizeVitals,combatActionBlocked} from "./vitals.js?v=1.3.4";
export const STUDY_KEY="study:books:v1";
const skill=(group,id,xp)=>({group,id,xp});
export const BOOK_STUDY=Object.freeze({
 "field-cookbook":{xp:10,skills:[skill("craft","cooking",20)]},
 "herbalist-notes":{xp:10,skills:[skill("gather","herbalism",16),skill("craft","herbalism",12)]},
 "apprentice-handbook":{xp:15,skills:[skill("craft","smithing",15),skill("craft","carpentry",15)]},
 "gem-notes":{xp:15,skills:[skill("craft","smithing",12)]},
 "merchant-ledger":{xp:10,skills:[]},
 "road-chronicle":{xp:15,skills:[]}
});
export function studiedBooks(state){
 const raw=state?.objects?.[STUDY_KEY];
 return raw?.version===1&&Array.isArray(raw.titles)?[...new Set(raw.titles.filter(id=>Object.hasOwn(BOOK_STUDY,id)))]:[];
}
export function bookStudy(state,uid){
 const row=state?.inventory?.find(r=>r.uid===uid),spec=row&&BOOK_STUDY[row.itemId];
 if(!spec||!definition(row.itemId)?.readText)return null;
 const learned=studiedBooks(state).includes(row.itemId),p=state.player,c=state.clock,v=normalizeVitals(p.vitals,p);
 const reason=learned?"Ten tytuł został już przestudiowany.":row.condition<=0?"Egzemplarz jest zniszczony.":state.paused||state.worldMode||combatActive(state)||v.hp<=0||combatActionBlocked(v,"light")?"Nie można teraz studiować.":!Number.isSafeInteger(c?.day)||c.day<1||!Number.isSafeInteger(c.hour)||c.hour<0||c.hour>23||!Number.isSafeInteger(c.minute)||c.minute<0||c.minute>59?"Nieprawidłowy zegar.":v.energy<3||v.rest<5?"Potrzebujesz odpoczynku.":"";
 return {id:row.itemId,label:definition(row.itemId).name,minutes:20,energy:3,learned,available:!reason,reason,description:spec.skills.length?"Wiedza ogólna i praktyczne wskazówki dotyczące umiejętności.":"Wiedza o świecie (XP ogólne)."};
}
export function studyBook(state,uid){
 const view=bookStudy(state,uid);if(!view?.available)return {ok:false,message:view?.reason||"Brak księgi do studiowania."};
 if(!advanceEncounterClock(state,view.minutes,"low"))return {ok:false,message:"Nie można przesunąć zegara."};
 const spec=BOOK_STUDY[view.id],p=state.player;p.vitals.energy=Math.max(0,Math.round((p.vitals.energy-view.energy)*100)/100);
 const gains=spec.skills.map(s=>grantStudyXP(p,s.group,s.id,s.xp)).filter(Boolean);
 const result=awardGeneralXP(state,"study:"+view.id,spec.xp,{repeatable:false});
 const titles=studiedBooks(state);titles.push(view.id);state.objects||={};state.objects[STUDY_KEY]={version:1,titles};
 return {ok:true,earned:result?.earned||0,gains,message:"Przestudiowano: "+view.label+" · "+(result?.earned||0)+" XP ogólnego"+gains.filter(g=>g.earned).map(g=>" · "+g.label+" +"+g.earned+" XP").join("")+"."};
}
