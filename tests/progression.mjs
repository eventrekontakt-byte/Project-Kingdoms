import assert from "node:assert/strict";
import {defaultProfile} from "../systems/hero-profile.js";
import {MAX_XP,xpToNext,attributeCost,normalizeProgression,progressionView,developedAttributes,awardGeneralXP,spendAttribute} from "../systems/progression.js";
import {vitalLimits} from "../systems/vitals.js";
import {updateQuests} from "../systems/quests.js";
import {characterSheet} from "../systems/character-sheet.js";
import {serializeGame} from "../save/storage.js";
const state={player:{heroProfile:defaultProfile()},clock:{day:1,hour:8,minute:0},inventory:[]};
const p=state.player;
assert.equal(Array.from({length:99},(_,i)=>xpToNext(i+1)).reduce((a,b)=>a+b),MAX_XP);
assert.equal(xpToNext(100),0);
assert.deepEqual([2,5,6,10,11,15,16,18,19,20,21].map(attributeCost),[1,1,2,2,3,3,5,5,8,8,0]);
assert.equal(progressionView(p).level,1);
assert.equal(spendAttribute(p,"END"),false);
assert.equal(awardGeneralXP(state,"craft:bread",5,{count:5}).earned,25);
assert.equal(awardGeneralXP(state,"craft:bread",5,{count:5}).earned,18); // 18.75
assert.equal(awardGeneralXP(state,"craft:bread",5,{count:10}).earned,25); // 25 here, .75 carried
assert.equal(awardGeneralXP(state,"craft:bread",5,{count:30}).earned,38); // 37.5 plus remainder
assert.equal(awardGeneralXP(state,"craft:bread",5,{count:10}).earned,5);
state.clock.day++;
assert.equal(awardGeneralXP(state,"craft:bread",5).earned,5);
const before=structuredClone(p);
assert.equal(awardGeneralXP(state,"__proto__",5),null);assert.equal(awardGeneralXP(state,"craft:bread",5,{count:0}),null);assert.deepEqual(p,before);
awardGeneralXP(state,"quest:test",1000,{repeatable:false});
const v=progressionView(p);assert.ok(v.level>=5);assert.equal(v.perkPoints,Math.floor(v.level/5));
const original=structuredClone(p.heroProfile);const hp=vitalLimits(p).hp;assert.equal(spendAttribute(p,"END"),true);assert.equal(developedAttributes(p).END,11);assert.equal(vitalLimits(p).hp,hp+4);assert.deepEqual(p.heroProfile,original);
assert.equal(progressionView(p).attributePoints,v.attributePoints-3);assert.equal(spendAttribute(p,"unknown"),false);
assert.equal(characterSheet(state).attributes.find(a=>a.id==="END").base,11);
const serialized=serializeGame({...state,camera:{},equipment:{}});assert.deepEqual(serialized.state.player.progression,p.progression);
const corrupt=normalizeProgression({totalXP:100,increases:{STR:20,END:20},remainder:999},p);
assert.deepEqual(corrupt.increases,{});assert.equal(progressionView({progression:corrupt}).attributePoints,1);
const cap={player:{progression:{totalXP:MAX_XP-1}},clock:{day:2}};assert.equal(awardGeneralXP(cap,"test",100).earned,1);assert.equal(progressionView(cap.player).level,100);assert.equal(awardGeneralXP(cap,"test",100).earned,0);
while(spendAttribute(cap.player,"STR")){};assert.equal(developedAttributes(cap.player).STR,20);
const questState={player:{map:"test",floor:0},clock:{day:1,hour:8,minute:0},inventory:[]};
const condition={kind:"location",map:"test"},quest={id:"test.quest",title:"Test",category:"side",difficulty:2,discover:condition,dependencies:[],autoAccept:true,goals:[{id:"visit",type:"visit",role:"required",label:"Visit",condition}]};
updateQuests(questState,[quest]);assert.equal(questState.quests[quest.id].status,"success");assert.equal(progressionView(questState.player).totalXP,45);
updateQuests(questState,[quest]);assert.equal(progressionView(questState.player).totalXP,45);
const loaded=JSON.parse(JSON.stringify(questState));updateQuests(loaded,[quest]);assert.equal(progressionView(loaded.player).totalXP,45);
console.log("PASS M04: all 99 thresholds, exact anti-farming tiers/remainders, day reset, spending and cap, real END, immutable creation profile, quest transition once, serialization, corrupt data");
