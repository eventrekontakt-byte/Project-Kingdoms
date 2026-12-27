import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {villageState,populate,act,choices} from "../engine/brzezina-life.js";
import {socialChance,normalizeSocialSkills} from "../systems/social-checks.js";
import {tollJournal,tollAttemptJournal} from "../systems/toll-resolution.js";
import {normalizeVitals} from "../systems/vitals.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {QUESTS} from "../story/chapter-sidequests.js";
import {updateQuests} from "../systems/quests.js";
import {journalView} from "../systems/journal.js";
const spec={attribute:"CHA",skill:"persuasion",difficulty:25,modifier:0};
const stats=CHA=>({heroProfile:{attributes:{STR:10,DEX:10,END:10,INT:10,CHA,PER:10,WIL:10,LDR:10}}});
const low=stats(6),high=stats(18);
assert.equal(socialChance(high,spec).chance-socialChance(low,spec).chance,24);
assert.equal(socialChance(stats(10),spec).chance,30);
assert.equal(socialChance(stats(10),{...spec,modifier:100}).chance,95);
assert.equal(socialChance(stats(10),{...spec,modifier:-100}).chance,5);
assert.equal(socialChance({...stats(10),socialSkills:{persuasion:{level:20,xp:0}}},spec).chance,46);
assert.equal(socialChance(high,{...spec,attribute:"bogus"}),null);
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));registerMfs(bundle);
function make(stage=2){const p={...bundle.spawn,floor:0};p.vitals=normalizeVitals({},p);const q=villageState({stage});const state={player:p,brzezina:q,clock:{day:1,hour:9,minute:0},inventory:[],equipment:{},camera:{zoom:1},doors:{},objects:{},dialogueMemory:{},quests:{}};return {state,v:populate(bundle,q,p),q};}
function near(test,id){const a=test.v.actors.find(x=>x.id===id);Object.assign(test.state.player,{map:a.map,x:a.x-1,y:a.y,floor:0});return a;}
const t=make(),kruk=near(t,"thug"),s=t.state;
assert.ok(choices(kruk,t.q,s).actions.some(([id,label])=>id==="social-persuade"&&label.includes("CHA")));
s.player.x-=3;let calls=0;act(s,t.v,kruk,"social-persuade",()=>{calls++;return 0;});assert.equal(calls,0);
near(t,"thug");assert.match(act(s,t.v,kruk,"social-persuade",()=>.99),/niepowodzenie/);assert.equal(t.q.stage,2);assert.equal(s.player.socialSkills.persuasion.xp,2);
assert.ok(!choices(kruk,t.q,s).actions.some(([id])=>id==="social-persuade"));
act(s,t.v,kruk,"social-persuade",()=>{calls++;return 0;});assert.equal(calls,0);
assert.equal(s.player.socialSkills.persuasion.xp,2);
const saved=loadGame(JSON.stringify(serializeGame(s)));assert.ok(saved);assert.equal(saved.player.socialSkills.persuasion.xp,2);
assert.ok(villageState(saved.brzezina).tollChecks["thug:persuade:0"]);
t.q.letter=3;assert.ok(choices(kruk,t.q,s).actions.some(([id])=>id==="social-persuade"));assert.ok(choices(kruk,t.q,s).actions.some(([id])=>id==="social-reason"));
assert.match(act(s,t.v,kruk,"social-persuade",()=>0),/sukces/);assert.equal(t.q.stage,3);assert.equal(t.q.localReputation,3);
const chief=near(t,"chief");assert.match(act(s,t.v,chief,"social-reason",()=>0),/sukces/);assert.equal(t.q.stage,4);assert.equal(t.q.ending,"peace");assert.equal(t.q.localReputation,8);
near(t,"chief");act(s,t.v,chief,"social-reason",()=>0);assert.equal(t.q.localReputation,8);
const elder=near(t,"elder");act(s,t.v,elder,"finish");assert.equal(t.q.stage,5);const xp=s.player.progression.totalXP;act(s,t.v,elder,"finish");assert.equal(s.player.progression.totalXP,xp);
updateQuests(s,QUESTS);const road=journalView(s,QUESTS).tasks.find(q=>q.id==="side.board-road.v1");assert.equal(road.status,"success");assert.equal(road.outcomes.length,2);assert.equal(road.attempts.length,3);assert.match(road.outcomes[0].label,/Perswazja/);
assert.equal(tollJournal(villageState(t.q)).length,2);assert.equal(tollAttemptJournal(villageState(t.q)).length,3);
const b=make();const a=near(b,"thug");act(b.state,b.v,a,"social-intimidate",()=>0);assert.equal(b.q.localReputation,-3);assert.equal(b.q.stage,3);
const old=villageState({stage:5,ending:"peace"});assert.equal(old.tollRoutes.chief.route,"evidence");assert.equal(old.localReputation,0);assert.equal(normalizeSocialSkills({}).persuasion.level,0);
console.log("PASS M05 chances, stat & skill effect, no reroll, new evidence, two peaceful routes, reputation consequences, journal and save migration");
const f=make(),wera=near(f,"inn");f.q.fish=1;
f.state.inventory=[{uid:"a",itemId:"bread",quantity:2,legal:"legal",condition:100},{uid:"b",itemId:"bread",quantity:2,legal:"legal",condition:100},{uid:"stolen",itemId:"bread",quantity:5,legal:"stolen",condition:100}];
assert.ok(choices(wera,f.q,f.state).actions.some(([id])=>id==="social-bread"));
assert.match(act(f.state,f.v,wera,"social-bread",()=>0),/sukces/);assert.equal(f.q.fish,2);assert.equal(f.q.fishRoute,"bread");assert.equal(f.q.localReputation,4);assert.equal(f.state.inventory.find(r=>r.uid==="b").quantity,1);assert.equal(f.state.inventory.find(r=>r.uid==="stolen").quantity,5);
const fail=make(),w=near(fail,"inn");fail.q.fish=1;fail.state.inventory=[{uid:"a",itemId:"bread",quantity:3,legal:"legal",condition:100}];act(fail.state,fail.v,w,"social-bread",()=>.99);assert.equal(fail.q.fish,1);assert.equal(fail.state.inventory[0].quantity,3);assert.ok(!choices(w,fail.q,fail.state).actions.some(([id])=>id==="social-bread"));assert.ok(choices(w,fail.q,fail.state).actions.some(([id])=>id==="fish"));
updateQuests(f.state,QUESTS);const meal=journalView(f.state,QUESTS).tasks.find(q=>q.id==="side.board-fish.v1");assert.equal(meal.status,"success");assert.match(meal.outcomes[0].label,/chleba/);
console.log("PASS alternative meal, legal inventory, no item loss on failure, normal fallback and journal outcome");

