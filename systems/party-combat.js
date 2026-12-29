import {normalizeCompanionDevelopment,companionDevelopmentView,setDevelopmentMode,awardCompanionXP} from "./party-progression.js?v=1.0.0";
import {spendAttribute} from "./progression.js?v=1.0.0";
import {balancedAttributes} from "./hero-profile.js?v=1.0.0";
import {CRAFT_SKILLS} from "./crafting-catalog.js?v=1.0.0";
import {normalizeBond,bondView,bondEvent,bondDamage,recordBondStrike,resolveBondOpponent,advanceBondNeeds,advanceBondConflict,refusesSupport,CONFLICT_GRACE} from "./party-bonds.js?v=1.0.0";
import {terrainBlocked,terrainStep,tacticalSearch} from "./tactical-grid.js?v=1.0.0";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {finishTollOpponent} from "./toll-resolution.js?v=1.0.0";
import {regenerateMana,normalizeMagic,maxMana,spendMana,SPELLS,spellPower} from "./magic.js?v=1.0.0";
import {specializationBonus,recordSpecializationPractice,combatSpecialization} from "./specializations.js?v=1.0.0";
import {developedAttributes,developedBase,perkBonus} from "./progression.js?v=1.0.0";
import {normalizeCombatSkills,weaponSkill,combatSkillLevel,grantCombatPractice,combatSkillRows} from "./combat-skills.js?v=1.0.0";
// PARTY-001A / COMBAT-001B. Local real-time actors, no plot flags or level scaling.
import {normalizeVitals,vitalLimits,conditionEffects,conditionAttributes,advanceNeeds,advanceWorldClock,restPlayer,conditionSummary,consumeItem,consumableEffects,applyCombatStatus,advanceStatuses,statusSummary,combatActionBlocked} from "./vitals.js?v=1.3.3";
import {conditionMultiplier,normalizeInventory,normalizeEquipment,inventorySummary,addItems,itemName,definition,equippedItem,equipItem,unequip,waterPortions,armorPieces,equipmentArmor,armorMobility,armorDamageMultiplier} from "./inventory.js?v=1.2.0";
import {QUALITY} from "../assets/catalogs/items/item-catalog.js?v=1.3.7";
import {WALK_STEP_MS,localStepDuration,diagonalClear,MOVEMENT_PACES,followerPace,paceStepCost} from "../engine/movement.js?v=1.1.0";
import {WEAPON_PROFILES,validFacing,strikeModifiers,scoutHeavy,nextCombatRoll,criticalChance} from "./combat-rules.js?v=1.0.4";
import {RANGED_PROFILES,shotRange,shotChance,traceShot,takeArrow,arrowCount} from "./ranged-combat.js?v=1.0.1";
import {ensureFauna,faunaActors,hitFauna,FAUNA_SPECIES,stepFauna,REGIONAL_TACTICS,regionalGuard,regionalDefend} from "./fauna.js?v=1.2.0";
import {placeGroundItem} from "./world-items.js?v=1.2.0";
export const JASON="prologue_001.obj.jason",SCOUT="prologue_001.obj.scout",MAP="prologue_001";
export const DEV_HOSTILES=Object.freeze(["prologue_001.dev.orc_a","prologue_001.dev.orc_b"]);
export const CAMP_HOSTILES=Object.freeze([1,2,3,4].map(n=>`prologue_001.obj.orc${n}`));
export const RESCUE_HOSTAGES=Object.freeze([1,2,3].map(n=>"prologue_001.obj.prisoner"+n));
export const RESCUE_SURVIVOR="prologue_001.obj.survivor";
export const RESCUE_IDS=Object.freeze([...RESCUE_HOSTAGES,RESCUE_SURVIVOR]);
export const VILLAGE_HOSTILES=Object.freeze({thug:"brzezina.bandit.kruk",chief:"brzezina.bandit.sek"});
export const HOSTILE_IDS=Object.freeze([SCOUT,...CAMP_HOSTILES,...DEV_HOSTILES,...Object.values(VILLAGE_HOSTILES)]);
export const hostileName=id=>SPECS[id]?.name||"Ork";
export const isHostileId=id=>HOSTILE_IDS.includes(id);
// M08/M21: temporary combat preferences, not professions or the full personality axes.
export const HOSTILE_STYLES=Object.freeze({
 balanced:Object.freeze({label:"Zrównoważony",reserve:5,retreatHP:.25,retreatMorale:25,surrenderHP:.25,resolve:0,pressure:1.5,weakness:.5,flank:1,sector:2,lane:5,aim:.6,spacing:3}),
 aggressive:Object.freeze({label:"Agresywny",reserve:5,retreatHP:.18,retreatMorale:20,surrenderHP:.20,resolve:8,pressure:.5,weakness:.5,flank:.5,sector:1,lane:5,aim:.85,spacing:3}),
 defensive:Object.freeze({label:"Defensywny",reserve:12,retreatHP:.30,retreatMorale:35,surrenderHP:.25,resolve:0,pressure:1.5,weakness:.5,flank:1,sector:2,lane:5,aim:.45,spacing:4}),
 tactical:Object.freeze({label:"Taktyczny",reserve:7,retreatHP:.25,retreatMorale:25,surrenderHP:.25,resolve:0,pressure:2.5,weakness:1,flank:2.5,sector:3,lane:7,aim:.5,spacing:3}),
 cautious:Object.freeze({label:"Ostrożny",reserve:15,retreatHP:.40,retreatMorale:45,surrenderHP:.35,resolve:-15,pressure:1.5,weakness:.5,flank:1,sector:2,lane:5,aim:.5,spacing:5}),
 fanatic:Object.freeze({label:"Fanatyczny",reserve:5,retreatHP:.12,retreatMorale:10,surrenderHP:.12,resolve:30,pressure:1,weakness:.5,flank:1,sector:2,lane:5,aim:.7,spacing:3}),
 opportunist:Object.freeze({label:"Oportunistyczny",reserve:8,retreatHP:.30,retreatMorale:30,surrenderHP:.28,resolve:-5,pressure:.5,weakness:5,flank:2,sector:1,lane:5,aim:.6,spacing:3})
});
export function normalizeHostileStyle(id){return typeof id==="string"&&Object.hasOwn(HOSTILE_STYLES,id)?id:"balanced";}
export const hostileStyle=a=>HOSTILE_STYLES[normalizeHostileStyle(a?.combatStyle)];
export function hostileHeavyChoice(a,context){
 const style=normalizeHostileStyle(a?.combatStyle);
 if(context.energy<12)return false;
 if(style==="aggressive")return context.energy>=18||scoutHeavy(context);
 if(style==="defensive"||style==="cautious")return context.energy>=24&&context.guarded;
 if(style==="fanatic")return context.healthRatio<=.25||scoutHeavy(context);
 if(style==="opportunist"&&context.targetHealthRatio<=.35)return context.energy>=16;
 return scoutHeavy(context);
}
export function hostileRetreatReason(a,healthRatio){
 const style=hostileStyle(a);
 if(a.vitals.morale<=style.retreatMorale&&healthRatio<=style.retreatHP)return "morale";
 return a.vitals.energy<style.reserve?"energy":null;
}
export const PARTY_ORDERS=Object.freeze(["assist","follow","hold","guard","retreat"]);
// GMS M11 roles are duties, not classes or M05 specialization levels.
export const PARTY_ROLES=Object.freeze({warrior:"Wojownik",defender:"Obrońca",marksman:"Strzelec",mage:"Mag",medic:"Medyk",scout:"Zwiadowca",specialist:"Specjalista",logistician:"Logistyk",negotiator:"Negocjator",commander:"Dowódca"});
export const ACTIVE_PARTY_ROLES=Object.freeze(["warrior","defender","marksman","medic","logistician","commander","scout","negotiator","mage","specialist"]);
function normalizePartyRoles(raw){
 const roles=ACTIVE_PARTY_ROLES.filter(role=>Array.isArray(raw)&&raw.includes(role));
 return roles.length?roles:["warrior"];
}
export function setCompanionRoles(state,id,roles){
 const a=actorAt(state,id);if(!a||!state.encounter.members.includes(id)||a.vitals.hp<=0||combatActive(state)||!Array.isArray(roles)||!roles.length||roles.some(role=>!ACTIVE_PARTY_ROLES.includes(role)))return false;
 a.roles=normalizePartyRoles(roles);return true;
}
export function companionRoleView(a){
 const roles=normalizePartyRoles(a.roles),ranged=isBow(a)&&ammoCount(a)>0,medicine=a.inventory.reduce((n,row)=>n+(medicalSupply(a,row)?row.quantity:0),0);
 const magic=normalizeMagic(a.magic,asPlayer(a),"trained-companion"),mage=!!magic?.known.includes("spark"),specialties=Object.entries(a.craftingSkills||{}).filter(([,v])=>v.level>=20).map(([id,v])=>({id,label:CRAFT_SKILLS[id],level:v.level}));
 return {magic:mage?{mp:magic.mp,max:maxMana(asPlayer(a)),ready:magic.mp>=SPELLS.spark.cost}:null,specialties,assigned:roles,labels:roles.map(role=>PARTY_ROLES[role]),ranged,medicine,ready:roles.includes("mage")&&mage&&magic.mp>=SPELLS.spark.cost||roles.includes("specialist")&&specialties.length>0||roles.includes("warrior")||roles.includes("defender")||roles.includes("marksman")&&ranged||roles.includes("medic")&&medicine>0||roles.includes("logistician")&&a.loyalty>=20&&(companionSupplyView(a).food>0||companionSupplyView(a).water>0)||roles.includes("commander")&&a.loyalty>=20||roles.some(r=>r==="scout"||r==="negotiator")&&a.loyalty>=40};
}
export const KUBA="dev.kuba",LAB="brzezina_001.poligon";
const combatMap=map=>map===MAP||map===LAB||map==="brzezina_001";
export const INN_ADVENTURER="inn_adventurer";
const SPECS=Object.freeze({
 [VILLAGE_HOSTILES.thug]:{name:"Kruk",x:0,y:0,STR:11,DEX:10,END:9,weapon:"dagger",armor:5,skill:12},
 [VILLAGE_HOSTILES.chief]:{name:"Sęk",x:0,y:0,STR:15,DEX:12,END:13,weapon:"sword",armor:10,skill:20},
 [KUBA]:{name:"Kuba",x:0,y:0,STR:16,DEX:15,END:16,weapon:"sword",armor:12,skill:35,loyalty:85},
 [INN_ADVENTURER]:{name:"Marek",x:0,y:0,STR:14,DEX:13,END:15,weapon:"sword",armor:8,skill:24,loyalty:45},
 [JASON]:{name:"Jason Woolf",x:81,y:81,STR:24,DEX:22,END:25,weapon:"sword",armor:80,skill:75,loyalty:65},
 [SCOUT]:{name:"Ork zwiadowca",x:36,y:46,STR:12,DEX:10,END:10,weapon:"sword",armor:10,skill:10},
 [CAMP_HOSTILES[0]]:{name:"Ork wojownik I",x:14,y:22,STR:11,DEX:9,END:9,weapon:"sword",armor:5,skill:8},
 [CAMP_HOSTILES[1]]:{name:"Ork wojownik II",x:16,y:24,STR:11,DEX:9,END:9,weapon:"axe",armor:5,skill:8},
 [CAMP_HOSTILES[2]]:{name:"Ork wojownik III",x:13,y:26,STR:10,DEX:10,END:9,weapon:"mace",armor:5,skill:8},
 [CAMP_HOSTILES[3]]:{name:"Ork strażnik",x:17,y:18,STR:10,DEX:10,END:9,weapon:"sword",armor:5,skill:8,loot:[{itemId:"watch-medallion",quality:"normal",condition:76}]},
 [RESCUE_HOSTAGES[0]]:{name:"Uratowany podróżny I",x:20,y:20,STR:10,DEX:10,END:10,skill:0},
 [RESCUE_HOSTAGES[1]]:{name:"Uratowany podróżny II",x:20,y:21,STR:10,DEX:10,END:10,skill:0},
 [RESCUE_HOSTAGES[2]]:{name:"Uratowany podróżny III",x:20,y:22,STR:10,DEX:10,END:10,skill:0},
 [RESCUE_SURVIVOR]:{name:"Ranny podróżny",x:81,y:55,STR:10,DEX:10,END:10,skill:0},
 [DEV_HOSTILES[0]]:{name:"Ork testowy A",x:0,y:0,STR:12,DEX:10,END:10,weapon:"axe",armor:10,skill:10},
 [DEV_HOSTILES[1]]:{name:"Ork testowy B",x:0,y:0,STR:13,DEX:9,END:11,weapon:"mace",armor:10,skill:10}
});
const directions=[[0,-1,"north"],[1,0,"east"],[0,1,"south"],[-1,0,"west"]];
const eightDirections=[...directions,[1,1,"east"],[1,-1,"east"],[-1,1,"west"],[-1,-1,"west"]];
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const clamp=(v,min,max,d)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):d;
const actorProfile=id=>({attributes:{...balancedAttributes(),STR:SPECS[id].STR,DEX:SPECS[id].DEX,END:SPECS[id].END,...(id===JASON?{INT:18,WIL:18}:id===KUBA?{INT:12,WIL:12}:{})},modifiers:{}});
const blank=()=>({version:1,members:[],actors:{},active:false,selectedTarget:null,counterTarget:null,playerCooldown:0,blocking:false,clockSeconds:0,pending:null,extraPending:{},guard:null,counterTicks:0,strikes:0,rng:0,playerFacing:"south",log:[]});
const actorMagic=(a,raw)=>{if(![JASON,KUBA].includes(a.id))return null;const p=asPlayer(a);return normalizeMagic(raw===undefined?{version:1,awakened:true,potential:"medium",manifestation:"trained-companion",mp:maxMana(p,"medium"),known:["spark"]}:raw,p,"trained-companion");};
const actorCrafting=(id,raw)=>Object.fromEntries(Object.keys(CRAFT_SKILLS).map(k=>[k,{level:Math.trunc(clamp(raw?.[k]?.level,0,100,id===KUBA&&k==="carpentry"?40:id===INN_ADVENTURER&&k==="cooking"?30:0)),xp:0}]));
const createActor=id=>{const spec=SPECS[id],inventory=normalizeInventory([...(spec.weapon?[{itemId:spec.weapon,quantity:1,owner:id,origin:id}]:[]),...(spec.loot||[]).map(row=>({...row,owner:id,origin:id}))]);const a={id,...(id===JASON?{balanceRevision:2}:{}),map:MAP,floor:0,x:spec.x,y:spec.y,direction:"south",order:"assist",roles:["warrior"],autoSupply:true,combatSkills:normalizeCombatSkills(undefined,{oneHanded:spec.skill}),loyalty:spec.loyalty||0,bond:normalizeBond(),vitals:normalizeVitals(undefined,{heroProfile:actorProfile(id)}),inventory,equipment:inventory.length?{mainHand:inventory[0].uid}:{},cooldown:0};if([JASON,KUBA,INN_ADVENTURER].includes(id)){a.heroProfile=actorProfile(id);normalizeCompanionDevelopment(a);}a.magic=actorMagic(a);a.craftingSkills=actorCrafting(id);return a;};
export function normalizeEncounter(raw){
 const out=blank();if(raw?.version!==1)return out;
 for(const id of Object.keys(SPECS)){const r=raw.actors?.[id];const village=typeof r?.map==="string"&&(/^brzezina_001(?:\.b\d{3}\.f[0-9]+|\.p\d{3}\.dom|\.poligon|\.lowy)?$/.test(r.map))&&(id===JASON||id===INN_ADVENTURER||id===KUBA||r.map===LAB&&DEV_HOSTILES.includes(id)||r.map==="brzezina_001"&&Object.values(VILLAGE_HOSTILES).includes(id)||RESCUE_IDS.includes(id)),city=/^city_001(?:\.b\d{3}\.f\d+)?$/.test(r?.map)&&(id===INN_ADVENTURER||id===KUBA),mill=["old_mill_001","old_mill_001.b001.f0"].includes(r?.map)&&[JASON,INN_ADVENTURER,KUBA].includes(id),sideId=["forest_crown_001", "forest_south_001", "forest_city_001", "river_nyra_west_001", "cave_grotto_001", "farm_001", "crossing_001","forest_west_001","watchtower_001","underground_catacomb_001","underground_mine_001","underground_hideout_001","river_nyra_east_001","hideout_approach_001","iron_ridge_approach_001","spring_cave_approach_001","underground_cave_001"].includes(r?.map),side=sideId&&[JASON,INN_ADVENTURER,KUBA].includes(id)?mfsScene(r.map):null,limit=city?192:village?120:mill?48:96;if(!r||!Number.isInteger(r.x)||!Number.isInteger(r.y)||r.x<0||r.y<0||(sideId?(!side||r.floor!==0||r.x>=side.width||r.y>=side.height||side.blocked(r.x,r.y)):(r.x>=limit||r.y>=limit)))continue;
  const a=createActor(id);a.x=r.x;a.y=r.y;if(village||mill||city||side){a.map=r.map;a.floor=0;}a.direction=directions.some(d=>d[2]===r.direction)?r.direction:"south";a.order=PARTY_ORDERS.includes(r.order)?r.order:"assist";a.roles=normalizePartyRoles(r.roles);if(a.heroProfile)normalizeCompanionDevelopment(a,r);a.magic=actorMagic(a,r.magic);a.craftingSkills=actorCrafting(id,r.craftingSkills);a.autoSupply=r.autoSupply!==false;a.combatSkills=normalizeCombatSkills(r.combatSkills,{oneHanded:SPECS[id].skill});a.loyalty=clamp(r.loyalty,0,100,a.loyalty);a.bond=normalizeBond(r.bond);a.vitals=normalizeVitals(r.vitals,asPlayer(a));if(id===JASON){
   // Legacy 108-HP companion: preserve proportional wounds and fatigue, never revive a fallen actor.
   const max=vitalLimits(asPlayer(a)).hp;if(r.balanceRevision!==2){for(const k of ["hp","energy"])if(Number.isFinite(r.vitals?.[k]))a.vitals[k]=round(Math.min(max,Math.max(0,r.vitals[k])*max/108));}
   if(a.combatSkills.oneHanded.level<SPECS[JASON].skill)a.combatSkills.oneHanded={level:SPECS[JASON].skill,xp:a.combatSkills.oneHanded.xp};
  }a.inventory=normalizeInventory(r.inventory??a.inventory);a.equipment=normalizeEquipment(r.equipment??a.equipment,a.inventory);a.cooldown=Math.trunc(clamp(r.cooldown,0,20,0));if([KUBA,INN_ADVENTURER].includes(id)&&r.departed===true){a.departed=true;a.escaped=true;a.departedDay=Number.isSafeInteger(r.departedDay)&&r.departedDay>=0?r.departedDay:0;}if(isHostileId(id)){a.combatStyle=normalizeHostileStyle(r.combatStyle);if(r.surrendered===true&&a.vitals.hp>0)a.surrendered=true;if(r.surrendered===true||r.released===true){if(r.disarmed===true)a.disarmed=true;if(r.released===true){a.released=true;if(a.vitals.hp>0)a.surrendered=true;}
 if(r.escaped===true){a.escaped=true;if(a.vitals.hp>0)a.surrendered=true;}
 if(a.surrendered&&!a.escaped&&(a.released||r.fleeing===true))a.fleeing=true;if(a.surrendered&&!a.escaped&&!a.fleeing)a.surrenderTicks=Math.trunc(clamp(r.surrenderTicks,0,48,0));
 if(a.surrendered&&a.disarmed&&!a.released&&!a.escaped&&!a.fleeing&&r.captive===true){a.captive=true;a.captiveOrder=r.captiveOrder==="hold"?"hold":"follow";a.unattendedTicks=Math.trunc(clamp(r.unattendedTicks,0,47,0));}}}if(RESCUE_IDS.includes(id)){a.escort=true;a.inventory=[];a.equipment={};a.roles=[];a.autoSupply=false;}out.actors[id]=a;
 }
 out.members=Array.isArray(raw.members)?[JASON,INN_ADVENTURER,KUBA].filter(id=>raw.members.includes(id)&&out.actors[id]&&!out.actors[id].departed):[];
 out.active=raw.active===true&&HOSTILE_IDS.some(id=>isFightingHostile(out.actors[id]));out.selectedTarget=isHostileId(raw.selectedTarget)&&isFightingHostile(out.actors[raw.selectedTarget])?raw.selectedTarget:null;out.playerCooldown=Math.trunc(clamp(raw.playerCooldown,0,20,0));out.blocking=raw.blocking===true&&out.active;out.clockSeconds=Math.trunc(clamp(raw.clockSeconds,0,59,0));
 out.strikes=Math.trunc(clamp(raw.strikes,0,1000000,0));out.rng=Number.isInteger(raw.rng)&&raw.rng>=0&&raw.rng<=4294967295?raw.rng:0;out.playerFacing=validFacing(raw.playerFacing)?raw.playerFacing:"south";out.log=Array.isArray(raw.log)?raw.log.filter(x=>typeof x==="string").slice(-8).map(x=>x.slice(0,180)):[];
 const attacker=raw.pending?.attacker??SCOUT;
 if(out.active&&isHostileId(attacker)&&isFightingHostile(out.actors[attacker])&&raw.pending&&(raw.pending.target==="player"||out.members.includes(raw.pending.target)&&out.actors[raw.pending.target].vitals.hp>0)&&Number.isInteger(raw.pending.ticks)&&raw.pending.ticks>=1&&raw.pending.ticks<=6)out.pending={target:raw.pending.target,ticks:raw.pending.ticks,heavy:raw.pending.heavy===true,...(raw.pending.ranged===true?{ranged:true}:{}),...(attacker===SCOUT?{}:{attacker})};
 for(const id of HOSTILE_IDS){
  const v=raw.extraPending?.[id];
  if(!out.active||id===(out.pending?.attacker??(out.pending?SCOUT:null))||!isFightingHostile(out.actors[id])||!v||v.target!=="player"&&(!out.members.includes(v.target)||!out.actors[v.target]?.vitals.hp)||!Number.isInteger(v.ticks)||v.ticks<1||v.ticks>6)continue;
  out.extraPending[id]={target:v.target,ticks:v.ticks,heavy:v.heavy===true,...(v.ranged===true?{ranged:true}:{}),...(id===SCOUT?{}:{attacker:id})};
 }
 out.guard=out.pending?.target==="player"&&["parry","dodge"].includes(raw.guard)&&!(out.pending.ranged&&raw.guard==="parry")?raw.guard:null;focusPending(out);out.counterTicks=out.active?Math.trunc(clamp(raw.counterTicks,0,8,0)):0;out.counterTarget=out.counterTicks&&isHostileId(raw.counterTarget)&&isFightingHostile(out.actors[raw.counterTarget])?raw.counterTarget:null;
 const regional=raw.regional;
 if(typeof regional?.map==="string"&&/^[a-z0-9_.]{1,80}$/.test(regional.map)){
  const id=v=>typeof v==="string"&&v.startsWith("fauna."+regional.map+".")&&v.length<=150&&/^[a-z0-9_.]+$/.test(v)?v:null;
  out.regional={map:regional.map,selected:id(regional.selected),blocking:regional.blocking===true,parry:id(regional.parry),counter:id(regional.counter),counterTicks:Math.trunc(clamp(regional.counterTicks,0,8,0))};
 }
 return out;
}
export function partyLimit(player){return Math.max(2,Math.min(6,2+Math.floor(clamp(developedBase(player).LDR,1,20,10)/5)));}
export function actorAt(state,id){return state?.encounter?.actors?.[id]||null;}
export function beginVillageEncounter(state,n,scene){
 const p=state.player,id=VILLAGE_HOSTILES[n?.id],q=state.brzezina;
 if(!id||!q||p.map!=="brzezina_001"||scene?.id!==p.map||n.map!==p.map||p.floor!==0||distance(p,n)!==1||state.paused||p.vitals?.hp<=0||q.stage!==(n.id==="thug"?2:3))return false;
 const e=state.encounter||=blank();let a=e.actors[id];
 if(!a){a=createActor(id);Object.assign(a,{map:p.map,x:n.x,y:n.y,combatStyle:"balanced"});e.actors[id]=a;}
 if(!isFightingHostile(a))return false;
 q.fight=null;e.active=true;e.selectedTarget=id;return true;
}
export function resolveVillageEncounter(state){
 const q=state.brzezina;if(!q||![2,3].includes(q.stage))return false;
 const a=state.encounter?.actors?.[q.stage===2?VILLAGE_HOSTILES.thug:VILLAGE_HOSTILES.chief];
 if(!a||isFightingHostile(a))return false;
 return finishTollOpponent(q,q.stage===2?"thug":"chief","combat");
}
// Multiple living hostiles; independent windups with a legacy-compatible focused threat.
export function isFightingHostile(a){return !!(a&&a.vitals?.hp>0&&a.surrendered!==true&&a.released!==true&&a.escaped!==true);}
// Default roster contains combat-capable hostiles, full roster includes surrendered actors and corpses.
export function hostileActors(state,aliveOnly=true){return HOSTILE_IDS.map(id=>actorAt(state,id)).filter(a=>a&&(!aliveOnly||isFightingHostile(a)));}
// COMBAT-002F R1: living surrender interactions use the actual actor inventory.
export function nearbySurrendered(state){
 const p=state?.player;if(!p||!combatMap(p.map)||p.floor!==0)return [];
 return hostileActors(state,false).filter(a=>a.surrendered===true&&a.released!==true&&a.escaped!==true&&!a.fleeing&&a.vitals.hp>0&&a.map===p.map&&a.floor===p.floor&&distance(a,p)<=1);
}
export function surrenderedActorAction(state,id,action){
 const a=nearbySurrendered(state).find(v=>v.id===id);
 if(!a)return {ok:false,message:"Podejdź do poddanego przeciwnika."};
 if(state.paused||state.encounter?.active||normalizeVitals(state.player.vitals,state.player).hp<=0)return {ok:false,message:"Ta czynność wymaga zakończenia walki i sprawnego bohatera."};
 if(action==="capture"){
  if(!a.disarmed)return {ok:false,message:"Najpierw rozbrój przeciwnika."};
  if(a.captive)return {ok:false,message:"Przeciwnik jest już jeńcem."};
  a.captive=true;a.captiveOrder="follow";a.unattendedTicks=0;appendLog(state.encounter,[SPECS[a.id].name+": wzięty do niewoli."]);return {ok:true,message:"Wzięto jeńca. Będzie podążał za bohaterem."};
 }
 if(action==="follow"||action==="hold"){
  if(!a.captive)return {ok:false,message:"Najpierw weź przeciwnika do niewoli."};
  a.captiveOrder=action;a.unattendedTicks=0;return {ok:true,message:action==="follow"?"Jeniec podąża za bohaterem.":"Jeniec pozostaje na miejscu."};
 }
 if(action==="release"){
  delete a.captive;delete a.captiveOrder;delete a.unattendedTicks;a.released=true;a.fleeing=true;appendLog(state.encounter,[SPECS[a.id].name+": uwolniony."]);
  return {ok:true,message:"Uwolniono: "+SPECS[a.id].name+"."};
 }
 if(action!=="disarm")return {ok:false,message:"Nieznana czynność."};
 if(a.disarmed)return {ok:false,message:"Przeciwnik jest już rozbrojony."};
 const weapons=a.inventory.filter(r=>Object.hasOwn(WEAPON_PROFILES,r.itemId)&&r.itemId!=="unarmed"||Object.hasOwn(RANGED_PROFILES,r.itemId)||r.itemId==="shield");
 const ids=new Set(weapons.map(r=>r.uid));
 for(const row of weapons)placeGroundItem(state,a,row);
 a.inventory=a.inventory.filter(r=>!ids.has(r.uid));a.equipment=normalizeEquipment(a.equipment,a.inventory);a.disarmed=true;
 appendLog(state.encounter,[SPECS[a.id].name+": rozbrojony."]);
 return {ok:true,message:weapons.length?"Rozbrojono. Broń i tarcze pozostają na ziemi.":"Przeciwnik nie posiada broni."};
}
// R2: local custody, deliberately separate from party membership.
export function captiveActors(state){return hostileActors(state,false).filter(a=>a.captive===true&&a.surrendered===true&&a.disarmed===true&&!a.released&&!a.escaped&&a.vitals.hp>0);}
export const CAPTIVE_RULES=Object.freeze({followDistance:2,watchDistance:6,escapeTicks:48,stepCooldown:2});
export function stepCaptives(state,scene,events=[]){
 const p=state.player;if(state.paused||!combatMap(p.map)||p.floor!==0||scene?.id!==p.map)return false;
 const e=state.encounter,guards=localParty(state);
 let changed=false;
 for(const a of captiveActors(state)){
  if(a.map!==p.map||a.floor!==p.floor)continue;
  const watched=normalizeVitals(p.vitals,p).hp>0&&distance(a,p)<=CAPTIVE_RULES.watchDistance||guards.some(g=>distance(a,g)<=CAPTIVE_RULES.watchDistance);
  const before=a.unattendedTicks||0;a.unattendedTicks=watched?0:Math.min(CAPTIVE_RULES.escapeTicks,before+1);
  if(before!==a.unattendedTicks)changed=true;
  if(a.unattendedTicks>=CAPTIVE_RULES.escapeTicks){
   delete a.captive;delete a.captiveOrder;delete a.unattendedTicks;a.fleeing=true;changed=true;continue;
  }
  if(a.captiveOrder==="hold"||combatActive(state)||a.cooldown||!conditionEffects(asPlayer(a)).movable||normalizeVitals(p.vitals,p).hp<=0||distance(a,p)<=CAPTIVE_RULES.followDistance)continue;
  const height=scene.elevation?.[a.y*scene.width+a.x];
  const walkable=scene.elevation?{...scene,blocked:(x,y)=>scene.blocked(x,y)||scene.elevation[y*scene.width+x]!==height}:scene;
  if(escortStep(state,walkable,a,p,CAPTIVE_RULES.followDistance)){changed=true;}
 }
 // Unclaimed surrender has a grace period for disarming/capture. Released or escaped
 // custody actors then find a legal route out, rather than vanishing in place.
 for(const a of hostileActors(state,false)){
  if(!a.surrendered||a.captive||a.escaped||a.vitals.hp<=0||a.map!==p.map)continue;
  if(!a.fleeing){if(combatActive(state))continue;a.surrenderTicks=(a.surrenderTicks||0)+1;changed=true;if(a.surrenderTicks<48)continue;a.fleeing=true;}
  if(a.cooldown)continue;
  const w=scene.width,h=scene.height,edge=(x,y)=>x===0||y===0||x===w-1||y===h-1;
  const exits=scene.worldExits||[],isExit=(x,y)=>edge(x,y)||exits.some(e=>e.x===x&&e.y===y);
  const queue=[{x:a.x,y:a.y,first:null}],seen=new Set([a.y*w+a.x]);let goal=null,best=queue[0];
  const rim=t=>Math.min(t.x,t.y,w-1-t.x,h-1-t.y);
  for(let i=0;i<queue.length;i++){const t=queue[i];if(isExit(t.x,t.y)){goal=t;break;}if(rim(t)<rim(best))best=t;
   for(const [dx,dy,dir] of directions){const x=t.x+dx,y=t.y+dy,k=y*w+x;if(x<0||y<0||x>=w||y>=h||seen.has(k)||scene.blocked(x,y)||occupied(state,x,y,a.id))continue;
    if(scene.elevation&&Math.abs(scene.elevation[k]-scene.elevation[t.y*w+t.x])>1)continue;
    seen.add(k);queue.push({x,y,first:t.first||{x,y,direction:dir}});}
  }
  // In enclosed scenes the outermost reachable tile is the fallback exit.
  const next=goal||best;if(!next.first){a.escaped=true;delete a.fleeing;changed=true;continue;}
  Object.assign(a,next.first,{movePace:"run",moveDurationMs:250,cooldown:1});changed=true;
 }
 return changed;
}
const sameLocation=(a,b)=>!!a&&!!b&&a.map===b.map&&a.floor===b.floor;
 const localHostiles=state=>hostileActors(state).filter(a=>sameLocation(a,state.player));
 function fightRadius(state){return Math.max(8,isBow(state)&&ammoCount(state)>0?holderGear(state).range:0,...localHostiles(state).map(a=>isBow(a)&&ammoCount(a)>0?holderGear(a).range:0));}
