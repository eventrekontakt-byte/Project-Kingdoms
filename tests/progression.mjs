import assert from "node:assert/strict";
import {defaultProfile} from "../systems/hero-profile.js";
import {MAX_XP,xpToNext,attributeCost,normalizeProgression,progressionView,developedAttributes,awardGeneralXP,spendAttribute,PERKS,perkRows,perkBonus,spendPerk} from "../systems/progression.js";
import {vitalLimits,advanceNeeds} from "../systems/vitals.js";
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

// M05: catalog, permanent purchases, real effects and legacy/corrupt saves.
const xpAt=level=>Array.from({length:level-1},(_,i)=>xpToNext(i+1)).reduce((a,b)=>a+b,0);
const fresh=level=>({heroProfile:defaultProfile(),progression:{totalXP:xpAt(level)},vitals:{hp:30,energy:20,satiety:100,hydration:100,rest:100}});
assert.equal(PERKS.length,18);assert.equal(new Set(PERKS.map(p=>p.id)).size,18);
const newHero=fresh(1),snap=structuredClone(newHero);assert.equal(spendPerk(newHero,"resilient"),false);assert.deepEqual(newHero,snap);assert.ok(perkRows(newHero).every(p=>!p.available));
const five=fresh(5),initial=vitalLimits(five),health=structuredClone(five.vitals),profile=structuredClone(five.heroProfile);
assert.equal(spendPerk(five,"resilient"),true);assert.equal(vitalLimits(five).hp,initial.hp+8);assert.equal(vitalLimits(five).energy,initial.energy);assert.deepEqual(five.vitals,health);assert.deepEqual(five.heroProfile,profile);
assert.equal(progressionView(five).perkPoints,0);assert.equal(progressionView(five).perkPointsSpent,1);assert.equal(spendPerk(five,"resilient"),false);assert.equal(spendPerk(five,"fit"),false);assert.equal(spendPerk(five,"__proto__"),false);
const saved=serializeGame({player:five,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},camera:{}}).state.player;
assert.equal(perkBonus(JSON.parse(JSON.stringify(saved)),"hp"),8);assert.equal(progressionView(saved).perkPoints,0);
const high=fresh(100);assert.equal(spendPerk(high,"iron-resilience"),false);assert.equal(spendPerk(high,"resilient"),true);assert.equal(spendPerk(high,"iron-resilience"),false);assert.ok(spendAttribute(high,"END"));assert.ok(spendAttribute(high,"END"));assert.ok(spendPerk(high,"iron-resilience"));assert.equal(perkBonus(high,"hp"),20);
assert.ok(spendPerk(high,"fit"));assert.ok(spendPerk(high,"enduring"));assert.equal(perkBonus(high,"energy"),20);
assert.ok(spendPerk(high,"wanderer"));for(let i=0;i<4;i++)assert.ok(spendAttribute(high,"WIL"));assert.ok(spendPerk(high,"iron-discipline"));assert.equal(perkBonus(high,"fatigue"),25);advanceNeeds(high,60);assert.equal(high.vitals.rest,97);assert.equal(high.vitals.satiety,97);assert.equal(high.vitals.hydration,95);
assert.ok(spendPerk(high,"careful-craft"));for(let i=0;i<2;i++)assert.ok(spendAttribute(high,"DEX"));assert.ok(spendPerk(high,"precise-craft"));assert.equal(perkBonus(high,"craftQuality"),8);assert.equal(progressionView(high).perkPointsSpent,13);assert.equal(progressionView(high).perkPoints,7);
const malformed=normalizeProgression({totalXP:xpAt(5),perks:["iron-resilience","unknown","resilient","resilient","fit"]},fresh(5));assert.deepEqual(malformed.perks,["resilient"]);assert.equal(progressionView({progression:malformed}).perkPoints,0);
assert.deepEqual(normalizeProgression({totalXP:xpAt(100),perks:["iron-resilience"]},fresh(100)).perks,[]);assert.deepEqual(normalizeProgression({totalXP:xpAt(20)},fresh(20)).perks,[]);
// Check the actual personal-workshop transaction preview, not merely a formula.
const {registerMfs}=await import("../engine/mfs/core.js?v=0.3.29"),{craftPreview}=await import("../systems/brzezina-crafting.js"),{normalizeInventory}=await import("../systems/inventory.js?v=1.2.0");
const facility={id:"test.perk.saw",type:"saw_bench",owner:"gracz",stations:[{action:"saw",capacity:1,approach:{x:1,y:1}}]};
registerMfs({scenes:new Map([["test-perk-workshop",{id:"test-perk-workshop",width:3,height:3,blocked:()=>false,records:new Map([[facility.id,facility]]),objects:new Map([[5,facility]])}]])});
const work={player:{...fresh(5),map:"test-perk-workshop",floor:0,x:1,y:1},clock:{day:1,hour:8,minute:0},inventory:normalizeInventory([{itemId:"wood",quantity:2}]),equipment:{}};
const ordinary=craftPreview(work,facility,"plank");assert.ok(ordinary.ok,ordinary.message);assert.ok(spendPerk(work.player,"careful-craft"));const improved=craftPreview(work,facility,"plank");assert.ok(improved.ok,improved.message);assert.equal(improved.quality.score,ordinary.quality.score+3);assert.equal(improved.minutes,ordinary.minutes);assert.equal(improved.energy,ordinary.energy);assert.deepEqual(improved.materials,ordinary.materials);
console.log("PASS M05 perks: 18 catalog IDs, level/attribute/prerequisite/cost gates, legacy normalization, no healing/reset, persisted purchases, HP/energy/needs and actual crafting preview");

