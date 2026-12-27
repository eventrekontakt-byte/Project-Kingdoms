import assert from "node:assert/strict";
import {MAP,JASON,SCOUT,INN_ADVENTURER,normalizeEncounter,setCompanionRoles,consumeCompanionSupplies,companionTactic,stepEncounter,stepRegionalCombat} from "../systems/party-combat.js";
import {normalizeInventory} from "../systems/inventory.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals} from "../systems/vitals.js";
import {ensureFauna} from "../systems/fauna.js?v=1.2.0";
const scene={id:MAP,width:96,height:96,blocked:()=>false,objects:new Map(),portals:new Map(),doors:new Map(),tile:()=>"grass"};
function fixture(){
 const player={map:MAP,floor:0,x:35,y:46,heroProfile:defaultProfile()};player.vitals=normalizeVitals({},player);
 const state={player,inventory:normalizeInventory([{itemId:"bread",quantity:2}]),equipment:{},objects:{},clock:{day:1,hour:10,minute:0},encounter:normalizeEncounter({version:1,actors:{[JASON]:{x:34,y:46,balanceRevision:2},[INN_ADVENTURER]:{x:34,y:47},[SCOUT]:{x:39,y:46,cooldown:10}},members:[JASON,INN_ADVENTURER],selectedTarget:SCOUT})};
 const j=state.encounter.actors[JASON],m=state.encounter.actors[INN_ADVENTURER];
 j.inventory=normalizeInventory([{itemId:"bread",quantity:2},{itemId:"water-flask",waterPortions:2}]);j.equipment={};
 Object.assign(j.vitals,{satiety:100,hydration:100,morale:100});
 Object.assign(m.vitals,{satiety:20,hydration:20,morale:30});
 return {state,j,m};
}
const f=fixture(),{state,j,m}=f,hero=structuredClone(state.inventory);
assert.ok(setCompanionRoles(state,JASON,["logistician"]));
assert.equal(consumeCompanionSupplies(state,scene).length,2);
assert.equal(j.inventory[0].quantity,1);assert.equal(j.inventory[1].waterPortions,1);
assert.ok(m.vitals.satiety>20&&m.vitals.hydration>20);assert.equal(m.vitals.morale,36);assert.deepEqual(state.inventory,hero);
assert.equal(j.vitals.satiety,100);assert.equal(j.vitals.hydration,100);assert.equal(j.progression.totalXP,10);assert.equal(m.progression.totalXP,0);m.vitals.satiety=m.vitals.hydration=100;assert.equal(consumeCompanionSupplies(state,scene).length,0);assert.equal(j.progression.totalXP,10);
assert.deepEqual(normalizeEncounter(JSON.parse(JSON.stringify(state.encounter))).actors[JASON].roles,["logistician"]);
for(const block of [
 f=>f.j.order="hold",f=>f.j.order="retreat",f=>f.j.loyalty=19,f=>f.m.loyalty=19,
 f=>f.j.autoSupply=false,f=>f.m.autoSupply=false,f=>f.m.x=36,
 f=>f.m.floor=1,f=>f.state.paused=true,f=>f.state.encounter.active=true,
 f=>f.j.vitals.hp=0,f=>f.m.vitals.hp=0
]){
 const f=fixture();assert.ok(setCompanionRoles(f.state,JASON,["logistician"]));block(f);
 assert.equal(consumeCompanionSupplies(f.state,scene).length,0);assert.equal(f.j.inventory[0].quantity,2);assert.equal(f.j.inventory[1].waterPortions,2);
}
const wall=fixture();assert.ok(setCompanionRoles(wall.state,JASON,["logistician"]));assert.equal(consumeCompanionSupplies(wall.state,{...scene,blocked:(x,y)=>x===34&&y===47}).length,0);
const own=fixture();assert.ok(setCompanionRoles(own.state,JASON,["logistician"]));own.m.inventory=normalizeInventory([{itemId:"bread",quantity:2},{itemId:"water-flask",waterPortions:2}]);own.m.equipment={};consumeCompanionSupplies(own.state,scene);assert.equal(own.j.inventory[0].quantity,2);assert.equal(own.j.inventory[1].waterPortions,2);
const reserve=fixture();assert.ok(setCompanionRoles(reserve.state,JASON,["logistician"]));reserve.j.vitals.satiety=59;reserve.j.vitals.hydration=59;assert.equal(consumeCompanionSupplies(reserve.state,scene).length,0);
function commander(){const f=fixture();assert.ok(setCompanionRoles(f.state,JASON,["commander"]));f.state.encounter.active=true;f.m.order="hold";return f;}
const c=commander(),energy=c.j.vitals.energy;
assert.equal(companionTactic(c.state,c.j).order,"follow");
assert.ok(stepEncounter(c.state,scene,{moveCompanion:false}).events.some(e=>e.includes("podnosi morale")));
assert.equal(c.j.progression.totalXP,8);assert.equal(c.m.progression.totalXP,0);
assert.equal(c.m.vitals.morale,38);assert.equal(c.j.vitals.energy,energy-6);assert.equal(c.j.cooldown,12);
stepEncounter(c.state,scene,{moveCompanion:false});assert.equal(c.m.vitals.morale,38);
c.j.cooldown=0;stepEncounter(c.state,scene,{moveCompanion:false});assert.equal(c.m.vitals.morale,46);
c.state.encounter=normalizeEncounter(JSON.parse(JSON.stringify(c.state.encounter)));const saved=c.state.encounter.actors[JASON],receiver=c.state.encounter.actors[INN_ADVENTURER];saved.cooldown=0;stepEncounter(c.state,scene,{moveCompanion:false});assert.equal(receiver.vitals.morale,46);
c.state.clock.day++;stepEncounter(c.state,scene,{moveCompanion:false});assert.equal(receiver.vitals.morale,54);
for(const block of [f=>f.j.loyalty=19,f=>f.m.loyalty=19,f=>f.j.vitals.morale=39,f=>f.j.order="follow",f=>f.j.order="hold",f=>f.j.order="retreat",f=>f.j.vitals.energy=5,f=>f.m.x=29,f=>f.m.vitals.hp=0,f=>f.state.paused=true]){
 const f=commander();block(f);assert.ok(!stepEncounter(f.state,scene,{moveCompanion:false}).events.some(e=>e.includes("podnosi morale")));assert.equal(f.m.vitals.morale,30);
}
const blocked=commander();blocked.m.x=34;blocked.m.y=48;assert.ok(!stepEncounter(blocked.state,{...scene,blocked:(x,y)=>x===34&&y===47},{moveCompanion:false}).events.some(e=>e.includes("podnosi morale")));
const r=commander(),rs={...scene,id:"old_mill_001",width:48,height:48};Object.assign(r.state.player,{map:rs.id,x:24,y:24});Object.assign(r.j,{map:rs.id,x:23,y:24});Object.assign(r.m,{map:rs.id,x:23,y:25});r.state.encounter.active=false;
const record=ensureFauna(r.state,rs),wolf=record.actors.find(a=>a.species==="wolf");record.actors=[wolf];Object.assign(wolf,{x:27,y:24,engaged:true,homeX:27,homeY:24});
assert.ok(stepRegionalCombat(r.state,rs).events.some(e=>e.includes("podnosi morale")));assert.equal(r.m.vitals.morale,38);
console.log("PASS M11 support: real food/water sharing, own supplies first, trust/needs/terrain/pause, commander in local and regional battle, real energy, cooldown, daily cap and save");