function eligibleHostiles(state){return localHostiles(state).filter(a=>distance(state.player,a)<=fightRadius(state));}
function nearestEnemy(state,from=state.player){return eligibleHostiles(state).sort((a,b)=>distance(from,a)-distance(from,b)||a.id.localeCompare(b.id))[0]||null;}
function selectedEnemy(state){const list=eligibleHostiles(state);return list.find(a=>a.id===state.encounter?.selectedTarget)||nearestEnemy(state);}
export function selectNextEnemy(state){if(regionalActive(state)&&!scriptedActive(state)){const list=regionalEnemies(state),r=regionalState(state);if(list.length<2)return false;const i=list.findIndex(a=>a.id===regionalSelected(state)?.id);r.selected=list[(i+1)%list.length].id;return true;}const list=eligibleHostiles(state);if(!combatActive(state)||list.length<2)return false;const i=list.findIndex(a=>a.id===selectedEnemy(state)?.id);state.encounter.selectedTarget=list[(i+1)%list.length].id;return true;}
const intentId=v=>v?.attacker??SCOUT;
function pendingFor(e,id){return e.pending&&intentId(e.pending)===id?e.pending:e.extraPending?.[id]||null;}
function pendingEntries(e){return HOSTILE_IDS.map(id=>[id,pendingFor(e,id)]).filter(([,v])=>v);}
function focusPending(e){
 e.extraPending||={};if(e.pending&&e.guard)return;
 const list=pendingEntries(e).sort((a,b)=>Number(b[1].target==="player")-Number(a[1].target==="player")||a[1].ticks-b[1].ticks||HOSTILE_IDS.indexOf(a[0])-HOSTILE_IDS.indexOf(b[0]));
 e.pending=list[0]?.[1]||null;e.extraPending=Object.fromEntries(list.slice(1));if(!e.pending)e.guard=null;
}
function addPending(e,id,intent){e.extraPending||={};if(!e.pending)e.pending=intent;else e.extraPending[id]=intent;}
function removePending(e,id){if(e.pending&&intentId(e.pending)===id){e.pending=null;e.guard=null;}else if(e.extraPending)delete e.extraPending[id];}
function validPending(state,id,v){
  const a=actorAt(state,id);return isFightingHostile(a)&&sameLocation(a,state.player)&&distance(state.player,a)<=fightRadius(state)&&(v.target==="player"||localParty(state).some(t=>t.id===v.target&&t.vitals.hp>0));
 }
 export function pendingAttacker(state){const v=state.encounter?.pending;return v&&validPending(state,intentId(v),v)?actorAt(state,intentId(v)):null;}
