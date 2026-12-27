import assert from "node:assert/strict";
import {MAP,JASON,SCOUT,INN_ADVENTURER,normalizeEncounter,consumeForCompanion,advanceEncounterClock,restParty,companionTactic,stepEncounter,setCompanionRoles} from "../systems/party-combat.js";
import {normalizeInventory} from "../systems/inventory.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals} from "../systems/vitals.js";
import {bondView,bondDamage,normalizeBond,recordBondStrike} from "../systems/party-bonds.js";
import {ensureFauna,hitFauna} from "../systems/fauna.js?v=1.2.0";
const scene={id:MAP,width:96,height:96,blocked:()=>false,objects:new Map(),portals:new Map(),doors:new Map(),tile:()=>"grass"};
function fixture(){
 const player={map:MAP,floor:0,x:35,y:46,heroProfile:defaultProfile()};player.vitals=normalizeVitals({},player);
 const state={player,inventory:normalizeInventory([{itemId:"bandage",quantity:5}]),equipment:{},objects:{},clock:{day:1,hour:10,minute:0},encounter:normalizeEncounter({version:1,active:false,rng:12345,actors:{[JASON]:{x:34,y:46,balanceRevision:2},[INN_ADVENTURER]:{x:35,y:47},[SCOUT]:{x:40,y:46}},members:[JASON,INN_ADVENTURER],selectedTarget:SCOUT})};
 const j=state.encounter.actors[JASON],m=state.encounter.actors[INN_ADVENTURER],enemy=state.encounter.actors[SCOUT];j.vitals.morale=60;j.autoSupply=false;return {state,j,m,enemy};
}
const f=fixture(),{state,j}=f;const start=j.loyalty;j.vitals.hp=40;
for(let i=0;i<3;i++)assert.ok(consumeForCompanion(state,JASON,"player",state.inventory[0].uid).ok);
assert.equal(j.loyalty,start+4);assert.equal(j.vitals.morale,76);assert.equal(j.bond.counts.care,2);
state.encounter=normalizeEncounter(JSON.parse(JSON.stringify(state.encounter)));const saved=state.encounter.actors[JASON];assert.deepEqual(saved.bond,normalizeBond(j.bond));assert.ok(consumeForCompanion(state,JASON,"player",state.inventory[0].uid).ok);assert.equal(saved.loyalty,start+4);
state.clock.day++;assert.ok(consumeForCompanion(state,JASON,"player",state.inventory[0].uid).ok);assert.equal(saved.loyalty,start+6);
const n=fixture();n.j.vitals.hydration=10;assert.ok(advanceEncounterClock(n.state,180));assert.equal(n.j.loyalty,64);assert.equal(n.j.vitals.morale,48);
Object.assign(n.j.vitals,{satiety:100,hydration:100,rest:100});assert.ok(advanceEncounterClock(n.state,60));assert.equal(n.j.vitals.morale,51);
n.state.paused=true;assert.equal(advanceEncounterClock(n.state,180),false);assert.equal(n.j.vitals.morale,51);
const rest=fixture();rest.j.vitals.rest=40;assert.ok(restParty(rest.state,60).ok);assert.equal(rest.j.loyalty,66);assert.ok(restParty(rest.state,60).ok);assert.equal(rest.j.loyalty,66);
const t=fixture();t.state.encounter.active=true;t.j.vitals.morale=15;assert.equal(companionTactic(t.state,t.j).order,"retreat");t.j.vitals.morale=30;t.j.loyalty=10;assert.equal(companionTactic(t.state,t.j).order,"follow");t.j.order="hold";assert.equal(companionTactic(t.state,t.j).order,"hold");
const win=fixture();win.state.encounter.active=true;win.enemy.x=33;win.enemy.y=46;win.enemy.vitals.hp=1;win.enemy.cooldown=10;win.m.order="hold";win.j.cooldown=0;
stepEncounter(win.state,scene,{moveCompanion:false});assert.equal(win.enemy.vitals.hp,0);assert.equal(win.j.loyalty,66);assert.equal(win.j.vitals.morale,66);assert.equal(win.m.loyalty,45);stepEncounter(win.state,scene,{moveCompanion:false});assert.equal(win.j.loyalty,66);
const r=fixture(),rs={...scene,id:"old_mill_001",width:48,height:48};Object.assign(r.state.player,{map:rs.id,x:24,y:24});Object.assign(r.j,{map:rs.id,x:23,y:24});const wolf=ensureFauna(r.state,rs).actors.find(a=>a.species==="wolf");assert.ok(wolf);hitFauna(wolf,1,r.state,JASON);hitFauna(wolf,wolf.hp,r.state);assert.equal(r.j.loyalty,66);assert.equal(hitFauna(wolf,100,r.state,JASON),0);assert.equal(r.j.loyalty,66);
const loss=fixture();loss.m.vitals.hp=0;bondDamage(loss.state,loss.m,20,100);assert.equal(loss.j.vitals.morale,45);assert.equal(bondView(loss.j).events.at(-1).kind,"loss");
assert.equal(bondView({loyalty:100,vitals:{morale:40}}).tier,"Oddany");assert.equal(bondView({loyalty:19,vitals:{morale:0}}).tier,"Ryzyko odejścia");
console.log("PASS M11 loyalty: actual aid, persisted daily caps, needs, pause, rest, tactics, scripted and regional victories, nearby loss and tiers");
