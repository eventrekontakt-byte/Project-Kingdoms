import assert from "node:assert/strict";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals} from "../systems/vitals.js";
import {normalizeInventory,armorMobility,armorDamageMultiplier,inventorySummary} from "../systems/inventory.js";
import {characterSheet} from "../systems/character-sheet.js";
import {MAP,LAB,SCOUT,DEV_HOSTILES,normalizeEncounter,combatActive,playerCombatAction,stepEncounter,encounterSecond,huntAction,pendingThreats} from "../systems/party-combat.js";
import {ensureFauna,stepFauna} from "../systems/fauna.js";
import {registerMfs,mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
const hero=(map=MAP)=>{const p={map,floor:0,x:40,y:40,heroProfile:defaultProfile()};p.vitals=normalizeVitals({},p);return p;};
const scene=(map=MAP)=>({id:map,width:96,height:96,blocked:()=>false,tile:()=>"grass",objects:new Map(),portals:new Map()});
const setup=(map=MAP)=>({player:hero(map),inventory:normalizeInventory([{itemId:"chainmail"},{itemId:"iron-bracers"},{itemId:"iron-greaves"},{itemId:"iron-helmet"}]),equipment:{},encounter:normalizeEncounter({version:1}),objects:{},clock:{day:1,hour:11,minute:0}});
if(!mfsScene(MAP))registerMfs({scenes:new Map([[MAP,scene()]])});
const state=setup(),equip=(id,slot)=>state.equipment[slot]=state.inventory.find(r=>r.itemId===id).uid;
assert.equal(armorMobility(state.inventory,state.equipment).id,"clothing");
const empty=characterSheet(state);equip("chainmail","body");
const medium=armorMobility(state.inventory,state.equipment);assert.equal(medium.id,"medium");assert.equal(medium.speed,.95);assert.equal(medium.energy,.9);
const card=characterSheet(state);assert.ok(Math.abs(card.speed-empty.speed*.95)<1e-8);assert.ok(Math.abs(card.regenPerSecond-empty.regenPerSecond*.9)<1e-8);
equip("iron-bracers","hands");equip("iron-greaves","legs");equip("iron-helmet","head");
const heavy=armorMobility(state.inventory,state.equipment);assert.equal(heavy.id,"heavy");assert.equal(heavy.speed,.9);assert.equal(heavy.energy,.8);
state.inventory[0].condition=10;assert.equal(armorMobility(state.inventory,state.equipment).id,"heavy");assert.ok(armorMobility(state.inventory,state.equipment).protection<heavy.protection);
state.player.vitals.energy=20;const light=structuredClone(state);light.equipment={};encounterSecond(light);encounterSecond(state);assert.ok(Math.abs((state.player.vitals.energy-20)/(light.player.vitals.energy-20)-.8)<.01);
assert.equal(armorDamageMultiplier(50),2/3);
const real=mfsScene(MAP);if(real.blocked(state.player.x,state.player.y)){outer:for(let y=1;y<real.height-1;y++)for(let x=1;x<real.width-1;x++)if(!real.blocked(x,y)){Object.assign(state.player,{x,y});break outer;}}
const restored=loadGame(JSON.stringify(serializeGame(state)));assert.equal(armorMobility(restored.inventory,restored.equipment).id,"heavy");
console.log("PASS M08 armor class, independent of wear/quality, carry load, actual energy recovery, sheet and persistence");

// A stale threat at the same coordinates on a different map must never be shown or struck.
const duel=setup(LAB);const lab=scene(LAB);duel.encounter=normalizeEncounter({version:1,active:true,actors:{[SCOUT]:{x:41,y:40},[DEV_HOSTILES[0]]:{map:LAB,x:39,y:40}},pending:{attacker:SCOUT,target:"player",ticks:2,heavy:false},counterTicks:8,counterTarget:SCOUT});
const scout=duel.encounter.actors[SCOUT],hp=scout.vitals.hp,energy=duel.player.vitals.energy;
assert.ok(combatActive(duel));assert.equal(pendingThreats(duel).length,0);
assert.equal(playerCombatAction(duel,"counter",lab).ok,false);assert.equal(playerCombatAction(duel,"parry",lab).ok,false);assert.equal(duel.player.vitals.energy,energy);assert.equal(scout.vitals.hp,hp);
assert.equal(playerCombatAction(duel,"light",scene(MAP)).ok,false);
stepEncounter(duel,lab);assert.ok(pendingThreats(duel).every(v=>v.id!==SCOUT));assert.equal(scout.vitals.hp,hp);
const blocked=setup(MAP);blocked.encounter=normalizeEncounter({version:1,active:true,actors:{[SCOUT]:{x:41,y:40}}});
assert.equal(playerCombatAction(blocked,"light",{...scene(),blocked:(x,y)=>x===41&&y===40}).ok,false);
const doorScene={...scene(),doors:new Map([[40*96+41,{id:"gate",initial:"closed"}]])};
assert.equal(playerCombatAction(blocked,"light",doorScene).ok,false);
blocked.doors={gate:"open"};assert.equal(playerCombatAction(blocked,"light",doorScene).ok,true);
console.log("PASS M08 rejected cross-map counter/parry/attack, stale threats, walls & door state");

// The same action cooldown runs once, indoors or in regional combat-free maps.
for(const map of ["brzezina_001","old_mill_001","brzezina_001.lowy"]){
 const s=setup(map),sc=scene(map);s.encounter.playerCooldown=4;
 stepEncounter(s,sc);stepFauna(s,sc);assert.equal(s.encounter.playerCooldown,3,map);
 s.paused=true;stepEncounter(s,sc);stepFauna(s,sc);assert.equal(s.encounter.playerCooldown,3);
}
const hunt=setup("old_mill_001"),mill=scene("old_mill_001");
hunt.inventory=normalizeInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:3}]);hunt.equipment.mainHand=hunt.equipment.offHand=hunt.inventory[0].uid;
const target=ensureFauna(hunt,mill).actors.find(a=>a.species==="wolf");Object.assign(target,{x:42,y:40});
hunt.encounter.rng=12345;assert.ok(huntAction(hunt,mill,target.id).ok);assert.equal(hunt.inventory.find(r=>r.itemId==="arrow").quantity,2);
assert.equal(huntAction(hunt,mill,target.id).ok,false);
const armored=setup("old_mill_001"),unarmored=setup("old_mill_001");
armored.equipment.body=armored.inventory[0].uid;
for(const s of [armored,unarmored]){const w=ensureFauna(s,mill).actors.find(a=>a.species==="wolf");Object.assign(w,{x:41,y:40});for(let i=0;i<4;i++)stepFauna(s,mill);}
assert.ok(armored.player.vitals.hp>unarmored.player.vitals.hp);
console.log("PASS M08 common wildlife cooldown, regional projectile ammunition, pause and armor reduction");