export function pendingThreats(state){const e=state.encounter||blank();return pendingEntries(e).filter(([id,v])=>validPending(state,id,v)).map(([id,v])=>({id,name:SPECS[id].name,...v,focused:v===e.pending,guard:v===e.pending?e.guard:null})).sort((a,b)=>Number(b.focused)-Number(a.focused)||a.ticks-b.ticks);}
export function devHostileMarkers(state){return DEV_HOSTILES.map(id=>actorAt(state,id)).filter(Boolean).map(a=>({id:a.id,type:"actor_marker",storyRole:"hostile",name:SPECS[a.id].name,geometry:{x:a.x,y:a.y,w:1,h:1}}));}
export function labParty(state,point,id=KUBA){
 if(!state.buildingEdits?.labV1||!point||![KUBA,INN_ADVENTURER].includes(id))return;
 const e=state.encounter,a=e.actors[id]??=createActor(id);
 if(a.departed){if(a.vitals.hp<=0)return;delete a.departed;delete a.escaped;delete a.departedDay;a.loyalty=Math.max(40,a.loyalty);a.vitals.morale=Math.max(40,a.vitals.morale);advanceBondConflict(a,0);}
 Object.assign(a,{map:point.map,floor:0,x:point.x,y:point.y,cooldown:0});
 if(!e.members.includes(id))e.members.push(id);
 return a;
}
export function clearArena(state){
 if(!state.buildingEdits?.labV1)return;
 const e=state.encounter;
 for(const id of DEV_HOSTILES)delete e.actors[id];
 for(const id of e.members)if(e.actors[id]?.bond)e.actors[id].bond.contributions=[];
 state.encounter={...blank(),members:e.members,actors:e.actors,playerFacing:e.playerFacing};
}
export function spawnDevGroup(state,scene,style="melee",profiles=[]){
 const p=state.player;if(!combatMap(p.map)||scene?.id!==p.map||p.floor!==0||state.paused||combatActive(state)||DEV_HOSTILES.some(id=>actorAt(state,id))||normalizeVitals(p.vitals,p).hp<=0)return false;
 state.encounter||=blank();const positions=[];
 for(let d=2;d<=4;d++)for(let dx=-d;dx<=d;dx++){const dy=d-Math.abs(dx);for(const off of dy?[dy,-dy]:[0]){const x=p.x+dx,y=p.y+off;if(x<0||y<0||x>=scene.width||y>=scene.height||scene.blocked(x,y)||scene.portals?.has(y*scene.width+x)||occupied(state,x,y,null)||x===SPECS[SCOUT].x&&y===SPECS[SCOUT].y||x===SPECS[JASON].x&&y===SPECS[JASON].y)continue;if(scene.elevation&&scene.elevation[y*scene.width+x]!==scene.elevation[p.y*scene.width+p.x])continue;positions.push({x,y});}}
 if(positions.length<2)return false;
 const a=positions[0],other=positions.find(q=>distance(a,q)>=2);if(!other)return false;
 for(const [n,id] of DEV_HOSTILES.entries()){
  const actor=Object.assign(createActor(id),n?other:a,{map:p.map,combatStyle:normalizeHostileStyle(profiles?.[n])});
  if(style==="ranged"||style==="mixed"&&n===1){
   const weapon=n?"crossbow":"longbow",ammo=RANGED_PROFILES[weapon].ammo;
   actor.inventory=normalizeInventory([{itemId:weapon,quantity:1,owner:id,origin:id},{itemId:ammo,quantity:12,owner:id,origin:id},{itemId:"dagger",quantity:1,owner:id,origin:id}]);
   actor.equipment={mainHand:actor.inventory[0].uid,offHand:actor.inventory[0].uid};
   actor.combatSkills=normalizeCombatSkills(undefined,{[weaponSkill(weapon)]:10,oneHanded:5});
  }
  state.encounter.actors[id]=actor;
 }
 state.encounter.selectedTarget=null;return true;
}
function recruitJasonInternal(state,scene,range){
 state.encounter||=blank();const e=state.encounter,p=state.player,existing=actorAt(state,JASON),point=existing||SPECS[JASON];
 if(p.map!==MAP||p.floor!==0||scene?.id!==MAP||distance(p,point)>range||!conditionEffects(p).movable||e.members.includes(JASON)||e.members.length>=partyLimit(p)||existing?.vitals.hp===0)return false;
 const a=existing||createActor(JASON);if(scene.blocked(a.x,a.y))return false;e.actors[JASON]=a;e.members.push(JASON);a.order="assist";return true;
}
export function recruitJason(state,scene){return recruitJasonInternal(state,scene,2);}
// Only the locked first conversation may recruit across the campfire.
export function recruitJasonAtAwakening(state,scene){
 const p=state.player;
 if(p?.map!==MAP||p.floor!==0||scene?.id!==MAP||p.x!==81||p.y!==85||p.prologue?.id!=="prl-caravan-v1"||p.prologue.intro!=="complete"||p.prologue.awakening!=="pending")return false;
 if(state.encounter?.members?.includes(JASON))return state.encounter.actors?.[JASON]?.vitals.hp>0;
 return recruitJasonInternal(state,scene,6);
}
// The guest NPC is the only representation of a departed Marek outside the party.
export function syncInnAdventurerPresence(state){
 const a=state.encounter?.actors?.[INN_ADVENTURER];
 if(state.brzezina&&!state.buildingEdits?.labV1&&a)state.brzezina.adventurerRecruited=!a.departed||a.vitals.hp<=0;
}
export function innRecruitmentView(state,n,scene=mfsScene(state.player?.map)){
 const e=state.encounter,p=state.player,a=e?.actors?.[INN_ADVENTURER],returning=a?.departed===true;
 const deny=reason=>({ok:false,returning,reason});
 if(!e||!state.brzezina||n?.id!==INN_ADVENTURER||state.paused||state.worldMode||combatActive(state)||p.vitals?.hp<=0||n.map!==p.map||p.floor!==0||distance(n,p)!==1||e.members.includes(n.id))return deny("Podejdź do Marka poza walką.");
 if(e.members.length>=partyLimit(p))return deny("Drużyna jest pełna.");
 if(!returning&&(a||state.brzezina.adventurerRecruited))return deny("Marek nie może teraz dołączyć.");
 if(returning){
  if(a.vitals.hp<=0||state.buildingEdits?.labV1||n.map!=="brzezina_001.b001.f0")return deny("Marek nie może teraz wrócić.");
  if(!Number.isSafeInteger(state.clock?.day)||state.clock.day<=a.departedDay)return deny("Potrzebuję czasu. Porozmawiajmy jutro.");
  if(!scene||scene.id!==p.map||!terrainStep(state,scene,p,n))return deny("Podejdź do Marka bez przeszkód.");
 }
 return {ok:true,returning,reason:""};
}
export function recruitInnAdventurer(state,n,scene=mfsScene(state.player?.map)){
 const view=innRecruitmentView(state,n,scene);if(!view.ok)return false;
 const e=state.encounter,a=view.returning?e.actors[n.id]:createActor(n.id);
 if(view.returning){delete a.departed;delete a.escaped;delete a.departedDay;a.loyalty=Math.max(40,a.loyalty);a.vitals.morale=Math.max(40,a.vitals.morale);advanceBondConflict(a,0);}
 Object.assign(a,{map:n.map,floor:0,x:n.x,y:n.y,order:"follow",cooldown:0});e.actors[n.id]=a;e.members.push(n.id);state.brzezina.adventurerRecruited=true;return true;
}
// The same movement and combat rules apply to all present party members.
export function localParty(state){
 const {player:p,encounter:e}=state;
 return (e?.members||[]).map(id=>e.actors[id]).filter(a=>a?.vitals.hp>0&&!a.escaped&&!a.departed&&a.map===p.map&&a.floor===p.floor);
}
export function stepInnAdventurer(state,scene,elapsed){
 return stepMember(state,scene,elapsed,INN_ADVENTURER);
}
export function partyOrder(state,id,order){const e=state.encounter,a=actorAt(state,id);if(!a||!e.members.includes(id)||a.vitals.hp<=0||a.escaped||a.departed||!PARTY_ORDERS.includes(order)||["assist","guard"].includes(order)&&refusesSupport(a))return false;a.order=order;return true;}
export function actorMarker(state,o){
 const a=actorAt(state,o.id);if(!a)return o;if(a.escaped)return null;
 return {...o,geometry:{...o.geometry,x:a.x,y:a.y},runtimeActor:a};
}
export function playerAttributesForCombat(p){return conditionAttributes(developedAttributes(p),p);}
const asPlayer=a=>({heroProfile:a.heroProfile||actorProfile(a.id),progression:a.progression,vitals:a.vitals,magic:a.magic});
function regeneratePartyMana(state,seconds){for(const a of localParty(state)){const p=asPlayer(a);if(regenerateMana(p,seconds,combatActive(state),"trained-companion"))a.magic=p.magic;}}
// PARTY-001C: physical items, existing M07/M10 rules, proximity and combat checks.
export function manageableCompanion(state,id=JASON){
 const a=actorAt(state,id),p=state.player;
 if(!a||!p||!state.encounter?.members.includes(id)||!(a.vitals.hp>0)||a.escaped||a.departed||state.worldMode||p.map!==a.map||p.floor!==a.floor||![p.x,p.y,a.x,a.y].every(Number.isInteger)||distance(p,a)>2||normalizeVitals(p.vitals,p).hp<=0||combatActive(state))return null;
 const scene=mfsScene(p.map);
 if(scene&&!traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)},p,a).clear)return null;
 return a;
}
const failParty=message=>({ok:false,message});
const partyAttributes=a=>conditionAttributes(a.heroProfile?developedAttributes(asPlayer(a)):actorProfile(a.id).attributes,asPlayer(a));
export function changeCompanionDevelopment(state,id,mode){const a=manageableCompanion(state,id);return !!a&&setDevelopmentMode(a,mode);}
export function trainCompanionAttribute(state,id,attribute){const a=manageableCompanion(state,id);return !!a&&a.developmentMode==="manual"&&spendAttribute(a,attribute);}
const partyBurden=a=>{const b=inventorySummary(a.inventory,partyAttributes(a).STR);return {...b,speed:b.speed*armorMobility(a.inventory,a.equipment).speed};};
export function companionInventoryView(state,id=JASON){
 const a=manageableCompanion(state,id);if(!a)return null;
 return {name:SPECS[id].name,player:asPlayer(a),attributes:partyAttributes(a),inventory:a.inventory,equipment:a.equipment,vitals:a.vitals,limits:vitalLimits(asPlayer(a)),burden:partyBurden(a)};
}
export function transferCompanionItem(state,id,direction,uid,amount){
 const a=manageableCompanion(state,id);if(!a)return failParty("Podejdź do towarzysza poza walką.");
 if(!["give","take"].includes(direction)||!Number.isSafeInteger(amount)||amount<1)return failParty("Nieprawidłowy transfer.");
 const giving=direction==="give",from=giving?state.inventory:a.inventory,to=giving?a.inventory:state.inventory,equipment=giving?state.equipment:a.equipment;
 const row=from.find(r=>r.uid===uid);if(!row||!Number.isSafeInteger(row.quantity)||row.quantity<amount)return failParty("Nie ma takiej ilości.");
 if(Object.values(equipment||{}).includes(uid))return failParty("Najpierw zdejmij wyposażenie.");
 const moved={...row,quantity:amount,owner:giving?a.id:"gracz"};
 addItems(to,[moved]);row.quantity-=amount;if(!row.quantity)from.splice(from.indexOf(row),1);
 return {ok:true,message:(giving?"Przekazano towarzyszowi: ":"Odebrano od towarzysza: ")+itemName(moved)+" ×"+amount};
}
export function equipCompanionItem(state,id,uid,slot){
 const a=manageableCompanion(state,id);if(!a)return failParty("Podejdź do towarzysza poza walką.");
 const r=equipItem(a.inventory,a.equipment,uid,slot,partyAttributes(a));
 return r.ok?{ok:true,message:"Zmieniono wyposażenie towarzysza."}:failParty(r.reason);
}
export function unequipCompanionItem(state,id,slot){
 const a=manageableCompanion(state,id);if(!a)return failParty("Podejdź do towarzysza poza walką.");
 return unequip(a.equipment,slot)?{ok:true,message:"Zdjęto wyposażenie towarzysza."}:failParty("Pusty slot.");
}
export function consumeForCompanion(state,id,source,uid){
 const a=manageableCompanion(state,id);if(!a)return failParty("Podejdź do towarzysza poza walką.");
 if(!["player","companion"].includes(source))return failParty("Nieznane źródło.");
 const fromHero=source==="player",inventory=fromHero?state.inventory:a.inventory,equipment=fromHero?state.equipment:a.equipment;
 const row=inventory.find(r=>r.uid===uid);
 if(fromHero&&definition(row?.itemId)?.category!=="medicine")return failParty("Przekaż żywność lub wodę do ekwipunku towarzysza.");
 const hp=a.vitals.hp,bleeding=!!a.vitals.statusEffects?.bleeding;
 const proxy={player:asPlayer(a),inventory,equipment},r=consumeItem(proxy,uid);
 if(r.ok){a.vitals=proxy.player.vitals;if(fromHero&&(a.vitals.hp-hp>=5||bleeding&&!a.vitals.statusEffects?.bleeding))bondEvent(a,state.clock?.day,"care");}
 return r.ok?{ok:true,message:SPECS[id].name+": "+r.message}:r;
}
// PARTY-002B: M10 threshold, actual M07 supplies, no player inventory access.
export const AUTO_SUPPLY_THRESHOLD=50;
function medicalSupply(a,row){
 return definition(row?.itemId)?.category==="medicine"&&row.condition>0&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(a.equipment||{}).includes(row.uid)&&consumableEffects(row).some(e=>e.stat==="hp"&&e.amount>0);
}
function usableSupply(a,row,stat){
 if(!row||!Number.isSafeInteger(row.quantity)||row.quantity<1||row.condition<=0)return false;
 const flask=Boolean(definition(row.itemId)?.waterCapacity);
 if(flask?(row.quantity!==1||waterPortions(row)<1):Object.values(a.equipment||{}).includes(row.uid))return false;
 return consumableEffects(row).some(e=>e.stat===stat);
}
export function companionSupplyView(a){
 return {auto:a.autoSupply!==false,food:a.inventory.reduce((n,row)=>n+(usableSupply(a,row,"satiety")?row.quantity:0),0),water:a.inventory.reduce((n,row)=>n+(usableSupply(a,row,"hydration")?waterPortions(row):0),0)};
}
export function setCompanionAutoSupply(state,id,enabled){
 const a=actorAt(state,id);if(!a||!state.encounter.members.includes(id)||a.vitals.hp<=0||typeof enabled!=="boolean")return false;
 a.autoSupply=enabled;return true;
}
export function consumeCompanionSupplies(state,scene=mfsScene(state.player?.map)){
 const e=state.encounter,events=[];
 if(!e||state.paused||combatActive(state))return events;
 for(const id of e.members){
  const a=e.actors[id];if(!a||a.vitals.hp<=0||a.autoSupply===false)continue;
  for(const stat of ["hydration","satiety"]){
   if(a.vitals[stat]>AUTO_SUPPLY_THRESHOLD)continue;
   const row=a.inventory.find(row=>usableSupply(a,row,stat));if(!row)continue;
   const proxy={player:asPlayer(a),inventory:a.inventory,equipment:a.equipment},r=consumeItem(proxy,row.uid);
   if(r.ok){a.vitals=proxy.player.vitals;events.push(SPECS[id].name+": "+r.message);}
  }
 }
 // The recipient consumes a real portion from the donor, not a copied item.
 // Own autosupplies always have priority; sharing only happens on an adjacent
 // reachable tile in a loaded scene, and never draws from the hero's inventory.
 if(scene?.id===state.player.map&&state.player.vitals?.hp>0){
  const party=localParty(state);
  for(const a of party){
   if(a.autoSupply===false||a.loyalty<20)continue;
   for(const stat of ["hydration","satiety"]){
    if(a.vitals[stat]>35||a.inventory.some(row=>usableSupply(a,row,stat)))continue;
    const donor=party.find(d=>d!==a&&d.autoSupply!==false&&d.loyalty>=20&&d.vitals.morale>20&&d.vitals[stat]>60&&["assist","guard","follow"].includes(d.order)&&conditionEffects(asPlayer(d)).movable&&normalizePartyRoles(d.roles).includes("logistician")&&distance(d,a)===1&&terrainStep(state,scene,d,a)&&d.inventory.some(row=>usableSupply(d,row,stat)));
    if(!donor)continue;
    const row=donor.inventory.find(row=>usableSupply(donor,row,stat));
    const proxy={player:asPlayer(a),inventory:donor.inventory,equipment:donor.equipment},r=consumeItem(proxy,row.uid);
    if(r.ok){a.vitals=proxy.player.vitals;bondEvent(a,state.clock?.day,"supply");awardCompanionXP(state,donor,"logistics",5);events.push(SPECS[donor.id].name+" dzieli się zapasami z: "+SPECS[a.id].name+" · "+r.message);}
   }
  }
 }
 if(events.length)appendLog(e,events);
 return events;
}
const round=v=>Math.round(v*100)/100;
export function meleeDamage({base,quality=1,condition=1,str=10,skill=0,heavy=false,armor=0,block=0,counter=false,rear=false,critical=false,specialization=0}){
 return round(Math.max(0,base*quality*condition*(1+.025*(str-10))*(.75+.005*skill)*(heavy?1.5:1)*(counter?1.25:1)*(rear?1.25:1)*(critical?1.5:1)*armorDamageMultiplier(armor)*(1-clamp(block,0,.95,0))*(1+clamp(specialization,0,.25,0))));
}
function gear(inventory,equipment){const row=equippedItem(inventory,equipment,"mainHand"),profile=Object.hasOwn(RANGED_PROFILES,row?.itemId)?RANGED_PROFILES[row.itemId]:Object.hasOwn(WEAPON_PROFILES,row?.itemId)?WEAPON_PROFILES[row.itemId]:null;return profile&&row.condition>0?{name:row.itemId,...profile,quality:QUALITY[row.quality]||1,condition:conditionMultiplier(row.condition)}:{name:"unarmed",...WEAPON_PROFILES.unarmed,quality:1,condition:1};}
const holderGear=holder=>gear(holder.inventory,(holder.player||holder).vitals?.statusEffects?.disarm?{}:holder.equipment);
const isBow=holder=>!!holderGear(holder).ammo;
const ammoCount=holder=>isBow(holder)?arrowCount(holder.inventory,holderGear(holder).ammo):0;
const skillFor=holder=>combatSkillLevel(holder.player||holder,weaponSkill(holderGear(holder).name));
function practice(actor,id,xp,events){const r=grantCombatPractice(actor,id,xp);if(r&&r.level>r.before)events.push((actor.id?SPECS[actor.id].name+": ":"")+"Rozwój: "+r.label+" "+r.level+"/100.");}
const meleeReady=holder=>holderGear(holder).name!=="unarmed"&&!isBow(holder);
const combatCellBlocked=terrainBlocked;
function shotTrace(state,scene,attacker,target,id){
 const actors=Object.values(state.encounter.actors).filter(a=>a.map===scene.id&&a.floor===state.player.floor&&!a.escaped&&a.id!==attacker.id&&a.id!==target.id);
 if(id!=="player"&&target!==state.player)actors.push({...state.player,vitals:normalizeVitals(state.player.vitals,state.player)});
 return traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>combatCellBlocked(state,scene,x,y)||faunaActors(state).some(a=>a.hp>0&&a.id!==target.id&&a.id!==attacker.id&&a.x===x&&a.y===y)},attacker,target,actors);
}
// Extended melee reach must have a clear line. Adjacent legacy attacks are unchanged.
export function meleeReach(state,scene,holder,attacker,target,id){
 if(!target||attacker.map&&target.map&&!sameLocation(attacker,target)||scene&&scene.id!==state.player.map)return false;const weapon=holderGear(holder),d=distance(attacker,target);
 if(weapon.ammo||d<1||d>(weapon.reach||1))return false;
 if(d===1)return !scene||typeof scene.blocked==="function"&&!combatCellBlocked(state,scene,target.x,target.y)&&(!scene.elevation||Math.abs(scene.elevation[attacker.y*scene.width+attacker.x]-scene.elevation[target.y*scene.width+target.x])<=1);
 return !!scene&&scene.id===state.player.map&&shotTrace(state,scene,attacker,target,id).clear;
}
function regionalDamage(state,a,attacker,damage,feedback,events,options={}){
 const result=regionalDefend(a,attacker,damage,options);
 if(result.kind){feedback.push({kind:result.kind,target:a.id});events.push(FAUNA_SPECIES[a.species].name+(result.kind==="parry"?": paruje cios.":": blokuje cios."));}
 return hitFauna(a,result.damage,state,attacker===state.player?"player":attacker.id);
}
function fireBow(state,scene,holder,attacker,target,id,aimed,attrs,skill,feedback,events,evaded=false,fauna=false){
 const weapon=holderGear(holder),distance=shotRange(attacker,target);
 if(scene?.id!==state.player.map||!fauna&&!combatMap(scene.id)||!weapon.ammo||distance>weapon.range||distance<1)return {ok:false,message:"Cel poza zasięgiem łuku."};
 const ray=shotTrace(state,scene,attacker,target,id);
 if(ray.reason==="ally")return {ok:false,message:"Towarzysz na linii strzału."};
 const arrow=takeArrow(holder.inventory,weapon.ammo);if(!arrow)return {ok:false,message:weapon.ammo==="bolt"?"Brak bełtów.":"Brak strzał."};
 const direction=attackDirection(attacker,target),e=state.encounter;
 const hit=ray.clear&&!evaded&&nextCombatRoll(e)<Math.min(.95,shotChance(attrs.DEX,skill,distance,aimed)+(id==="player"?perkBonus(attacker,"rangedAccuracy")/100:0));
 const critical=hit&&nextCombatRoll(e)<criticalChance(attrs.DEX,skill);
 const hero=target===state.player,targetId=hero?"player":target.id,defender=hero?state:target;
 let block=0;
 if(hero&&e.blocking){const b=blockInfo(state);if(hit&&b.slot==="offHand"&&target.vitals.energy>=b.cost){target.vitals.energy=round(target.vitals.energy-b.cost);block=b.reduction;feedback.push({kind:"block",target:"player"});practice(target,"shields",3,events);wearSlot(state,"offHand",1,events);events.push("Tarcza osłania przed pociskiem.");}e.blocking=false;}
 const spec=id==="player"&&attacker===state.player?combatSpecialization(weapon.name,aimed?"heavy":"light"):null;
 let damage=hit?meleeDamage({...weapon,specialization:spec?specializationBonus(attacker,spec):0,quality:weapon.quality*(QUALITY[arrow.quality]||1),condition:weapon.condition*conditionMultiplier(arrow.condition),str:attrs.DEX,skill,armor:fauna?0:(hero?0:SPECS[target.id].armor)+playerArmor(defender),critical,block}):0;
 feedback.push({kind:"attack",actor:id,target:targetId,action:aimed?"heavy":"light",direction},{kind:"projectile",from:{x:attacker.x+.5,y:attacker.y+.5},to:{x:ray.x+.5,y:ray.y+.5},duration:Math.min(420,Math.max(120,distance*60))});
 if(hit){if(fauna){const actual=regionalDamage(state,target,attacker,damage,feedback,events,{ranged:true,heavy:aimed});damage=actual;if(actual>0)feedback.push({kind:"hit",target:targetId,amount:actual,direction,critical,rear:false});if(target.hp===0)feedback.push({kind:"defeat",target:targetId});}else{hitActor(target,damage,feedback,targetId,direction,{critical,rear:false},"pierce",false,false,state,id);if(damage>0)armorWear(defender,events);}}else feedback.push({kind:"miss",target:targetId});
 if(nextCombatRoll(e)<.6)placeGroundItem(state,{map:scene.id,floor:0,x:ray.x,y:ray.y},arrow);
 practice(attacker,weaponSkill(weapon.name),hit&&damage>0?4:1,events);if(spec&&hit&&damage>0)recordSpecializationPractice(attacker,spec);
 wearSlot(holder,"mainHand",1,events);
 const prefix=state.encounter?.members?.includes(id)?SPECS[id].name+": ":"";
 return {ok:true,damage,critical,direction,message:prefix+(hit?(weapon.ammo==="bolt"?"Trafienie bełtem: ":"Trafienie strzałą: ")+damage+" HP"+(critical?" · KRYTYK":"")+".":ray.clear?"Strzał chybiony.":"Pocisk zatrzymany przez przeszkodę.")};
}
function wearSlot(holder,slot,amount,events){
 const row=(holder.inventory||[]).find(r=>r.uid===holder.equipment?.[slot]);
 if(!row||!definition(row.itemId)||row.condition<=0)return;
 row.condition=round(Math.max(0,row.condition-amount));
 if(row.condition===0){unequip(holder.equipment,slot);events.push(itemName(row)+" — zniszczony przedmiot, zdjęto z wyposażenia.");}
}
function damageLabel(m){return (m.critical?" · KRYTYK":"")+(m.rear?" · OD TYŁU":"");}
function armorWear(holder,events){for(const {slot} of armorPieces(holder.inventory,holder.equipment))wearSlot(holder,slot,1,events);}
function playerArmor(state){return equipmentArmor(state.inventory,state.equipment);}
function blockInfo(state){const shield=equippedItem(state.inventory,state.equipment,"offHand");return shield?.itemId==="shield"?{reduction:.7+.1*conditionMultiplier(shield.condition),cost:5,slot:"offHand"}:meleeReady(state)?{reduction:.3+.1*holderGear(state).condition,cost:5,slot:"mainHand"}:{reduction:.3,cost:5,slot:null};}
function occupied(state,x,y,except){return state.player.x===x&&state.player.y===y||faunaActors(state).some(a=>a.id!==except&&a.hp>0&&FAUNA_SPECIES[a.species]?.damage&&a.x===x&&a.y===y)||Object.values(state.encounter.actors).some(a=>a.id!==except&&a.map===state.player.map&&a.floor===state.player.floor&&a.x===x&&a.y===y&&a.vitals.hp>0&&!a.escaped);}
export function actorBlocks(state,x,y){return faunaActors(state).some(a=>a.hp>0&&FAUNA_SPECIES[a.species]?.damage&&a.x===x&&a.y===y)||Object.values(state.encounter?.actors||{}).some(a=>a.map===state.player.map&&a.floor===state.player.floor&&a.x===x&&a.y===y&&a.vitals.hp>0&&!a.escaped);}
// Player priority: yield to a free side tile; in a one-tile corridor swap with the departing hero.
// This is an atomic local move, not a teleport across obstacles. Hold remains hold.
export function isYieldableActor(state,a){
 return !!(a&&a.vitals?.hp>0&&(a.escort||state.encounter?.members.includes(a.id)||a.captive&&a.surrendered&&a.disarmed&&!a.released&&!a.escaped)&&conditionEffects(asPlayer(a)).movable);
}
export function yieldCompanion(state,scene,nx,ny){
 const p=state.player,e=state.encounter,j=Object.values(e?.actors||{}).find(a=>a.map===p.map&&a.floor===p.floor&&a.x===nx&&a.y===ny&&isYieldableActor(state,a));
 if(!j||p.floor!==0||scene?.id!==p.map||!(p.map===MAP||(p.map==="city_001"||p.map.startsWith("city_001."))||p.map==="old_mill_001.b001.f0"||p.map==="old_mill_001"||p.map.startsWith("brzezina_001"))||Math.max(Math.abs(nx-p.x),Math.abs(ny-p.y))!==1||scene.blocked(nx,ny))return false;
 const height=scene.elevation?.[ny*scene.width+nx];
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.blocked(x,y)&&!scene.portals?.has(y*scene.width+x)&&(!scene.elevation||scene.elevation[y*scene.width+x]===height)&&!Object.values(e.actors).some(a=>a.id!==j.id&&a.map===p.map&&a.floor===p.floor&&a.vitals.hp>0&&a.x===x&&a.y===y);
 const dx=nx-p.x,dy=ny-p.y;
 const candidates=eightDirections.filter(([ax,ay])=>ax!==-dx||ay!==-dy).sort((a,b)=>Math.abs(a[0]*dx+a[1]*dy)-Math.abs(b[0]*dx+b[1]*dy)||Math.hypot(...a.slice(0,2))-Math.hypot(...b.slice(0,2)));
 // A side step is preferred. Swapping is the last resort in a narrow corridor.
 candidates.push([-dx,-dy,Math.abs(dx)>=Math.abs(dy)?(dx>0?"west":"east"):(dy>0?"north":"south")]);
 const next=candidates.find(([ax,ay])=>free(nx+ax,ny+ay)&&diagonalClear(nx,ny,ax,ay,free));
 if(!next)return false;
 j.x+=next[0];j.y+=next[1];j.direction=next[2];j.movePace="walk";j.moveDurationMs=localStepDuration(next[0],next[1],1);j.cooldown=p.map===MAP?Math.max(j.cooldown,Math.ceil(j.moveDurationMs/250)):0;return true;
}
// BFS to a neighboring walkable tile. No jumps, no wall crossing; capped local search.
function stepToward(state,scene,a,target,stopDistance=1){
 if(distance(a,target)<=stopDistance)return false;
 const start={x:a.x,y:a.y},queue=[{...start,first:null}],seen=new Set([a.x+","+a.y]);
 const steps=a.id===JASON||a.id===INN_ADVENTURER||a.id===KUBA||a.escort||a.captive?eightDirections:directions;
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!combatCellBlocked(state,scene,x,y)&&!scene.portals?.has(y*scene.width+x)&&!occupied(state,x,y,a.id);
 for(let i=0;i<queue.length&&i<(a.escort?scene.width*scene.height:2400);i++){
  const p=queue[i];if(distance(p,target)<=stopDistance&&p.first){a.x=p.first.x;a.y=p.first.y;a.direction=p.first.dir;return true;}
  for(const [dx,dy,dir] of (steps===eightDirections?[...steps].sort((a,b)=>Math.hypot(p.x+a[0]-target.x,p.y+a[1]-target.y)-Math.hypot(p.x+b[0]-target.x,p.y+b[1]-target.y)):steps)){const x=p.x+dx,y=p.y+dy,k=x+","+y;if(seen.has(k)||!free(x,y)||!terrainStep(state,scene,p,{x,y})||!diagonalClear(p.x,p.y,dx,dy,(tx,ty)=>free(tx,ty)&&(!scene.elevation||scene.elevation[ty*scene.width+tx]===scene.elevation[p.y*scene.width+p.x])))continue;seen.add(k);queue.push({x,y,first:p.first||{x,y,dir}});}
 }return false;
}
function escortStep(state,scene,a,target,stopDistance){
 const c=conditionEffects(asPlayer(a)),b=partyBurden(a),speed=b.speed*c.physical*c.movement;
 if(speed<=0)return false;
 const x=a.x,y=a.y,pace=followerPace(distance(a,target),a.vitals.energy,{...b,speed,critical:c.health==="critical"});
 if(!stepToward(state,scene,a,target,stopDistance))return false;
 a.movePace=pace;a.moveDurationMs=localStepDuration(a.x-x,a.y-y,speed*MOVEMENT_PACES[pace].speed);
 // Escort simulation ticks are fixed at 250 ms; render smoothly across the entire step.
 a.cooldown=Math.max(1,Math.ceil(a.moveDurationMs/250));
 a.vitals.energy=round(Math.max(0,a.vitals.energy-paceStepCost(pace,a.x-x,a.y-y,b.energy,a.moveDurationMs)));
 return true;
}
// COMBAT-002E R1: bounded tactical search. Existing single-opponent target choice stays intact.
function readyHostileShooter(a){
 return isBow(a)&&ammoCount(a)>0&&!a.vitals.statusEffects?.panic&&!a.vitals.statusEffects?.stun&&!a.vitals.statusEffects?.knockdown&&!a.vitals.statusEffects?.disarm;
}
// R3: local marksman protection, no shared mutable orders.
export function hostileCoverTarget(state,a){
 if(isBow(a))return null;
 const p=state.player;
 const threats=[p,...localParty(state)].filter(t=>t.vitals?.hp>0),choices=[];
 for(const shooter of eligibleHostiles(state)){
  if(shooter.id===a.id||!readyHostileShooter(shooter)||distance(a,shooter)>6)continue;
  for(const target of threats)if(distance(shooter,target)<=2&&distance(a,target)<=5)choices.push({target,score:2*distance(shooter,target)+distance(a,target)});
 }
 choices.sort((x,y)=>x.score-y.score);
 return choices[0]?.target||null;
}
function hostileFiringLanes(state,scene,a,peers){
 const lanes=[];
 for(const shooter of peers){
  if(!readyHostileShooter(shooter))continue;
  const pending=pendingFor(state.encounter,shooter.id);
  if(pending&&!pending.ranged)continue;
  const target=pending?(pending.target==="player"?state.player:actorAt(state,pending.target)):chooseHostileTarget(state,shooter);
  if(!target||target.vitals?.hp<=0||distance(shooter,target)<1||distance(shooter,target)>holderGear(shooter).range)continue;
  const others=Object.values(state.encounter.actors).filter(v=>sameLocation(v,shooter)&&!v.escaped&&v.id!==a.id&&v.id!==shooter.id&&v.id!==target.id);
  if(target!==state.player)others.push({...state.player,vitals:normalizeVitals(state.player.vitals,state.player)});
  if(traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>combatCellBlocked(state,scene,x,y)},shooter,target,others).clear)lanes.push({shooter,target});
 }
 return lanes;
}
export function chooseHostileTarget(state,a,scene=null){
 const p=state.player,targets=[p,...localParty(state)].filter(t=>t.vitals?.hp>0);
 if(targets.length<=1)return targets[0]||p;
 const routes=scene?.id===a.map?tacticalSearch(a,(q,n)=>terrainStep(state,scene,q,n)&&!occupied(state,n.x,n.y,a.id),{maxDepth:12,maxNodes:350}):null;
 const weapon=holderGear(a);
 const travel=t=>{
  if(!routes)return distance(a,t);
  const reach=weapon.ammo&&ammoCount(a)>0?weapon.range:weapon.reach||1;
  for(const q of routes){const d=distance(q,t);if(d<1||d>reach)continue;
   const from={...a,x:q.x,y:q.y};
   if(weapon.ammo&&ammoCount(a)>0?shotTrace(state,scene,from,t,a.id).clear:!weapon.ammo?meleeReach(state,scene,a,from,t,a.id):d===1&&!combatCellBlocked(state,scene,t.x,t.y))return q.depth;
  }
  return 32+distance(a,t);
 };
 const costs=new Map(targets.map(t=>[t,travel(t)]));
 const cover=hostileCoverTarget(state,a);if(cover&&(!routes||costs.get(cover)<32))return cover;
 const peers=eligibleHostiles(state).filter(v=>v.id!==a.id),profile=hostileStyle(a);
 const ratio=t=>t.vitals.hp/vitalLimits(t===p?p:asPlayer(t)).hp;
 const pressure=t=>peers.filter(v=>pendingFor(state.encounter,v.id)?.target===(t===p?"player":t.id)||
  distance(v,t)<=2&&targets.every(other=>distance(v,t)<=distance(v,other))).length;
 const score=t=>costs.get(t)+(!peers.length&&normalizeHostileStyle(a.combatStyle)!=="opportunist"?0:profile.pressure*pressure(t)+ratio(t)*profile.weakness);
 return targets.sort((x,y)=>score(x)-score(y)||distance(a,x)-distance(a,y)||ratio(x)-ratio(y))[0]||p;
}
// Search only reachable tiles. Prefer an unoccupied sector and rear angle, but never
// walk a long detour for a bonus: path length dominates after a few steps.
export function stepHostileApproach(state,scene,a,target){
 const reach=holderGear(a).reach||1,peers=eligibleHostiles(state).filter(v=>v.id!==a.id),lanes=hostileFiringLanes(state,scene,a,peers),profile=hostileStyle(a);
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!combatCellBlocked(state,scene,x,y)&&!scene.portals?.has(y*scene.width+x)&&!occupied(state,x,y,a.id);
 const sector=q=>attackDirection(target,q),facing=target===state.player?state.encounter.playerFacing:target.direction;
 const opposite={north:"south",south:"north",east:"west",west:"east"}[facing];
 const queue=[{x:a.x,y:a.y,depth:0,first:null}],seen=new Set([a.x+","+a.y]);let best=null;
 for(let k=0;k<queue.length&&k<600;k++){
  const q=queue[k];if(best&&q.depth>best.depth+3)break;
  if(q.first&&meleeReach(state,scene,a,{...a,x:q.x,y:q.y},target,a.id)){
   const same=peers.filter(v=>distance(v,target)<=4&&sector(v)===sector(q)).length;
   const score=q.depth+(peers.length?profile.sector*same-(sector(q)===opposite?profile.flank:0):0)+profile.lane*lanes.filter(l=>!traceShot(scene,l.shooter,l.target,[{...a,x:q.x,y:q.y}]).clear).length+.1*Math.abs(reach-distance(q,target));
   if(!best||score<best.score)best={...q,score};
  }
  if(q.depth>=16)continue;
  for(const [dx,dy,dir] of directions){const x=q.x+dx,y=q.y+dy,key=x+","+y;if(seen.has(key)||!free(x,y)||!terrainStep(state,scene,q,{x,y}))continue;seen.add(key);queue.push({x,y,depth:q.depth+1,first:q.first||{x,y,dir}});}
 }
 if(!best)return distance(a,target)>reach?stepToward(state,scene,a,target,1):false;
 Object.assign(a,{x:best.first.x,y:best.first.y,direction:best.first.dir});return true;
}
function hostileWithdrawalOptions(state,scene,a,threats){
 const distanceTo=q=>Math.min(...threats.map(t=>distance(q,t))),before=distanceTo(a);
 const paths=tacticalSearch(a,(q,n)=>terrainStep(state,scene,q,n)&&!occupied(state,n.x,n.y,a.id)&&distanceTo(n)>=before,{maxDepth:4,maxNodes:70});
 return paths.filter(q=>q.first&&distanceTo(q)>before).sort((x,y)=>(distanceTo(y)-y.depth*.4)-(distanceTo(x)-x.depth*.4)||x.depth-y.depth).map(q=>q.first);
}
function stepHostileWithdrawal(state,scene,a,threats){
 const q=hostileWithdrawalOptions(state,scene,a,threats)[0];if(!q)return false;Object.assign(a,{x:q.x,y:q.y,direction:q.dir});return true;
}
// M15 alpha: context-derived morale pressure, not a permanent per-tick morale drain.
export function hostileSurrenderDecision(state,scene,a){
 if(!isFightingHostile(a)||a.vitals.statusEffects?.stun||a.vitals.statusEffects?.knockdown)return false;
 const p=state.player;
 const threats=[p,...localParty(state)].filter(t=>t.vitals?.hp>0&&distance(t,a)<=6);
 if(!threats.length||Math.min(...threats.map(t=>distance(t,a)))>2)return false;
 const profile=hostileStyle(a),health=a.vitals.hp/vitalLimits(asPlayer(a)).hp;if(health>profile.surrenderHP*.65)return false;
 const nearby=hostileActors(state,false).filter(v=>v.id!==a.id&&sameLocation(v,a)&&distance(v,a)<=6);
 const allies=1+nearby.filter(isFightingHostile).length,losses=nearby.filter(v=>!isFightingHostile(v)).length;
 const outnumbered=threats.length>allies,cornered=hostileWithdrawalOptions(state,scene,a,threats).length===0;
 const morale=a.vitals.morale+profile.resolve-(health<=.1?50:35)-Math.min(40,25*losses)-(outnumbered?20:0)-(a.vitals.energy<5?15:0)-(a.vitals.statusEffects?.panic?25:0);
 return morale<=15&&(outnumbered||cornered);
}
function surrenderHostile(state,a,events){
 const e=state.encounter;a.surrendered=true;a.cooldown=0;removePending(e,a.id);
 if(e.selectedTarget===a.id)e.selectedTarget=null;
 if(e.counterTarget===a.id){e.counterTarget=null;e.counterTicks=0;}
 resolveBondOpponent(state,a.id,a.map);focusPending(e);events.push(SPECS[a.id].name+" poddaje się i opuszcza broń.");
}
// Ranged AI uses real ammunition, safe rays and reachable firing positions.
function switchHostileToMelee(a){
 if(!isBow(a)||ammoCount(a)>0)return false;
 const previous=a.equipment.mainHand,backup=a.inventory.find(r=>r.condition>0&&Object.hasOwn(WEAPON_PROFILES,r.itemId));
 if(a.equipment.offHand===previous)delete a.equipment.offHand;
 delete a.equipment.mainHand;
 if(backup)equipItem(a.inventory,a.equipment,backup.uid,"mainHand",partyAttributes(a));
 return true;
}
export function stepHostileFiringPosition(state,scene,a,target){
 const weapon=holderGear(a),range=weapon.range;
 if(!weapon.ammo||!ammoCount(a))return false;
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!combatCellBlocked(state,scene,x,y)&&!scene.portals?.has(y*scene.width+x)&&!occupied(state,x,y,a.id);
 const queue=[{x:a.x,y:a.y,depth:0,first:null}],seen=new Set([a.x+","+a.y]);let best=null;
 const spacing=Math.min(range,hostileStyle(a).spacing),ideal=Math.max(spacing,range-2);
 for(let k=0;k<queue.length&&k<400;k++){
  const q=queue[k];if(best&&q.depth>best.depth+2)break;
  const d=distance(q,target);
  if(q.first&&d>=spacing&&d<=range&&shotTrace(state,scene,{...a,x:q.x,y:q.y},target,a.id).clear){
   const score=q.depth+.35*Math.abs(d-ideal);
   if(!best||score<best.score)best={...q,score};
  }
  if(q.depth>=10)continue;
  for(const [dx,dy,dir] of directions){const x=q.x+dx,y=q.y+dy,key=x+","+y;if(seen.has(key)||!free(x,y)||!terrainStep(state,scene,q,{x,y}))continue;seen.add(key);queue.push({x,y,depth:q.depth+1,first:q.first||{x,y,dir}});}
 }
 if(!best)return distance(a,target)>range?stepToward(state,scene,a,target,range):false;
 Object.assign(a,{x:best.first.x,y:best.first.y,direction:best.first.dir});return true;
}
// PARTY-002C: temporary defensive response preserves the requested order.
export function companionTactic(state,a){
 const active=combatActive(state);
 if(active&&a.vitals.statusEffects?.panic)return {order:"retreat",reason:"Panika — samodzielny odwrót"};
 if(active&&["assist","guard"].includes(a.order)&&conditionEffects(asPlayer(a)).health==="severe")return {order:"retreat",reason:"Ciężki uraz — samodzielny odwrót"};
 if(active&&["assist","guard"].includes(a.order)&&a.vitals.morale<=20)return {order:"retreat",reason:"Załamanie morale — samodzielny odwrót"};
 if(active&&["assist","guard"].includes(a.order)&&refusesSupport(a))return {order:"follow",reason:"Brak zaufania — odmowa walki"};
 // Explicit orders other than support always take precedence.
 if(active&&a.order==="assist"){
  const roles=companionRoleView(a);
  if(roles.assigned.includes("defender"))return {order:"guard",reason:"Rola obrońcy — osłona bohatera"};
  if(roles.assigned.includes("mage")&&!roles.assigned.some(r=>r==="warrior"||r==="marksman"&&roles.ranged))return {order:"follow",reason:roles.magic?.ready?"Mag — wsparcie zaklęciem":"Mag — brak zaklęcia lub many"};
  if(roles.assigned.includes("medic")&&!roles.assigned.some(r=>r==="warrior"||r==="defender"||r==="marksman"&&roles.ranged))return {order:"follow",reason:roles.medicine?"Medyk — wsparcie rannych":"Medyk — brak środków leczniczych"};
  if(roles.assigned.includes("marksman")&&!roles.ranged&&!roles.assigned.includes("warrior"))return {order:"follow",reason:"Strzelec — brak sprawnego łuku lub strzał"};
  if(!roles.assigned.some(r=>r==="warrior"||r==="defender"||r==="marksman"&&roles.ranged)){
   if(roles.assigned.includes("commander"))return {order:"follow",reason:a.loyalty<20?"Dowódca — odmawia wsparcia":"Dowódca — wspiera morale"};
   if(roles.assigned.includes("logistician"))return {order:"follow",reason:"Logistyk — unika bezpośredniej walki"};
   if(roles.assigned.includes("scout")||roles.assigned.includes("negotiator")||roles.assigned.includes("specialist"))return {order:"follow",reason:"Wsparcie pozabojowe — podąża za bohaterem"};
  }
 }
 return {order:a.order,reason:""};
}
// M11 command: one real action with energy, range, morale and trust checks.
function commanderAction(state,scene,a,events){
 if(!combatActive(state)||!["assist","guard"].includes(a.order)||companionTactic(state,a).order==="retreat"||a.loyalty<20||a.vitals.morale<40||!normalizePartyRoles(a.roles).includes("commander")||a.cooldown||a.vitals.energy<6||combatActionBlocked(a.vitals,"light"))return false;
 const p=state.player;
 if(p.vitals?.hp<=0||!conditionEffects(asPlayer(a)).movable)return false;
 const targets=localParty(state).filter(t=>t!==a&&t.loyalty>=20&&t.vitals.morale<=55&&distance(a,t)>0&&distance(a,t)<=4&&(a.order!=="guard"||distance(t,p)<=2)&&traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)},a,t,[]).clear).sort((x,y)=>x.vitals.morale-y.vitals.morale||distance(a,x)-distance(a,y)||x.id.localeCompare(y.id));
 for(const t of targets){
  if(!bondEvent(t,state.clock?.day,"rally"))continue;
  a.vitals.energy=round(a.vitals.energy-6);a.cooldown=12;awardCompanionXP(state,a,"rally",8);
  events.push(SPECS[a.id].name+" podnosi morale: "+SPECS[t.id].name+".");return true;
 }
 return false;
}
// M11 medic: real medicine from the assigned companion, one adjacent patient
// and one action per cooldown. Explicit hold/follow/retreat and panic have priority.
function medicAction(state,scene,a,events){
 if(!combatActive(state)||!["assist","guard"].includes(a.order)||companionTactic(state,a).order==="retreat"||a.loyalty<20&&a.vitals.morale<40||!normalizePartyRoles(a.roles).includes("medic")||a.cooldown||a.vitals.energy<5||combatActionBlocked(a.vitals,"light"))return false;
 const p=state.player,patientList=[{actor:p,player:p,id:"player",name:"Bohater"},...localParty(state).map(j=>({actor:j,player:asPlayer(j),id:j.id,name:SPECS[j.id].name}))];
 const meds=a.inventory.filter(row=>medicalSupply(a,row));if(!meds.length)return false;
 const patients=patientList.filter(t=>{const v=t.player.vitals;return v?.hp>0&&distance(a,t.actor)<=5&&(a.order!=="guard"||distance(t.actor,p)<=2)&&(v.hp/vitalLimits(t.player).hp<=.5||v.statusEffects?.bleeding&&meds.some(row=>row.itemId==="bandage"));}).sort((x,y)=>x.player.vitals.hp/vitalLimits(x.player).hp-y.player.vitals.hp/vitalLimits(y.player).hp||distance(a,x.actor)-distance(a,y.actor));
 const target=patients[0];if(!target)return false;
 if(distance(a,target.actor)>1){if(stepToward(state,scene,a,target.actor,1)){a.cooldown=3;return true;}return false;}
 if(target.actor!==a&&distance(a,target.actor)===0||distance(a,target.actor)===1&&!terrainStep(state,scene,a,target.actor))return false;
 const hp=target.player.vitals.hp,missing=vitalLimits(target.player).hp-hp,bleeding=!!target.player.vitals.statusEffects?.bleeding;
 const medicine=meds.filter(row=>missing>0||bleeding&&row.itemId==="bandage").sort((x,y)=>Number(bleeding&&y.itemId==="bandage")-Number(bleeding&&x.itemId==="bandage")||Math.abs(missing-consumableEffects(x).find(e=>e.stat==="hp").amount)-Math.abs(missing-consumableEffects(y).find(e=>e.stat==="hp").amount))[0];
 if(!medicine)return false;
 const proxy={player:target.player,inventory:a.inventory,equipment:a.equipment},r=consumeItem(proxy,medicine.uid);
 if(!r.ok)return false;
 target.actor.vitals=proxy.player.vitals;
 if(target.actor!==a&&(target.actor.vitals.hp>hp||bleeding&&!target.actor.vitals.statusEffects?.bleeding)){bondEvent(a,state.clock?.day,"medic");awardCompanionXP(state,a,"medic",10);}
 a.vitals.energy=round(Math.max(0,a.vitals.energy-5));a.cooldown=8;
 events.push(SPECS[a.id].name+" leczy: "+target.name+" · "+r.message);return true;
}
// M11: same M09 spell cost/power, no spell acquisition through assignment.
function mageAction(state,scene,a,events,feedback,regional=false){
 if(state.worldMode||!combatActive(state)||!["assist","guard"].includes(a.order)||companionTactic(state,a).order==="retreat"||a.loyalty<40||a.vitals.morale<35||a.cooldown||combatActionBlocked(a.vitals,"heavy")||!normalizePartyRoles(a.roles).includes("mage")||state.player.vitals.hp<=0)return false;
 const p=asPlayer(a),magic=normalizeMagic(a.magic,p,"trained-companion"),spec=SPELLS.spark;
 if(!magic?.known.includes("spark")||magic.mp<spec.cost||a.order==="guard"&&distance(a,state.player)>2)return false;
 const targets=(regional?regionalEnemies(state):eligibleHostiles(state)).filter(t=>Math.max(Math.abs(a.x-t.x),Math.abs(a.y-t.y))>0&&Math.max(Math.abs(a.x-t.x),Math.abs(a.y-t.y))<=spec.range&&shotTrace(state,scene,a,t,a.id).clear).sort((x,y)=>distance(a,x)-distance(a,y)||x.id.localeCompare(y.id));
 const t=targets[0];if(!t||!spendMana(p,spec.cost,"trained-companion"))return false;
 a.magic=p.magic;a.cooldown=8;a.direction=attackDirection(a,t);
 const damage=spellPower(p,"spark");
 feedback.push({kind:"attack",actor:a.id,target:t.id,action:"light",direction:a.direction});
 if(regional){const before=t.hp,actual=hitFauna(t,damage,state,a.id);if(actual>0)feedback.push({kind:"hit",target:t.id,amount:actual,direction:a.direction});if(before>0&&t.hp===0)feedback.push({kind:"defeat",target:t.id});events.push(SPECS[a.id].name+": Iskra · "+actual+" HP.");}
 else{const before=t.vitals.hp;hitActor(t,damage,feedback,t.id,a.direction,{},undefined,false,false,state,a.id);events.push(SPECS[a.id].name+": Iskra · "+round(before-t.vitals.hp)+" HP.");}
 return true;
}
function stepRetreat(state,scene,a,enemy){
 if(distance(a,enemy)>=4)return false;
 const free=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!combatCellBlocked(state,scene,x,y)&&!scene.portals?.has(y*scene.width+x)&&!occupied(state,x,y,a.id);
 const options=(state.encounter?.members.includes(a.id)?[...directions,[1,1,"east"],[1,-1,"east"],[-1,1,"west"],[-1,-1,"west"]]:directions).map(([dx,dy,dir])=>({x:a.x+dx,y:a.y+dy,dx,dy,dir})).filter(q=>free(q.x,q.y)&&distance(q,enemy)>distance(a,enemy)&&diagonalClear(a.x,a.y,q.dx,q.dy,(x,y)=>free(x,y)&&(!scene.elevation||scene.elevation[y*scene.width+x]===scene.elevation[a.y*scene.width+a.x])));
 options.sort((x,y)=>distance(y,enemy)-distance(x,enemy)||distance(x,state.player)-distance(y,state.player));const q=options[0];if(!q)return false;
 Object.assign(a,{x:q.x,y:q.y,direction:q.dir});return true;
}
function ensureScout(state,scene){const e=state.encounter;if(!e.actors[SCOUT]&&scene?.id===MAP&&distance(state.player,SPECS[SCOUT])<=(isBow(state)&&ammoCount(state)>0?holderGear(state).range:4)&&!scene.blocked(SPECS[SCOUT].x,SPECS[SCOUT].y))e.actors[SCOUT]=createActor(SCOUT);return e.actors[SCOUT];}
const scriptedActive=state=>combatMap(state.player?.map)&&state.player.floor===0&&!!state.encounter?.active;
export function regionalEnemies(state){return faunaActors(state).filter(a=>a.hp>0&&FAUNA_SPECIES[a.species]?.damage&&(a.engaged||a.windup)&&(distance(a,state.player)<=8||localParty(state).some(j=>distance(j,state.player)<=8&&distance(j,a)<=8))).sort((a,b)=>distance(a,state.player)-distance(b,state.player)||a.id.localeCompare(b.id));}
const regionalActive=state=>regionalEnemies(state).length>0&&state.player.vitals?.hp>0;
function regionalState(state){const e=state.encounter||=blank(),map=state.player.map;if(e.regional?.map!==map)e.regional={map,selected:null,blocking:false,parry:null,counter:null,counterTicks:0};return e.regional;}
function regionalSelected(state){const list=regionalEnemies(state);return list.find(a=>a.id===state.encounter?.regional?.selected)||list[0]||null;}
function regionalPending(state){const list=regionalEnemies(state).filter(a=>a.windup&&(a.windup.target||"player")==="player").sort((a,b)=>a.windup.ticks-b.windup.ticks||a.id.localeCompare(b.id));return list.find(a=>a.id===state.encounter?.regional?.parry)||list[0]||null;}
export function combatActive(state){return scriptedActive(state)||regionalActive(state);}
export function combatDefense(state){const r=state.encounter?.regional,e=state.encounter;if(!scriptedActive(state)&&regionalActive(state))return {blocking:!!r?.blocking,guard:r?.parry?"parry":null};return {blocking:!!e?.blocking,guard:e?.guard||null};}
export function releaseCombatBlock(state){if(state.encounter){state.encounter.blocking=false;if(state.encounter.regional)state.encounter.regional.blocking=false;}}
const appendLog=(e,events)=>{e.log=[...(e.log||[]),...events].slice(-8);};
const clearDefense=e=>{e.pending=null;e.extraPending={};e.guard=null;e.counterTicks=0;e.counterTarget=null;e.blocking=false;};
function actionCost(state,base){return Math.ceil(base*inventorySummary(state.inventory||[],playerAttributesForCombat(state.player).STR).energy);}
function dodgeTile(state,scene,s){const p=state.player;if(scene?.id!==p.map)return null;return directions.map(([dx,dy,dir])=>({x:p.x+dx,y:p.y+dy,dir})).filter(q=>q.x>=0&&q.y>=0&&q.x<scene.width&&q.y<scene.height&&terrainStep(state,scene,p,q)&&!actorBlocks(state,q.x,q.y)).sort((a,b)=>distance(b,s)-distance(a,s))[0]||null;}
function scriptedCombatView(state,scene=mfsScene(state.player?.map)){const e=state.encounter||blank(),scout=selectedEnemy(state)||hostileActors(state,false).filter(a=>a.map===state.player.map&&a.floor===state.player.floor&&!a.escaped&&!a.fleeing&&!a.captive).sort((a,b)=>distance(state.player,a)-distance(state.player,b))[0],p=state.player,j=e.actors[JASON],energyFactor=inventorySummary(state.inventory||[],playerAttributesForCombat(p).STR).energy,cost=base=>Math.ceil(base*energyFactor);return {active:combatActive(state),paused:!!state.paused,player:normalizeVitals(p.vitals,p),playerMax:vitalLimits(p).hp,enemyCount:eligibleHostiles(state).length,captiveCount:captiveActors(state).length,pendingRange:pendingAttacker(state)?distance(p,pendingAttacker(state)):null,counterInReach:!!(e.counterTicks&&isFightingHostile(actorAt(state,e.counterTarget||SCOUT))&&meleeReach(state,scene,state,p,actorAt(state,e.counterTarget||SCOUT),"player")),enemy:scout?{id:scout.id,name:SPECS[scout.id].name,hp:scout.vitals.hp,max:vitalLimits(asPlayer(scout)).hp,range:distance(p,scout),statuses:statusSummary(scout.vitals),combatStyle:normalizeHostileStyle(scout.combatStyle),styleLabel:hostileStyle(scout).label,released:scout.released===true,escaped:scout.escaped===true,captive:scout.captive===true,captiveOrder:scout.captiveOrder,disarmed:scout.disarmed===true,surrendered:scout.surrendered===true&&scout.vitals.hp>0}:null,party:e.members.map(id=>({id,name:SPECS[id].name,hp:e.actors[id].vitals.hp,max:vitalLimits(asPlayer(e.actors[id])).hp,energy:e.actors[id].vitals.energy,needs:{satiety:e.actors[id].vitals.satiety,hydration:e.actors[id].vitals.hydration,rest:e.actors[id].vitals.rest},condition:conditionSummary(asPlayer(e.actors[id])),supplies:companionSupplyView(e.actors[id]),tactic:companionTactic(state,e.actors[id]),roles:companionRoleView(e.actors[id]),skills:combatSkillRows(e.actors[id]),order:e.actors[id].order,loyalty:e.actors[id].loyalty,bond:bondView(e.actors[id]),development:companionDevelopmentView(e.actors[id])})),limit:partyLimit(p),blocking:e.blocking,cooldown:e.playerCooldown,pending:pendingAttacker(state)?{...e.pending}:null,threats:pendingThreats(state),guard:pendingAttacker(state)?e.guard:null,counterTicks:e.counterTicks,log:[...(e.log||[])],canParry:meleeReady(state),ranged:isBow(state),ammo:ammoCount(state),ammoLabel:holderGear(state).ammo==="bolt"?"Bełty":"Strzały",range:isBow(state)?holderGear(state).range:holderGear(state).reach||1,meleeInReach:!!(scout&&meleeReach(state,scene,state,p,scout,"player")),weapon:holderGear(state).name,shotAlly:!!(isBow(state)&&scout&&combatMap(scene?.id)&&shotTrace(state,scene,p,scout,"player").reason==="ally"),costs:{light:cost(5),heavy:cost(isBow(state)?5:12),block:blockInfo(state).cost,parry:cost(8),dodge:cost(10),counter:cost(8)}};}
export function combatView(state,scene=mfsScene(state.player?.map)){
 const v=scriptedCombatView(state,scene);if(scriptedActive(state)||!regionalActive(state))return v;
 const a=regionalSelected(state),p=state.player,r=state.encounter?.regional||{},pending=regionalPending(state),counter=regionalEnemies(state).find(a=>a.id===r.counter),def=FAUNA_SPECIES[a.species];
 const threats=regionalEnemies(state).filter(x=>x.windup).map(x=>({id:x.id,name:FAUNA_SPECIES[x.species].name,target:x.windup.target||"player",ticks:x.windup.ticks,heavy:false,ranged:x.windup.ranged===true,focused:x===pending,guard:x.id===r.parry?"parry":null}));
 return {...v,active:true,regional:true,enemyCount:regionalEnemies(state).length,enemy:{id:a.id,name:def.name,hp:a.hp,max:def.hp,range:distance(p,a),statuses:[a.routed?"Odwrót":Number.isFinite(a.morale)?"Morale "+Math.round(a.morale):"",({shield:"Blok tarczą",block:"Blok bronią",parry:"Gotowy do parowania"})[regionalGuard(a)]||"",a.windup?.ranged?"Celuje z łuku":""].filter(Boolean).join(" · "),styleLabel:"Regionalny"},pending:pending?{target:"player",ticks:pending.windup.ticks,heavy:false,ranged:pending.windup.ranged===true}:null,pendingRange:pending?distance(p,pending):null,threats,blocking:!!r.blocking,guard:r.parry?"parry":null,counterTicks:r.counterTicks||0,counterInReach:!!(r.counterTicks&&counter&&meleeReach(state,scene,state,p,counter,"player")),meleeInReach:meleeReach(state,scene,state,p,a,"player"),shotAlly:!!(v.ranged&&scene&&shotTrace(state,scene,p,a,"player").reason==="ally")};
}
const attackDirection=(a,b)=>Math.abs(b.x-a.x)>=Math.abs(b.y-a.y)?(b.x<a.x?"west":"east"):(b.y<a.y?"north":"south");
function hitActor(a,damage,feedback,target,direction,modifiers={},type,heavy=false,counter=false,state=null,attackerId=null){const before=a.vitals.hp;a.vitals.hp=round(Math.max(0,before-damage));if(a.vitals.hp>0)applyCombatStatus(a.vitals,{type,heavy,counter,critical:modifiers.critical,damage:before-a.vitals.hp,healthRatio:a.vitals.hp/vitalLimits(a.id?asPlayer(a):a).hp});else delete a.vitals.statusEffects;feedback.push({kind:"hit",target,amount:round(before-a.vitals.hp),direction,...modifiers});if(before>0&&a.vitals.hp===0)feedback.push({kind:"defeat",target});if(state&&before>a.vitals.hp){if(isHostileId(a.id)){recordBondStrike(state,attackerId,a.id,before-a.vitals.hp,a.map);if(a.vitals.hp===0)resolveBondOpponent(state,a.id,a.map);}else if(a.id)bondDamage(state,a,before-a.vitals.hp,vitalLimits(asPlayer(a)).hp);}}
function endIfNeeded(state,events){const e=state.encounter;if(!e?.active)return;
 if(normalizeVitals(state.player.vitals,state.player).hp<=0){e.active=false;clearDefense(e);events.push("Bohater w stanie krytycznym.");return;}
 if(!hostileActors(state).some(a=>a.map===state.player.map&&a.floor===state.player.floor)){e.active=false;clearDefense(e);events.push(hostileActors(state,false).some(a=>sameLocation(a,state.player)&&a.surrendered&&a.vitals.hp>0)?"Starcie zakończone — przeciwnicy nie walczą.":hostileActors(state,false).filter(a=>sameLocation(a,state.player)).length===1?"Przeciwnik pokonany.":"Wszyscy przeciwnicy pokonani.");return;}
 for(const [id,v] of pendingEntries(e))if(!validPending(state,id,v))removePending(e,id);
 focusPending(e);
 if(e.counterTarget&&(!isFightingHostile(actorAt(state,e.counterTarget))||!sameLocation(actorAt(state,e.counterTarget),state.player)||!e.counterTicks)){e.counterTarget=null;e.counterTicks=0;}
 if(!isFightingHostile(actorAt(state,e.selectedTarget)))e.selectedTarget=null;
}
// ANIMALS-001 R1B1: explicitly selected passive wildlife uses the same M08 equipment and attack rules.
export function huntingTargets(state){
 if(combatActive(state)||state.paused)return [];
 const p=state.player,w=holderGear(state),range=w.ammo?w.range:w.reach||1;
 return faunaActors(state).filter(a=>a.hp>0&&distance(p,a)>=1&&distance(p,a)<=range).sort((a,b)=>distance(p,a)-distance(p,b)||a.id.localeCompare(b.id));
}
export function huntAction(state,scene,id,action="light"){
 const p=state.player;
 if(!scene||scene.id!==p.map||p.floor!==0||state.paused||scriptedActive(state)||!["light","heavy"].includes(action))return {ok:false,message:"Polowanie jest teraz niedostępne."};
 state.encounter||=blank();ensureFauna(state,scene);const a=(regionalActive(state)?regionalEnemies(state):huntingTargets(state)).find(v=>v.id===id);
 if(!a)return {ok:false,message:"Zwierzę nie jest w zasięgu."};
 return attackFauna(state,scene,a,action);
}
function attackFauna(state,scene,a,action){
 const p=state.player,e=state.encounter,r=regionalState(state),counter=action==="counter";
 if(!a||a.hp<=0||counter&&(!r.counterTicks||r.counter!==a.id||!meleeReady(state)))return {ok:false,message:"Brak celu lub okna kontry."};
 p.vitals=normalizeVitals(p.vitals,p);if(p.vitals.hp<=0)return {ok:false,message:"Stan krytyczny."};
 const blocked=combatActionBlocked(p.vitals,action);if(blocked)return {ok:false,message:blocked};
 if(e.playerCooldown>0||e.guard||r.parry)return {ok:false,message:"Poczekaj na zakończenie akcji."};
 const weapon=holderGear(state),heavy=action==="heavy",cost=actionCost(state,weapon.ammo?5:counter?8:heavy?12:5),attrs=playerAttributesForCombat(p),skill=skillFor(state),feedback=[],events=[];
 if(p.vitals.energy<cost)return {ok:false,message:"Za mało energii."};
 // Use the ordinary clear-ray check also for adjacent wildlife; no strikes through obstacles/actors.
 const ray=shotTrace(state,scene,p,a,"player");if(!ray.clear)return {ok:false,message:"Linia ataku zablokowana."};
 let damage=0,direction=attackDirection(p,a),message;
 if(weapon.ammo){
  const r=fireBow(state,scene,state,p,a,"player",heavy,attrs,skill,feedback,events,false,true);if(!r.ok)return r;damage=r.damage;direction=r.direction;message=r.message;
 }else{
  if(!meleeReach(state,scene,state,p,a,"player"))return {ok:false,message:"Zwierzę nie jest w zasięgu broni."};
  const modifiers=strikeModifiers(e,p,a,a.direction,attrs,skill),spec=combatSpecialization(weapon.name,action);damage=meleeDamage({...weapon,base:weapon.base*(1+perkBonus(p,"meleeDamage")/100),str:attrs.STR,skill,heavy,counter,armor:0,...modifiers,specialization:specializationBonus(p,spec)});
  feedback.push({kind:"attack",actor:"player",target:a.id,action,direction});const actual=regionalDamage(state,a,p,damage,feedback,events,{heavy,counter});damage=actual;if(actual>0)feedback.push({kind:"hit",target:a.id,amount:actual,direction,...modifiers});
  if(a.hp===0)feedback.push({kind:"defeat",target:a.id});if(actual>0){practice(p,weaponSkill(weapon.name),4,events);recordSpecializationPractice(p,spec);}
  if(weapon.name!=="unarmed")wearSlot(state,"mainHand",heavy?2:1,events);
  message="Trafienie: "+actual+" HP"+damageLabel(modifiers)+".";
 }
 p.vitals.energy=round(p.vitals.energy-cost);e.playerCooldown=heavy?weapon.heavyTicks:weapon.lightTicks;e.playerFacing=direction;e.blocking=false;e.counterTicks=0;e.counterTarget=null;r.blocking=false;r.counter=null;r.counterTicks=0;if(FAUNA_SPECIES[a.species]?.damage)r.selected=a.id;
 message=FAUNA_SPECIES[a.species].name+": "+message+(a.hp===0?" Cel pokonany.":"")+(events.length?" "+events.join(" "):"");appendLog(e,[message]);
 return {ok:true,message,damage,feedback,direction,dead:a.hp===0};
}
export function playerCombatAction(state,action,scene=mfsScene(state.player?.map)){
 if(!scriptedActive(state)&&regionalActive(state))return regionalPlayerAction(state,action,scene);
 const e=state.encounter,s=action==="parry"||action==="dodge"?pendingAttacker(state):action==="counter"?actorAt(state,e?.counterTarget||SCOUT):selectedEnemy(state),p=state.player;if(!combatActive(state)||state.paused||scene?.id!==p.map||!isFightingHostile(s)||!sameLocation(s,p)||distance(p,s)>fightRadius(state))return {ok:false,message:"Brak aktywnego starcia lub celu w tej lokacji."};
 p.vitals=normalizeVitals(p.vitals,p);if(p.vitals.hp<=0)return {ok:false,message:"Stan krytyczny."};
 const blocked=combatActionBlocked(p.vitals,action);if(blocked)return {ok:false,message:blocked};
 if(e.playerCooldown>0)return {ok:false,message:"Poczekaj na zakończenie akcji."};
 const feedback=[];const success=(message,extra={})=>{appendLog(e,[message]);return {ok:true,message,feedback,...extra};};
 if(action==="block"){if(e.guard)return {ok:false,message:"Obrona już przygotowana."};if(!e.blocking&&p.vitals.energy<blockInfo(state).cost)return {ok:false,message:"Za mało energii."};e.blocking=!e.blocking;return success(e.blocking?"Blok przygotowany.":"Opuszczono obronę.");}
 if(action==="parry"||action==="dodge"){
  if(e.pending?.target!=="player"||e.guard)return {ok:false,message:"Brak nadchodzącego ciosu do obrony."};
  if(action==="parry"&&e.pending.ranged)return {ok:false,message:"Pocisk można ominąć lub osłonić się tarczą."};
  if(action==="parry"&&(!meleeReady(state)||distance(p,s)>1))return {ok:false,message:"Parowanie wymaga sprawnej broni i zasięgu wręcz."};
  const cost=actionCost(state,action==="parry"?8:10);if(p.vitals.energy<cost)return {ok:false,message:"Za mało energii."};
  const tile=action==="dodge"?dodgeTile(state,scene,s):null;if(action==="dodge"&&!tile)return {ok:false,message:"Brak wolnego pola na unik."};
  p.vitals.energy=round(p.vitals.energy-cost);e.blocking=false;e.guard=action;
  const from=tile?{map:p.map,floor:p.floor,x:p.x,y:p.y,z:p.z}:null;
  if(tile){p.x=tile.x;p.y=tile.y;e.playerFacing=tile.dir;feedback.push({kind:"dodge",target:"player"});}
  return success(action==="parry"?"Przygotowano parowanie.":"Unik: zmiana pozycji.",tile?{moved:true,direction:tile.dir,from}:{});
 }
 if(!["light","heavy","counter"].includes(action))return {ok:false,message:"Nieznana akcja."};
 if(e.guard)return {ok:false,message:"Dokończ przygotowaną obronę."};
 if(isBow(state)){
  if(action==="counter")return {ok:false,message:"Kontra wymaga broni do walki wręcz."};
  const cost=actionCost(state,5);if(p.vitals.energy<cost)return {ok:false,message:"Za mało energii."};
  const weapon=holderGear(state),events=[],aimed=action==="heavy",r=fireBow(state,scene,state,p,s,"player",aimed,playerAttributesForCombat(p),skillFor(state),feedback,events);
  if(!r.ok)return r;
  p.vitals.energy=round(p.vitals.energy-cost);e.playerCooldown=aimed?weapon.heavyTicks:weapon.lightTicks;e.playerFacing=r.direction;e.blocking=false;e.counterTicks=0;e.counterTarget=null;endIfNeeded(state,events);
  return success(r.message+(events.length?" "+events.join(" "):""),{damage:r.damage,critical:r.critical,ranged:true});
 }
 if(!meleeReach(state,scene,state,p,s,"player"))return {ok:false,message:"Cel poza zasięgiem lub linia ataku zablokowana."};
 if(action==="counter"&&!e.counterTicks)return {ok:false,message:"Kontra dostępna po skutecznym parowaniu."};
 const heavy=action==="heavy",counter=action==="counter",cost=actionCost(state,counter?8:heavy?12:5);if(p.vitals.energy<cost)return {ok:false,message:"Za mało energii."};
 const weapon=holderGear(state),attrs=playerAttributesForCombat(p),skill=skillFor(state),modifiers=strikeModifiers(e,p,s,s.direction,attrs,skill),events=[];
 p.vitals.energy=round(p.vitals.energy-cost);e.playerCooldown=heavy?weapon.heavyTicks:weapon.lightTicks;e.blocking=false;e.counterTicks=0;e.counterTarget=null;
 const spec=combatSpecialization(weapon.name,action),damage=meleeDamage({...weapon,base:weapon.base*(1+perkBonus(p,"meleeDamage")/100),str:attrs.STR,skill,heavy,counter,armor:SPECS[s.id].armor+playerArmor(s),...modifiers,specialization:specializationBonus(p,spec)});const direction=attackDirection(p,s);e.playerFacing=direction;feedback.push({kind:"attack",actor:"player",target:s.id,action,direction});hitActor(s,damage,feedback,s.id,direction,modifiers,weapon.type,heavy,counter,state,"player");
 if(damage>0){practice(p,weaponSkill(weapon.name),4,events);recordSpecializationPractice(p,spec);}
 if(weapon.name!=="unarmed")wearSlot(state,"mainHand",heavy?2:1,events);if(damage>0)armorWear(s,events);
 endIfNeeded(state,events);return success((counter?"Kontra: ":"Trafienie: ")+damage+" HP"+damageLabel(modifiers)+"."+(events.length?" "+events.join(" "):""),{damage,...modifiers});
}
// 250 ms fixed action tick. Runtime callers suppress ticks during menus, dialogue, pause.
// Movement uses a separate real-time budget; combat remains at 250 ms ticks.
const followWait=new WeakMap();
export function stepCompanionMovement(state,scene,elapsed=250){
 let moved=false;
 for(const a of localParty(state))if(stepMember(state,scene,elapsed,a.id))moved=true;
 return moved;
}
function stepMember(state,scene,elapsed,id){
 const p=state.player,e=state.encounter,j=e?.members.includes(id)?e.actors[id]:null,s=j?nearestEnemy(state,j):null;
 if(!j||j.vitals.hp<=0||(j.order==="hold"&&!(combatActive(state)&&j.vitals.statusEffects?.panic))||j.map!==p.map||j.floor!==p.floor||p.floor!==0||scene?.id!==p.map||!(p.map===MAP||(p.map==="city_001"||p.map.startsWith("city_001."))||p.map==="old_mill_001.b001.f0"||p.map==="old_mill_001"||p.map.startsWith("brzezina_001"))||state.paused){if(j&&!state.paused){followWait.delete(j);j.movePace="walk";}return false;}
 const wait=Math.max(0,(followWait.get(j)||0)-Math.max(0,elapsed));followWait.set(j,wait);
 if(wait>0||j.cooldown||!conditionEffects(asPlayer(j)).movable)return false;
 const tactic=companionTactic(state,j);if(!scriptedActive(state)&&regionalActive(state)&&["assist","guard","retreat"].includes(tactic.order))return false;
 const assisting=e.active&&s?.vitals.hp>0&&tactic.order==="assist",bow=isBow(j),arrows=ammoCount(j),target=assisting&&(!bow||arrows>0)?s:p;
 if(bow&&assisting&&arrows>0&&distance(j,s)>=1&&distance(j,s)<=holderGear(j).range&&shotTrace(state,scene,j,s,j.id).clear)return false;
 const condition=conditionEffects(asPlayer(j)),speed=partyBurden(j).speed*condition.physical*condition.movement;
 // Keep a two-tile buffer on the grid, within the existing interaction range.
 // Do not retreat when the hero deliberately approaches; combat keeps melee range.
 const stopDistance=target===p?2:!bow&&meleeReach(state,scene,j,j,s,j.id)?holderGear(j).reach:1,retreating=tactic.order==="retreat"&&combatActive(state)&&s?.vitals.hp>0;
 if(speed<=0||(!retreating&&distance(j,target)<=stopDistance)){j.movePace="walk";return false;}
 const x=j.x,y=j.y;if(!(retreating?stepRetreat(state,scene,j,s):stepToward(state,scene,j,target,stopDistance))){followWait.set(j,250);return false;}
 const pace=followerPace(distance({x,y},target),j.vitals.energy,{...partyBurden(j),speed,critical:condition.health==="critical"},combatActive(state));j.movePace=pace;j.moveDurationMs=localStepDuration(j.x-x,j.y-y,speed*MOVEMENT_PACES[pace].speed,WALK_STEP_MS);j.vitals.energy=round(Math.max(0,j.vitals.energy-paceStepCost(pace,j.x-x,j.y-y,partyBurden(j).energy,j.moveDurationMs)));followWait.set(j,j.moveDurationMs);return true;
}
// Spawn once per campaign, preserving existing actor records (including defeated actors).
export function ensureCampHostiles(state,scene){
 if(scene?.id!==MAP||state.player?.map!==MAP||state.player.floor!==0||state.player.prologue?.awakening!=="complete")return false;
 const e=state.encounter; if(!e)return false;
 let changed=false;
 for(const id of CAMP_HOSTILES){
  const spec=SPECS[id]; if(e.actors[id]||scene.blocked(spec.x,spec.y)||occupied(state,spec.x,spec.y,id))continue;
  const a=createActor(id); a.combatStyle=id===CAMP_HOSTILES[3]?"cautious":"balanced"; e.actors[id]=a; changed=true;
 }
 return changed;
}
// Civilian escort is distinct from combat party and hostile custody.
export function rescueCampSafe(state){
 return CAMP_HOSTILES.every(id=>{const a=actorAt(state,id);return !!a&&!isFightingHostile(a);});
}
export function rescueAction(state,scene,kind){
 const p=state.player,e=state.encounter;
 const fail=message=>({ok:false,message});
 if(p?.map!==MAP||p.floor!==0||p.prologue?.awakening!=="complete"||p.prologue?.intro!=="complete"||!e||scene?.id!==MAP||state.paused||combatActive(state)||normalizeVitals(p.vitals,p).hp<=0)return fail("Ratunek jest teraz niedostępny.");
 if(!rescueCampSafe(state))return fail("Najpierw unieszkodliw wszystkich Orków obozu.");
 const ids=kind==="hostages"?RESCUE_HOSTAGES:kind==="survivor"?[RESCUE_SURVIVOR]:[];
 if(!ids.length)return fail("Nieznana czynność.");
 if(kind==="hostages"&&Math.min(...[18,19].flatMap(x=>[20,21,22].map(y=>distance(p,{x,y}))))>1)return fail("Podejdź do klatki.");
 if(kind==="survivor"&&(distance(p,SPECS[RESCUE_SURVIVOR])>1||!RESCUE_HOSTAGES.every(id=>actorAt(state,id)?.vitals.hp>0)||!(state.dialogueMemory?.[RESCUE_SURVIVOR]?.choices?.["survivor_aid:aid"]>0)))return fail("Najpierw uwolnij zakładników i opatrz rannego.");
 const missing=ids.filter(id=>!e.actors[id]),reserved=new Set(),placements=[];
 if(!missing.length)return fail("Ci podróżni już zostali uwolnieni.");
 for(const id of missing){
  const spec=SPECS[id];const candidates=[{x:spec.x,y:spec.y},...directions.map(([dx,dy])=>({x:spec.x+dx,y:spec.y+dy}))];
  const q=candidates.find(v=>v.x>=0&&v.y>=0&&v.x<scene.width&&v.y<scene.height&&!scene.blocked(v.x,v.y)&&!occupied(state,v.x,v.y,id)&&!reserved.has(v.x+","+v.y));
  if(!q)return fail("Zwolnij miejsce przy podróżnych i spróbuj ponownie.");
  reserved.add(q.x+","+q.y);placements.push([id,q]);
 }
 for(const [id,q] of placements){const a=createActor(id);Object.assign(a,q,{escort:true,roles:[],autoSupply:false});e.actors[id]=a;}
 return {ok:true,message:kind==="hostages"?"Uwolniono trzech podróżnych. Będą podążać za tobą.":"Ranny podróżny dołączył do eskorty."};
}
export function stepRescueEscort(state,scene){
 if(state.paused||combatActive(state)||state.player.map!==MAP||scene?.id!==MAP||normalizeVitals(state.player.vitals,state.player).hp<=0)return false;
 let changed=false;
 for(const id of RESCUE_IDS){const a=actorAt(state,id);if(!a?.escort||a.map!==state.player.map||a.floor!==state.player.floor||a.vitals.hp<=0||a.cooldown||!conditionEffects(asPlayer(a)).movable||distance(a,state.player)<=3)continue;
  if(escortStep(state,scene,a,state.player,3)){changed=true;}else{a.cooldown=4;changed=true;}
 }
 return changed;
}
export function canQueueCombatAction(state,action){return combatActive(state)&&!state.paused&&["light","heavy","parry","dodge","counter"].includes(action)&&state.encounter.playerCooldown>0&&state.encounter.playerCooldown<=2&&!combatDefense(state).guard&&!combatActionBlocked(state.player.vitals,action);}
export function stepEncounter(state,scene,{moveCompanion=true,storyCamp=false,queuedAction=null}={}){
 const p=state.player;if(scene?.id!==p.map||state.paused)return {changed:false,events:[],feedback:[]};
 state.encounter||=blank();const e=state.encounter,events=[],feedback=[];let changed=false;
 if(e.playerCooldown>0){e.playerCooldown--;changed=true;}
 for(const a of Object.values(e.actors))if(a.cooldown>0){a.cooldown--;changed=true;}
 if(e.regional?.counterTicks>0){e.regional.counterTicks--;if(!e.regional.counterTicks)e.regional.counter=null;changed=true;}
 // Regional combat shares the same cooldown and queued player input.
 if(!combatMap(p.map)||p.floor!==0){
  if(e.active){e.active=false;clearDefense(e);e.selectedTarget=null;changed=true;}
  const queuedResult=queuedAction&&!e.playerCooldown&&regionalActive(state)?playerCombatAction(state,queuedAction,scene):null;
  if(queuedResult?.ok){feedback.push(...queuedResult.feedback);changed=true;}
  return {changed,events,feedback,queuedResult};
 }
 // Invalidate stale saved or teleported threats before accepting buffered inputs.
 for(const [id,v] of pendingEntries(e))if(!validPending(state,id,v)){removePending(e,id);changed=true;}
 focusPending(e);
 let queuedResult=null;if(queuedAction&&!e.playerCooldown&&combatActive(state)){queuedResult=playerCombatAction(state,queuedAction,scene);if(queuedResult.ok){feedback.push(...(queuedResult.feedback||[]));changed=true;}}
 if(e.counterTicks>0){e.counterTicks--;if(!e.counterTicks)e.counterTarget=null;changed=true;}
 ensureScout(state,scene);if(storyCamp&&ensureCampHostiles(state,scene))changed=true;
 const live=hostileActors(state).filter(a=>a.map===p.map&&a.floor===p.floor);if(live.length)p.vitals=normalizeVitals(p.vitals,p);
 if(!e.active&&p.vitals?.hp>0&&live.some(s=>distance(p,s)<=4&&traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>combatCellBlocked(state,scene,x,y)},s,p,[]).clear||isBow(s)&&ammoCount(s)>0&&distance(p,s)<=holderGear(s).range&&shotTrace(state,scene,s,p,s.id).clear||isBow(state)&&ammoCount(state)>0&&distance(p,s)<=holderGear(state).range&&shotTrace(state,scene,p,s,"player").clear)){e.active=true;events.push(live.length===1?SPECS[live[0].id].name+" zaatakował!":"Rozpoczęto starcie grupowe!");changed=true;}
 if(e.active&&!eligibleHostiles(state).length){e.active=false;clearDefense(e);events.push("Wycofano się ze starcia.");changed=true;}
 for(const [id,v] of pendingEntries(e)){const attacker=actorAt(state,id);if(!validPending(state,id,v)){removePending(e,id);changed=true;}}
 focusPending(e);
 for(const s of live){
 // DEV teleports and legacy saves: separate overlapping live actors before combat.
 if(s&&s.vitals.hp>0&&distance(s,p)===0){
  const tile=directions.map(([dx,dy,dir])=>({x:s.x+dx,y:s.y+dy,direction:dir})).find(q=>q.x>=0&&q.y>=0&&q.x<scene.width&&q.y<scene.height&&!scene.blocked(q.x,q.y)&&!scene.portals?.has(q.y*scene.width+q.x)&&!occupied(state,q.x,q.y,s.id));
  if(tile){Object.assign(s,tile);removePending(e,s.id);changed=true;}
 }
 if(s.vitals.hp>0&&p.vitals.hp>0&&distance(p,s)<=fightRadius(state)){
  if(e.active){
   if(hostileSurrenderDecision(state,scene,s)){surrenderHostile(state,s,events);changed=true;continue;}
    // A control effect interrupts the prepared strike without refunding spent energy.
   const stunned=Boolean(s.vitals.statusEffects?.stun||s.vitals.statusEffects?.knockdown),staggered=Boolean(s.vitals.statusEffects?.stagger),panicked=Boolean(s.vitals.statusEffects?.panic),disarmed=Boolean(s.vitals.statusEffects?.disarm);
   if((stunned||staggered||panicked||disarmed)&&pendingFor(e,s.id)){removePending(e,s.id);events.push("Przerwano przygotowywany cios: "+SPECS[s.id].name+".");changed=true;}
   if(stunned){/* no voluntary movement or attacks */}
   else if(panicked){const threat=localParty(state).reduce((t,a)=>distance(s,a)<distance(s,t)?a:t,p);if(!s.cooldown&&stepRetreat(state,scene,s,threat)){s.cooldown=Math.ceil(2/(conditionEffects(asPlayer(s)).movement*armorMobility(s.inventory,s.equipment).speed));changed=true;}}
   else if(pendingFor(e,s.id)){
    const pending=pendingFor(e,s.id);pending.ticks--;changed=true;
    if(pending.ticks<=0){
     const target=pending.target==="player"?p:actorAt(state,pending.target),guard=pending===e.pending?e.guard:null;removePending(e,s.id);
     if(pending.ranged){
      const weapon=holderGear(s);s.cooldown=weapon.ammo?(pending.heavy?weapon.heavyTicks:weapon.lightTicks):2;
      if(target?.vitals.hp>0&&weapon.ammo&&ammoCount(s)>0&&distance(s,target)>=1&&distance(s,target)<=weapon.range&&shotTrace(state,scene,s,target,s.id).clear){
       const r=fireBow(state,scene,s,s,target,s.id,pending.heavy,partyAttributes(s),skillFor(s),feedback,events,guard==="dodge");
       if(r.ok){s.direction=r.direction;events.push(SPECS[s.id].name+": "+r.message);if(target===p&&guard==="dodge"){practice(p,"dodging",3,events);events.push("Skuteczny unik przed pociskiem.");}if(target===p&&["stun","stagger","knockdown","panic","disarm"].some(id=>p.vitals.statusEffects?.[id])){e.guard=null;e.blocking=false;e.counterTicks=0;e.counterTarget=null;}}
      }else events.push(SPECS[s.id].name+": przerwany strzał — brak czystej linii, celu lub amunicji.");
      continue;
     }
     s.cooldown=pending.heavy?holderGear(s).heavyTicks+1:holderGear(s).lightTicks+2;const direction=target?attackDirection(s,target):s.direction;s.direction=direction;feedback.push({kind:"attack",actor:s.id,target:pending.target,action:pending.heavy?"heavy":"light",direction});
     if(!target||target.vitals?.hp===0||!meleeReach(state,scene,s,s,target,s.id)||pending.target==="player"&&guard==="dodge"){events.push(SPECS[s.id].name+": cios chybiony"+(guard==="dodge"?" — skuteczny unik.":"."));if(target)feedback.push({kind:"miss",target:pending.target});if(target===p&&guard==="dodge")practice(p,"dodging",3,events);if(pending.target==="player")e.blocking=false;}
     else if(target===p&&guard==="parry"){
      e.counterTicks=8;e.counterTarget=s.id;e.blocking=false;feedback.push({kind:"parry",target:"player"});events.push("Parowanie skuteczne — możliwość kontry.");practice(p,weaponSkill(holderGear(state).name),3,events);wearSlot(state,"mainHand",1,events);if(holderGear(s).name!=="unarmed")wearSlot(s,"mainHand",1,events);
     }else{
      let reduction=0;
      if(target===p){p.vitals=normalizeVitals(p.vitals,p);if(e.blocking){const b=blockInfo(state);if(p.vitals.energy>=b.cost){p.vitals.energy=round(p.vitals.energy-b.cost);reduction=b.reduction;feedback.push({kind:"block",target:"player"});events.push("Blok: redukcja "+Math.round(reduction*100)+"%.");if(b.slot){practice(p,b.slot==="offHand"?"shields":weaponSkill(holderGear(state).name),3,events);wearSlot(state,b.slot,pending.heavy?2:1,events);}}else events.push("Blok nieudany — brak energii.");e.blocking=false;}}
      const holder=target===p?state:target,weapon=holderGear(s),attrs=partyAttributes(s),skill=skillFor(s),modifiers=strikeModifiers(e,s,target,target===p?e.playerFacing:target.direction,attrs,skill);
      const armor=target===p?playerArmor(state):SPECS[target.id].armor+playerArmor(target),damage=meleeDamage({...weapon,str:attrs.STR,skill,heavy:pending.heavy,armor,block:reduction,...modifiers});
      hitActor(target,damage,feedback,pending.target,direction,modifiers,weapon.type,pending.heavy,false,state,s.id);if(damage>0)practice(s,weaponSkill(weapon.name),4,events);if(target===p&&(p.vitals.statusEffects?.stun||p.vitals.statusEffects?.stagger||p.vitals.statusEffects?.knockdown||p.vitals.statusEffects?.panic||p.vitals.statusEffects?.disarm)){e.blocking=false;e.guard=null;e.counterTicks=0;}events.push((SPECS[s.id].name+(target===p?" trafia bohatera":" trafia — "+SPECS[target.id].name))+": "+damage+" HP"+damageLabel(modifiers)+".");if(weapon.name!=="unarmed")wearSlot(s,"mainHand",pending.heavy?2:1,events);if(damage>0)armorWear(holder,events);
     }
    }
   }else{
    if(s.cooldown)continue;
    const target=chooseHostileTarget(state,s,scene),threats=[p,...localParty(state)];
    if(!s.cooldown&&switchHostileToMelee(s)){events.push(SPECS[s.id].name+": brak amunicji — zmiana uzbrojenia.");changed=true;}
    const inReach=meleeReach(state,scene,s,s,target,s.id);
    const retreatReason=hostileRetreatReason(s,s.vitals.hp/vitalLimits(asPlayer(s)).hp),lowMorale=retreatReason==="morale";
    if(retreatReason){
     if(!s.cooldown&&stepHostileWithdrawal(state,scene,s,threats)){s.cooldown=Math.ceil(2/(conditionEffects(asPlayer(s)).movement*armorMobility(s.inventory,s.equipment).speed));events.push(SPECS[s.id].name+(lowMorale?" wycofuje się z powodu niskiego morale.":" wycofuje się, by odzyskać energię."));changed=true;}
    }else if(isBow(s)){
     if(!s.cooldown&&!staggered){
      const weapon=holderGear(s),d=distance(s,target),clear=d>=1&&d<=weapon.range&&shotTrace(state,scene,s,target,s.id).clear;
      if((d<Math.min(weapon.range,hostileStyle(s).spacing)||!clear)&&stepHostileFiringPosition(state,scene,s,target)){s.cooldown=Math.ceil(2/(conditionEffects(asPlayer(s)).movement*armorMobility(s.inventory,s.equipment).speed));changed=true;}
      else if(clear&&ammoCount(s)>0&&s.vitals.energy>=5){const aimed=d>=Math.ceil(weapon.range*hostileStyle(s).aim);s.vitals.energy=round(s.vitals.energy-5);s.direction=attackDirection(s,target);addPending(e,s.id,{target:target===p?"player":target.id,ticks:aimed?6:4,heavy:aimed,ranged:true,...(s.id===SCOUT?{}:{attacker:s.id})});events.push(SPECS[s.id].name+" przygotowuje strzał.");changed=true;}
     }
    }else if(!inReach){if(stepHostileApproach(state,scene,s,target)){s.cooldown=Math.ceil(2/(conditionEffects(asPlayer(s)).movement*armorMobility(s.inventory,s.equipment).speed));changed=true;}else s.cooldown=3;}
    else if(!staggered&&!s.cooldown&&s.vitals.energy>=5){
     const heavy=hostileHeavyChoice(s,{strikes:e.strikes,energy:s.vitals.energy,guarded:target===p&&e.blocking,healthRatio:s.vitals.hp/vitalLimits(asPlayer(s)).hp,targetHealthRatio:target.vitals.hp/vitalLimits(target===p?p:asPlayer(target)).hp}),cost=heavy?12:5;s.direction=attackDirection(s,target);s.vitals.energy=round(s.vitals.energy-cost);e.strikes=Math.min(1000000,e.strikes+1);addPending(e,s.id,{target:target===p?"player":target.id,ticks:heavy?6:4,heavy,...(s.id===SCOUT?{}:{attacker:s.id})});
     events.push(SPECS[s.id].name+" przygotowuje "+(heavy?"ciężki":"lekki")+" cios: "+(target===p?"bohater":SPECS[target.id].name)+".");changed=true;
    }
   }
  }
 }
 }
 for(const j of localParty(state)){
 if(p.vitals?.hp<=0)break;
 const s=j?nearestEnemy(state,j):null;
 if(j&&conditionEffects(asPlayer(j)).movable&&distance(j,p)===0){const tile=directions.map(([dx,dy,dir])=>({x:j.x+dx,y:j.y+dy,dir})).find(q=>q.x>=0&&q.y>=0&&q.x<scene.width&&q.y<scene.height&&!scene.blocked(q.x,q.y)&&!occupied(state,q.x,q.y,j.id));if(tile){j.x=tile.x;j.y=tile.y;j.direction=tile.dir;j.cooldown=2;changed=true;}}
 if(j&&j.vitals.hp>0&&!j.cooldown&&!combatActionBlocked(j.vitals,"light")){
  const tactic=companionTactic(state,j);if(!scriptedActive(state)&&regionalActive(state))continue;if(scriptedActive(state)&&(medicAction(state,scene,j,events)||commanderAction(state,scene,j,events)||mageAction(state,scene,j,events,feedback))){changed=true;continue;}
 const assisting=e.active&&s?.vitals.hp>0&&(tactic.order==="assist"||tactic.order==="guard"&&distance(j,p)<=2),bow=isBow(j),arrows=ammoCount(j),burden=partyBurden(j),cost=Math.ceil(5*burden.energy);
  if(bow&&assisting&&arrows>0&&distance(j,s)>=1&&distance(j,s)<=holderGear(j).range&&shotTrace(state,scene,j,s,j.id).clear){
   if(j.vitals.energy>=cost){const ticks=holderGear(j).lightTicks;const r=fireBow(state,scene,j,j,s,j.id,false,partyAttributes(j),skillFor(j),feedback,events);if(r.ok){j.vitals.energy-=cost;j.cooldown=Math.max(3,ticks);j.direction=r.direction;events.push(r.message);changed=true;}}
  }else if(!bow&&assisting&&meleeReach(state,scene,j,j,s,j.id)&&j.vitals.energy>=cost){
   const weapon=holderGear(j),attrs=partyAttributes(j),skill=skillFor(j),modifiers=strikeModifiers(e,j,s,s.direction,attrs,skill);
   j.vitals.energy-=cost;j.cooldown=Math.max(3,weapon.lightTicks);const damage=meleeDamage({...weapon,str:attrs.STR,skill,armor:SPECS[s.id].armor+playerArmor(s),...modifiers});const direction=attackDirection(j,s);j.direction=direction;feedback.push({kind:"attack",actor:j.id,target:s.id,action:"light",direction});hitActor(s,damage,feedback,s.id,direction,modifiers,weapon.type,false,false,state,j.id);if(damage>0)practice(j,weaponSkill(weapon.name),4,events);events.push(SPECS[j.id].name+" trafia "+SPECS[s.id].name+": "+damage+" HP"+damageLabel(modifiers)+".");if(weapon.name!=="unarmed")wearSlot(j,"mainHand",1,events);if(damage>0)armorWear(s,events);changed=true;
  }
 }
 }
 if(moveCompanion&&stepCompanionMovement(state,scene))changed=true;
 endIfNeeded(state,events);if(stepCaptives(state,scene,events))changed=true;if(storyCamp&&stepRescueEscort(state,scene))changed=true;if(events.length)appendLog(e,events);return {changed:changed||events.length>0,events,feedback,queuedResult};
}
// M11 voluntary separation: protected plot actors never depart. Optional actors
// leave only in a defined refuge, after warning and a full grace interval.
const refuge=(state,a)=>state.buildingEdits?.labV1&&a.map===LAB||a.id===INN_ADVENTURER&&a.map==="brzezina_001.b001.f0";
const mayDepart=(state,a)=>[INN_ADVENTURER,KUBA].includes(a.id)&&(a.id!==KUBA||!!state.buildingEdits?.labV1);
export function companionAutonomyView(state,id){
 const a=actorAt(state,id);if(!a)return null;
 const b=normalizeBond(a.bond),risk=refusesSupport(a),protectedActor=!mayDepart(state,a);
 const waiting=protectedActor?"Nie opuści drużyny w tej części fabuły.":b.conflictMinutes>=CONFLICT_GRACE?"Odejdzie w najbliższym bezpiecznym schronieniu.":"Czas na poprawę relacji: "+Math.ceil(CONFLICT_GRACE-b.conflictMinutes)+" min.";
 const ready=a.loyalty<40&&a.vitals.hp>0&&!a.departed&&!state.paused&&!state.worldMode&&!combatActive(state)&&!!manageableCompanion(state,id)&&Math.min(a.vitals.satiety,a.vitals.hydration,a.vitals.rest)>=50;
 const today=b.day===state.clock?.day&&b.counts.reconcile>=1;
 return {risk,phase:a.departed?"departed":risk?"conflict":a.loyalty<40?"unhappy":"stable",protectedActor,canReconcile:ready&&!today,reason:risk?"Odmawia wsparcia. "+waiting+" Rozmowa: potrzeby ≥50, raz dziennie.":a.loyalty<40?"Niezadowolony — zadbaj o potrzeby (≥50) i porozmawiaj raz dziennie.":"",today};
}
export function reconcileCompanion(state,id,scene=mfsScene(state.player?.map)){
 const a=actorAt(state,id),view=companionAutonomyView(state,id),p=state.player;
 if(!view?.canReconcile||scene?.id!==p.map||distance(a,p)===0||!traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)},p,a,[]).clear)return failParty("Rozmowa wymaga kontaktu poza walką, zaspokojonych potrzeb (50+) i jest dostępna raz dziennie.");
 if(!bondEvent(a,state.clock?.day,"reconcile"))return failParty("Nie udało się odbudować zaufania.");
 advanceBondConflict(a,0);return {ok:true,message:SPECS[id].name+": rozmowa pomogła odbudować zaufanie."};
}
export function advancePartyAutonomy(state,minutes){
 if(!Number.isFinite(minutes)||minutes<=0||state.paused||state.worldMode||combatActive(state)||!(state.player?.vitals?.hp>0))return [];
 const e=state.encounter,events=[];
 for(const a of localParty(state)){
  const elapsed=advanceBondConflict(a,minutes);
  if(!elapsed||!mayDepart(state,a)||!refuge(state,a)||distance(a,state.player)>3)continue;
  a.departed=true;a.escaped=true;a.departedDay=Number.isSafeInteger(state.clock?.day)?state.clock.day:0;syncInnAdventurerPresence(state);a.order="hold";a.cooldown=0;a.bond.contributions=[];
  e.members=e.members.filter(id=>id!==a.id);events.push(a.id);
 }
 return events;
}
// PARTY-002A: all elapsed campaign minutes use one needs path (real-time, travel, rest).
function advanceEncounterNeeds(state,minutes,activity){
 const e=state.encounter;if(!e)return;
 const active=combatActive(state);
 for(const a of Object.values(e.actors)){
  if(a.vitals.hp<=0||a.departed)continue;
  const ap=asPlayer(a),level=activity==="normal"&&e.members.includes(a.id)&&a.order==="hold"?"low":activity;
  const before=a.vitals;advanceNeeds(ap,minutes,level);a.vitals=ap.vitals;if(e.members.includes(a.id))advanceBondNeeds(a,state.clock?.day,minutes,before,a.vitals,active);
 }
}
export function advanceEncounterStatuses(state,seconds){
 if(state.paused||!Number.isSafeInteger(seconds)||seconds<=0)return;
 const e=state.encounter,events=[];
 const playerBefore=state.player.vitals?.hp,damage=advanceStatuses(state.player,seconds);
 if(damage&&playerBefore>0&&state.player.vitals.hp===0)events.push("Bohater w stanie krytycznym wskutek krwawienia.");
 for(const a of Object.values(e?.actors||{})){
  const proxy=asPlayer(a),before=a.vitals.hp;if(before<=0||a.departed)continue;
  const damage=advanceStatuses(proxy,seconds);a.vitals=proxy.vitals;
  if(damage>0){bondDamage(state,a,damage,vitalLimits(asPlayer(a)).hp);if(a.vitals.hp===0&&isHostileId(a.id))resolveBondOpponent(state,a.id,a.map);}
  if(damage&&a.vitals.hp===0)events.push(SPECS[a.id].name+": stan krytyczny wskutek krwawienia.");
 }
 if(e){endIfNeeded(state,events);if(events.length)appendLog(e,events);}
}
export function advanceEncounterClock(state,minutes,activity="normal",statusSeconds=0){
 if(state.paused||!advanceWorldClock(state,minutes,activity))return false;
 advanceEncounterNeeds(state,minutes,activity);if(statusSeconds){advanceEncounterStatuses(state,statusSeconds);regenerateMana(state.player,statusSeconds,combatActive(state));regeneratePartyMana(state,statusSeconds);}consumeCompanionSupplies(state);advancePartyAutonomy(state,minutes);return true;
}
export function restParty(state,minutes,{restNearby=true}={}){
 if(combatActive(state))return failParty("Nie można odpoczywać podczas walki.");
 const result=restPlayer(state,minutes);if(!result.ok)return result;
 advanceEncounterNeeds(state,minutes,"low");advanceEncounterStatuses(state,minutes*60);regenerateMana(state.player,minutes*60,false);regeneratePartyMana(state,minutes*60);
 const e=state.encounter,p=state.player,rested=[];
 for(const id of restNearby?e?.members||[]:[]){
  const a=e.actors[id];if(!a||a.vitals.hp<=0||a.map!==p.map||a.floor!==p.floor||distance(a,p)>2)continue;
  const limits=vitalLimits(asPlayer(a));const oldRest=a.vitals.rest;a.vitals.rest=Math.min(limits.rest,a.vitals.rest+12*minutes/60);if(oldRest<=50&&a.vitals.rest-oldRest>=5)bondEvent(a,state.clock?.day,"rest");a.vitals.energy=limits.energy;rested.push(SPECS[id].name);
 }
 const supplies=consumeCompanionSupplies(state);advancePartyAutonomy(state,minutes);return {...result,message:result.message+(rested.length?" Odpoczywa także: "+rested.join(", ")+".":"")+(supplies.length?" "+supplies.join(" · "):"")};
}
export function encounterSecond(state,{playerExerting=false}={}){
 if(state.paused)return 0;
 advanceEncounterStatuses(state,1);
 const e=state.encounter||blank(),activeNow=combatActive(state);regenerateMana(state.player,1,activeNow);regeneratePartyMana(state,1);let minutes=1;
 if(activeNow){e.clockSeconds++;minutes=e.clockSeconds>=60?1:0;if(minutes)e.clockSeconds=0;}
 const regen=(p,cooldown,holder,localCombat)=>{p.vitals=normalizeVitals(p.vitals,p);const v=p.vitals,max=vitalLimits(p).energy;if(v.hp>0&&(!localCombat||cooldown===0))v.energy=round(Math.min(max,v.energy+max*(localCombat?.02:.05)*conditionEffects(p).energy*armorMobility(holder.inventory,holder.equipment).energy));};
 if(!playerExerting)regen(state.player,e.playerCooldown||(combatDefense(state).blocking||combatDefense(state).guard?1:0),state,activeNow);
 for(const a of Object.values(e.actors)){if(a.vitals.hp<=0||a.departed)continue;const ap=asPlayer(a);if((a.movePace==="sprint"||a.movePace==="jog")&&(a.cooldown>0||(followWait.get(a)||0)>0))continue;regen(ap,a.cooldown||(pendingFor(e,a.id)?1:0),a,activeNow&&sameLocation(a,state.player));a.vitals=ap.vitals;}
 return minutes;
}


