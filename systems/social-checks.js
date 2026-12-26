// M05/M12: UI preview is pure; only a validated conversation commits a roll.
import {developedAttributes,perkBonus} from "./progression.js?v=1.0.0";
import {conditionAttributes} from "./vitals.js?v=1.3.4";
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const SOCIAL_SKILLS=Object.freeze({persuasion:"Perswazja",intimidation:"Zastraszanie",rhetoric:"Retoryka"});
const attributes=new Set(["STR","DEX","END","INT","CHA","PER","WIL","LDR"]);
const skillValue=(v,max)=>Number.isSafeInteger(v)?clamp(v,0,max):0;
export function socialRows(player){
 return Object.entries(SOCIAL_SKILLS).map(([id,label])=>{const r=player?.socialSkills?.[id],level=skillValue(r?.level,100),next=level<100?20+5*level:0;return {id,label,level,xp:next?skillValue(r?.xp,next-1):0,next};});
}
export function normalizeSocialSkills(player){return Object.fromEntries(socialRows(player).map(({id,level,xp})=>[id,{level,xp}]));}
export function socialChance(player,{attribute,skill,difficulty,modifier=0}){
 if(!attributes.has(attribute)||!Object.hasOwn(SOCIAL_SKILLS,skill)||!Number.isFinite(difficulty)||difficulty<0||difficulty>100||!Number.isFinite(modifier))return null;
 const a=conditionAttributes(developedAttributes(player),player)[attribute],u=normalizeSocialSkills(player)[skill].level;
 // GMS M05: use effective stat and actual social skill, not the creation screen value.
 const perkModifier=perkBonus(player,"socialCheck");return {attribute,value:a,skill,level:u,difficulty,modifier,perkModifier,chance:Math.round(clamp(50+.8*(u-difficulty)+2*(a-10)+modifier+perkModifier,5,95)*10)/10};
}
export function resolveSocialCheck(player,spec,roll=Math.random){
 const p=socialChance(player,spec);if(!p)return null;
 const value=roll();if(!Number.isFinite(value)||value<0||value>=1)return null;
 const success=value*100<p.chance;
 const skills=normalizeSocialSkills(player),row=skills[spec.skill];if(row.level<100){row.xp+=success?4:2;if(row.xp>=20+5*row.level){row.xp-=20+5*row.level;row.level++;if(row.level===100)row.xp=0;}}
 player.socialSkills=skills;
 return {...p,roll:Math.floor(value*10000)/100,success};
}
