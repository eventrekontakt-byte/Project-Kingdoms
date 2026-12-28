import {normalizeSocialSkills} from "../systems/social-checks.js?v=1.0.0";
import {normalizeMagic} from "../systems/magic.js?v=1.0.0";
import {normalizeSpecializations} from "../systems/specializations.js?v=1.0.0";
import {normalizeProgression} from "../systems/progression.js?v=1.0.0";
import {normalizeItemLayout} from "../ui/item-layout.js?v=1.0.0";
import {normalizeExploration} from "../systems/environment.js?v=1.0.0";
import {normalizeCombatSkills} from "../systems/combat-skills.js?v=1.0.0";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.3";
import {normalizeQuests} from "../systems/quests.js?v=1.3.0";
import {normalizeJournal} from "../systems/journal.js?v=1.2.0";
import {JASON,normalizeEncounter,syncInnAdventurerPresence} from "../systems/party-combat.js?v=1.8.30";
import {normalizeInventory,normalizeEquipment} from "../systems/inventory.js?v=1.2.0";
import {normalizeDialogueMemory} from "../systems/dialogue.js?v=1.4.0";
import {normalizePrologue} from "../story/prologue.js?v=1.3.0";
import {normalizeProfile} from "../systems/hero-profile.js?v=1.2.0";
import {normalizeHero} from "../systems/hero.js?v=1.2.0";
import {validLocation,blocked,defaultDoors} from "../engine/world.js?v=0.3.29";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {defaultObjects} from "../systems/interactions.js?v=0.3.151";
export const SAVE_KEY="project-kingdoms-alpha-01";
export const SAVE_SCHEMA=10;
export const SAVE_APP="0.4.9.2-alpha";
// Keep object identity for controllers, but remove fields absent from the incoming campaign.
export function restoreSavedRecord(target,source){const snapshot=structuredClone(source);for(const key of Object.keys(target))delete target[key];Object.assign(target,snapshot);return target;}
export const LEGACY_BACKUP_KEY=SAVE_KEY+"-before-city-r2";
function normalizeObjectLoot(objects){const result=structuredClone(objects||defaultObjects());for(const [id,rec] of Object.entries(result))if(rec&&Array.isArray(rec.loot)&&(rec.lootCanonical||id.startsWith("worlditem:drop:")))rec.loot=normalizeInventory(rec.loot);return result;}
export function serializeGame(state){
 const inventory=normalizeInventory(state.inventory),encounter=normalizeEncounter(state.encounter);
 const payload={schema:SAVE_SCHEMA,app:SAVE_APP,savedAt:new Date().toISOString(),state:{
  player:{...state.player,socialSkills:normalizeSocialSkills(state.player),magic:normalizeMagic(state.player.magic,state.player)||undefined,progression:normalizeProgression(state.player.progression,state.player),specializations:normalizeSpecializations(state.player.specializations,state.player),combatSkills:normalizeCombatSkills(state.player.combatSkills),vitals:normalizeVitals(state.player.vitals,state.player)},camera:{...state.camera},clock:{...state.clock},controlMode:state.controlMode,paused:state.paused,worldRegion:state.worldRegion||"pogranicze",worldPosition:{...state.worldPosition},worldMode:Boolean(state.worldMode),worldTravelMinutes:state.worldTravelMinutes||0,
  exploration:normalizeExploration(state.exploration),buildingEdits:structuredClone(state.buildingEdits||{}),plotEdits:structuredClone(state.plotEdits||{}),gateStates:structuredClone(state.gateStates||{}),
  npcState:(state.npcs||[]).map(n=>({id:n.id,map:n.map,x:n.x,y:n.y,direction:n.direction,indoors:Boolean(n.indoors),indoorActivity:n.indoorActivity||null,phase:n.phase||"",met:n.met||0})),
  ambientState:structuredClone(state.ambientState||{serial:0,remembered:[],active:[]}),
  ...(state.npcPopulations?{npcPopulations:structuredClone(state.npcPopulations)}:{}),
  ...(state.brzezina?{brzezina:structuredClone(state.brzezina)}:{}),
  ...(state.cityEconomy?{cityEconomy:structuredClone(state.cityEconomy)}:{}),
  ...(state.cityBackgroundState?{cityBackgroundState:structuredClone(state.cityBackgroundState)}:{}),
  dialogueMemory:normalizeDialogueMemory(state.dialogueMemory),quests:normalizeQuests(state.quests),journal:normalizeJournal(state.journal),encounter,inventory,inventoryLayout:normalizeItemLayout(state.inventoryLayout,inventory,encounter.actors[JASON]?.inventory||[],Object.fromEntries(encounter.members.filter(id=>id!==JASON).map(id=>[id,encounter.actors[id].inventory]))),equipment:normalizeEquipment(state.equipment,inventory),crimes:state.crimes||0,reputation:state.reputation||0,
  objects:normalizeObjectLoot(state.objects),doors:structuredClone(state.doors||defaultDoors())
 }};
 return structuredClone(payload);
}
export function saveGame(state,key=SAVE_KEY){
 try{const payload=serializeGame(state);const raw=localStorage.getItem(key);if(raw){let prev=null;try{prev=JSON.parse(raw);}catch{}if(key===SAVE_KEY&&mfsScene("city_001")&&prev?.schema<10&&!localStorage.getItem(LEGACY_BACKUP_KEY))localStorage.setItem(LEGACY_BACKUP_KEY,raw);if(!mfsScene("city_001")&&prev?.state?.player?.map?.startsWith("city_001"))return false;}localStorage.setItem(key,JSON.stringify(payload));return true;}catch(e){console.error("Save failed",e);return false;}
}
export function loadGame(rawOverride){
 try{
  const raw=rawOverride===undefined?localStorage.getItem(SAVE_KEY):rawOverride;if(!raw)return null;
  const data=JSON.parse(raw);if(![1,2,3,4,5,6,7,8,9,10].includes(data.schema)||!data.state?.player||!data.state?.clock)return null;
  const {day,hour,minute}=data.state.clock;if(!Number.isSafeInteger(day)||day<1||!Number.isInteger(hour)||hour<0||hour>=24||!Number.isInteger(minute)||minute<0||minute>=60)return null;
  let p=data.state.player;if(Object.hasOwn(p,"prologue")){const prologue=normalizePrologue(p.prologue);if(!prologue)return null;p.prologue=prologue;}if(Object.hasOwn(p,"heroProfile")){const profile=normalizeProfile(p.heroProfile);if(!profile)return null;p.heroProfile=profile;}if(p.hero){const hero=normalizeHero(p.hero);if(hero)p.hero=hero;else delete p.hero;}p.progression=normalizeProgression(p.progression,p);p.socialSkills=normalizeSocialSkills(p);p.combatSkills=normalizeCombatSkills(p.combatSkills);p.specializations=normalizeSpecializations(p.specializations,p);p.vitals=normalizeVitals(p.vitals,p);const magic=normalizeMagic(p.magic,p);if(magic)p.magic=magic;else delete p.magic;let cityMigrated=false;const city=mfsScene("city_001");
  if(city&&(p.map==="site-city1"||p.map.startsWith("interior-city1-"))){
   if(rawOverride===undefined&&!localStorage.getItem(LEGACY_BACKUP_KEY))localStorage.setItem(LEGACY_BACKUP_KEY,raw);
   const pos={x:6,y:75};
   p={...p,map:"city_001",floor:0,x:pos.x,y:pos.y,z:city.elevation[pos.y*city.width+pos.x]};data.state.player=p;cityMigrated=true;
  }
  if(!validLocation(p.map,p.floor)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||blocked(p.map,p.floor,p.x,p.y))return null;
  const inventory=normalizeInventory(data.state.inventory),encounter=normalizeEncounter(data.state.encounter);const equipment=normalizeEquipment(data.state.equipment,inventory);syncInnAdventurerPresence({...data.state,encounter});
  return {...data.state,exploration:normalizeExploration(data.state.exploration),inventory,equipment,inventoryLayout:normalizeItemLayout(data.state.inventoryLayout,inventory,encounter.actors[JASON]?.inventory||[],Object.fromEntries(encounter.members.filter(id=>id!==JASON).map(id=>[id,encounter.actors[id].inventory]))),dialogueMemory:normalizeDialogueMemory(data.state.dialogueMemory),quests:normalizeQuests(data.state.quests),journal:normalizeJournal(data.state.journal),encounter,cityMigrated,npcState:Array.isArray(data.state.npcState)?data.state.npcState:[],gateStates:data.state.gateStates&&typeof data.state.gateStates==="object"?data.state.gateStates:{},plotEdits:data.schema>=8&&data.state.plotEdits&&typeof data.state.plotEdits==="object"?data.state.plotEdits:{},buildingEdits:data.schema>=7&&data.state.buildingEdits&&typeof data.state.buildingEdits==="object"?data.state.buildingEdits:{},worldRegion:data.schema>=4&&typeof data.state.worldRegion==="string"?data.state.worldRegion:"pogranicze",objects:normalizeObjectLoot(data.schema>=2&&data.state.objects&&typeof data.state.objects==="object"?data.state.objects:defaultObjects()),doors:data.schema>=3&&data.state.doors&&typeof data.state.doors==="object"?{...defaultDoors(),...data.state.doors}:defaultDoors()};
 }catch(e){console.error("Load failed",e);return null;}
}
