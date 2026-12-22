// GMS M05: distinct personal practice, five permanent ranks, scoped bonuses.
// Practice quotas below are provisional gameplay balance, not a new GMS constraint.
import {COMBAT_SKILLS,weaponSkill} from "./combat-skills.js?v=1.0.0";
import {RECIPES,CRAFT_SKILLS} from "./crafting-catalog.js?v=1.0.0";
export const SPECIALIZATION_REQUIREMENTS=Object.freeze([10,25,50,100,150]);
const combat=[
 ["oneHanded","light","Szybkie uderzenia jednoręczne"],
 ["twoHanded","heavy","Ciężkie uderzenia dwuręczne"],
 ["polearms","light","Precyzyjne ataki bronią drzewcową"],
 ["archery","heavy","Celowane strzały z łuku"],
 ["crossbows","heavy","Celowane strzały z kuszy"],
 ["unarmed","light","Szybkie ciosy bez broni"]
].map(([skill,action,label])=>Object.freeze({id:`combat.${skill}.${action}`,group:"combat",skill,skillLabel:COMBAT_SKILLS[skill],action,label,effect:"damage"}));
const craft=RECIPES.map(recipe=>Object.freeze({id:"craft."+recipe.id,group:"craft",skill:recipe.skill,skillLabel:CRAFT_SKILLS[recipe.skill],recipe:recipe.id,label:recipe.label.replace(/ ×\d+$/,""),effect:"quality"}));
export const SPECIALIZATIONS=Object.freeze([...combat,...craft]);
const catalog=new Map(SPECIALIZATIONS.map(s=>[s.id,s]));
const uint=(n,max)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
const maxPractice=SPECIALIZATION_REQUIREMENTS.at(-1);
function baseLevel(player,s){return uint((s.group==="combat"?player?.combatSkills:player?.craftingSkills)?.[s.skill]?.level,100);}
function normalizeEntry(player,s,entry){
 const practice=uint(entry?.practice,maxPractice),base=baseLevel(player,s);let maxRank=0;
 for(let i=0;i<5;i++)if(base>=20*(i+1)&&practice>=SPECIALIZATION_REQUIREMENTS[i])maxRank=i+1;
 return {practice,rank:Math.min(uint(entry?.rank,5),maxRank)};
}
export function normalizeSpecializations(raw,player){
 const records={};if(raw?.version!==1||!raw.records||typeof raw.records!=="object")return {version:1,records};
 for(const s of SPECIALIZATIONS){if(!Object.hasOwn(raw.records,s.id))continue;const entry=normalizeEntry(player,s,raw.records[s.id]);if(entry.practice||entry.rank)records[s.id]=entry;}
 return {version:1,records};
}
export function specializationRows(player){
 const records=normalizeSpecializations(player?.specializations,player).records;
 return SPECIALIZATIONS.map(s=>{const entry=records[s.id]||{rank:0,practice:0},base=baseLevel(player,s),next=entry.rank<5?entry.rank+1:0,need=next?SPECIALIZATION_REQUIREMENTS[next-1]:maxPractice;
 return {...s,...entry,base,bonus:entry.rank*5,requiredLevel:next?next*20:100,requiredPractice:need,available:!!next&&base>=next*20&&entry.practice>=need};});
}
// Only callers that already committed a successful personal action may call this.
export function recordSpecializationPractice(player,id,count=1){
 const s=catalog.get(id);if(!player||!s||!Number.isSafeInteger(count)||count<=0||count>20)return false;
 const data=normalizeSpecializations(player.specializations,player),entry=data.records[id]||{rank:0,practice:0};
 entry.practice=Math.min(maxPractice,entry.practice+count);data.records[id]=entry;player.specializations=data;return true;
}
export function advanceSpecialization(player,id){
 const row=specializationRows(player).find(s=>s.id===id);if(!player||!row?.available)return false;
 const data=normalizeSpecializations(player.specializations,player);data.records[id]={practice:row.practice,rank:row.rank+1};player.specializations=data;return true;
}
export function specializationBonus(player,id){
 const s=catalog.get(id),raw=player?.specializations;if(!s||raw?.version!==1||!raw.records||!Object.hasOwn(raw.records,id))return 0;
 return normalizeEntry(player,s,raw.records[id]).rank*.05;
}
export const combatSpecialization=(weapon,action)=>`combat.${weaponSkill(weapon)}.${action}`;
export const craftingSpecialization=recipe=>"craft."+recipe;
