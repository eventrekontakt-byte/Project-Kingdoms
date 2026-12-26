import {developedBase,developedAttributes,progressionView} from "./progression.js?v=1.0.0";
import {combatSkillRows} from "./combat-skills.js?v=1.0.0";
// GAMEPLAY-001E R1: read-only projection of actual campaign state (GMS M02/M03/M07/M10).
import {ATTRIBUTES,LIFEPATH_STAGES,LIFE_FIELDS,SCENARIOS,normalizeProfile,derivedStats} from "./hero-profile.js?v=1.2.0";
import {normalizeHero} from "./hero.js?v=1.0.0";
import {conditionEffects,conditionAttributes,conditionSummary,normalizeVitals,vitalLimits,VITAL_LABELS} from "./vitals.js?v=1.3.3";
import {inventorySummary,itemName,armorMobility} from "./inventory.js?v=1.2.0";
import {BAGGAGE_ID} from "./starting-baggage.js?v=1.2.0";
const RACES={human:"Człowiek",dwarf:"Krasnolud",elf:"Elf",goblin:"Goblin",orc:"Ork",troll:"Troll",ogre:"Ogr"};
const BUILDS={slender:"Smukła",balanced:"Proporcjonalna",broad:"Masywna"};
const coins=rows=>rows.filter(r=>r?.itemId==="coins"&&Number.isSafeInteger(r.quantity)&&r.quantity>0).reduce((n,r)=>n+r.quantity,0);
export function characterSheet(state){
 const p=state?.player||{},hero=normalizeHero(p.hero),profile=normalizeProfile(p.heroProfile);
 const base=developedBase(p),mods=profile?.modifiers||{};
 const pre=developedAttributes(p),effective=conditionAttributes(pre,p),condition=conditionEffects(p);
 const attributes=Object.entries(ATTRIBUTES).map(([id,label])=>({id,label,base:base[id]??null,lifepath:base[id]==null?null:mods[id]||0,condition:pre[id]==null?null:Math.round((effective[id]-pre[id])*100)/100,effective:effective[id]??null}));
 const limits=vitalLimits(p),vitals=normalizeVitals(p.vitals,p),inventory=Array.isArray(state?.inventory)?state.inventory:[],load=inventorySummary(inventory,effective.STR),armor=armorMobility(inventory,state?.equipment);
 const bag=state?.objects?.[BAGGAGE_ID],hasBag=bag?.baggageVersion===1&&Array.isArray(bag.loot),remaining=hasBag?bag.loot:[];
 const history=profile?.version===2?LIFEPATH_STAGES.map(s=>({label:s.title,choice:s.options.find(o=>o.id===profile.lifepath[s.id])?.label||"—"})):profile?Object.entries(LIFE_FIELDS).map(([id,label])=>({label,choice:profile.lifepath[id]||"—"})):[];
 const formula=profile?derivedStats(effective):null;
 return {progression:progressionView(p),name:hero?.name||"Bohater",race:RACES[hero?.raceId]||"Nie ustalono",build:BUILDS[hero?.build]||"Nie ustalono",mode:profile?.creationMode==="custom"?"Własna historia":profile?SCENARIOS[profile.scenario]:"Brak pełnego profilu (DEV / starszy zapis)",hasProfile:!!profile,attributes,combatSkills:combatSkillRows(p),history,limits,vitals,vitalRows:Object.entries(VITAL_LABELS).map(([id,label])=>({id,label,value:vitals[id],max:limits[id]})),condition,conditionText:conditionSummary(p),load,armor,speed:load.speed*condition.physical*condition.movement*armor.speed,movable:load.movable&&condition.movable,regenPerSecond:limits.energy*.05*condition.energy*armor.energy,formula,coins:coins(inventory),equipment:Object.entries(state?.equipment||{}).map(([slot,uid])=>({slot,name:itemName(inventory.find(r=>r.uid===uid))})),baggage:{available:hasBag,opened:!!bag?.opened,coins:coins(remaining),rows:remaining.map(r=>({name:itemName(r),quantity:r.quantity})),count:remaining.length},reputation:Number.isFinite(state?.reputation)?state.reputation:0,crimes:Number.isFinite(state?.crimes)?state.crimes:0};
}
