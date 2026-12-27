import assert from "node:assert/strict";
import {MAP,LAB,KUBA,JASON,INN_ADVENTURER,SCOUT,normalizeEncounter,advancePartyAutonomy,advanceEncounterClock,companionAutonomyView,reconcileCompanion,partyOrder,companionTactic,actorBlocks,localParty,labParty,recruitInnAdventurer,innRecruitmentView,syncInnAdventurerPresence} from "../systems/party-combat.js";
import {normalizeVitals} from "../systems/vitals.js";
import {normalizeInventory} from "../systems/inventory.js";
import {normalizeBond} from "../systems/party-bonds.js";
import {applyPartyMission,settleDepartedMissions,PARTY_MISSIONS} from "../systems/party-missions.js";
import {normalizeQuests} from "../systems/quests.js";
const INN="brzezina_001.b001.f0";
const scene=map=>({id:map,width:96,height:96,blocked:()=>false,doors:new Map(),portals:new Map()});
function fixture(id=INN_ADVENTURER,map=INN){
 const p={map,floor:0,x:12,y:12};p.vitals=normalizeVitals({},p);
 const state={player:p,clock:{day:1,hour:8,minute:0},inventory:normalizeInventory([{itemId:"bread",quantity:2},{itemId:"cheese",quantity:1}]),equipment:{},objects:{},doors:{},brzezina:{adventurerRecruited:true},quests:{},journal:{tracked:null,statements:{}},encounter:normalizeEncounter({version:1,members:[id],actors:{[id]:{map,x:13,y:12}}}),...(map===LAB?{buildingEdits:{labV1:{}}}:{})};
 const a=state.encounter.actors[id];a.loyalty=10;Object.assign(a.vitals,{morale:25,satiety:100,hydration:100,rest:100});return {state,a};
}
const f=fixture(),{state,a}=f;
const inventory=structuredClone(a.inventory);assert.equal(companionAutonomyView(state,a.id).phase,"conflict");
assert.equal(partyOrder(state,a.id,"guard"),false);assert.equal(partyOrder(state,a.id,"assist"),false);assert.ok(partyOrder(state,a.id,"follow"));
assert.deepEqual(advancePartyAutonomy(state,500),[]);assert.equal(a.bond.conflictMinutes,0);assert.equal(a.bond.conflict,true);
assert.deepEqual(advancePartyAutonomy(state,119),[]);assert.equal(a.bond.conflictMinutes,119);
const resumed={...state,encounter:normalizeEncounter(JSON.parse(JSON.stringify(state.encounter)))};
assert.equal(resumed.encounter.actors[a.id].bond.conflictMinutes,119);
assert.deepEqual(advancePartyAutonomy(resumed,1),[a.id]);const departed=resumed.encounter.actors[a.id];
assert.ok(departed.departed&&departed.escaped);assert.deepEqual(departed.inventory,inventory);assert.equal(actorBlocks(resumed,departed.x,departed.y),false);assert.equal(localParty(resumed).length,0);
assert.deepEqual(advancePartyAutonomy(resumed,500),[]);assert.equal(recruitInnAdventurer(resumed,{id:a.id,map:INN,x:13,y:12}),false);
const corrupt=structuredClone(resumed.encounter);corrupt.members=[a.id];const decoded=normalizeEncounter(corrupt);assert.deepEqual(decoded.members,[]);assert.ok(decoded.actors[a.id].departed);assert.deepEqual(decoded.actors[a.id].inventory,inventory);
// Return is explicit after the next campaign day; original actor is retained.
const returnState={...resumed,encounter:normalizeEncounter(JSON.parse(JSON.stringify(resumed.encounter)))};
const returnActor=returnState.encounter.actors[a.id],guest={id:a.id,map:INN,x:13,y:12};
returnActor.progression.totalXP=225;returnActor.developmentMode="auto";const previousInventory=structuredClone(returnActor.inventory),previousHp=returnActor.vitals.hp;
assert.equal(returnActor.departedDay,1);assert.equal(returnState.brzezina.adventurerRecruited,false);
assert.match(innRecruitmentView(returnState,guest,scene(INN)).reason,/jutro/);
assert.equal(recruitInnAdventurer(returnState,guest,scene(INN)),false);
returnState.clock={...returnState.clock,day:2};
assert.equal(recruitInnAdventurer(returnState,{...guest,x:15},scene(INN)),false);
assert.equal(recruitInnAdventurer(returnState,guest,{...scene(INN),blocked:(x,y)=>x===13&&y===12}),false);
returnState.paused=true;assert.equal(recruitInnAdventurer(returnState,guest,scene(INN)),false);returnState.paused=false;
assert.ok(recruitInnAdventurer(returnState,guest,scene(INN)));assert.equal(returnState.encounter.actors[a.id],returnActor);assert.equal(returnState.encounter.members.filter(id=>id===a.id).length,1);assert.ok(!returnActor.departed&&!returnActor.escaped&&!returnActor.bond.conflict);
assert.equal(returnActor.progression.totalXP,225);assert.equal(returnActor.developmentMode,"auto");assert.equal(returnActor.vitals.hp,previousHp);assert.deepEqual(returnActor.inventory,previousInventory);assert.equal(returnState.brzezina.adventurerRecruited,true);
assert.equal(recruitInnAdventurer(returnState,guest,scene(INN)),false);
const legacy={...resumed,brzezina:{adventurerRecruited:true},encounter:normalizeEncounter(JSON.parse(JSON.stringify(resumed.encounter)))};
delete legacy.encounter.actors[a.id].departedDay;legacy.encounter=normalizeEncounter(legacy.encounter);syncInnAdventurerPresence(legacy);assert.equal(legacy.brzezina.adventurerRecruited,false);
legacy.encounter.actors[a.id].vitals.hp=0;syncInnAdventurerPresence(legacy);assert.equal(legacy.brzezina.adventurerRecruited,true);assert.equal(recruitInnAdventurer(legacy,guest,scene(INN)),false);
const r=fixture();advancePartyAutonomy(r.state,1);advancePartyAutonomy(r.state,100);
assert.ok(reconcileCompanion(r.state,r.a.id,scene(INN)).ok);assert.equal(r.a.loyalty,16);assert.equal(r.a.vitals.morale,37);assert.equal(r.a.bond.conflictMinutes,100);
assert.ok(!reconcileCompanion(r.state,r.a.id,scene(INN)).ok);r.a.vitals.morale=41;advancePartyAutonomy(r.state,1);assert.equal(r.a.bond.conflict,false);assert.equal(r.a.bond.conflictMinutes,0);assert.ok(r.state.encounter.members.includes(r.a.id));assert.ok(partyOrder(r.state,r.a.id,"guard"));
for(const mod of [f=>f.state.paused=true,f=>f.state.worldMode=true,f=>f.a.vitals.hp=0,f=>f.state.player.vitals.hp=0,f=>f.a.floor=1]){
 const f=fixture();advancePartyAutonomy(f.state,1);advancePartyAutonomy(f.state,119);mod(f);assert.deepEqual(advancePartyAutonomy(f.state,100),[]);assert.equal(f.a.bond.conflictMinutes,119);
}
const blocked=fixture();assert.ok(!reconcileCompanion(blocked.state,blocked.a.id,{...scene(INN),blocked:(x,y)=>x===13&&y===12}).ok);blocked.a.vitals.rest=49;assert.ok(!reconcileCompanion(blocked.state,blocked.a.id,scene(INN)).ok);
const c=fixture(INN_ADVENTURER,MAP);c.state.encounter=normalizeEncounter({...c.state.encounter,active:true,actors:{...c.state.encounter.actors,[SCOUT]:{x:14,y:12}}});const ca=c.state.encounter.actors[INN_ADVENTURER];ca.order="assist";assert.equal(companionTactic(c.state,ca).order,"follow");assert.deepEqual(advancePartyAutonomy(c.state,500),[]);assert.equal(ca.bond.conflict,false);
const outside=fixture(INN_ADVENTURER,"brzezina_001");advancePartyAutonomy(outside.state,1);advancePartyAutonomy(outside.state,200);assert.ok(outside.state.encounter.members.includes(outside.a.id));assert.equal(outside.a.bond.conflictMinutes,120);
const j=fixture(JASON,MAP);advancePartyAutonomy(j.state,1);advancePartyAutonomy(j.state,500);assert.ok(j.state.encounter.members.includes(JASON));assert.equal(companionAutonomyView(j.state,JASON).protectedActor,true);
const dev=fixture(KUBA,LAB);advancePartyAutonomy(dev.state,1);assert.deepEqual(advancePartyAutonomy(dev.state,120),[KUBA]);assert.ok(labParty(dev.state,{map:LAB,x:13,y:12},KUBA));assert.ok(dev.state.encounter.members.includes(KUBA));assert.ok(!dev.a.departed&&!dev.a.escaped&&!dev.a.bond.conflict);assert.equal(dev.a.loyalty,40);
const mission=fixture();mission.a.loyalty=45;assert.ok(applyPartyMission(mission.state,mission.a.id,"accept",scene(INN)).ok);mission.state.journal.tracked=PARTY_MISSIONS[0].id;mission.a.loyalty=10;advancePartyAutonomy(mission.state,1);advancePartyAutonomy(mission.state,120);
assert.deepEqual(settleDepartedMissions(mission.state),[PARTY_MISSIONS[0].id]);assert.deepEqual(settleDepartedMissions(mission.state),[]);assert.equal(mission.state.journal.tracked,null);assert.equal(normalizeQuests(mission.state.quests)[PARTY_MISSIONS[0].id].failureReason,"companion_departed");assert.equal(mission.a.loyalty,10);
const clock=fixture(KUBA,LAB);assert.ok(advanceEncounterClock(clock.state,1));assert.ok(advanceEncounterClock(clock.state,120));assert.ok(clock.a.departed);
assert.equal(normalizeBond({version:1,conflict:true,conflictMinutes:999}).conflictMinutes,120);
console.log("PASS M11 autonomy: refusal, warning + actual clock grace, recovery, caps, safe departure, protected Jason, no collision/duplicate, preserved inventory, DEV restoration, personal quest closure and save normalization");