// M05: action-specific specialties, no free practice, manual rank increase.
const {SPECIALIZATIONS,specializationRows,advanceSpecialization,recordSpecializationPractice,specializationBonus,normalizeSpecializations}=await import("../systems/specializations.js");
assert.equal(SPECIALIZATIONS.length,64);assert.equal(new Set(SPECIALIZATIONS.map(s=>s.id)).size,64);
const specHero=fresh(5),sid="combat.oneHanded.light",viewBefore=progressionView(specHero);
specHero.combatSkills={oneHanded:{level:19,xp:7}};
assert.ok(recordSpecializationPractice(specHero,sid,10));assert.equal(advanceSpecialization(specHero,sid),false);
specHero.combatSkills.oneHanded.level=20;assert.ok(advanceSpecialization(specHero,sid));assert.equal(specializationBonus(specHero,sid),.05);assert.equal(specializationBonus(specHero,"combat.twoHanded.heavy"),0);assert.equal(advanceSpecialization(specHero,sid),false);
assert.deepEqual(progressionView(specHero),viewBefore);assert.equal(specHero.combatSkills.oneHanded.xp,7);
for(let i=0;i<7;i++)assert.ok(recordSpecializationPractice(specHero,sid,20));specHero.combatSkills.oneHanded.level=100;
for(let rank=2;rank<=5;rank++){assert.ok(advanceSpecialization(specHero,sid));assert.equal(specializationRows(specHero).find(s=>s.id===sid).rank,rank);}
assert.equal(specializationBonus(specHero,sid),.25);assert.equal(advanceSpecialization(specHero,sid),false);
assert.deepEqual(normalizeSpecializations(undefined,specHero),{version:1,records:{}});
assert.deepEqual(normalizeSpecializations({version:1,records:{[sid]:{rank:99,practice:-4},unknown:{rank:5,practice:150}}},specHero),{version:1,records:{}});
const specSaved=serializeGame({player:specHero,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},camera:{}}).state.player;
assert.equal(specializationBonus(JSON.parse(JSON.stringify(specSaved)),sid),.25);
const {craftBatch}=await import("../systems/brzezina-crafting.js");
work.player.craftingSkills={carpentry:{level:20,xp:0}};
const plankID="craft.plank";const unspecialized=craftPreview(work,facility,"plank");assert.ok(unspecialized.ok);assert.equal(work.player.specializations,undefined);
assert.equal(craftBatch(work,facility,"plank",2).ok,false);assert.equal(work.player.specializations,undefined);
assert.ok(recordSpecializationPractice(work.player,plankID,10));assert.ok(advanceSpecialization(work.player,plankID));
const specialized=craftPreview(work,facility,"plank");assert.equal(specialized.quality.score,unspecialized.quality.score*1.05);assert.equal(specializationBonus(work.player,"craft.shortbow"),0);
const completed=craftBatch(work,facility,"plank");assert.ok(completed.ok,completed.message);assert.equal(work.player.specializations.records[plankID].practice,11);
assert.equal(craftBatch(work,facility,"plank").ok,false);assert.equal(work.player.specializations.records[plankID].practice,11);
const {meleeDamage}=await import("../systems/party-combat.js");
const attack={base:20,str:10,skill:100};assert.equal(meleeDamage({...attack,specialization:specializationBonus(specHero,sid)}),31.25);assert.equal(meleeDamage(attack),25);
console.log("PASS M05 specializations: unique catalog, five ranks, base/practice gating, no XP or points, save/corrupt data, actual craft transaction and scoped damage formula");
const {MAP,SCOUT,normalizeEncounter,playerCombatAction}=await import("../systems/party-combat.js");
// Pin a nonzero combat RNG before cloning: both builds must roll the same critical hits.
const duel={player:{...fresh(5),map:MAP,floor:0,x:35,y:46,combatSkills:{oneHanded:{level:20,xp:0}}},inventory:normalizeInventory([{itemId:"sword"}]),equipment:{},encounter:normalizeEncounter({version:1,active:true,rng:0x9e3779b9,actors:{[SCOUT]:{x:36,y:46}},selectedTarget:SCOUT}),paused:false};
duel.equipment.mainHand=duel.inventory[0].uid;
const trained=structuredClone(duel);recordSpecializationPractice(trained.player,sid,10);assert.ok(advanceSpecialization(trained.player,sid));
const plainLight=playerCombatAction(duel,"light",{id:MAP,blocked:()=>false}),trainedLight=playerCombatAction(trained,"light",{id:MAP,blocked:()=>false});
assert.ok(plainLight.ok&&trainedLight.ok);assert.equal(plainLight.critical,trainedLight.critical);assert.equal(duel.encounter.rng,trained.encounter.rng);assert.ok(Math.abs(trainedLight.damage-plainLight.damage*1.05)<.02);
assert.equal(duel.player.specializations.records[sid].practice,1);assert.equal(trained.player.specializations.records[sid].practice,11);
assert.equal(playerCombatAction(trained,"light",{id:MAP,blocked:()=>false}).ok,false);assert.equal(trained.player.specializations.records[sid].practice,11);
duel.encounter.playerCooldown=0;trained.encounter.playerCooldown=0;
const plainHeavy=playerCombatAction(duel,"heavy",{id:MAP,blocked:()=>false}),trainedHeavy=playerCombatAction(trained,"heavy",{id:MAP,blocked:()=>false});
assert.ok(plainHeavy.ok&&trainedHeavy.ok);assert.equal(plainHeavy.critical,trainedHeavy.critical);assert.equal(duel.encounter.rng,trained.encounter.rng);assert.equal(plainHeavy.damage,trainedHeavy.damage);assert.equal(trained.player.specializations.records[sid].practice,11);
console.log("PASS M05 real melee actions: scoped light bonus, no heavy bonus, no cooldown practice");

await import("./object-use.mjs");
await import("./frontier.mjs");

await import("./movement-combat.mjs");

await import("./city-chapter.mjs");
