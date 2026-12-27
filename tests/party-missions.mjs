import assert from "node:assert/strict";
import {MAP,INN_ADVENTURER,KUBA,normalizeEncounter} from "../systems/party-combat.js";
import {PARTY_MISSIONS,partyMissionView,applyPartyMission,abandonPartyMission,partyMissionTarget} from "../systems/party-missions.js";
import {validateQuestCatalog,updateQuests,normalizeQuests} from "../systems/quests.js";
import {normalizeDialogueMemory} from "../systems/dialogue.js";
import {normalizeInventory} from "../systems/inventory.js";
import {normalizeVitals} from "../systems/vitals.js";
import {journalView} from "../systems/journal.js";
import {bondView} from "../systems/party-bonds.js";
const scene={id:MAP,width:96,height:96,blocked:()=>false,doors:new Map(),portals:new Map()};
const id=INN_ADVENTURER,q=PARTY_MISSIONS[0],qty=(rows,item)=>rows.filter(r=>r.itemId===item).reduce((n,r)=>n+r.quantity,0);
function fixture(){
 const player={map:MAP,floor:0,x:35,y:46};player.vitals=normalizeVitals({},player);
 const state={player,clock:{day:1,hour:8,minute:0},inventory:normalizeInventory([{itemId:"bread",quantity:1,legal:"legal"},{itemId:"bread",quantity:2,legal:"legal"},{itemId:"cheese",quantity:1,legal:"legal"}]),equipment:{},objects:{},doors:{},quests:{},journal:{tracked:null,statements:{}},encounter:normalizeEncounter({version:1,members:[id],actors:{[id]:{x:34,y:46}}})};
 const a=state.encounter.actors[id];a.vitals.morale=70;return {state,a};
}
assert.ok(validateQuestCatalog(PARTY_MISSIONS));
const f=fixture(),{state,a}=f,before=structuredClone(state);
assert.equal(partyMissionView(state,id,scene).action,"accept");assert.deepEqual(state,before);
assert.deepEqual(updateQuests(state,PARTY_MISSIONS),[]);assert.ok(!state.quests[q.id]);
assert.ok(!applyPartyMission(state,id,"deliver",scene).ok);
assert.ok(applyPartyMission(state,id,"accept",scene).ok);assert.equal(state.quests[q.id].status,"in_progress");assert.equal(qty(state.inventory,"bread"),3);assert.equal(a.loyalty,45);
assert.equal(journalView(state,PARTY_MISSIONS).tasks[0].category,"personal");assert.equal(journalView(state,PARTY_MISSIONS).tasks[0].progress.done,1);
assert.equal(partyMissionTarget(state,q.id),a);state.journal.tracked=q.id;
const accepted=structuredClone(state);assert.ok(!applyPartyMission(state,id,"accept",scene).ok);assert.deepEqual(state,accepted);
const restored={...structuredClone(state),quests:normalizeQuests(state.quests),dialogueMemory:normalizeDialogueMemory(state.dialogueMemory),encounter:normalizeEncounter(state.encounter)};
const member=restored.encounter.actors[id];assert.ok(applyPartyMission(restored,id,"deliver",scene).ok);
assert.equal(restored.quests[q.id].status,"success");assert.equal(qty(restored.inventory,"bread"),1);assert.equal(qty(restored.inventory,"cheese"),0);
assert.equal(qty(member.inventory,"bread"),2);assert.equal(qty(member.inventory,"cheese"),1);
assert.equal(member.loyalty,53);assert.equal(member.vitals.morale,80);assert.equal(restored.player.progression.totalXP,45);assert.equal(restored.journal.tracked,null);
assert.equal(bondView(member).events.at(-1).kind,"personal_success");assert.equal(partyMissionTarget(restored,q.id),null);
const completed=structuredClone(restored);assert.ok(!applyPartyMission(restored,id,"deliver",scene).ok);assert.ok(!abandonPartyMission(restored,q.id));assert.deepEqual(restored,completed);
for(const block of [f=>f.a.x=30,f=>f.a.floor=1,f=>f.a.vitals.hp=0,f=>f.a.loyalty=39,f=>f.state.paused=true,f=>f.state.worldMode=true,f=>f.state.encounter.members=[],f=>f.a.escaped=true]){
 const f=fixture();block(f);const snap=structuredClone(f.state);assert.ok(!applyPartyMission(f.state,id,"accept",scene).ok);assert.deepEqual(f.state,snap);
}
const wall=fixture();assert.ok(!applyPartyMission(wall.state,id,"accept",{...scene,blocked:(x,y)=>x===34&&y===46}).ok);
for(const block of [f=>f.state.inventory.find(r=>r.itemId==="cheese").legal="stolen",f=>f.state.inventory.find(r=>r.itemId==="cheese").condition=0,f=>f.state.inventory=f.state.inventory.filter(r=>r.itemId!=="cheese"),f=>f.state.equipment.mainHand=f.state.inventory.find(r=>r.itemId==="cheese").uid,f=>f.state.paused=true,f=>f.state.encounter.members=[]]){
 const f=fixture();assert.ok(applyPartyMission(f.state,id,"accept",scene).ok);block(f);const snap=structuredClone(f.state);assert.ok(!applyPartyMission(f.state,id,"deliver",scene).ok);assert.deepEqual(f.state,snap);
}
const cancelled=fixture();assert.ok(applyPartyMission(cancelled.state,id,"accept",scene).ok);assert.ok(abandonPartyMission(cancelled.state,q.id));assert.equal(cancelled.a.loyalty,40);assert.equal(cancelled.a.vitals.morale,64);assert.equal(cancelled.state.quests[q.id].status,"cancelled");assert.ok(!abandonPartyMission(cancelled.state,q.id));assert.ok(!applyPartyMission(cancelled.state,id,"accept",scene).ok);
const dev=fixture();dev.state.encounter=normalizeEncounter({version:1,members:[KUBA],actors:{[KUBA]:{x:34,y:46}}});assert.equal(partyMissionView(dev.state,KUBA,scene),null);
console.log("PASS M11 personal missions: explicit accept/deliver, real legal goods, atomic rejection, journal, transfer, XP once, trust/morale, cancellation, proximity, terrain and saves");
