import assert from "node:assert/strict";
import {MAP,JASON,KUBA,SCOUT,INN_ADVENTURER,normalizeEncounter,setCompanionRoles,stepEncounter,stepRegionalCombat,encounterSecond,companionRoleView} from "../systems/party-combat.js";
import {normalizeVitals} from "../systems/vitals.js";
import {ensureFauna} from "../systems/fauna.js?v=1.2.0";
import {partyCraftBonus} from "../systems/party-support.js";
import {SPELLS,normalizeMagic} from "../systems/magic.js";
const scene={id:MAP,width:96,height:96,blocked:()=>false,objects:new Map(),portals:new Map(),doors:new Map(),tile:()=>"grass"};
function fixture(){
 const p={map:MAP,floor:0,x:35,y:46};p.vitals=normalizeVitals({},p);
 const state={player:p,inventory:[],equipment:{},objects:{},doors:{},clock:{day:1,hour:10,minute:0},encounter:normalizeEncounter({version:1,actors:{[JASON]:{x:35,y:45,balanceRevision:2},[SCOUT]:{x:38,y:45,cooldown:10}},members:[JASON]})};
 const j=state.encounter.actors[JASON],enemy=state.encounter.actors[SCOUT];assert.ok(setCompanionRoles(state,JASON,["mage"]));state.encounter.active=true;
 return {state,j,enemy};
}
const f=fixture(),mp=f.j.magic.mp,hp=f.enemy.vitals.hp;
assert.equal(companionRoleView(f.j).magic.ready,true);
assert.ok(stepEncounter(f.state,scene,{moveCompanion:false}).events.some(e=>e.includes("Iskra")));
assert.equal(f.j.magic.mp,mp-SPELLS.spark.cost);assert.ok(f.enemy.vitals.hp<hp);assert.equal(f.j.cooldown,8);assert.equal(f.state.player.magic,undefined);
stepEncounter(f.state,scene,{moveCompanion:false});assert.equal(f.j.magic.mp,mp-SPELLS.spark.cost);
const restored=normalizeEncounter(JSON.parse(JSON.stringify(f.state.encounter)));assert.deepEqual(restored.actors[JASON].magic,f.j.magic);assert.deepEqual(restored.actors[JASON].roles,["mage"]);assert.equal(normalizeMagic(f.j.magic,f.state.player),null);
encounterSecond(f.state);assert.ok(f.j.magic.mp>mp-SPELLS.spark.cost);
for(const block of [f=>f.j.order="hold",f=>f.j.order="follow",f=>f.j.order="retreat",f=>f.j.magic.mp=7,f=>f.j.magic.known=[],f=>f.j.loyalty=39,f=>f.j.vitals.morale=34,f=>f.j.vitals.statusEffects={stun:4},f=>f.j.vitals.hp=0,f=>f.state.paused=true]){
 const f=fixture();block(f);const mp=f.j.magic.mp;assert.ok(!stepEncounter(f.state,scene,{moveCompanion:false}).events.some(e=>e.includes("Iskra")));assert.equal(f.j.magic.mp,mp);
}
const wall=fixture();assert.ok(!stepEncounter(wall.state,{...scene,blocked:(x,y)=>x===36&&y===45},{moveCompanion:false}).events.some(e=>e.includes("Iskra")));
const r=fixture(),rs={...scene,id:"old_mill_001",width:48,height:48};Object.assign(r.state.player,{map:rs.id,x:24,y:24});Object.assign(r.j,{map:rs.id,x:24,y:23});r.state.encounter.active=false;
const record=ensureFauna(r.state,rs),wolf=record.actors.find(a=>a.species==="wolf");record.actors=[wolf];Object.assign(wolf,{x:27,y:23,engaged:true,homeX:27,homeY:23});const rh=wolf.hp;
assert.ok(stepRegionalCombat(r.state,rs).events.some(e=>e.includes("Iskra")));assert.equal(r.j.magic.mp,mp-SPELLS.spark.cost);assert.ok(wolf.hp<rh);
const p=fixture();p.state.encounter=normalizeEncounter({version:1,members:[KUBA,INN_ADVENTURER],actors:{[KUBA]:{x:34,y:46},[INN_ADVENTURER]:{x:35,y:47}}});
const k=p.state.encounter.actors[KUBA],m=p.state.encounter.actors[INN_ADVENTURER];assert.ok(setCompanionRoles(p.state,KUBA,["specialist"]));assert.ok(setCompanionRoles(p.state,INN_ADVENTURER,["specialist","mage"]));assert.equal(companionRoleView(m).magic,null);assert.equal(companionRoleView(m).specialties[0].id,"cooking");
const before=structuredClone(p.state);assert.deepEqual(partyCraftBonus(p.state,"carpentry",scene),{actorId:KUBA,bonus:4});assert.equal(partyCraftBonus(p.state,"smithing",scene),null);assert.deepEqual(p.state,before);
assert.equal(normalizeEncounter(JSON.parse(JSON.stringify(p.state.encounter))).actors[KUBA].craftingSkills.carpentry.level,40);
k.order="hold";assert.equal(partyCraftBonus(p.state,"carpentry",scene),null);
console.log("PASS M11 mage: real MP/cooldown/spell knowledge, local and regional damage, walls, order, save and regeneration; specialist: actual matching skill, trust, range, pure preview");
