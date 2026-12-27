import assert from "node:assert/strict";
import {MAP,JASON,SCOUT,INN_ADVENTURER,normalizeEncounter,stepEncounter,stepRegionalCombat,setCompanionRoles,partyOrder,companionRoleView,companionTactic,partyLimit,combatView} from "../systems/party-combat.js";
import {normalizeInventory} from "../systems/inventory.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals,vitalLimits} from "../systems/vitals.js";
import {ensureFauna} from "../systems/fauna.js?v=1.2.0";
const scene={id:MAP,width:96,height:96,blocked:()=>false,objects:new Map(),portals:new Map(),doors:new Map(),tile:()=>"grass"};
function fixture(){
 const player={map:MAP,floor:0,x:35,y:46,heroProfile:defaultProfile()};player.vitals=normalizeVitals({},player);player.vitals.hp=Math.floor(vitalLimits(player).hp*.45);
 const state={player,inventory:normalizeInventory([{itemId:"bandage"}]),equipment:{},objects:{},clock:{day:1,hour:10,minute:0},encounter:normalizeEncounter({version:1,active:false,rng:12345,actors:{[JASON]:{x:34,y:46,balanceRevision:2},[INN_ADVENTURER]:{x:35,y:47},[SCOUT]:{x:40,y:46}},members:[JASON,INN_ADVENTURER],selectedTarget:SCOUT})};
 const j=state.encounter.actors[JASON],m=state.encounter.actors[INN_ADVENTURER];j.inventory=normalizeInventory([{itemId:"bandage",quantity:2},{itemId:"sword"}]);j.equipment={mainHand:j.inventory[1].uid};
 assert.ok(setCompanionRoles(state,JASON,["medic"]));assert.ok(setCompanionRoles(state,INN_ADVENTURER,["warrior","defender"]));assert.ok(partyOrder(state,INN_ADVENTURER,"hold"));state.encounter.active=true;
 return {state,j,m};
}
const {state,j,m}=fixture(),hp=state.player.vitals.hp,energy=j.vitals.energy;
assert.equal(companionRoleView(j).medicine,2);assert.equal(companionTactic(state,j).order,"follow");assert.deepEqual(m.roles,["warrior","defender"]);
const result=stepEncounter(state,scene,{moveCompanion:false});assert.ok(result.events.some(e=>e.includes("leczy")),JSON.stringify(result));assert.equal(state.player.vitals.hp,hp+10);assert.equal(j.inventory.find(r=>r.itemId==="bandage").quantity,1);assert.equal(state.inventory[0].quantity,1);assert.equal(j.vitals.energy,energy-5);assert.equal(j.cooldown,8);assert.equal(m.order,"hold");
const healed=state.player.vitals.hp;stepEncounter(state,scene,{moveCompanion:false});assert.equal(state.player.vitals.hp,healed);assert.equal(j.inventory.find(r=>r.itemId==="bandage").quantity,1);
const saved=normalizeEncounter(JSON.parse(JSON.stringify(state.encounter)));assert.deepEqual(saved.actors[JASON].roles,["medic"]);assert.deepEqual(saved.actors[INN_ADVENTURER].roles,["warrior","defender"]);assert.equal(saved.actors[JASON].cooldown,7);assert.equal(saved.actors[JASON].inventory.find(r=>r.itemId==="bandage").quantity,1);
for(const order of ["hold","follow","retreat"]){const f=fixture();assert.ok(partyOrder(f.state,JASON,order));const water=f.state.player.vitals.hp;stepEncounter(f.state,scene,{moveCompanion:false});assert.equal(f.state.player.vitals.hp,water);assert.equal(companionRoleView(f.j).medicine,2);}
const paused=fixture();paused.state.paused=true;stepEncounter(paused.state,scene);assert.equal(companionRoleView(paused.j).medicine,2);
const noMed=fixture();noMed.j.inventory=noMed.j.inventory.filter(r=>r.itemId!=="bandage");assert.equal(companionRoleView(noMed.j).ready,false);assert.equal(companionTactic(noMed.state,noMed.j).order,"follow");
const wall=fixture();stepEncounter(wall.state,{...scene,blocked:(x,y)=>x===35&&y===46},{moveCompanion:false});assert.equal(companionRoleView(wall.j).medicine,2);
const other=fixture();other.state.player.vitals.hp=vitalLimits(other.state.player).hp;other.m.vitals.hp=20;other.m.x=34;other.m.y=47;
assert.ok(stepEncounter(other.state,scene,{moveCompanion:false}).events.some(e=>e.includes("leczy: Marek")));assert.equal(other.m.vitals.hp,30);
const dead=fixture();dead.state.player.vitals.hp=0;stepEncounter(dead.state,scene,{moveCompanion:false});assert.equal(companionRoleView(dead.j).medicine,2);
const regional=fixture(),r=regional.state,rs={...scene,id:"old_mill_001",width:48,height:48};r.player.map=rs.id;r.player.x=24;r.player.y=24;regional.j.map=rs.id;regional.j.x=23;regional.j.y=24;regional.m.map=rs.id;regional.m.x=24;regional.m.y=25;r.encounter.active=false;
const record=ensureFauna(r,rs),wolf=record.actors.find(a=>a.species==="wolf");record.actors=[wolf];Object.assign(wolf,{x:27,y:24,engaged:true,homeX:27,homeY:24});
assert.ok(combatView(r,rs).regional);const rh=r.player.vitals.hp;assert.ok(stepRegionalCombat(r,rs).events.some(e=>e.includes("leczy")));assert.equal(r.player.vitals.hp,rh+10);assert.equal(companionRoleView(regional.j).medicine,1);
const base=defaultProfile();base.attributes.LDR=14;base.modifiers={LDR:5};assert.equal(partyLimit({heroProfile:base}),4);
assert.equal(regional.j.progression.totalXP,10);
console.log("PASS M11: independent roles and orders, medic actual bandages, adjacent hero and companion, cooldown, pause, explicit orders, walls, no revival, real regional combat, saved role and supplies, base LDR capacity");
