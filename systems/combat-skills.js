// GMS M05: distinct practice XP, eight combat skills, no general XP awarded here.
export const COMBAT_SKILLS=Object.freeze({oneHanded:"Broń jednoręczna",twoHanded:"Broń dwuręczna",polearms:"Broń drzewcowa",archery:"Łucznictwo",crossbows:"Kusze",unarmed:"Walka wręcz bez broni",shields:"Tarcze",dodging:"Uniki"});
const WEAPON_SKILL=Object.freeze({dagger:"oneHanded",sword:"oneHanded",axe:"oneHanded",mace:"oneHanded",greatsword:"twoHanded",greataxe:"twoHanded",warhammer:"twoHanded",spear:"polearms",halberd:"polearms",shortbow:"archery",longbow:"archery",crossbow:"crossbows",unarmed:"unarmed"});
export const weaponSkill=id=>Object.hasOwn(WEAPON_SKILL,id)?WEAPON_SKILL[id]:"unarmed";
export const skillThreshold=level=>Number.isInteger(level)&&level>=0&&level<100?20+5*level:0;
export function normalizeCombatSkills(raw,defaults={}){
 return Object.fromEntries(Object.keys(COMBAT_SKILLS).map(id=>{
  const r=raw?.[id],fallback=defaults[id]??0,level=Number.isSafeInteger(r?.level)?Math.min(100,Math.max(0,r.level)):Math.min(100,Math.max(0,fallback));
  return [id,{level,xp:level===100?0:Number.isSafeInteger(r?.xp)?Math.min(skillThreshold(level)-1,Math.max(0,r.xp)):0}];
 }));
}
export function combatSkillLevel(actor,id){return normalizeCombatSkills(actor?.combatSkills)[id]?.level??0;}
export function grantCombatPractice(actor,id,xp){
 if(!actor||!Object.hasOwn(COMBAT_SKILLS,id)||!Number.isSafeInteger(xp)||xp<=0)return null;
 const skills=normalizeCombatSkills(actor.combatSkills),entry=skills[id],before=entry.level;
 if(before===100)return null;
 entry.xp+=Math.min(xp,26750);
 while(entry.level<100&&entry.xp>=skillThreshold(entry.level)){entry.xp-=skillThreshold(entry.level);entry.level++;}
 if(entry.level===100)entry.xp=0;
 actor.combatSkills=skills;
 return {id,label:COMBAT_SKILLS[id],before,level:entry.level,xp:entry.xp};
}
export function combatSkillRows(actor){return Object.entries(normalizeCombatSkills(actor?.combatSkills)).map(([id,v])=>({id,label:COMBAT_SKILLS[id],...v,next:skillThreshold(v.level)}));}
