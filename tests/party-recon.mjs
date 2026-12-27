import assert from "node:assert/strict";
import {MAP,JASON,INN_ADVENTURER,normalizeEncounter,setCompanionRoles,companionTactic} from "../systems/party-combat.js";
import {partyScoutBonus,partyNegotiationBonus,partySupportCandidate,recordScoutDiscovery} from "../systems/party-support.js";
import {observeMap} from "../systems/environment.js";
import {normalizeVitals} from "../systems/vitals.js";
import {defaultProfile} from "../systems/hero-profile.js";
const scene={id:MAP,width:96,height:96,blocked:()=>false,doors:new Map()};
function fixture(){
 const p={map:MAP,floor:0,x:35,y:46,heroProfile:defaultProfile()};p.vitals=normalizeVitals({},p);
 const state={player:p,inventory:[],equipment:{},objects:{},doors:{},encounter:normalizeEncounter({version:1,actors:{[JASON]:{x:34,y:46,balanceRevision:2},[INN_ADVENTURER]:{x:35,y:47}},members:[JASON,INN_ADVENTURER]})};
 const j=state.encounter.actors[JASON],m=state.encounter.actors[INN_ADVENTURER];
 assert.ok(setCompanionRoles(state,JASON,["scout","negotiator"]));assert.ok(setCompanionRoles(state,INN_ADVENTURER,["scout","negotiator"]));
 Object.assign(j.vitals,{satiety:100,hydration:100,rest:100,morale:100,energy:100});Object.assign(m.vitals,{satiety:100,hydration:100,rest:100,morale:100,energy:100});return {state,j,m};
}
const {state,j,m}=fixture(),saved=structuredClone(state);
assert.equal(partyScoutBonus(state,scene),2);assert.equal(partyNegotiationBonus(state,"persuasion",scene),6);assert.equal(partyNegotiationBonus(state,"rhetoric",scene),6);assert.equal(partyNegotiationBonus(state,"intimidation",scene),0);
assert.deepEqual(state,saved);j.loyalty=85;assert.equal(partyNegotiationBonus(state,"persuasion",scene),8);assert.equal(partySupportCandidate(state,"scout",scene).id,JASON);
const radius=12,base=observeMap(null,96,96,35,46,radius),enhanced=observeMap(base.record,96,96,35,46,radius+partyScoutBonus(state,scene));
assert.equal(base.status(48,46),0);assert.equal(enhanced.status(48,46),2);const blocked=observeMap(null,96,96,35,46,14,(x,y)=>x===37);assert.equal(blocked.status(48,46),0);
const faded=observeMap(enhanced.record,96,96,35,46,radius);assert.equal(faded.status(48,46),1);
assert.deepEqual(normalizeEncounter(JSON.parse(JSON.stringify(state.encounter))).actors[JASON].roles,["scout","negotiator"]);
for(const invalid of [
 a=>a.loyalty=39,a=>a.vitals.morale=34,a=>a.vitals.rest=25,a=>a.vitals.energy=9,a=>a.vitals.hp=0,a=>a.order="hold",a=>a.order="retreat",a=>a.map="old_mill_001",a=>a.floor=1,a=>a.x=30,a=>a.vitals.statusEffects={panic:4}
]){
 const f=fixture();f.m.roles=["warrior"];invalid(f.j);assert.equal(partyScoutBonus(f.state,scene),0);assert.equal(partyNegotiationBonus(f.state,"persuasion",scene),0);
}
const f=fixture();f.m.roles=["warrior"];assert.equal(partyScoutBonus(f.state,{...scene,blocked:(x,y)=>x===34&&y===46}),0);assert.equal(partyScoutBonus(f.state,{...scene,doors:new Map([[46*96+34,{id:"d",initial:"closed"}]])}),0);
f.state.paused=true;assert.equal(partyScoutBonus(f.state,scene),0);f.state.paused=false;f.state.encounter.active=true;assert.equal(partyScoutBonus(f.state,scene),0);assert.equal(partyNegotiationBonus(f.state,"persuasion",scene),0);
console.log("PASS M11 scout/negotiator: real effective fog radius, obstacles, retained exploration, trust/needs/range/conditions, pure preview, nonstacking, saved roles");

const xpScout=fixture();xpScout.state.clock={day:1,hour:10,minute:0};const chosen=partySupportCandidate(xpScout.state,"scout",scene),p=xpScout.state.player;
const unaided=observeMap(null,96,96,p.x,p.y,12),revealed=observeMap(unaided.record,96,96,p.x,p.y,14);
assert.ok(recordScoutDiscovery(xpScout.state,chosen,unaided.record,revealed,12)?.earned===2);
assert.equal(recordScoutDiscovery(xpScout.state,chosen,revealed.record,revealed,12),null);assert.equal(chosen.progression.totalXP,2);
assert.equal(recordScoutDiscovery(xpScout.state,chosen,unaided.record,{...revealed,settled:true},12),null);
console.log("PASS M11 scout practice: new visible outer tiles only, no repeat for already observed area, no settled map reward");