// M08 regional adapter: uses the same controls, costs, equipment, action timer and feedback.
function regionalPlayerAction(state,action,scene){
 const p=state.player,e=state.encounter,r=regionalState(state),a=regionalSelected(state),pending=regionalPending(state);
 const fail=message=>({ok:false,message}),feedback=[];
 const ok=(message,extra={})=>{appendLog(e,[message]);return {ok:true,message,feedback,...extra};};
 if(state.paused||scene?.id!==p.map||!a||p.vitals?.hp<=0)return fail("Brak aktywnego starcia.");
 const blocked=combatActionBlocked(p.vitals,action);if(blocked)return fail(blocked);
 if(e.playerCooldown>0)return fail("Poczekaj na zakończenie akcji.");
 if(r.parry&&!regionalEnemies(state).some(v=>v.id===r.parry&&v.windup&&(v.windup.target||"player")==="player"))r.parry=null;
 if(action==="block"){
  if(r.parry)return fail("Obrona już przygotowana.");
  if(!r.blocking&&p.vitals.energy<blockInfo(state).cost)return fail("Za mało energii.");
  r.blocking=!r.blocking;return ok(r.blocking?"Blok przygotowany.":"Opuszczono obronę.");
 }
 if(action==="parry"||action==="dodge"){
  if(!pending||r.parry)return fail("Brak nadchodzącego ciosu do obrony.");
  if(action==="parry"&&(!meleeReady(state)||pending.windup.ranged||distance(p,pending)>1))return fail("Parowanie wymaga sprawnej broni i zasięgu wręcz.");
  const cost=actionCost(state,action==="parry"?8:10);if(p.vitals.energy<cost)return fail("Za mało energii.");
  const tile=action==="dodge"?dodgeTile(state,scene,pending):null;if(action==="dodge"&&!tile)return fail("Brak wolnego pola na unik.");
  p.vitals.energy=round(p.vitals.energy-cost);r.blocking=false;
  if(action==="parry"){r.parry=pending.id;return ok("Przygotowano parowanie.");}
  const from={map:p.map,floor:p.floor,x:p.x,y:p.y,z:p.z};p.x=tile.x;p.y=tile.y;e.playerFacing=tile.dir;
  delete pending.windup;pending.cooldown=REGIONAL_TACTICS[pending.species]?.recovery||9;pending.mode="idle";practice(p,"dodging",3,[]);feedback.push({kind:"dodge",target:"player"});
  return ok("Unik: zmiana pozycji.",{moved:true,direction:tile.dir,from});
 }
 if(r.parry)return fail("Dokończ przygotowaną obronę.");
 if(!["light","heavy","counter"].includes(action))return fail("Nieznana akcja.");
 return attackFauna(state,scene,action==="counter"?regionalEnemies(state).find(x=>x.id===r.counter):a,action);
}
function resolveRegionalStrike(state,a,base,target,type,feedback,events,strike,scene){
 const p=state.player,e=state.encounter,r=regionalState(state),name=FAUNA_SPECIES[a.species].name,ranged=strike?.ranged===true;
 if(ranged){
  const id=target===p?"player":target.id;
  feedback.push({kind:"projectile",from:{x:a.x+.5,y:a.y+.5},to:{x:target.x+.5,y:target.y+.5},duration:Math.min(420,Math.max(120,distance(a,target)*60))});
  const hit=nextCombatRoll(e)<shotChance(11,15,distance(a,target),false);
  if(nextCombatRoll(e)<.6)placeGroundItem(state,{map:scene.id,floor:0,x:target.x,y:target.y},strike.arrow);
  if(!hit){feedback.push({kind:"attack",actor:a.id,target:id,action:"light",direction:attackDirection(a,target)},{kind:"miss",target:id});events.push(name+": strzał chybiony.");return 0;}
 }
 if(target!==p){
  let reduction=0;const b=blockInfo(target);
  feedback.push({kind:"attack",actor:a.id,target:target.id,action:"light",direction:attackDirection(a,target)});
  if(target.order==="guard"&&b.slot&&(!ranged||b.slot==="offHand")&&target.vitals.energy>=b.cost&&!combatActionBlocked(target.vitals,"block")){
   target.vitals.energy=round(target.vitals.energy-b.cost);reduction=b.reduction;wearSlot(target,b.slot,1,events);feedback.push({kind:"block",target:target.id});practice(target,b.slot==="offHand"?"shields":weaponSkill(holderGear(target).name),3,events);
  }
  const damage=round(base*armorDamageMultiplier(SPECS[target.id].armor+playerArmor(target))*(1-reduction)),before=target.vitals.hp;
  hitActor(target,damage,feedback,target.id,attackDirection(a,target),{},type,false,false,state,a.id);if(damage>0)armorWear(target,events);
  if(!target.vitals.hp){target.cooldown=0;events.push(SPECS[target.id].name+" pada w walce.");}
  return round(before-target.vitals.hp);
 }
 let reduction=0;
 feedback.push({kind:"attack",actor:a.id,target:"player",action:"light",direction:attackDirection(a,p)});
 if(!ranged&&!scriptedActive(state)&&r.parry===a.id){
  r.parry=null;r.blocking=false;
  if(meleeReady(state)&&!combatActionBlocked(p.vitals,"parry")){
   r.counter=a.id;r.counterTicks=8;practice(p,weaponSkill(holderGear(state).name),3,events);wearSlot(state,"mainHand",1,events);
   feedback.push({kind:"parry",target:"player"});events.push(name+": parowanie — możliwość kontry.");return 0;
  }
 }
 if(!scriptedActive(state)&&r.blocking){
  const b=blockInfo(state);r.blocking=false;
  if((!ranged||b.slot==="offHand")&&p.vitals.energy>=b.cost&&!combatActionBlocked(p.vitals,"block")){
   p.vitals.energy=round(p.vitals.energy-b.cost);reduction=b.reduction;
   if(b.slot){practice(p,b.slot==="offHand"?"shields":weaponSkill(holderGear(state).name),3,events);wearSlot(state,b.slot,1,events);}
   feedback.push({kind:"block",target:"player"});events.push("Blok: redukcja "+Math.round(reduction*100)+"%.");
  }
 }
 const damage=round(base*armorDamageMultiplier(playerArmor(state))*(1-reduction)),before=p.vitals.hp;
 hitActor(p,damage,feedback,"player",attackDirection(a,p),{}, type);
 if(damage>0)armorWear(state,events);
 if(p.vitals.hp<=0){r.parry=null;r.counter=null;r.counterTicks=0;r.blocking=false;}
 return round(before-p.vitals.hp);
}
export function stepRegionalCombat(state,scene){
 const e=state.encounter||=blank(),events=[],feedback=[];let changed=false;
 if(state.paused||scene?.id!==state.player.map)return {changed,events,feedback};
 const prior=faunaActors(state).length,record=ensureFauna(state,scene);if(!prior&&record?.actors.length)changed=true;
 if(!scriptedActive(state)&&regionalActive(state)){
  const p=state.player;
  for(const j of localParty(state)){
   const tactic=companionTactic(state,j);
   if(j.cooldown||!conditionEffects(asPlayer(j)).movable)continue;
   if(medicAction(state,scene,j,events)||commanderAction(state,scene,j,events)||mageAction(state,scene,j,events,feedback,true)){changed=true;continue;}
   if(!["assist","guard","retreat"].includes(tactic.order))continue;
   const a=regionalEnemies(state).sort((x,y)=>distance(j,x)-distance(j,y))[0];if(!a)break;
   if(tactic.order==="retreat"){if(stepRetreat(state,scene,j,a)){j.cooldown=3;changed=true;}continue;}
   if(tactic.order==="guard"&&distance(j,p)>2){if(stepToward(state,scene,j,p,2)){j.cooldown=3;changed=true;}continue;}
   if(combatActionBlocked(j.vitals,"light"))continue;
   const weapon=holderGear(j),cost=Math.ceil(5*partyBurden(j).energy),attrs=partyAttributes(j),skill=skillFor(j);
   if(j.vitals.energy<cost)continue;
   if(weapon.ammo){
    if(!ammoCount(j))continue;
    if(distance(j,a)<=weapon.range&&distance(j,a)>0&&shotTrace(state,scene,j,a,j.id).clear){
     const result=fireBow(state,scene,j,j,a,j.id,false,attrs,skill,feedback,events,false,true);
     if(result.ok){j.vitals.energy=round(j.vitals.energy-cost);j.cooldown=weapon.lightTicks;j.direction=result.direction;events.push(result.message);changed=true;continue;}
    }
   }else if(meleeReach(state,scene,j,j,a,j.id)){
    const modifiers=strikeModifiers(e,j,a,a.direction,attrs,skill),damage=meleeDamage({...weapon,str:attrs.STR,skill,...modifiers}),direction=attackDirection(j,a);
    feedback.push({kind:"attack",actor:j.id,target:a.id,action:"light",direction});const actual=regionalDamage(state,a,j,damage,feedback,events);
    j.vitals.energy=round(j.vitals.energy-cost);j.cooldown=weapon.lightTicks;j.direction=direction;
    if(actual>0)feedback.push({kind:"hit",target:a.id,amount:actual,direction,...modifiers});
    if(!a.hp)feedback.push({kind:"defeat",target:a.id});if(actual>0)practice(j,weaponSkill(weapon.name),4,events);
    wearSlot(j,"mainHand",1,events);events.push(SPECS[j.id].name+" trafia: "+actual+" HP.");changed=true;continue;
   }
   if(tactic.order==="assist"&&stepToward(state,scene,j,a,1)){j.cooldown=3;changed=true;}
  }
 }
 const faunaChanged=stepFauna(state,scene,(name,loss,kind,target)=>{const label=target==="player"?"Bohater":SPECS[target]?.name||"Cel";events.push(kind==="windup"?name+" przygotowuje atak → "+label+".":kind==="hit"?name+" → "+label+" · −"+loss+" HP":kind==="aim"?name+" celuje z łuku → "+label+".":kind==="rout"?name+" traci morale i wycofuje się.":name+(kind==="parry"?" przyjmuje postawę parowania.":" przygotowuje blok."));},(a,base,target,type,strike)=>resolveRegionalStrike(state,a,base,target,type,feedback,events,strike,scene));
 const r=e.regional;if(r){if(r.map!==state.player.map||!regionalActive(state)){delete e.regional;}else{if(r.parry&&!regionalEnemies(state).some(a=>a.id===r.parry&&a.windup&&(a.windup.target||"player")==="player"))r.parry=null;if(r.counter&&!regionalEnemies(state).some(a=>a.id===r.counter)){r.counter=null;r.counterTicks=0;}}}
 if(events.length)appendLog(e,events);return {changed:changed||faunaChanged||events.length>0,events,feedback};
}