// Real conversation uses the same support in preview and roll; the original
// evidence/attempt guard remains authoritative.
const {INN_ADVENTURER,normalizeEncounter,setCompanionRoles}=await import("../systems/party-combat.js");
const {partyNegotiationBonus}=await import("../systems/party-support.js");
const {mfsScene}=await import("../engine/mfs/core.js?v=0.3.29");
function addNegotiator(t){
 const p=t.state.player,sc=mfsScene(p.map),pos=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).find(pos=>!sc.blocked(pos.x,pos.y)&&!sc.doors?.has(pos.y*sc.width+pos.x));assert.ok(pos);
 t.state.encounter=normalizeEncounter({version:1,members:[INN_ADVENTURER],actors:{[INN_ADVENTURER]:{...pos,map:p.map}}});
 const a=t.state.encounter.actors[INN_ADVENTURER];a.loyalty=85;Object.assign(a.vitals,{satiety:100,hydration:100,rest:100,energy:100,morale:100});assert.ok(setCompanionRoles(t.state,INN_ADVENTURER,["negotiator"]));assert.equal(partyNegotiationBonus(t.state,"persuasion"),8);return a;
}
const n=make(),k=near(n,"thug");const chance=label=>Number(label.match(/([\d.]+)%/)[1]);
const label=()=>choices(k,n.q,n.state).actions.find(([id])=>id==="social-persuade")[1],before=chance(label());addNegotiator(n);
assert.equal(chance(label()),before+8);assert.match(label(),/negocjator \+8/);
assert.match(act(n.state,n.v,k,"social-persuade",()=> (before+4)/100),/sukces/);assert.equal(n.q.stage,3);assert.equal(n.q.tollChecks["thug:persuade:0"].chance,before+8);assert.equal(n.state.encounter.actors[INN_ADVENTURER].progression.totalXP,12);
const mealSupport=make(),w2=near(mealSupport,"inn");mealSupport.q.fish=1;mealSupport.state.inventory=[{uid:"a",itemId:"bread",quantity:3,legal:"legal",condition:100}];const mealLabel=()=>choices(w2,mealSupport.q,mealSupport.state).actions.find(([id])=>id==="social-bread")[1],mealBefore=chance(mealLabel());addNegotiator(mealSupport);assert.equal(chance(mealLabel()),mealBefore+8);assert.match(act(mealSupport.state,mealSupport.v,w2,"social-bread",()=> (mealBefore+4)/100),/sukces/);assert.equal(mealSupport.q.fishCheck.chance,mealBefore+8);assert.equal(mealSupport.state.inventory.length,0);assert.equal(mealSupport.state.encounter.actors[INN_ADVENTURER].progression.totalXP,12);
console.log("PASS M11: support changes the outcome of actual toll and meal checks, same preview and committed odds");
