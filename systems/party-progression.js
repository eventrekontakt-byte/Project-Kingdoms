// M11: each companion uses the M05 XP ledger and attribute costs independently.
import {awardGeneralXP,attributeCost,developedBase,normalizeProgression,progressionView,spendAttribute} from "./progression.js?v=1.0.0";
import {ATTRIBUTES} from "./hero-profile.js?v=1.0.0";

const preferences={warrior:["STR","END"],defender:["END","STR"],marksman:["DEX","PER"],medic:["INT","WIL"],logistician:["END","STR"],commander:["LDR","CHA"],scout:["PER","DEX"],negotiator:["CHA","INT"],mage:["INT","WIL"],specialist:["DEX","INT"]};
export function normalizeCompanionDevelopment(a,raw={}){
 a.developmentMode=raw.developmentMode==="auto"?"auto":"manual";
 a.progression=normalizeProgression(raw.progression,a);
}
export function companionDevelopmentView(a){
 const view=progressionView(a),attrs=developedBase(a);
 return {...view,mode:a.developmentMode==="auto"?"auto":"manual",attributes:Object.entries(ATTRIBUTES).map(([id,label])=>({id,label,value:attrs[id],cost:attributeCost(attrs[id]+1)}))};
}
function autoSpend(a){
 // Save points until the first role-preferred attribute can be afforded.
 const order=[...new Set([...(a.roles||[]).flatMap(r=>Object.hasOwn(preferences,r)?preferences[r]:[]),...Object.keys(ATTRIBUTES)])];
 for(let i=0;i<100;i++){const attrs=developedBase(a),id=order.find(k=>attributeCost(attrs[k]+1)>0);if(!id||!spendAttribute(a,id))break;}
}
export function setDevelopmentMode(a,mode){
 if(!a?.heroProfile||!["auto","manual"].includes(mode))return false;
 a.developmentMode=mode;if(mode==="auto")autoSpend(a);return true;
}
export function awardCompanionXP(state,a,source,xp){
 if(!a?.heroProfile||!state.encounter?.members?.includes(a.id)||a.departed||a.vitals?.hp<=0||a.map!==state.player?.map||a.floor!==state.player?.floor)return null;
 const result=awardGeneralXP({player:a,clock:state.clock},"party:"+source,xp);
 if(result?.earned&&a.developmentMode==="auto")autoSpend(a);
 return result;
}
