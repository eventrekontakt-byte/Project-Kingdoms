import assert from "node:assert/strict";
import {ATTRIBUTE_KEYS,SCENARIOS,START_BUDGET,defaultProfile,normalizeProfile,balancedAttributes,validStartingAttributes,pointsUsed,effectiveAttributes,derivedStats,LIFEPATH_STAGES,LIFEPATH_VERSION,scenarioHistory,lifepathModifiers,profileEffectiveAttributes} from "../systems/hero-profile.js";
const a=balancedAttributes();assert.equal(ATTRIBUTE_KEYS.length,8);assert.equal(Object.keys(SCENARIOS).length,15);assert.equal(pointsUsed(a),START_BUDGET);assert.ok(validStartingAttributes(a));
assert.deepEqual(derivedStats(a),{hpMax:100,energyMax:100,manaBase:null,carryKg:40,learningMultiplier:1,movementMultiplier:1,meleeMultiplier:1});
assert.equal(derivedStats(a,{magicPredisposed:true}).manaBase,70);
const extreme={...a,STR:14,DEX:6};assert.ok(validStartingAttributes(extreme));assert.equal(derivedStats(extreme).carryKg,52);assert.equal(derivedStats(extreme).movementMultiplier,.94);
assert.equal(effectiveAttributes(a,{STR:100,END:-100}).STR,30);assert.equal(effectiveAttributes(a,{STR:100,END:-100}).END,1);
for(const invalid of [{...a,STR:15,DEX:5},{...a,STR:11},{...a,STR:10.5,DEX:9.5}])assert.equal(validStartingAttributes(invalid),false);
const p=defaultProfile();assert.deepEqual(normalizeProfile(p),p);for(const scenario of Object.keys(SCENARIOS))assert.ok(normalizeProfile({...p,scenario}));
assert.equal(normalizeProfile({...p,scenario:"unknown"}),null);assert.equal(normalizeProfile({...p,lifepath:{...p.lifepath,origin:"x".repeat(161)}}),null);
assert.equal(normalizeProfile(null),null);
console.log("M02/M03: 15 scenarios, 80-point budget, limits, derived formulas, profile validation");

assert.equal(LIFEPATH_STAGES.length,6);assert.equal(LIFEPATH_STAGES.flatMap(s=>s.options).length,36);
for(const stage of LIFEPATH_STAGES){assert.equal(new Set(stage.options.map(o=>o.id)).size,stage.options.length);for(const option of stage.options){assert.equal(Object.values(option.modifiers).reduce((a,b)=>a+b,0),2);assert.ok(Object.keys(option.modifiers).every(k=>ATTRIBUTE_KEYS.includes(k)));}}
const choices=Object.fromEntries(LIFEPATH_STAGES.map(s=>[s.id,s.options[0].id])),v2={...p,version:2,lifepathVersion:LIFEPATH_VERSION,lifepath:choices};
const normalized=normalizeProfile(v2);assert.ok(normalized);assert.equal(Object.values(normalized.modifiers).reduce((a,b)=>a+b,0),12);assert.deepEqual(normalizeProfile({...v2,modifiers:{STR:999}}),normalized);
assert.equal(Object.values(profileEffectiveAttributes(normalized)).reduce((a,b)=>a+b,0),92);
assert.equal(lifepathModifiers({origin:"farm"},{partial:true}).STR,1);assert.equal(lifepathModifiers({origin:"farm"}),null);
assert.equal(normalizeProfile({...v2,lifepath:{...choices,origin:"unknown"}}),null);assert.equal(normalizeProfile({...v2,lifepath:{...choices,extra:"x"}}),null);
assert.equal(normalizeProfile({...v2,lifepathVersion:999}),null);assert.deepEqual(profileEffectiveAttributes(p),a);
console.log("Lifepath v1: 6 stages, 36 choices, +12 balanced points, legacy profile, invalid and tampered inputs");

for(const scenario of Object.keys(SCENARIOS)){const history=scenarioHistory(scenario);assert.ok(history,scenario);assert.equal(Object.values(lifepathModifiers(history)).reduce((a,b)=>a+b,0),12);assert.ok(normalizeProfile({...v2,scenario,creationMode:"preset",lifepath:history}));}
assert.equal(scenarioHistory("unknown"),null);assert.equal(normalizeProfile({...v2,scenario:"farmer",creationMode:"custom"}),null);
assert.equal(normalizeProfile({...v2,scenario:"scholar",creationMode:"preset",lifepath:scenarioHistory("farmer")}),null);
console.log("15 preset histories, same bonus budget; custom mode retains separate neutral scenario");
