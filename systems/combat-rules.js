// COMBAT-001F. M08 multipliers are approved; chance, timing and wear are provisional.
export const WEAPON_PROFILES=Object.freeze({
 unarmed:Object.freeze({base:8,type:"blunt",reach:1,lightTicks:2,heavyTicks:4}),
 sword:Object.freeze({base:16,type:"slash",reach:1,lightTicks:3,heavyTicks:5}),
 greatsword:Object.freeze({base:24,type:"slash",reach:2,lightTicks:4,heavyTicks:7}),
 mace:Object.freeze({base:18,type:"blunt",reach:1,lightTicks:4,heavyTicks:6}),
 warhammer:Object.freeze({base:28,type:"blunt",reach:2,lightTicks:5,heavyTicks:8}),
 dagger:Object.freeze({base:12,type:"pierce",reach:1,lightTicks:2,heavyTicks:4}),
 axe:Object.freeze({base:20,type:"slash",reach:1,lightTicks:4,heavyTicks:6}),
 greataxe:Object.freeze({base:30,type:"slash",reach:2,lightTicks:5,heavyTicks:8}),
 spear:Object.freeze({base:19,type:"pierce",reach:3,lightTicks:4,heavyTicks:6}),
 halberd:Object.freeze({base:27,type:"slash",reach:2,lightTicks:5,heavyTicks:8})
});
const vectors={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]};
export const validFacing=d=>Object.hasOwn(vectors,d);
export function rearAttack(attacker,target,facing){
 const v=vectors[facing];if(!v)return false;
 const dx=attacker.x-target.x,dy=attacker.y-target.y;
 return Math.abs(dx)+Math.abs(dy)===1&&dx*v[0]+dy*v[1]===-1;
}
export function criticalChance(dex=10,skill=0){
 return Math.max(.02,Math.min(.20,.05+.003*((Number.isFinite(dex)?dex:10)-10)+.0005*(Number.isFinite(skill)?skill:0)));
}
// Advance only on a resolved hit. Persist the unsigned seed, not a random draw on load.
export function nextCombatRoll(encounter){
 let x=encounter.rng>>>0;if(!x)x=(Math.floor(Math.random()*4294967295)>>>0)||1;
 x^=x<<13;x^=x>>>17;x^=x<<5;encounter.rng=x>>>0;
 return encounter.rng/4294967296;
}
export function strikeModifiers(encounter,attacker,target,facing,attributes,skill){
 return {rear:rearAttack(attacker,target,facing),critical:nextCombatRoll(encounter)<criticalChance(attributes?.DEX,skill)};
}
export function scoutHeavy({strikes,energy,guarded,healthRatio}){
 return energy>=12&&(strikes%3===2||guarded&&energy>=18||healthRatio<=.25&&energy>=24);
}
