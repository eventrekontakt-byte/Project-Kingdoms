import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {containerItems,transferObjectItem,isContainer,objectActions,useObject,nearbyObjects} from "../systems/interactions.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {BAGGAGE_ID,LIFE_BAGGAGE,plannedBaggage,initializeStartingBaggage} from "../systems/starting-baggage.js";
import {SCENARIOS,LIFEPATH_STAGES,LIFEPATH_VERSION,scenarioHistory,balancedAttributes} from "../systems/hero-profile.js";
import {newPrologue} from "../story/prologue.js";
import {normalizeInventory} from "../systems/inventory.js";
import {nearFreshWater,drinkAtStream,fillFlask,consumeItem} from "../systems/vitals.js";
import {validateWorld} from "../engine/mfs/validator.js";
const fetcher=async p=>{try{const s=await readFile(new URL("../"+p,import.meta.url),"utf8");return {ok:true,json:async()=>JSON.parse(s)};}catch{return {ok:false};}};
const results=await validateWorld("maps/",fetcher),v=results.find(v=>v.report.mapId==="prologue_001");
assert.ok(v?.report.playable,JSON.stringify(v?.report.entries));assert.equal(v.report.counts.ERROR,0);assert.equal(v.bundle.manifest.kind,"story");assert.equal(v.bundle.manifest.previewOnly,false);assert.equal(v.report.readyForPublication,false);
const s=v.bundle.scenes.get("prologue_001");assert.equal(s.width,96);assert.equal(s.height,96);assert.deepEqual(v.bundle.spawn,{map:"prologue_001",floor:0,x:81,y:85});
const objects=[...new Set(s.objects.values())];assert.equal(objects.filter(o=>o.type==="actor_marker").length,10);assert.equal(objects.filter(o=>o.type==="corpse").length,8);assert.ok(objects.some(o=>o.type==="wagon"));assert.ok(objects.some(o=>o.type==="tree"));assert.equal(s.worldExits.length,0);
const points=[[81,83],[67,73],[81,56],[50,58],[36,46],[15,23],[24,3],[24,0],[76,94]];
for(const size of [1,2]){const q=[[81,85]],seen=new Set(["81,85"]);for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+","+b;if(seen.has(k))continue;let ok=true;for(let u=0;u<size;u++)for(let z=0;z<size;z++)if(s.blocked(a+u,b+z))ok=false;if(ok){seen.add(k);q.push([a,b]);}}}for(const [x,y] of points)assert.ok(seen.has(x+","+y),size+" "+x+","+y);}
console.log("Prologue MFS preview: valid geometry, both actor footprints, static markers and props");

registerMfs(v.bundle);
const source=[...s.objects.values()].find(o=>o.id.endsWith(".supply1"));
const spot=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>({map:s.id,floor:0,x:source.geometry.x+x,y:source.geometry.y+y})).find(p=>!s.blocked(p.x,p.y));
assert.ok(spot);assert.ok(nearbyObjects(spot).some(o=>o.id===source.id));
const state={player:spot,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
assert.ok(isContainer(source));assert.deepEqual(containerItems(state,source),[]);useObject(state,source,"open");
const bread=containerItems(state,source).find(r=>r.itemId==="bread");assert.equal(bread.quantity,3);
assert.equal(transferObjectItem(state,source,"take",bread.uid,4).ok,false);
assert.ok(transferObjectItem(state,source,"take",bread.uid,2).ok);assert.equal(bread.quantity,1);assert.equal(state.inventory[0].quantity,2);
assert.equal(state.inventory[0].origin,source.id);
assert.ok(transferObjectItem(state,source,"put",state.inventory[0].uid,1).ok);assert.equal(bread.quantity,2);
state.equipment.mainHand=state.inventory[0].uid;assert.equal(transferObjectItem(state,source,"put",state.inventory[0].uid,1).ok,false);state.equipment={};
useObject(state,source,"take");assert.equal(containerItems(state,source).length,0);assert.equal(state.inventory.find(r=>r.itemId==="bread").quantity,3);
const restored=JSON.parse(JSON.stringify(serializeGame(state))).state;assert.equal(containerItems(restored,source).length,0);
useObject(restored,source,"open");useObject(restored,source,"open");assert.equal(containerItems(restored,source).length,0);
restored.player={map:s.id,floor:0,x:81,y:85};assert.equal(transferObjectItem(restored,source,"put",restored.inventory[0].uid,1).ok,false);
const independent={player:spot,objects:{},inventory:[],equipment:{}};useObject(independent,source,"open");assert.equal(containerItems(independent,source).find(r=>r.itemId==="bread").quantity,3);
const body=[...s.objects.values()].find(o=>o.type==="corpse");assert.ok(isContainer(body));assert.ok(objectActions(body,{objects:{}}).some(a=>a.label==="Przeszukaj"));
console.log("M07 actual MFS containers: quantity, conservation, range, equipment guard, save persistence, isolated campaigns");

const shore=[];for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const p={map:s.id,floor:0,x,y};if(nearFreshWater(p))shore.push(p);}
assert.ok(shore.length>0,"authored stream has a reachable bank tile");
const survivor={player:{...shore[0],vitals:{hydration:20}},inventory:normalizeInventory([{itemId:"water-flask"}]),equipment:{},objects:{},clock:{day:1,hour:23,minute:30}};
const flask=survivor.inventory[0];assert.ok(drinkAtStream(survivor).ok);assert.equal(survivor.player.vitals.hydration,45);
assert.ok(fillFlask(survivor,flask.uid).ok);assert.equal(flask.waterPortions,3);assert.equal(fillFlask(survivor,flask.uid).ok,false);assert.ok(consumeItem(survivor,flask.uid).ok);assert.equal(flask.waterPortions,2);
assert.equal(serializeGame(survivor).state.inventory[0].waterPortions,2);
const bed=[...s.objects.values()].find(o=>o.id==="prologue_001.obj.bedroll");assert.ok(bed);
const bedSpot=[[1,0],[-1,0],[0,1],[0,-1],[0,0]].map(([dx,dy])=>({map:s.id,floor:0,x:bed.geometry.x+dx,y:bed.geometry.y+dy})).find(p=>!s.blocked(p.x,p.y)&&nearbyObjects(p).some(o=>o.id===bed.id));assert.ok(bedSpot);
survivor.player={...bedSpot,vitals:{rest:50,hydration:70,satiety:70,energy:20}};assert.ok(objectActions(bed,survivor).some(a=>a.id==="rest"));assert.match(useObject(survivor,bed,"rest"),/Odpoczęto/);assert.equal(survivor.player.vitals.rest,59);assert.deepEqual(survivor.clock,{day:2,hour:0,minute:30});
survivor.player={map:s.id,floor:0,x:0,y:0};const prior=JSON.stringify(survivor.clock);assert.equal(nearFreshWater(survivor.player),false);assert.equal(fillFlask(survivor,flask.uid).ok,false);assert.match(useObject(survivor,bed,"rest"),/Podejdź/);assert.equal(JSON.stringify(survivor.clock),prior);
console.log("M10-B actual MFS stream and bedroll: proximity, water persistence, rest, remote rejection");

const makeProfile=(scenario="wanderer",creationMode="preset",lifepath=scenarioHistory(scenario))=>({version:2,lifepathVersion:LIFEPATH_VERSION,scenario,creationMode,attributes:balancedAttributes(),lifepath});
const total=rows=>rows.reduce((n,r)=>n+r.quantity,0);
for(const scenario of Object.keys(SCENARIOS)){const plan=plannedBaggage(makeProfile(scenario));assert.ok(plan?.loot.some(r=>["dagger","sword","axe","spear","shortbow"].includes(r.itemId)));assert.equal(plan.loot.find(r=>r.itemId==="coins")?.quantity||0,plan.coins);assert.ok(plan.loot.every(r=>r.owner==="gracz"&&r.legal==="legal"&&r.origin===BAGGAGE_ID));assert.equal(plan.loot.find(r=>r.itemId==="water-flask").waterPortions,3);}
for(const stage of LIFEPATH_STAGES){assert.deepEqual(Object.keys(LIFE_BAGGAGE[stage.id]).sort(),stage.options.map(o=>o.id).sort());for(const option of stage.options)assert.ok(plannedBaggage(makeProfile("wanderer","custom",{...scenarioHistory("wanderer"),[stage.id]:option.id}))?.loot.some(r=>["dagger","sword","axe","spear","shortbow"].includes(r.itemId)));}
assert.ok(plannedBaggage(makeProfile("heir")).coins>plannedBaggage(makeProfile("impoverished_noble")).coins);
assert.ok(plannedBaggage(makeProfile("soldier")).loot.some(r=>r.itemId==="sword"));assert.ok(plannedBaggage(makeProfile("scholar")).loot.some(r=>r.itemId==="book"));
const personal=objects.find(o=>o.id===BAGGAGE_ID);assert.ok(personal&&isContainer(personal));assert.equal(personal.loot,undefined);
const bagBank=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({map:s.id,floor:0,x:personal.geometry.x+dx,y:personal.geometry.y+dy})).find(p=>!s.blocked(p.x,p.y)&&nearbyObjects(p).some(o=>o.id===BAGGAGE_ID));assert.ok(bagBank);
const makeCampaign=profile=>({player:{...v.bundle.spawn,heroProfile:profile,prologue:newPrologue()},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}});
const soldier=makeCampaign(makeProfile("soldier")),scholar=makeCampaign(makeProfile("scholar"));
assert.ok(initializeStartingBaggage(soldier));assert.ok(initializeStartingBaggage(scholar));assert.equal(initializeStartingBaggage(soldier),false);assert.deepEqual(soldier.inventory,[]);
assert.notDeepEqual(soldier.objects[BAGGAGE_ID].loot,scholar.objects[BAGGAGE_ID].loot);
const old=makeCampaign(makeProfile("soldier"));old.player.prologue.intro="complete";assert.equal(initializeStartingBaggage(old),false);assert.deepEqual(old.objects,{});
assert.deepEqual(containerItems(soldier,personal),[]);assert.equal(transferObjectItem(soldier,personal,"take","item.1",1).ok,false);
soldier.player={...soldier.player,...bagBank};useObject(soldier,personal,"open");const before=total(containerItems(soldier,personal));
const sword=containerItems(soldier,personal).find(r=>r.itemId==="sword");assert.ok(transferObjectItem(soldier,personal,"take",sword.uid,1).ok);assert.equal(total(soldier.inventory)+total(containerItems(soldier,personal)),before);
const loaded=loadGame(JSON.stringify(serializeGame(soldier)));assert.ok(loaded);assert.equal(total(loaded.inventory)+total(containerItems(loaded,personal)),before);
useObject(loaded,personal,"take");assert.equal(total(loaded.inventory),before);assert.equal(containerItems(loaded,personal).length,0);assert.equal(loaded.crimes,0);
assert.equal(initializeStartingBaggage(loaded),false);useObject(loaded,personal,"open");useObject(loaded,personal,"open");assert.equal(containerItems(loaded,personal).length,0);
assert.equal(personal.loot,undefined);assert.equal(scholar.inventory.length,0);assert.ok(scholar.objects[BAGGAGE_ID].loot.length>0);
console.log("001D: 36 lifepath choices, 15 presets, actual MFS baggage, save, transfer conservation and isolation");

// INTERACTION-001D: all authored clues are physically accessible; observations survive save.
const {PROLOGUE_OBSERVATIONS}=await import("../story/prologue-observations.js");
const {observationFor,discoveredObservations}=await import("../systems/observations.js");
assert.equal(Object.keys(PROLOGUE_OBSERVATIONS).length,16);
const reachable=[{...v.bundle.spawn}],reachableKeys=new Set(["81,85"]),clueSpots=new Map();
for(let n=0;n<reachable.length;n++){const p=reachable[n];for(const o of nearbyObjects(p))if(PROLOGUE_OBSERVATIONS[o.id]&&!clueSpots.has(o.id))clueSpots.set(o.id,p);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=x+","+y;if(reachableKeys.has(k)||s.blocked(x,y))continue;reachableKeys.add(k);reachable.push({...p,x,y});}}
assert.equal(clueSpots.size,16);
const explorer={player:{...v.bundle.spawn,heroProfile:makeProfile("wanderer")},clock:{day:1,hour:10,minute:12},objects:{},inventory:[],equipment:{}};
const track=objects.find(o=>o.id.endsWith(".tracks1"));assert.equal(observationFor(explorer,track.id),null);
assert.match(useObject(explorer,track,"inspect"),/Podejdź/);assert.deepEqual(explorer.objects,{});
explorer.player={...explorer.player,...clueSpots.get(track.id)};explorer.player.heroProfile={attributes:{PER:6}};
assert.match(useObject(explorer,{...track,description:"fałszywa treść"},"inspect"),/Ślady prowadzą/);let evidence=observationFor(explorer,track.id);assert.equal(evidence.detail,null);assert.deepEqual(evidence.firstSeen,{day:1,hour:10,minute:12});
const first=JSON.stringify(explorer.objects);explorer.clock.minute=13;useObject(explorer,track,"inspect");assert.equal(JSON.stringify(explorer.objects),first);
explorer.player.heroProfile={attributes:{PER:12}};useObject(explorer,track,"inspect");evidence=observationFor(explorer,track.id);assert.ok(evidence.detail);assert.equal(evidence.firstSeen.minute,12);assert.equal(evidence.detailSeen.minute,13);
explorer.player.heroProfile=makeProfile("wanderer");const savedExplorer=loadGame(JSON.stringify(serializeGame(explorer)));assert.ok(savedExplorer);assert.deepEqual(observationFor(savedExplorer,track.id),evidence);assert.equal(discoveredObservations(savedExplorer).length,1);
for(const [id,p] of clueSpots){savedExplorer.player={...savedExplorer.player,...p};const o=nearbyObjects(p).find(o=>o.id===id);assert.ok(useObject(savedExplorer,o,o.type==="corpse"?"open":"inspect"));assert.ok(observationFor(savedExplorer,id));}
assert.equal(discoveredObservations(savedExplorer).length,16);assert.equal(savedExplorer.inventory.length,0);assert.equal(discoveredObservations({objects:{}}).length,0);
const previous={player:clueSpots.get(track.id),objects:{[track.id]:{inspected:true}}};assert.equal(observationFor(previous,track.id),null);useObject(previous,track,"inspect");assert.ok(observationFor(previous,track.id));
assert.match(useObject(previous,track,"open"),/nie jest pojemnik/);
console.log("001D interactions: 16 reachable sources, routine clues, PER details, no remote access, timestamp/save/isolation");

 // QUEST-001A: real observations, alternative order, save persistence, no XP or duplicate reward.
const {QUESTS}=await import("../story/quest-catalog.js");
const {validateQuestCatalog,questConditionMet,updateQuests,questPresentation,changeQuestStatus,normalizeQuests}=await import("../systems/quests.js");
assert.ok(validateQuestCatalog(QUESTS));assert.equal(validateQuestCatalog([QUESTS[0],QUESTS[0]]),false);
const questId=QUESTS[0].id,questExplorer={player:{...v.bundle.spawn,heroProfile:makeProfile("wanderer")},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},dialogueMemory:{},quests:{}};
assert.deepEqual(updateQuests(questExplorer,QUESTS),[]);assert.deepEqual(questExplorer.quests,{});
const examine=(id,target=questExplorer)=>{const full="prologue_001.obj."+id;target.player={...target.player,...clueSpots.get(full)};const o=nearbyObjects(target.player).find(o=>o.id===full);useObject(target,o,"inspect");return updateQuests(target,QUESTS);};
assert.ok(examine("tracks2").some(e=>e.type==="discovered"));assert.equal(questExplorer.quests[questId].status,"in_progress");assert.ok(questExplorer.quests[questId].goals.tracks.done);assert.equal(questExplorer.quests[questId].goals.wreck,undefined);
assert.deepEqual(updateQuests(questExplorer,QUESTS),[]);assert.equal(questPresentation(questExplorer,QUESTS)[0].goals.filter(g=>g.role==="required"&&g.done).length,1);
const persistedQuest=loadGame(JSON.stringify(serializeGame(questExplorer)));assert.ok(persistedQuest);assert.deepEqual(persistedQuest.quests,questExplorer.quests);
assert.ok(examine("wreck2",persistedQuest).some(e=>e.type==="success"));assert.equal(persistedQuest.quests[questId].status,"success");assert.deepEqual(persistedQuest.inventory,[]);assert.deepEqual(updateQuests(persistedQuest,QUESTS),[]);
assert.equal(changeQuestStatus(persistedQuest,QUESTS[0],"accept"),false);
const otherQuest={...questExplorer,objects:{},quests:{},inventory:[]};assert.deepEqual(updateQuests(otherQuest,QUESTS),[]);
assert.ok(examine("wreck1",otherQuest).some(e=>e.type==="discovered"));assert.ok(examine("tracks3",otherQuest).some(e=>e.type==="success"));
const demo={id:"test.branch",title:"test",category:"personal",difficulty:2,dependencies:[],discover:{kind:"location",map:"prologue_001"},autoAccept:false,goals:[{id:"item",type:"find",label:"item",role:"alternative",group:"path",condition:{kind:"item",itemId:"bread",quantity:2},live:true},{id:"dialogue",type:"talk",label:"dialogue",role:"alternative",group:"path",condition:{kind:"dialogue",actor:"actor",choice:"hello:name"}},{id:"hidden",type:"discover",label:"hidden",role:"hidden",condition:{kind:"observation",id:"missing"}},{id:"required",type:"visit",role:"required",label:"visit",condition:{kind:"location",map:"prologue_001",x:81,y:85}}]};
assert.ok(validateQuestCatalog([demo]));const fake={player:{map:"prologue_001",floor:0,x:80,y:85},clock:{day:1,hour:9,minute:0},inventory:[],dialogueMemory:{},quests:{}};
updateQuests(fake,[demo]);assert.equal(fake.quests[demo.id].status,"discovered");assert.ok(changeQuestStatus(fake,demo,"accept"));assert.ok(changeQuestStatus(fake,demo,"suspend"));fake.inventory=[{itemId:"bread",quantity:2}];updateQuests(fake,[demo]);assert.equal(fake.quests[demo.id].goals.item,undefined);
assert.ok(changeQuestStatus(fake,demo,"resume"));updateQuests(fake,[demo]);assert.ok(fake.quests[demo.id].goals.item.done);fake.inventory=[];fake.player.x=81;updateQuests(fake,[demo]);assert.equal(fake.quests[demo.id].goals.item,undefined);assert.equal(fake.quests[demo.id].status,"in_progress");
fake.dialogueMemory={actor:{choices:{"hello:name":1}}};assert.ok(questConditionMet(demo.goals[1].condition,fake));updateQuests(fake,[demo]);assert.equal(fake.quests[demo.id].status,"success");assert.ok(!questPresentation(fake,[demo])[0].goals.some(g=>g.id==="hidden"));
assert.deepEqual(normalizeQuests(null),{});assert.deepEqual(normalizeQuests(fake.quests),fake.quests);
console.log("QUEST-001A: catalog, actual MFS observations, order-independent goals, live inventory, dialogue, alternatives, suspend/resume and persistence");

 // QUEST-001B: read-only projection, tracking and actual heard source, campaign persistence.
const {journalView,normalizeJournal,recordHeard,setTrackedQuest,trackedQuest}=await import("../systems/journal.js");
const journalState=loadGame(JSON.stringify(serializeGame(questExplorer)));assert.ok(journalState);
assert.equal(journalView(journalState,QUESTS).tasks.length,1);assert.ok(journalView(journalState,QUESTS).knowledge.some(k=>k.sourceId.endsWith(".tracks2")));assert.ok(!journalView(journalState,QUESTS).knowledge.some(k=>k.sourceId.endsWith(".wreck1")));
assert.equal(recordHeard(journalState,"prologue_001.obj.jason","name","Jason Woolf. Podróżuję przez Minarol."),false);
journalState.dialogueMemory={"prologue_001.obj.jason":{visits:1,lastDay:1,choices:{"hello:name":1}}};
assert.equal(journalView(journalState,QUESTS).contacts.length,1);assert.ok(!journalView(journalState,QUESTS).knowledge.some(k=>k.kind==="dialogue"));
assert.ok(recordHeard(journalState,"prologue_001.obj.jason","name","Jason Woolf. Podróżuję przez Minarol."));assert.equal(recordHeard(journalState,"prologue_001.obj.jason","name","repeat"),false);
assert.ok(journalView(journalState,QUESTS).knowledge.some(k=>k.kind==="dialogue"&&k.reliability.includes("niezweryfikowana")));
assert.ok(setTrackedQuest(journalState,QUESTS,questId));assert.equal(trackedQuest(journalState,QUESTS).id,questId);assert.equal(setTrackedQuest(journalState,QUESTS,"unknown"),false);
const journalAgain=loadGame(JSON.stringify(serializeGame(journalState)));assert.deepEqual(journalAgain.journal,journalState.journal);assert.equal(journalView(journalAgain,QUESTS).tracked,questId);
examine("wreck1",journalAgain);assert.equal(trackedQuest(journalAgain,QUESTS),null);assert.ok(journalView(journalAgain,QUESTS).events.some(e=>e.text==="Zakończono: Ślady zasadzki"));
assert.deepEqual(journalView({objects:{},quests:{},dialogueMemory:{}},QUESTS),{tasks:[],knowledge:[],contacts:[],events:[],tracked:null});
assert.deepEqual(normalizeJournal(null),{tracked:null,statements:{}});console.log("QUEST-001B: actual observed/heard entries, sources, date, isolation, tracking and persistence");

 // PARTY/COMBAT pilot on actual MFS terrain and save schema.
const {JASON,SCOUT,normalizeEncounter,recruitJason,partyLimit,partyOrder,actorMarker,combatView,playerCombatAction,stepEncounter,encounterSecond,meleeDamage}=await import("../systems/party-combat.js");
const partyTest={player:{...v.bundle.spawn,heroProfile:makeProfile("soldier")},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},encounter:normalizeEncounter()};
const {recruitJasonAtAwakening}=await import("../systems/party-combat.js");
const firstParty=structuredClone(partyTest);assert.equal(recruitJasonAtAwakening(firstParty,s),false);
firstParty.player.prologue={id:"prl-caravan-v1",intro:"complete",awakening:"pending"};
assert.equal(recruitJason(firstParty,s),false);assert.ok(recruitJasonAtAwakening(firstParty,s));assert.ok(recruitJasonAtAwakening(firstParty,s));assert.deepEqual(firstParty.encounter.members,[JASON]);
firstParty.player.prologue.awakening="complete";assert.equal(recruitJasonAtAwakening(firstParty,s),false);
assert.equal(recruitJason(partyTest,s),false);partyTest.player.y=83;assert.ok(recruitJason(partyTest,s));assert.equal(recruitJason(partyTest,s),false);assert.equal(partyTest.encounter.members.length,1);assert.equal(partyLimit({heroProfile:{attributes:{LDR:14}}}),4);
partyTest.player.y=85;for(let i=0;i<16;i++)stepEncounter(partyTest,s);const j=partyTest.encounter.actors[JASON];assert.equal(Math.abs(j.x-partyTest.player.x)+Math.abs(j.y-partyTest.player.y),2);assert.equal(s.blocked(j.x,j.y),false);assert.ok(partyOrder(partyTest,JASON,"hold"));const held={x:j.x,y:j.y};partyTest.player.y=86;for(let i=0;i<8;i++)stepEncounter(partyTest,s);assert.deepEqual({x:j.x,y:j.y},held);
assert.equal(actorMarker(partyTest,objects.find(o=>o.id===JASON)).geometry.x,j.x);assert.equal(meleeDamage({base:16,str:10,skill:0,armor:0}),12);
const scoutTest={player:{map:s.id,floor:0,x:36,y:46,heroProfile:makeProfile("soldier")},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},encounter:normalizeEncounter()};
const adj=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:36+dx,y:46+dy})).find(p=>!s.blocked(p.x,p.y));assert.ok(adj);Object.assign(scoutTest.player,adj);
stepEncounter(scoutTest,s);assert.ok(combatView(scoutTest).active);const hp=scoutTest.encounter.actors[SCOUT].vitals.hp,energy=scoutTest.player.vitals.energy;assert.ok(playerCombatAction(scoutTest,"light").ok);assert.ok(scoutTest.encounter.actors[SCOUT].vitals.hp<hp);assert.equal(scoutTest.player.vitals.energy,energy-5);assert.equal(playerCombatAction(scoutTest,"light").ok,false);
scoutTest.paused=true;assert.equal(playerCombatAction(scoutTest,"heavy").ok,false);const freeze=JSON.stringify(scoutTest.encounter);stepEncounter(scoutTest,s);assert.equal(JSON.stringify(scoutTest.encounter),freeze);scoutTest.paused=false;
assert.equal(encounterSecond(scoutTest),0);assert.equal(scoutTest.encounter.clockSeconds,1);
const persistedFight=loadGame(JSON.stringify(serializeGame(scoutTest)));assert.ok(persistedFight);assert.deepEqual(persistedFight.encounter,normalizeEncounter(scoutTest.encounter));persistedFight.encounter.actors[SCOUT].vitals.hp=1;persistedFight.encounter.playerCooldown=0;assert.ok(playerCombatAction(persistedFight,"light").ok);assert.equal(persistedFight.encounter.actors[SCOUT].vitals.hp,0);assert.equal(combatView(persistedFight).active,false);for(let i=0;i<8;i++)stepEncounter(persistedFight,s);assert.equal(persistedFight.encounter.actors[SCOUT].vitals.hp,0);assert.equal(playerCombatAction(persistedFight,"light").ok,false);
assert.deepEqual(normalizeEncounter(null).members,[]);console.log("PARTY/COMBAT: real MFS recruitment/follow/hold, melee formula/energy/cooldown, pause, persistence, no respawn");

 // COMBAT-001B: fixed-tick windup, M08 costs, block/parry/counter/dodge, save/resume.
const {normalizeInventory:combatInventory}=await import("../systems/inventory.js");
function defensiveFixture(weapon=true){
 const inventory=weapon?combatInventory([{itemId:"sword",quantity:1}]):[];
 const state={player:{map:s.id,floor:0,...adj,heroProfile:makeProfile("soldier")},clock:{day:1,hour:8,minute:0},inventory,equipment:weapon?{mainHand:inventory[0].uid}:{},objects:{},encounter:normalizeEncounter()};
 state.encounter.rng=123456789;stepEncounter(state,s);assert.equal(combatView(state).pending.target,"player");assert.equal(combatView(state).pending.ticks,4);return state;
}
const parryFight=defensiveFixture(),parryHp=parryFight.player.vitals?.hp??combatView(parryFight).player.hp,parryEnergy=combatView(parryFight).player.energy;
assert.ok(playerCombatAction(parryFight,"parry").ok);assert.equal(parryFight.player.vitals.energy,parryEnergy-8);assert.equal(playerCombatAction(parryFight,"parry").ok,false);
const savedParry=loadGame(JSON.stringify(serializeGame(parryFight)));assert.ok(savedParry);assert.equal(savedParry.encounter.guard,"parry");assert.equal(savedParry.encounter.pending.ticks,4);
for(let n=0;n<4;n++)stepEncounter(savedParry,s);assert.equal(savedParry.player.vitals.hp,parryHp);assert.equal(savedParry.encounter.counterTicks,8);
const cEnergy=savedParry.player.vitals.energy,hit=playerCombatAction(savedParry,"counter");assert.ok(hit.ok);assert.equal(savedParry.player.vitals.energy,cEnergy-8);assert.equal(savedParry.encounter.counterTicks,0);
assert.equal(meleeDamage({base:16,str:10,skill:0,counter:true}),15);
const plainFight=defensiveFixture(false),plainHp=combatView(plainFight).player.hp;assert.equal(playerCombatAction(plainFight,"parry").ok,false);
for(let n=0;n<4;n++)stepEncounter(plainFight,s);assert.ok(plainFight.player.vitals.hp<plainHp);
const blockFight=defensiveFixture(),blockHp=combatView(blockFight).player.hp;assert.ok(playerCombatAction(blockFight,"block").ok);
for(let n=0;n<4;n++)stepEncounter(blockFight,s);assert.ok(blockFight.player.vitals.hp<blockHp);assert.ok(blockFight.player.vitals.hp>plainFight.player.vitals.hp);
const dodgeFight=defensiveFixture(),dodgeHp=combatView(dodgeFight).player.hp,dodgeEnergy=combatView(dodgeFight).player.energy,oldPos={x:dodgeFight.player.x,y:dodgeFight.player.y};
const dodgeResult=playerCombatAction(dodgeFight,"dodge",s);assert.ok(dodgeResult.ok&&dodgeResult.moved);assert.equal(dodgeFight.player.vitals.energy,dodgeEnergy-10);assert.equal(Math.abs(dodgeFight.player.x-oldPos.x)+Math.abs(dodgeFight.player.y-oldPos.y),1);assert.equal(s.blocked(dodgeFight.player.x,dodgeFight.player.y),false);
for(let n=0;n<4;n++)stepEncounter(dodgeFight,s);assert.equal(dodgeFight.player.vitals.hp,dodgeHp);assert.ok(dodgeFight.encounter.log.some(l=>l.includes("skuteczny unik")));
const noEnergy=defensiveFixture();noEnergy.player.vitals=combatView(noEnergy).player;noEnergy.player.vitals.energy=7;assert.equal(playerCombatAction(noEnergy,"parry").ok,false);assert.equal(noEnergy.encounter.guard,null);
const pausedIntent=defensiveFixture();pausedIntent.paused=true;for(let n=0;n<6;n++)stepEncounter(pausedIntent,s);assert.equal(pausedIntent.encounter.pending.ticks,4);assert.equal(playerCombatAction(pausedIntent,"dodge",s).ok,false);
console.log("COMBAT-001B: windup, parry, counter +25%, dodge collision/energy, block, pause and save");

 // PARTY-001B: player priority, legal sidestep, narrow-corridor swap, hold preserved, interpolation.
const {yieldCompanion,actorBlocks}=await import("../systems/party-combat.js");
const {createActorMotion}=await import("../engine/actor-motion.js");
const yielding={player:{map:s.id,floor:0,x:81,y:85},encounter:normalizeEncounter(partyTest.encounter)};
const ally=yielding.encounter.actors[JASON];Object.assign(ally,{x:82,y:85,order:"hold",cooldown:0});
assert.equal(s.blocked(81,85),false);assert.equal(s.blocked(82,85),false);assert.ok(actorBlocks(yielding,82,85));assert.ok(yieldCompanion(yielding,s,82,85));assert.equal(actorBlocks(yielding,82,85),false);assert.equal(s.blocked(ally.x,ally.y),false);assert.equal(ally.order,"hold");assert.equal(Math.abs(ally.x-82)+Math.abs(ally.y-85),1);
const corridor={id:s.id,width:96,height:96,blocked:(x,y)=>y!==85||x<81||x>82};Object.assign(ally,{x:82,y:85});assert.ok(yieldCompanion(yielding,corridor,82,85));assert.deepEqual({x:ally.x,y:ally.y},{x:81,y:85});assert.equal(ally.order,"hold");
Object.assign(ally,{x:82,y:85});const beforeYield=JSON.stringify(ally);assert.equal(yieldCompanion(yielding,s,83,85),false);assert.equal(JSON.stringify(ally),beforeYield);
const hostileState=structuredClone(scoutTest);assert.equal(yieldCompanion(hostileState,s,36,46),false);assert.ok(actorBlocks(hostileState,36,46));
const motion=createActorMotion({duration:200}),movingActor={id:JASON,map:s.id,floor:0,x:81,y:85};assert.deepEqual(motion.update(movingActor,0),{x:81,y:85,moving:false});movingActor.x=82;assert.deepEqual(motion.update(movingActor,10),{x:81,y:85,moving:true});assert.deepEqual(motion.update(movingActor,110),{x:81.5,y:85,moving:true});movingActor.x=83;assert.deepEqual(motion.update(movingActor,110),{x:81.5,y:85,moving:true});assert.deepEqual(motion.update(movingActor,310),{x:83,y:85,moving:false});motion.reset();assert.deepEqual(motion.update(movingActor,320),{x:83,y:85,moving:false});
console.log("PARTY-001B: legal player-priority sidestep/corridor swap, hostile collision, hold preserved, continuous interpolation");

 // MOVEMENT-001: eight sectors, dead-zone hysteresis, normalized diagonal duration, corner rules.
const {MOVE_VECTORS,joystickDirection,localStepDuration,diagonalClear,stepProgress}=await import("../engine/movement.js");
for(const [dir,[dx,dy]] of Object.entries(MOVE_VECTORS))assert.equal(joystickDirection(dx*40,dy*40),dir);
assert.equal(joystickDirection(15,0),null);assert.equal(joystickDirection(15,0,"right"),"right");assert.equal(joystickDirection(10,0,"right"),null);assert.equal(joystickDirection(40,18,"right"),"right");assert.equal(joystickDirection(40,40,"right"),"downRight");
assert.equal(localStepDuration(1,0,1),250);assert.equal(localStepDuration(1,1,1),354);assert.equal(localStepDuration(1,1,.5),708);assert.equal(stepProgress(100,125,162.5),.5);assert.equal(stepProgress(100,125,500),1);
assert.ok(diagonalClear(1,1,1,1,()=>true));assert.ok(!diagonalClear(1,1,1,1,(x,y)=>!(x===2&&y===1)));assert.ok(!diagonalClear(1,1,1,1,(x,y)=>!(x===1&&y===2)));assert.ok(!diagonalClear(1,1,1,1,(x,y)=>!(x===2&&y===2)));
const diagonalAlly={player:{map:s.id,floor:0,x:81,y:85},encounter:normalizeEncounter(partyTest.encounter)};const dj=diagonalAlly.encounter.actors[JASON];Object.assign(dj,{x:82,y:84,order:"hold"});const openScene={id:s.id,width:96,height:96,blocked:()=>false};assert.ok(yieldCompanion(diagonalAlly,openScene,82,84));assert.equal(Math.max(Math.abs(dj.x-82),Math.abs(dj.y-84)),1); // diagonal sidestep is one legal grid step
assert.equal(dj.order,"hold");
const diagonalMotion=createActorMotion({duration:200}),da={id:JASON,map:s.id,floor:0,x:81,y:85};diagonalMotion.update(da,0);Object.assign(da,{x:82,y:84});diagonalMotion.update(da,10);assert.deepEqual(diagonalMotion.update(da,110),{x:81.5,y:84.5,moving:true});
assert.ok(diagonalClear(81,85,1,1,(x,y)=>!s.blocked(x,y)),"Joystick browser fixture must be an open square");
console.log("MOVEMENT-001: joystick sectors/hysteresis, equal geometric pace, corner blocking, diagonal companion yield");

 // PATH-001: deterministic weighted routes plus actual MFS prologue.
const {findRoute:findLocalRoute,searchLocalRoute,routeTerrainCost,localDiagonalClear}=await import("../engine/pathfinding.js");
const gridStart={x:0,y:1,z:0},gridGoals=[{x:12,y:1,z:0}],gridPass=(x,y)=>x>=0&&x<=12&&y>=0&&y<=4;
const gridStep=(cur,x,y,dx,dy)=>diagonalClear(cur.x,cur.y,dx,dy,gridPass)?{z:0}:null;
const roadGrid=(x,y)=>routeTerrainCost(y===0?"road":"forest-floor");
const preferred=searchLocalRoute(gridStart,gridGoals,{passable:gridPass,step:gridStep,cost:roadGrid}),shortest=searchLocalRoute(gridStart,gridGoals,{passable:gridPass,step:gridStep});
assert.ok(preferred.path.filter(q=>q.y===0).length>=8);assert.ok(shortest.path.every(q=>q.y===1));assert.ok(preferred.cost<12*routeTerrainCost("forest-floor"));
const distantRoad=(x,y)=>routeTerrainCost(y===4?"road":"meadow");
const localShort=searchLocalRoute({x:0,y:0,z:0},[{x:2,y:0,z:0}],{passable:gridPass,step:gridStep,cost:distantRoad});assert.deepEqual(localShort.path.map(q=>[q.x,q.y]),[[1,0],[2,0]]);
const blockedGrid=(x,y)=>x>=0&&y>=0&&x<3&&y<3&&!(x===1&&y===0);
const blockedDiagonal=searchLocalRoute({x:0,y:0,z:0},[{x:1,y:1,z:0}],{passable:blockedGrid,step:(cur,x,y,dx,dy)=>diagonalClear(cur.x,cur.y,dx,dy,blockedGrid)?{z:0}:null});
assert.deepEqual(blockedDiagonal.path.map(q=>[q.x,q.y]),[[0,1],[1,1]]);
const navStart={...v.bundle.spawn,z:s.elevation[85*s.width+81]};
const campDiagonal=findLocalRoute(navStart,{x:82,y:86});assert.deepEqual(campDiagonal.path.map(q=>[q.x,q.y]),[[82,86]]);
assert.equal(findLocalRoute(navStart,{x:82,y:86},{},{},{extraBlocked:(x,y)=>x===82&&y===86}).path.length,0);
const prologueRoute=findLocalRoute(navStart,{x:50,y:58});assert.ok(prologueRoute.path.length>0,prologueRoute.reason);let navPrevious=navStart;
for(const q of prologueRoute.path){const dx=q.x-navPrevious.x,dy=q.y-navPrevious.y;assert.ok(Math.max(Math.abs(dx),Math.abs(dy))===1);assert.equal(s.blocked(q.x,q.y),false);assert.ok(localDiagonalClear(navPrevious,dx,dy));navPrevious={...navPrevious,...q};}
assert.ok(prologueRoute.path.some(q=>s.tile(q.x,q.y)==="road"));assert.ok(prologueRoute.expanded<=s.width*s.height*2);
console.log("PATH-001: weighted road preference, short offroad access, safe diagonals, real MFS route and hostile avoidance",prologueRoute.path.length,prologueRoute.expanded);

 // COMBAT-001D: structured events, finite animation, bounded transient feedback.
const {createCombatFeedback}=await import("../engine/combat-feedback.js");
const {frameIndex:combatFrameIndex}=await import("../engine/character-artwork.js");
const effectFight=defensiveFixture(),beforeEffect=effectFight.encounter.actors[SCOUT].vitals.hp;
const effectAttack=playerCombatAction(effectFight,"light");assert.ok(effectAttack.ok);
assert.equal(effectAttack.feedback[0].kind,"attack");assert.equal(effectAttack.feedback[0].actor,"player");assert.equal(effectAttack.feedback[1].target,SCOUT);assert.equal(effectAttack.feedback[1].amount,Math.round((beforeEffect-effectFight.encounter.actors[SCOUT].vitals.hp)*100)/100);
const fx=createCombatFeedback();fx.add(effectAttack.feedback,100);assert.equal(fx.sample("player",100).pose,"combat");assert.ok(fx.sample(SCOUT,150).impact>0);assert.equal(fx.floating(150).length,1);assert.equal(fx.sample("player",700).pose,null);assert.equal(fx.active(1000),false);
const lastHit=defensiveFixture();lastHit.encounter.actors[SCOUT].vitals.hp=1;const lethal=playerCombatAction(lastHit,"light");assert.equal(lethal.feedback.find(e=>e.kind==="hit").amount,1);assert.ok(lethal.feedback.some(e=>e.kind==="defeat"&&e.target===SCOUT));fx.add(lethal.feedback,1100);assert.equal(fx.sample(SCOUT,1100,true).fall,0);assert.equal(fx.sample(SCOUT,1550,true).fall,1);fx.reset();assert.equal(fx.active(1550),false);
assert.equal(combatFrameIndex({frames:6,fps:10,loop:false},850),5);assert.equal(combatFrameIndex({frames:6,fps:10,loop:true},850),2);
const enemyEffects=defensiveFixture();let received=[];for(let i=0;i<4;i++)received.push(...stepEncounter(enemyEffects,s).feedback);assert.ok(received.some(e=>e.kind==="attack"&&e.actor===SCOUT));assert.ok(received.some(e=>e.kind==="hit"&&e.target==="player"));
console.log("COMBAT-001D: real HP deltas, structured enemy/player events, non-loop clip, transient feedback and defeat");

 // COMBAT-001E: actual inventory of the defeated actor, no duplicate storage.
{
 const {SCOUT_CORPSE_ID,interactionActorMarker}=await import("../systems/interactions.js");
 const lootFight=defensiveFixture(),scoutActor=lootFight.encounter.actors[SCOUT],scoutSword=scoutActor.inventory[0];
 assert.ok(!nearbyObjects(lootFight.player,lootFight).some(o=>o.id===SCOUT_CORPSE_ID));
 scoutActor.vitals.hp=1;assert.ok(playerCombatAction(lootFight,"light").ok);
 const body=nearbyObjects(lootFight.player,lootFight).find(o=>o.id===SCOUT_CORPSE_ID);assert.ok(body);assert.deepEqual(containerItems(lootFight,body),[]);
 assert.equal(transferObjectItem(lootFight,body,"take",scoutSword.uid,1).ok,false);
 useObject(lootFight,body,"open");assert.equal(containerItems(lootFight,body),scoutActor.inventory);assert.equal(scoutSword.itemId,"sword");
 const totalSwords=lootFight.inventory.filter(r=>r.itemId==="sword").reduce((n,r)=>n+r.quantity,0);
 assert.ok(transferObjectItem(lootFight,body,"take",scoutSword.uid,1).ok);assert.equal(scoutActor.inventory.length,0);assert.deepEqual(scoutActor.equipment,{});assert.equal(lootFight.inventory.filter(r=>r.itemId==="sword").reduce((n,r)=>n+r.quantity,0),totalSwords+1);
 const seized=lootFight.inventory.find(r=>r.origin===SCOUT);assert.equal(seized.condition,scoutSword.condition);assert.equal(seized.quality,scoutSword.quality);assert.equal(seized.owner,"gracz");
 assert.equal(transferObjectItem(lootFight,body,"take",scoutSword.uid,1).ok,false);assert.equal(transferObjectItem(lootFight,body,"put",seized.uid,1).ok,false);
 useObject(lootFight,body,"open");useObject(lootFight,body,"open");assert.deepEqual(containerItems(lootFight,body),[]);
 const loadedLoot=loadGame(JSON.stringify(serializeGame(lootFight)));assert.ok(loadedLoot);const loadedBody=nearbyObjects(loadedLoot.player,loadedLoot).find(o=>o.id===SCOUT_CORPSE_ID);assert.ok(loadedBody);assert.deepEqual(containerItems(loadedLoot,loadedBody),[]);assert.deepEqual(loadedLoot.encounter.actors[SCOUT].inventory,[]);assert.equal(loadedLoot.encounter.actors[SCOUT].vitals.hp,0);
 Object.assign(loadedLoot.player,{x:81,y:85});assert.equal(transferObjectItem(loadedLoot,loadedBody,"take",scoutSword.uid,1).ok,false);assert.ok(!nearbyObjects(loadedLoot.player,loadedLoot).some(o=>o.id===SCOUT_CORPSE_ID));
 const marker=objects.find(o=>o.id===JASON);assert.ok(marker);assert.equal(interactionActorMarker(partyTest,marker),null);assert.equal(interactionActorMarker(partyTest,marker,true).geometry.x,partyTest.encounter.actors[JASON].x);assert.equal(interactionActorMarker({encounter:normalizeEncounter()},marker),marker);
}
console.log("COMBAT-001E: inventory conservation, corpse access/persistence, no regeneration; recruited Jason excluded from automatic dialogue");

{
 const {transferCompanionItem,equipCompanionItem,unequipCompanionItem,consumeForCompanion,companionInventoryView}=await import("../systems/party-combat.js");
 const party=structuredClone(partyTest),a=party.encounter.actors[JASON];Object.assign(party.player,{x:a.x,y:a.y+1});party.encounter.active=false;
 party.inventory=combatInventory([{itemId:"bread",quantity:3,owner:"gracz",origin:"test",legal:"legal"},{itemId:"bandage",quantity:2},{itemId:"sword",quantity:1,condition:73,quality:"good"}]);party.equipment={};
 const bread=party.inventory.find(r=>r.itemId==="bread"),bandage=party.inventory.find(r=>r.itemId==="bandage"),weapon=party.inventory.find(r=>r.itemId==="sword");assert.ok(companionInventoryView(party));
 assert.equal(transferCompanionItem(party,JASON,"give",bread.uid,4).ok,false);assert.ok(transferCompanionItem(party,JASON,"give",bread.uid,2).ok);assert.equal(bread.quantity,1);
 const food=a.inventory.find(r=>r.itemId==="bread");assert.equal(food.quantity,2);assert.equal(food.origin,"test");a.vitals.satiety=60;assert.ok(consumeForCompanion(party,JASON,"companion",food.uid).ok);assert.equal(a.vitals.satiety,75);assert.equal(food.quantity,1);
 a.vitals.hp=70;assert.ok(consumeForCompanion(party,JASON,"player",bandage.uid).ok);assert.equal(a.vitals.hp,80);assert.equal(bandage.quantity,1);
 assert.ok(transferCompanionItem(party,JASON,"give",weapon.uid,1).ok);const better=a.inventory.find(r=>r.itemId==="sword"&&r.condition===73);assert.ok(better);assert.equal(better.quality,"good");assert.ok(equipCompanionItem(party,JASON,better.uid,"mainHand").ok);assert.equal(a.equipment.mainHand,better.uid);assert.equal(transferCompanionItem(party,JASON,"take",better.uid,1).ok,false);assert.ok(unequipCompanionItem(party,JASON,"mainHand").ok);assert.ok(transferCompanionItem(party,JASON,"take",better.uid,1).ok);
 assert.ok(party.inventory.some(r=>r.itemId==="sword"&&r.condition===73&&r.quality==="good"));
 const saved=loadGame(JSON.stringify(serializeGame(party)));assert.ok(saved);assert.equal(saved.encounter.actors[JASON].vitals.hp,80);assert.equal(saved.encounter.actors[JASON].inventory.find(r=>r.itemId==="bread").quantity,1);
 Object.assign(party.player,{x:10,y:10});assert.equal(transferCompanionItem(party,JASON,"give",bread.uid,1).ok,false);Object.assign(party.player,{x:a.x,y:a.y+1});a.vitals.hp=0;assert.equal(consumeForCompanion(party,JASON,"player",bandage.uid).ok,false);
}
console.log("PARTY-001C: conserved transfer, equipment, consumables, proximity and save");

{
 const {WEAPON_PROFILES,rearAttack,criticalChance,nextCombatRoll,scoutHeavy}=await import("../systems/combat-rules.js");
 assert.equal(meleeDamage({base:16,rear:true}),15);
 assert.equal(meleeDamage({base:16,critical:true}),18);
 assert.equal(meleeDamage({base:16,rear:true,critical:true,counter:true}),28.13);
 assert.ok(rearAttack({x:1,y:2},{x:1,y:1},"north"));assert.ok(!rearAttack({x:1,y:0},{x:1,y:1},"north"));assert.ok(!rearAttack({x:2,y:1},{x:1,y:1},"north"));
 assert.equal(criticalChance(10,0),.05);assert.ok(criticalChance(20,50)>.05);assert.ok(criticalChance(100,1000)<=.20);
 const rng={rng:123456789};nextCombatRoll(rng);const copy={...rng};assert.equal(nextCombatRoll(rng),nextCombatRoll(copy));assert.equal(rng.rng,copy.rng);
 const fight=defensiveFixture(),row=fight.inventory[0];row.condition=1;fight.encounter.rng=1;
 const strike=playerCombatAction(fight,"light");assert.ok(strike.ok&&strike.critical);assert.equal(row.condition,0);assert.equal(fight.equipment.mainHand,undefined);assert.ok(fight.inventory.includes(row));assert.ok(strike.feedback.some(e=>e.kind==="hit"&&e.critical));
 const save=loadGame(JSON.stringify(serializeGame(fight)));assert.equal(save.encounter.rng,fight.encounter.rng);assert.equal(save.encounter.playerFacing,fight.encounter.playerFacing);assert.equal(save.inventory[0].condition,0);
 const heavy=defensiveFixture();heavy.inventory=combatInventory([{itemId:"greatsword",quantity:1}]);heavy.equipment={mainHand:heavy.inventory[0].uid,offHand:heavy.inventory[0].uid};assert.ok(playerCombatAction(heavy,"heavy").ok);assert.equal(heavy.encounter.playerCooldown,WEAPON_PROFILES.greatsword.heavyTicks);assert.equal(heavy.inventory[0].condition,98);
 const directional=defensiveFixture(),front=structuredClone(directional),foe=directional.encounter.actors[SCOUT];const deltaX=directional.player.x-foe.x,deltaY=directional.player.y-foe.y;foe.direction=deltaX===1?"west":deltaX===-1?"east":deltaY===1?"north":"south";front.encounter.actors[SCOUT].direction={north:"south",south:"north",east:"west",west:"east"}[foe.direction];const rearHit=playerCombatAction(directional,"light"),frontHit=playerCombatAction(front,"light");assert.ok(rearHit.rear&&!frontHit.rear);assert.ok(Math.abs(rearHit.damage-frontHit.damage*1.25)<.02);
 const guarded=defensiveFixture();guarded.encounter.pending=null;guarded.encounter.blocking=true;guarded.encounter.actors[SCOUT].cooldown=0;stepEncounter(guarded,s);assert.ok(guarded.encounter.pending.heavy);assert.equal(guarded.encounter.pending.ticks,6);
 assert.equal(scoutHeavy({strikes:2,energy:11,guarded:true,healthRatio:.1}),false);
 const shielded=defensiveFixture();shielded.inventory.push(...combatInventory([{itemId:"shield",quantity:1}]).map(r=>({...r,uid:"item.99"})));shielded.equipment.offHand="item.99";assert.ok(playerCombatAction(shielded,"block").ok);for(let n=0;n<4;n++)stepEncounter(shielded,s);assert.equal(shielded.inventory.find(r=>r.itemId==="shield").condition,99);
}
console.log("COMBAT-001F: rear/critical multipliers, deterministic saved rolls, breakage, weapon tempo, guarded AI");

{
 const {traceShot,arrowCount,shotChance}=await import("../systems/ranged-combat.js");
 const {groundItems,pickupItem}=await import("../systems/world-items.js");
 const empty={id:s.id,width:96,height:96,blocked:()=>false};
 const testBow=()=>{const a=defensiveFixture();a.encounter.pending=null;const foe=a.encounter.actors[SCOUT];Object.assign(a.player,{x:foe.x+4,y:foe.y});a.inventory=combatInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:3,origin:"bow.test",owner:"gracz"}]);a.equipment={mainHand:a.inventory[0].uid,offHand:a.inventory[0].uid};a.encounter.rng=2;return a;};
 const archer=testBow(),foe=archer.encounter.actors[SCOUT],hp=foe.vitals.hp,en=archer.player.vitals.energy;assert.ok(combatView(archer,empty).ranged);
 const shot=playerCombatAction(archer,"light",empty);assert.ok(shot.ok&&shot.damage>0);assert.equal(arrowCount(archer.inventory),2);assert.equal(archer.player.vitals.energy,en-5);assert.ok(foe.vitals.hp<hp);assert.equal(archer.inventory[0].condition,99);assert.ok(shot.feedback.some(e=>e.kind==="projectile"));
 const wall=testBow(),wallFoe=wall.encounter.actors[SCOUT],wallHp=wallFoe.vitals.hp,blockedScene={...empty,blocked:(x,y)=>x===wallFoe.x+2&&y===wallFoe.y};const blockedShot=playerCombatAction(wall,"light",blockedScene);assert.ok(blockedShot.ok);assert.equal(blockedShot.damage,0);assert.equal(wallFoe.vitals.hp,wallHp);assert.equal(arrowCount(wall.inventory),2);
 const landing={map:s.id,floor:0,x:wallFoe.x+3,y:wallFoe.y};const recovered=groundItems(wall,landing);assert.equal(recovered.reduce((n,r)=>n+r.quantity,0),1);assert.equal(recovered[0].origin,"bow.test");
 const reloaded=loadGame(JSON.stringify(serializeGame(wall)));assert.equal(arrowCount(reloaded.inventory),2);assert.equal(groundItems(reloaded,landing).length,1);assert.ok(pickupItem(reloaded,landing,groundItems(reloaded,landing)[0].uid,1).ok);assert.equal(arrowCount(reloaded.inventory),3);assert.equal(groundItems(reloaded,landing).length,0);
 const ally=testBow(),j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:ally.player.x-1,y:ally.player.y});ally.encounter.members=[JASON];ally.encounter.actors[JASON]=j;assert.equal(playerCombatAction(ally,"light",empty).ok,false);assert.equal(arrowCount(ally.inventory),3);
 const far=testBow();far.player.x+=3;assert.equal(playerCombatAction(far,"light",empty).ok,false);assert.equal(arrowCount(far.inventory),3);
 const noAmmo=testBow();noAmmo.inventory.pop();assert.equal(playerCombatAction(noAmmo,"light",empty).ok,false);
 const aimed=testBow();assert.ok(playerCombatAction(aimed,"heavy",empty).ok);assert.equal(aimed.encounter.playerCooldown,6);assert.ok(shotChance(10,0,6,true)>shotChance(10,0,6,false));
 assert.equal(traceShot({...empty,blocked:(x,y)=>x===2&&y===1},{x:1,y:1},{x:3,y:3}).clear,false);
 const support=testBow(),sj=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(sj,{x:support.player.x-4,y:support.player.y+3,order:"assist",cooldown:0});sj.inventory=combatInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:3}]);sj.equipment={mainHand:sj.inventory[0].uid,offHand:sj.inventory[0].uid};support.encounter.members=[JASON];support.encounter.actors[JASON]=sj;support.encounter.actors[SCOUT].cooldown=10;const result=stepEncounter(support,empty);assert.equal(arrowCount(sj.inventory),2);assert.ok(result.feedback.some(e=>e.kind==="projectile"));
}
console.log("COMBAT-001G: physical ammunition, range, obstructed ray, friendly protection, recovery persistence and companion shot");

{
 const {keyboardMove}=await import("../engine/movement.js"),{stepCompanionMovement}=await import("../systems/party-combat.js");
 assert.equal(keyboardMove(new Set(["KeyW","KeyD"])),"upRight");assert.equal(keyboardMove(new Set(["KeyS","ArrowLeft"])),"downLeft");assert.equal(keyboardMove(new Set(["KeyW","KeyS"])),null);assert.equal(keyboardMove(new Set(["KeyD","ArrowRight"])),"right");
 const party=structuredClone(partyTest),j=party.encounter.actors[JASON],scene={id:s.id,width:96,height:96,blocked:()=>false};party.encounter.active=false;j.order="follow";j.cooldown=0;Object.assign(j,{x:10,y:10});Object.assign(party.player,{x:14,y:14});
 assert.ok(stepCompanionMovement(party,scene,25));assert.deepEqual([j.x,j.y],[11,11]);assert.equal(j.movePace,"sprint");assert.ok(j.moveDurationMs<354);const firstDuration=j.moveDurationMs;assert.equal(stepCompanionMovement(party,scene,firstDuration-1),false);assert.ok(stepCompanionMovement(party,scene,1));assert.deepEqual([j.x,j.y],[12,12]);assert.equal(j.movePace,"jog");assert.ok(j.moveDurationMs>firstDuration&&j.moveDurationMs<354);
 assert.ok(stepCompanionMovement(party,scene,j.moveDurationMs));assert.deepEqual([j.x,j.y],[13,13]);assert.equal(stepCompanionMovement(party,scene,j.moveDurationMs),false);
 Object.assign(party.player,{x:14,y:13});assert.equal(stepCompanionMovement(party,scene,354),false); // deliberate approach for interaction
 Object.assign(party.player,{x:14,y:14});
 const corner=structuredClone(party);Object.assign(corner.encounter.actors[JASON],{x:10,y:10,cooldown:0});assert.ok(stepCompanionMovement(corner,{...scene,blocked:(x,y)=>x===11&&y===10},25));assert.notDeepEqual([corner.encounter.actors[JASON].x,corner.encounter.actors[JASON].y],[11,11]);
}

console.log('POLISH-001 R2: follow buffer, diagonal pacing, deliberate approach, corner clearance');

{
 const {advanceEncounterClock,restParty}=await import("../systems/party-combat.js");
 const party=structuredClone(partyTest),j=party.encounter.actors[JASON];party.encounter.active=false;party.paused=false;j.order="follow";
 Object.assign(party.player,{x:j.x,y:j.y+1});Object.assign(j.vitals,{satiety:100,hydration:100,rest:60,energy:50});
 assert.equal(encounterSecond(party),1);assert.equal(j.vitals.satiety,100,"one clock path, not two");
 assert.ok(advanceEncounterClock(party,60));assert.equal(j.vitals.satiety,97);assert.equal(j.vitals.hydration,95);assert.equal(j.vitals.rest,56);
 assert.ok(advanceEncounterClock(party,60,"high"));assert.equal(j.vitals.satiety,92.5);assert.equal(j.vitals.hydration,87.5);assert.equal(j.vitals.rest,50);
 j.order="hold";assert.ok(advanceEncounterClock(party,60));assert.equal(j.vitals.satiety,90.25);assert.equal(j.vitals.rest,47);
 const saved=structuredClone(j.vitals);party.paused=true;assert.equal(advanceEncounterClock(party,60),false);assert.equal(encounterSecond(party),0);assert.deepEqual(j.vitals,saved);party.paused=false;
 assert.ok(restParty(party,60).ok);assert.equal(j.vitals.rest,56);assert.equal(j.vitals.satiety,88);assert.equal(j.vitals.energy,160);assert.equal(j.vitals.hp,saved.hp);
 const view=combatView(party).party[0];assert.equal(view.needs.rest,56);assert.equal(view.needs.satiety,88);
 const loaded=loadGame(JSON.stringify(serializeGame(party)));assert.ok(loaded);assert.deepEqual(loaded.encounter.actors[JASON].vitals,j.vitals);
 party.player.x=10;assert.ok(restParty(party,60).ok);assert.equal(j.vitals.rest,53,"distant companion does not recover by player resting");
 j.vitals.hp=0;const dead=structuredClone(j.vitals);assert.ok(advanceEncounterClock(party,60));assert.deepEqual(j.vitals,dead);
}
console.log("PARTY-002A: shared clock, low/normal/high needs, pause, nearby rest, persistence, critical HP");

{
 const {consumeCompanionSupplies,setCompanionAutoSupply,companionSupplyView,advanceEncounterClock}=await import("../systems/party-combat.js");
 const party=structuredClone(partyTest),j=party.encounter.actors[JASON];party.encounter.active=false;party.paused=false;
 j.inventory=combatInventory([{itemId:"bread",quantity:2},{itemId:"water-flask",quantity:1,waterPortions:2},{itemId:"bandage",quantity:1}]);j.equipment={};
 assert.equal(new Set(j.inventory.map(r=>r.uid)).size,j.inventory.length);
 party.inventory=combatInventory([{itemId:"bread",quantity:3}]);const hero=structuredClone(party.inventory);
 Object.assign(j.vitals,{satiety:51,hydration:51,hp:30});assert.deepEqual(consumeCompanionSupplies(party),[]);
 Object.assign(j.vitals,{satiety:50,hydration:50});assert.equal(consumeCompanionSupplies(party).length,2);assert.equal(j.vitals.satiety,65);assert.equal(j.vitals.hydration,75);assert.equal(j.vitals.hp,30);assert.equal(companionSupplyView(j).food,1);assert.equal(companionSupplyView(j).water,1);assert.deepEqual(party.inventory,hero);assert.equal(j.inventory.find(r=>r.itemId==="bandage").quantity,1);
 Object.assign(j.vitals,{satiety:20,hydration:20});assert.ok(setCompanionAutoSupply(party,JASON,false));assert.deepEqual(consumeCompanionSupplies(party),[]);assert.ok(advanceEncounterClock(party,1));assert.equal(companionSupplyView(j).food,1);
 const loaded=loadGame(JSON.stringify(serializeGame(party)));assert.ok(loaded);assert.equal(loaded.encounter.actors[JASON].autoSupply,false);
 assert.equal(normalizeEncounter({ ...party.encounter,actors:{[JASON]:{...j,autoSupply:undefined}}}).actors[JASON].autoSupply,true);
 assert.ok(setCompanionAutoSupply(party,JASON,true));party.paused=true;assert.deepEqual(consumeCompanionSupplies(party),[]);party.paused=false;
 assert.equal(consumeCompanionSupplies(party).length,2);assert.equal(companionSupplyView(j).food,0);assert.equal(companionSupplyView(j).water,0);assert.deepEqual(consumeCompanionSupplies(party),[]);assert.deepEqual(party.inventory,hero);
}
console.log("PARTY-002B: actual food/water consumption, threshold, toggle persistence, pause, no hero supplies or auto-medicine");

{
 const {companionTactic,stepCompanionMovement}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const fixture=()=>{const f=defensiveFixture(),j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(f.player,{x:40,y:40});Object.assign(f.encounter.actors[SCOUT],{x:44,y:40,cooldown:10});Object.assign(j,{x:41,y:40,cooldown:0,order:"assist"});f.encounter.actors[JASON]=j;f.encounter.members=[JASON];f.encounter.active=true;return f;};
 const guard=fixture(),j=guard.encounter.actors[JASON],enemy=guard.encounter.actors[SCOUT];assert.ok(partyOrder(guard,JASON,"guard"));assert.equal(stepCompanionMovement(guard,scene),false,"guard does not chase");assert.deepEqual([j.x,j.y],[41,40]);
 Object.assign(enemy,{x:42,y:40});const before=enemy.vitals.hp;stepEncounter(guard,scene,{moveCompanion:false});assert.ok(enemy.vitals.hp<before,"guard attacks within reach");
 const retreat=fixture(),a=retreat.encounter.actors[JASON],scout=retreat.encounter.actors[SCOUT];assert.ok(partyOrder(retreat,JASON,"retreat"));assert.ok(stepCompanionMovement(retreat,scene,500));assert.ok(Math.abs(a.x-scout.x)+Math.abs(a.y-scout.y)>=4);assert.equal(stepCompanionMovement(retreat,scene,500),false);assert.equal(normalizeEncounter(retreat.encounter).actors[JASON].order,"retreat");
 const hurt=fixture(),w=hurt.encounter.actors[JASON];w.vitals.hp=40;assert.equal(companionTactic(hurt,w).order,"retreat");assert.equal(w.order,"assist");assert.ok(stepCompanionMovement(hurt,scene,500));w.vitals.hp=41;assert.equal(companionTactic(hurt,w).order,"assist");assert.equal(w.order,"assist");w.vitals.hp=0;assert.equal(stepCompanionMovement(hurt,scene,500),false);
 const blocked=fixture(),b=blocked.encounter.actors[JASON];assert.ok(partyOrder(blocked,JASON,"retreat"));assert.equal(stepCompanionMovement(blocked,{...scene,blocked:()=>true},500),false);assert.deepEqual([b.x,b.y],[41,40]);assert.ok(partyOrder(blocked,JASON,"guard"));assert.equal(normalizeEncounter(blocked.encounter).actors[JASON].order,"guard");assert.equal(partyOrder(blocked,JASON,"unknown"),false);
}
console.log("PARTY-002C: guard without pursuit, guard attack, retreat, severe HP override, collision and persistence");

{
 const {PARTY_ROLES,ACTIVE_PARTY_ROLES,setCompanionRoles,companionRoleView,companionTactic}=await import("../systems/party-combat.js");
 assert.equal(Object.keys(PARTY_ROLES).length,10);assert.deepEqual(ACTIVE_PARTY_ROLES,["warrior","defender","marksman","medic","logistician","commander","scout","negotiator","mage","specialist"]);
 const f=structuredClone(partyTest),j=f.encounter.actors[JASON];f.encounter.active=false;j.order="assist";
 assert.deepEqual(companionRoleView(j).assigned,["warrior"]);assert.ok(setCompanionRoles(f,JASON,["warrior","defender","defender"]));assert.deepEqual(j.roles,["warrior","defender"]);
 assert.equal(setCompanionRoles(f,JASON,[]),false);assert.equal(setCompanionRoles(f,JASON,["unknown"]),false);
 const restored=loadGame(JSON.stringify(serializeGame(f)));assert.ok(restored);assert.deepEqual(restored.encounter.actors[JASON].roles,j.roles);
 assert.deepEqual(normalizeEncounter({...f.encounter,actors:{[JASON]:{...j,roles:undefined}}}).actors[JASON].roles,["warrior"]);
 assert.deepEqual(normalizeEncounter({...f.encounter,actors:{[JASON]:{...j,roles:["mage","unknown"]}}}).actors[JASON].roles,["mage"]);
 const enemy=structuredClone(scoutTest.encounter.actors[SCOUT]);enemy.vitals.hp=100;f.encounter.actors[SCOUT]=enemy;f.encounter.active=true;
 assert.equal(companionTactic(f,j).order,"guard");assert.equal(setCompanionRoles(f,JASON,["marksman"]),false);j.order="hold";assert.equal(companionTactic(f,j).order,"hold");j.order="assist";j.vitals.hp=27;assert.equal(companionTactic(f,j).order,"retreat");j.vitals.hp=108;
 f.encounter.active=false;assert.ok(setCompanionRoles(f,JASON,["marksman"]));f.encounter.active=true;assert.equal(companionTactic(f,j).order,"follow");
 j.inventory=combatInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:2}]);j.equipment={mainHand:j.inventory[0].uid,offHand:j.inventory[0].uid};assert.equal(companionTactic(f,j).order,"assist");assert.equal(companionRoleView(j).ranged,true);j.inventory.pop();assert.equal(companionTactic(f,j).order,"follow");
 f.encounter.active=false;assert.ok(setCompanionRoles(f,JASON,["warrior","marksman"]));f.encounter.active=true;assert.equal(companionTactic(f,j).order,"assist");
}
console.log("PARTY-002D: 10 role definitions, 10 assignable duties, migration, guard precedence, marksman supplies and persistence");

{
 const {advanceEncounterStatuses}=await import("../systems/party-combat.js");
 const {applyCombatStatus}=await import("../systems/vitals.js");
 const fight=defensiveFixture(),scout=fight.encounter.actors[SCOUT];fight.player.vitals=combatView(fight).player;
 const hp=scout.vitals.hp;assert.ok(playerCombatAction(fight,"heavy").ok);assert.ok(scout.vitals.hp<hp);assert.equal(scout.vitals.statusEffects.bleeding,6);
 const saved=loadGame(JSON.stringify(serializeGame(fight)));assert.ok(saved);assert.equal(saved.encounter.actors[SCOUT].vitals.statusEffects.bleeding,6);
 const before=scout.vitals.hp;fight.paused=true;advanceEncounterStatuses(fight,1);assert.equal(scout.vitals.hp,before);fight.paused=false;advanceEncounterStatuses(fight,1);assert.equal(scout.vitals.hp,before-1);
 scout.vitals.hp=1;advanceEncounterStatuses(fight,1);assert.equal(scout.vitals.hp,0);assert.equal(fight.encounter.active,false);
 applyCombatStatus(fight.player.vitals,{type:"slash",heavy:true,damage:5});const restored=loadGame(JSON.stringify(serializeGame(fight)));assert.ok(restored);assert.equal(restored.player.vitals.statusEffects.bleeding,6);
}
console.log("COMBAT-002A: heavy slash, periodic defeat, pause, campaign persistence");

{
 const {advanceEncounterStatuses,stepCompanionMovement}=await import("../systems/party-combat.js");
 const {applyCombatStatus}=await import("../systems/vitals.js");
 const f=defensiveFixture(),scout=f.encounter.actors[SCOUT];f.player.vitals=combatView(f).player;const before=f.player.vitals.energy;
 applyCombatStatus(f.player.vitals,{type:"blunt",critical:true,damage:5});assert.equal(playerCombatAction(f,"light").ok,false);assert.equal(playerCombatAction(f,"block").ok,false);assert.equal(f.player.vitals.energy,before);
 applyCombatStatus(scout.vitals,{type:"slash",heavy:true,critical:true,damage:5});assert.ok(f.encounter.pending);stepEncounter(f,s,{moveCompanion:false});assert.equal(f.encounter.pending,null);assert.equal(f.encounter.guard,null);
 f.paused=true;advanceEncounterStatuses(f,2);assert.equal(f.player.vitals.statusEffects.stun,2);f.paused=false;advanceEncounterStatuses(f,2);assert.equal(f.player.vitals.statusEffects?.stun,undefined);
 const saved=loadGame(JSON.stringify(serializeGame(f)));assert.ok(saved);assert.deepEqual(saved.encounter.actors[SCOUT].vitals.statusEffects,scout.vitals.statusEffects);
 const party=structuredClone(partyTest),j=party.encounter.actors[JASON],scene={id:s.id,width:96,height:96,blocked:()=>false};j.order="follow";j.cooldown=0;Object.assign(j,{x:10,y:10});Object.assign(party.player,{x:14,y:14});applyCombatStatus(j.vitals,{type:"blunt",critical:true,damage:5});assert.equal(stepCompanionMovement(party,scene,500),false);advanceEncounterStatuses(party,2);assert.ok(stepCompanionMovement(party,scene,500));
}
console.log("COMBAT-002A R2: action interruption, no energy loss on rejection, pause/save, companion stun");

{
 const {advanceEncounterStatuses,companionTactic,stepCompanionMovement}=await import("../systems/party-combat.js");
 const f=defensiveFixture(),scout=f.encounter.actors[SCOUT];f.player.vitals=combatView(f).player;f.player.vitals.statusEffects={disarm:4};const gear=structuredClone(f.equipment),before=f.inventory[0].condition;
 assert.equal(combatView(f).canParry,false);assert.ok(playerCombatAction(f,"light").ok);assert.equal(f.inventory[0].condition,before);assert.deepEqual(f.equipment,gear);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(loaded.player.vitals.statusEffects.disarm,4);advanceEncounterStatuses(f,4);assert.equal(combatView(f).canParry,true);
 const scene={id:s.id,width:96,height:96,blocked:()=>false};const panic=defensiveFixture(),foe=panic.encounter.actors[SCOUT];Object.assign(panic.player,{x:40,y:40});Object.assign(foe,{x:41,y:40,cooldown:0});foe.vitals.statusEffects={panic:5};stepEncounter(panic,scene,{moveCompanion:false});assert.equal(panic.encounter.pending,null);assert.ok(Math.abs(foe.x-40)+Math.abs(foe.y-40)>1);
 const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:40,y:41,order:"hold",cooldown:0});panic.encounter.members=[JASON];panic.encounter.actors[JASON]=j;j.vitals.statusEffects={panic:5};assert.equal(companionTactic(panic,j).order,"retreat");assert.equal(j.order,"hold");j.vitals.statusEffects={knockdown:3};j.order="follow";assert.equal(stepCompanionMovement(panic,scene,500),false);advanceEncounterStatuses(panic,3);assert.equal(j.vitals.statusEffects,undefined);
}
console.log("COMBAT-002A R3: disarm fallback without item loss, panic AI, knockdown movement gate, persistence");

{
 const {WEAPON_PROFILES}=await import("../systems/combat-rules.js");
 const {meleeReach}=await import("../systems/party-combat.js");
 assert.ok(WEAPON_PROFILES.unarmed.lightTicks<WEAPON_PROFILES.sword.lightTicks);assert.ok(WEAPON_PROFILES.sword.heavyTicks<WEAPON_PROFILES.greatsword.heavyTicks);
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture(),scout=f.encounter.actors[SCOUT];Object.assign(f.player,{x:40,y:40});Object.assign(scout,{x:42,y:40});f.player.vitals=combatView(f).player;
 assert.equal(meleeReach(f,scene,f,f.player,scout,"player"),false);assert.equal(playerCombatAction(f,"light",scene).ok,false);
 f.inventory=combatInventory([{itemId:"greatsword"}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};
 assert.equal(combatView(f,scene).range,2);assert.equal(combatView(f,scene).meleeInReach,true);
 assert.equal(playerCombatAction(f,"light",{...scene,blocked:(x,y)=>x===41&&y===40}).ok,false);
 const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:41,y:40});f.encounter.actors[JASON]=j;f.encounter.members=[JASON];assert.equal(playerCombatAction(f,"light",scene).ok,false);
 delete f.encounter.actors[JASON];f.encounter.members=[];assert.ok(playerCombatAction(f,"light",scene).ok);assert.equal(f.encounter.playerCooldown,WEAPON_PROFILES.greatsword.lightTicks);
}
console.log("COMBAT-002B R1: weapon pacing, two-tile reach, obstacle/ally guards, HUD reach");

{
 const {WEAPON_PROFILES}=await import("../systems/combat-rules.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture(),scout=f.encounter.actors[SCOUT];Object.assign(f.player,{x:40,y:40});Object.assign(scout,{x:40,y:40,cooldown:10});stepEncounter(f,scene,{moveCompanion:false});assert.equal(Math.abs(scout.x-40)+Math.abs(scout.y-40),1);assert.equal(combatView(f,scene).meleeInReach,true);
 for(const id of ["mace","warhammer"]){
  const test=defensiveFixture(),enemy=test.encounter.actors[SCOUT];test.inventory=combatInventory([{itemId:id}]);test.equipment={mainHand:test.inventory[0].uid,...(id==="warhammer"?{offHand:test.inventory[0].uid}:{})};
  const result=playerCombatAction(test,"heavy",s);assert.ok(result.ok);assert.equal(test.encounter.playerCooldown,WEAPON_PROFILES[id].heavyTicks);assert.equal(enemy.vitals.statusEffects.slow,4);assert.equal(enemy.vitals.statusEffects.knockdown,result.damage>=12?3:undefined);assert.equal(test.inventory[0].condition,98);
 }
}
console.log("COMBAT-002B R2: overlap recovery, blunt weapons, heavy status effects");

{
 const {WEAPON_PROFILES}=await import("../systems/combat-rules.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 for(const id of ["dagger","axe","greataxe"]){
  const f=defensiveFixture(),enemy=f.encounter.actors[SCOUT];f.inventory=combatInventory([{itemId:id}]);f.equipment={mainHand:f.inventory[0].uid,...(id==="greataxe"?{offHand:f.inventory[0].uid}:{})};
  const result=playerCombatAction(f,"heavy",s);assert.ok(result.ok);assert.equal(f.encounter.playerCooldown,WEAPON_PROFILES[id].heavyTicks);assert.equal(f.inventory[0].condition,98);
  if(id!=="dagger"&&enemy.vitals.hp>0)assert.equal(enemy.vitals.statusEffects.bleeding,6);
  assert.equal(combatView(f,scene).range,WEAPON_PROFILES[id].reach);
 }
 const f=defensiveFixture(),enemy=f.encounter.actors[SCOUT];Object.assign(f.player,{x:40,y:40});Object.assign(enemy,{x:42,y:40});f.inventory=combatInventory([{itemId:"greataxe"}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};
 assert.equal(playerCombatAction(f,"light",{...scene,blocked:(x,y)=>x===41&&y===40}).ok,false);
 assert.ok(playerCombatAction(f,"light",scene).ok);
}
console.log("COMBAT-002B R3: dagger and axes, pacing, bleeding, two-tile reach");

{
 const {WEAPON_PROFILES}=await import("../systems/combat-rules.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 for(const id of ["spear","halberd"]){
  const f=defensiveFixture(),enemy=f.encounter.actors[SCOUT],reach=WEAPON_PROFILES[id].reach;Object.assign(f.player,{x:40,y:40});Object.assign(enemy,{x:40+reach,y:40});
  f.inventory=combatInventory([{itemId:id}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};
  assert.equal(combatView(f,scene).range,reach);assert.equal(combatView(f,scene).meleeInReach,true);
  assert.equal(playerCombatAction(f,"heavy",{...scene,blocked:(x,y)=>x===41&&y===40}).ok,false);
  const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:41,y:40});f.encounter.actors[JASON]=j;f.encounter.members=[JASON];assert.equal(playerCombatAction(f,"heavy",scene).ok,false);
  delete f.encounter.actors[JASON];f.encounter.members=[];enemy.x=41+reach;assert.equal(playerCombatAction(f,"heavy",scene).ok,false);enemy.x=40+reach;
  assert.ok(playerCombatAction(f,"heavy",scene).ok);assert.equal(f.encounter.playerCooldown,WEAPON_PROFILES[id].heavyTicks);assert.equal(f.inventory[0].condition,98);
  if(id==="halberd"&&enemy.vitals.hp>0)assert.equal(enemy.vitals.statusEffects.bleeding,6);
 }
}
console.log("COMBAT-002B R4: polearm reach, obstacle/ally safety, two-handed gear, cooldown and damage type");

{
 const {RANGED_PROFILES,arrowCount}=await import("../systems/ranged-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 for(const id of ["longbow","crossbow"]){
  const profile=RANGED_PROFILES[id],f=defensiveFixture(),enemy=f.encounter.actors[SCOUT];Object.assign(f.player,{x:40,y:40});Object.assign(enemy,{x:40+profile.range,y:40});f.encounter.pending=null;f.encounter.rng=2;
  const wrong=profile.ammo==="arrow"?"bolt":"arrow";f.inventory=combatInventory([{itemId:id},{itemId:wrong,quantity:3}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};assert.equal(combatView(f,scene).ammo,0);assert.equal(playerCombatAction(f,"light",scene).ok,false);
  f.inventory=combatInventory([{itemId:id},{itemId:wrong,quantity:3},{itemId:profile.ammo,quantity:3}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};assert.equal(combatView(f,scene).range,profile.range);assert.equal(combatView(f,scene).ammo,3);
  assert.ok(playerCombatAction(f,"light",scene).ok);assert.equal(f.encounter.playerCooldown,profile.lightTicks);assert.equal(arrowCount(f.inventory,profile.ammo),2);assert.equal(arrowCount(f.inventory,wrong),3);
  const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(arrowCount(loaded.inventory,profile.ammo),2);
 }
}
console.log("COMBAT-002B R5: ranged profiles, correct ammo, reach, reload cooldown and persistence");

{
 const scene={id:s.id,width:96,height:96,blocked:()=>false},f=defensiveFixture(),enemy=f.encounter.actors[SCOUT];Object.assign(f.player,{x:40,y:40});Object.assign(enemy,{x:49,y:40,cooldown:10});f.encounter.pending=null;f.encounter.active=false;
 f.inventory=combatInventory([{itemId:"longbow"},{itemId:"arrow",quantity:3}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};stepEncounter(f,scene,{moveCompanion:false});assert.equal(f.encounter.active,true);assert.ok(playerCombatAction(f,"light",scene).ok);
 enemy.x=50;stepEncounter(f,scene,{moveCompanion:false});assert.equal(f.encounter.active,false);
}
console.log("COMBAT-002B R5 QA: longbow engagement at maximum range, disengagement beyond range");

{
 const {normalizeCombatSkills}=await import("../systems/combat-skills.js");
 const f=defensiveFixture();f.player.combatSkills=normalizeCombatSkills({oneHanded:{level:0,xp:16}});assert.ok(playerCombatAction(f,"light").ok);assert.equal(f.player.combatSkills.oneHanded.level,1);assert.equal(f.player.combatSkills.oneHanded.xp,0);assert.equal(playerCombatAction(f,"light").ok,false);assert.equal(f.player.combatSkills.oneHanded.xp,0);
 const saved=loadGame(JSON.stringify(serializeGame(f)));assert.ok(saved);assert.deepEqual(saved.player.combatSkills,f.player.combatSkills);
 const legacy=defensiveFixture();assert.equal(legacy.encounter.actors[SCOUT].combatSkills.oneHanded.level,10);
 const party=structuredClone(partyTest);assert.equal(normalizeEncounter(party.encounter).actors[JASON].combatSkills.oneHanded.level,75);
 const bow=defensiveFixture(),foe=bow.encounter.actors[SCOUT];bow.player.x=foe.x+3;bow.inventory=combatInventory([{itemId:"crossbow"},{itemId:"bolt",quantity:2}]);bow.equipment={mainHand:bow.inventory[0].uid,offHand:bow.inventory[0].uid};const result=playerCombatAction(bow,"light",{id:s.id,width:96,height:96,blocked:()=>false});assert.ok(result.ok);assert.equal(bow.player.combatSkills.crossbows.xp,result.damage>0?4:1);assert.equal(bow.player.combatSkills.archery.xp,0);
}
console.log("COMBAT-002C R1: actual attack practice, rejected action, crossbow specialization, migration and save");

{
 const {DEV_HOSTILES,spawnDevGroup,hostileActors,selectNextEnemy,pendingAttacker,devHostileMarkers}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene));assert.equal(spawnDevGroup(f,scene),false);assert.equal(devHostileMarkers(f).length,2);
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(a,{x:41,y:40,cooldown:0});Object.assign(b,{x:40,y:41,cooldown:0});stepEncounter(f,scene,{moveCompanion:false});
 assert.equal(hostileActors(f).length,2);assert.equal(combatView(f,scene).enemyCount,2);assert.ok(pendingAttacker(f));const first=combatView(f,scene).enemy.id;assert.ok(selectNextEnemy(f));assert.notEqual(combatView(f,scene).enemy.id,first);
 const selected=f.encounter.selectedTarget,other=selected===a.id?b:a,target=f.encounter.actors[selected];const before=other.vitals.hp;target.vitals.hp=1;assert.ok(playerCombatAction(f,"light",scene).ok);assert.equal(target.vitals.hp,0);assert.equal(other.vitals.hp,before);assert.equal(f.encounter.active,true);assert.equal(combatView(f,scene).enemy.id,other.id);
 const restored=loadGame(JSON.stringify(serializeGame(f)));assert.ok(restored);assert.equal(hostileActors(restored).length,1);assert.equal(restored.encounter.actors[selected].vitals.hp,0);assert.equal(combatView(restored,scene).enemy.id,other.id);
 const {advanceEncounterStatuses}=await import("../systems/party-combat.js");other.vitals.hp=1;other.vitals.statusEffects={bleeding:1};advanceEncounterStatuses(f,1);assert.equal(f.encounter.active,false);
}
console.log("COMBAT-002D R1: DEV group, independent actors, target selection, defeat/save");

{
 const {DEV_HOSTILES,spawnDevGroup,pendingThreats,pendingAttacker,selectNextEnemy}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 function group(){
  const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene));const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);
  Object.assign(a,{x:41,y:40,cooldown:0});Object.assign(b,{x:40,y:41,cooldown:0});stepEncounter(f,scene,{moveCompanion:false});return f;
 }
 const f=group(),threats=pendingThreats(f);assert.equal(threats.length,2);assert.equal(new Set(threats.map(x=>x.id)).size,2);assert.equal(combatView(f,scene).threats.length,2);
 const focused=pendingAttacker(f).id,other=DEV_HOSTILES.find(id=>id!==focused);assert.ok(playerCombatAction(f,"parry",scene).ok);assert.ok(selectNextEnemy(f));assert.equal(pendingAttacker(f).id,focused);
 const saved=loadGame(JSON.stringify(serializeGame(f)));assert.ok(saved);assert.equal(pendingThreats(saved).length,2);assert.equal(saved.encounter.guard,"parry");assert.equal(pendingAttacker(saved).id,focused);
 saved.paused=true;const snapshot=JSON.stringify(pendingThreats(saved));stepEncounter(saved,scene,{moveCompanion:false});assert.equal(JSON.stringify(pendingThreats(saved)),snapshot);saved.paused=false;
 // Both windups resolve on the same tick; parry applies only to its source.
 saved.encounter.pending.ticks=1;saved.encounter.extraPending[other].ticks=1;
 const hp=saved.player.vitals.hp;const result=stepEncounter(saved,scene,{moveCompanion:false});assert.ok(result.feedback.some(v=>v.kind==="parry"));assert.ok(result.feedback.some(v=>v.kind==="hit"&&v.target==="player"));assert.ok(saved.player.vitals.hp<hp);assert.equal(pendingThreats(saved).length,0);
 const cancel=group(),first=pendingAttacker(cancel).id,second=DEV_HOSTILES.find(id=>id!==first);
 assert.ok(playerCombatAction(cancel,"parry",scene).ok);cancel.encounter.actors[second].vitals.statusEffects={stun:2};stepEncounter(cancel,scene,{moveCompanion:false});assert.equal(pendingThreats(cancel).length,1);assert.equal(pendingAttacker(cancel).id,first);assert.equal(cancel.encounter.guard,"parry");
 const corrupt=structuredClone(cancel.encounter);corrupt.extraPending[second]={attacker:second,target:"player",ticks:999};corrupt.extraPending.unknown={target:"player",ticks:1};assert.equal(pendingThreats({player:cancel.player,encounter:normalizeEncounter(corrupt)}).length,1);
}
console.log("COMBAT-002D R2: independent windups, focused parry, simultaneous resolution, pause/save, interruption and validation");

{
 const {DEV_HOSTILES,spawnDevGroup,chooseHostileTarget,stepHostileApproach,pendingThreats}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene));const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);
 const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:42,y:40,order:"hold",cooldown:0});j.vitals.hp=108;f.encounter.actors[JASON]=j;f.encounter.members=[JASON];f.encounter.active=true;
 Object.assign(a,{x:39,y:40});Object.assign(b,{x:41,y:40});assert.equal(chooseHostileTarget(f,b),j);
 // Reachable side positions and no wall crossing; a polearm can threaten from three tiles.
 Object.assign(a,{x:40,y:37,cooldown:0});Object.assign(b,{x:40,y:39,cooldown:10});delete f.encounter.actors[JASON];f.encounter.members=[];
 const before={x:a.x,y:a.y};assert.ok(stepHostileApproach(f,{...scene,blocked:(x,y)=>x===39&&y===37},a,f.player));assert.equal(Math.abs(a.x-before.x)+Math.abs(a.y-before.y),1);assert.notDeepEqual({x:a.x,y:a.y},{x:b.x,y:b.y});assert.notDeepEqual({x:a.x,y:a.y},{x:39,y:37});
 const pole=defensiveFixture(),foe=pole.encounter.actors[SCOUT];Object.assign(pole.player,{x:40,y:40});Object.assign(foe,{x:43,y:40,cooldown:0});pole.encounter.pending=null;foe.inventory=combatInventory([{itemId:"spear"}]);foe.equipment={mainHand:foe.inventory[0].uid,offHand:foe.inventory[0].uid};stepEncounter(pole,scene,{moveCompanion:false});assert.equal(foe.x,43);assert.equal(pendingThreats(pole).length,1);pole.encounter.pending.ticks=1;const hp=pole.player.vitals.hp;stepEncounter(pole,scene,{moveCompanion:false});assert.ok(pole.player.vitals.hp<hp);
 const blocked=defensiveFixture(),enemy=blocked.encounter.actors[SCOUT];Object.assign(blocked.player,{x:40,y:40});Object.assign(enemy,{x:43,y:40,cooldown:0});enemy.inventory=combatInventory([{itemId:"spear"}]);enemy.equipment={mainHand:enemy.inventory[0].uid,offHand:enemy.inventory[0].uid};blocked.encounter.pending.ticks=1;const hp2=blocked.player.vitals.hp;stepEncounter(blocked,{...scene,blocked:(x,y)=>x===42&&y===40},{moveCompanion:false});assert.equal(blocked.player.vitals.hp,hp2);
 const tired=defensiveFixture(),foe2=tired.encounter.actors[SCOUT];Object.assign(tired.player,{x:40,y:40});Object.assign(foe2,{x:41,y:40,cooldown:0});tired.encounter.pending=null;foe2.vitals.energy=4;stepEncounter(tired,scene,{moveCompanion:false});assert.equal(Math.abs(foe2.x-40)+Math.abs(foe2.y-40),2);assert.equal(pendingThreats(tired).length,0);
}
console.log("COMBAT-002E R1: group pressure, bounded approach, polearm reach and obstacle, exhaustion withdrawal");

{
 const {DEV_HOSTILES,spawnDevGroup,pendingThreats,stepHostileFiringPosition}=await import("../systems/party-combat.js");
 const {arrowCount}=await import("../systems/ranged-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"ranged"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(a,{x:47,y:40,cooldown:0});Object.assign(b,{x:40,y:46,cooldown:0});
 stepEncounter(f,scene,{moveCompanion:false});assert.equal(f.encounter.active,true);assert.equal(pendingThreats(f).length,2);assert.ok(pendingThreats(f).every(t=>t.ranged));
 assert.equal(playerCombatAction(f,"parry",scene).ok,false);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(pendingThreats(loaded).filter(t=>t.ranged).length,2);
 const held=JSON.stringify(loaded.encounter);loaded.paused=true;stepEncounter(loaded,scene,{moveCompanion:false});assert.equal(JSON.stringify(loaded.encounter),held);loaded.paused=false;
 loaded.encounter.pending.ticks=1;for(const t of Object.values(loaded.encounter.extraPending))t.ticks=1;
 const shots=stepEncounter(loaded,scene,{moveCompanion:false});assert.equal(shots.feedback.filter(t=>t.kind==="projectile").length,2);
 assert.equal(arrowCount(loaded.encounter.actors[a.id].inventory),11);assert.equal(arrowCount(loaded.encounter.actors[b.id].inventory,"bolt"),11);
 assert.equal(loaded.encounter.actors[a.id].cooldown,7);assert.equal(loaded.encounter.actors[b.id].cooldown,11);
 f.encounter.pending.ticks=1;for(const t of Object.values(f.encounter.extraPending))t.ticks=1;
 stepEncounter(f,{...scene,blocked:(x,y)=>x===44&&y===40},{moveCompanion:false});assert.equal(arrowCount(a.inventory),12);assert.equal(arrowCount(b.inventory,"bolt"),11);
 Object.assign(a,{x:41,y:40,cooldown:0});assert.ok(stepHostileFiringPosition(f,scene,a,f.player));assert.equal(Math.abs(a.x-40)+Math.abs(a.y-40),2);
 a.inventory=a.inventory.filter(r=>r.itemId!=="arrow");a.cooldown=0;f.encounter.pending=null;f.encounter.extraPending={};stepEncounter(f,scene,{moveCompanion:false});assert.equal(a.inventory.find(r=>r.uid===a.equipment.mainHand)?.itemId,"dagger");
}
console.log("COMBAT-002E R2: ranged DEV actors, independent shots, ammo, reload, no parry, save/pause, LOS and fallback");

{
 const {DEV_HOSTILES,spawnDevGroup,chooseHostileTarget,hostileCoverTarget,stepHostileApproach}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"mixed"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);
 assert.equal(a.inventory.find(r=>r.uid===a.equipment.mainHand)?.itemId,"axe");assert.equal(b.inventory.find(r=>r.uid===b.equipment.mainHand)?.itemId,"crossbow");
 const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:43,y:43,order:"hold"});j.vitals.hp=108;f.encounter.actors[JASON]=j;f.encounter.members=[JASON];f.encounter.active=true;
 Object.assign(a,{x:43,y:40});Object.assign(b,{x:40,y:41});
 assert.equal(hostileCoverTarget(f,a),f.player);assert.equal(chooseHostileTarget(f,a),f.player);
 b.vitals.statusEffects={panic:3};assert.equal(hostileCoverTarget(f,a),null);delete b.vitals.statusEffects;
 const bolts=b.inventory.filter(r=>r.itemId==="bolt");b.inventory=b.inventory.filter(r=>r.itemId!=="bolt");assert.equal(hostileCoverTarget(f,a),null);b.inventory.push(...bolts);
 delete f.encounter.actors[JASON];f.encounter.members=[];
 Object.assign(a,{x:40,y:37});Object.assign(b,{x:40,y:34});f.encounter.pending={attacker:b.id,target:"player",ticks:4,heavy:false,ranged:true};
 for(let i=0;i<5&&Math.abs(a.x-40)+Math.abs(a.y-40)>1;i++)assert.ok(stepHostileApproach(f,scene,a,f.player));
 assert.equal(Math.abs(a.x-40)+Math.abs(a.y-40),1);assert.notDeepEqual({x:a.x,y:a.y},{x:40,y:39});
 const saved=loadGame(JSON.stringify(serializeGame(f)));assert.ok(saved);assert.equal(saved.encounter.actors[b.id].inventory.find(r=>r.uid===saved.encounter.actors[b.id].equipment.mainHand)?.itemId,"crossbow");
}
console.log("COMBAT-002E R3: mixed DEV group, marksman protection, firing lanes and legacy save");

{
 const {DEV_HOSTILES,spawnDevGroup,hostileActors,hostileSurrenderDecision,pendingThreats,isFightingHostile}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"mixed"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(a,{x:41,y:40,cooldown:0});Object.assign(b,{x:40,y:43,cooldown:10});f.encounter.active=true;
 a.vitals.hp=10;a.vitals.morale=20;const inventory=JSON.stringify(a.inventory);
 const blockedScene={...scene,blocked:(x,y)=>[[42,40],[41,39],[41,41]].some(q=>q[0]===x&&q[1]===y)};
 assert.equal(hostileSurrenderDecision(f,scene,a),false);assert.equal(hostileSurrenderDecision(f,blockedScene,a),true);
 f.encounter.pending={attacker:a.id,target:"player",ticks:1,heavy:false};f.encounter.selectedTarget=a.id;f.encounter.counterTarget=a.id;f.encounter.counterTicks=3;
 const hp=f.player.vitals.hp;stepEncounter(f,blockedScene,{moveCompanion:false});
 assert.equal(f.player.vitals.hp,hp);assert.equal(a.surrendered,true);assert.ok(a.vitals.hp>0);assert.equal(JSON.stringify(a.inventory),inventory);assert.equal(isFightingHostile(a),false);assert.equal(hostileActors(f).length,1);assert.equal(hostileActors(f,false).length,2);assert.equal(pendingThreats(f).some(t=>t.id===a.id),false);assert.equal(f.encounter.counterTarget,null);assert.equal(combatView(f,scene).enemy.id,b.id);assert.equal(f.encounter.active,true);
 assert.equal(nearbyObjects(f.player,f).some(o=>o.id===a.id+".body"),false);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(loaded.encounter.actors[a.id].surrendered,true);assert.equal(hostileActors(loaded).length,1);
 b.vitals.hp=0;stepEncounter(f,scene,{moveCompanion:false});assert.equal(f.encounter.active,false);assert.equal(playerCombatAction(f,"light",scene).ok,false);
 for(let i=0;i<5;i++)stepEncounter(f,scene,{moveCompanion:false});assert.equal(f.encounter.active,false);assert.equal(a.vitals.hp,10);
 const legacy=normalizeEncounter({version:1,actors:{[SCOUT]:{x:41,y:40}},active:true});assert.equal(isFightingHostile(legacy.actors[SCOUT]),true);
}
console.log("COMBAT-002E R4: surrender, retreat alternative, intent cleanup, live actor, save and no re-aggro");

{
 const {DEV_HOSTILES,spawnDevGroup,HOSTILE_STYLES,normalizeHostileStyle,hostileHeavyChoice,hostileRetreatReason,hostileStyle,hostileSurrenderDecision,chooseHostileTarget}=await import("../systems/party-combat.js");
 assert.equal(Object.keys(HOSTILE_STYLES).length,7);assert.equal(normalizeHostileStyle("unknown"),"balanced");assert.equal(normalizeHostileStyle("__proto__"),"balanced");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"melee",["aggressive","defensive"]));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);
 const context={strikes:0,energy:20,guarded:false,healthRatio:.8,targetHealthRatio:.8};
 assert.equal(hostileHeavyChoice(a,context),true);assert.equal(hostileHeavyChoice(b,context),false);assert.equal(hostileHeavyChoice(a,{...context,energy:11}),false);
 a.vitals.energy=b.vitals.energy=10;a.vitals.morale=b.vitals.morale=80;
 assert.equal(hostileRetreatReason(a,.8),null);assert.equal(hostileRetreatReason(b,.8),"energy");
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(loaded.encounter.actors[a.id].combatStyle,"aggressive");assert.equal(loaded.encounter.actors[b.id].combatStyle,"defensive");
 const legacy=normalizeEncounter({version:1,actors:{[SCOUT]:{x:41,y:40}},active:true});assert.equal(hostileStyle(legacy.actors[SCOUT]).label,"Zrównoważony");
 Object.assign(a,{x:41,y:40});Object.assign(b,{x:45,y:40});a.vitals.hp=20;a.vitals.morale=20;a.vitals.energy=50;
 const blockedScene={...scene,blocked:(x,y)=>[[42,40],[41,39],[41,41]].some(q=>q[0]===x&&q[1]===y)};
 a.combatStyle="cautious";assert.equal(hostileSurrenderDecision(f,blockedScene,a),true);a.combatStyle="fanatic";assert.equal(hostileSurrenderDecision(f,blockedScene,a),false);
 const j=structuredClone(partyTest.encounter.actors[JASON]);Object.assign(j,{x:43,y:40});j.vitals.hp=10;f.encounter.actors[JASON]=j;f.encounter.members=[JASON];f.player.vitals=combatView(f).player;f.player.vitals.hp=combatView(f).playerMax;a.combatStyle="opportunist";assert.equal(chooseHostileTarget(f,a),j);
}
console.log("COMBAT-002E R5: 7 combat profiles, energy and heavy choice, target, surrender, save defaults");

{
 const {DEV_HOSTILES,spawnDevGroup,nearbySurrendered,surrenderedActorAction,hostileActors}=await import("../systems/party-combat.js");
 const {groundItems,pickupItem}=await import("../systems/world-items.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"mixed"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(b,{x:41,y:40,surrendered:true});a.vitals.hp=0;f.encounter.active=false;
 const id=b.id+".surrender",o=nearbyObjects(f.player,f).find(o=>o.id===id);assert.ok(o);assert.equal(isContainer(o),false);assert.equal(nearbySurrendered(f).length,1);
 assert.ok(objectActions(o,f).some(a=>a.id==="disarm"));const old=b.inventory.map(r=>({...r}));const bow=old.find(r=>r.itemId==="crossbow");
 f.encounter.active=true;assert.equal(surrenderedActorAction(f,b.id,"disarm").ok,false);f.encounter.active=false;f.paused=true;assert.equal(surrenderedActorAction(f,b.id,"release").ok,false);f.paused=false;
 assert.equal(surrenderedActorAction(f,b.id,"disarm").ok,true);assert.equal(b.disarmed,true);assert.equal(b.inventory.some(r=>r.itemId==="crossbow"||r.itemId==="dagger"),false);assert.ok(b.inventory.some(r=>r.itemId==="bolt"));assert.deepEqual(b.equipment,{});
 const ground=groundItems(f,b);assert.equal(ground.length,2);const dropped=ground.find(r=>r.itemId==="crossbow");assert.equal(dropped.owner,bow.owner);assert.equal(dropped.condition,bow.condition);assert.equal(dropped.legal,bow.legal);assert.equal(surrenderedActorAction(f,b.id,"disarm").ok,false);assert.equal(groundItems(f,b).length,2);
 assert.ok(pickupItem(f,b,dropped.uid,1).ok);assert.equal(groundItems(f,b).length,1);
 Object.assign(f.player,{x:39,y:40});assert.equal(surrenderedActorAction(f,b.id,"release").ok,false);Object.assign(f.player,{x:40,y:40});
 assert.equal(surrenderedActorAction(f,b.id,"release").ok,true);assert.equal(nearbySurrendered(f).length,0);assert.equal(nearbyObjects(f.player,f).some(o=>o.id===id),false);assert.equal(hostileActors(f).length,0);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(loaded.encounter.actors[b.id].released,true);assert.equal(loaded.encounter.actors[b.id].disarmed,true);assert.equal(groundItems(loaded,b).length,1);stepEncounter(loaded,scene,{moveCompanion:false});assert.equal(loaded.encounter.active,false);
}
console.log("COMBAT-002F R1: living interaction, real disarm/drop, ownership, guards, release and persistence");

{
 const {DEV_HOSTILES,spawnDevGroup,nearbySurrendered,surrenderedActorAction,captiveActors,CAPTIVE_RULES,stepCaptives}=await import("../systems/party-combat.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});assert.ok(spawnDevGroup(f,scene,"melee"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(a,{x:41,y:40,surrendered:true});b.vitals.hp=0;f.encounter.active=false;
 assert.equal(surrenderedActorAction(f,a.id,"capture").ok,false);assert.equal(surrenderedActorAction(f,a.id,"disarm").ok,true);assert.equal(surrenderedActorAction(f,a.id,"capture").ok,true);assert.equal(surrenderedActorAction(f,a.id,"capture").ok,false);
 assert.equal(captiveActors(f).length,1);assert.equal(f.encounter.members.includes(a.id),false);
 const o=nearbyObjects(f.player,f).find(o=>o.id===a.id+".surrender");assert.ok(o);assert.ok(objectActions(o,f).some(o=>o.id==="hold"));
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(captiveActors(loaded).length,1);assert.equal(loaded.encounter.actors[a.id].captiveOrder,"follow");
 Object.assign(f.player,{x:45,y:40});const before=a.x;stepEncounter(f,scene,{moveCompanion:false});assert.equal(a.x,before+1);assert.equal(a.y,40);
 a.cooldown=0;const wall={...scene,blocked:(x,y)=>x===a.x+1&&y===a.y};const old={x:a.x,y:a.y};stepCaptives(f,wall,[]);assert.notDeepEqual({x:a.x,y:a.y},{x:old.x+1,y:old.y});
 Object.assign(f.player,{x:a.x-1,y:a.y});assert.equal(surrenderedActorAction(f,a.id,"hold").ok,true);const spot={x:a.x,y:a.y};Object.assign(f.player,{x:a.x-4,y:a.y});a.cooldown=0;stepCaptives(f,scene,[]);assert.deepEqual({x:a.x,y:a.y},spot);
 Object.assign(f.player,{x:a.x-8,y:a.y});f.paused=true;stepCaptives(f,scene,[]);assert.equal(a.unattendedTicks,0);f.paused=false;
 for(let i=0;i<CAPTIVE_RULES.escapeTicks-1;i++)stepCaptives(f,scene,[]);assert.equal(a.captive,true);
 const half=loadGame(JSON.stringify(serializeGame(f)));assert.ok(half);assert.equal(half.encounter.actors[a.id].unattendedTicks,CAPTIVE_RULES.escapeTicks-1);
 const events=[];stepCaptives(f,scene,events);assert.equal(captiveActors(f).length,0);assert.equal(a.fleeing,true);assert.equal(a.vitals.hp>0,true);assert.equal(events.length,0);for(let i=0;i<200&&!a.escaped;i++){a.cooldown=0;stepCaptives(f,scene,[]);}assert.equal(a.escaped,true);assert.equal(nearbySurrendered(f).length,0);
 const after=loadGame(JSON.stringify(serializeGame(f)));assert.ok(after);assert.equal(after.encounter.actors[a.id].escaped,true);
}
console.log("COMBAT-002F R2: custody, local escort, hold, collision, pause, unattended escape and save");

{
 const {DEV_HOSTILES,spawnDevGroup,surrenderedActorAction}=await import("../systems/party-combat.js");
 const {captiveDialogueActor}=await import("../systems/interactions.js");
 const {authoredDialogues}=await import("../story/dialogue-catalog.js");
 const {validateDialogue,beginDialogue,dialoguePresentation,selectDialogueChoice}=await import("../systems/dialogue.js");
 const scene={id:s.id,width:96,height:96,blocked:()=>false};
 const f=defensiveFixture();f.encounter=normalizeEncounter();Object.assign(f.player,{x:40,y:40});f.player.vitals=combatView(f).player;assert.ok(spawnDevGroup(f,scene,"melee"));
 const [a,b]=DEV_HOSTILES.map(id=>f.encounter.actors[id]);Object.assign(a,{x:41,y:40,surrendered:true});b.vitals.hp=0;f.encounter.active=false;f.dialogueMemory={};f.journal=normalizeJournal();f.clock={day:1,hour:12,minute:0};
 assert.ok(authoredDialogues.every(validateDialogue));assert.equal(captiveDialogueActor(f,a.id),null);
 assert.ok(surrenderedActorAction(f,a.id,"disarm").ok);assert.ok(surrenderedActorAction(f,a.id,"capture").ok);
 const n=captiveDialogueActor(f,a.id);assert.ok(n?.captiveDialogue);const obj=nearbyObjects(f.player,f).find(o=>o.actorId===a.id);assert.ok(objectActions(obj,f).some(o=>o.id==="talk_captive"));
 const memory=beginDialogue(f.dialogueMemory,a.id,1),ctx={memory};assert.ok(dialoguePresentation(n.dialogue,"hello",ctx).choices.some(c=>c.id==="ask_ambush"));
 const result=selectDialogueChoice(n.dialogue,"hello","ask_ambush",ctx);assert.equal(result.next,"captive_ambush");const spoken=dialoguePresentation(n.dialogue,result.next,ctx).text;
 assert.equal(recordHeard(f,a.id,result.next,spoken),true);assert.equal(recordHeard(f,a.id,result.next,spoken),false);assert.equal(recordHeard(f,a.id,"unknown","fake"),false);
 assert.equal(dialoguePresentation(n.dialogue,"hello",ctx).choices.some(c=>c.id==="ask_ambush"),false);assert.equal(selectDialogueChoice(n.dialogue,"hello","ask_ambush",ctx).ok,false);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);assert.equal(loaded.dialogueMemory[a.id].choices["hello:ask_ambush"],1);assert.equal(loaded.journal.statements[a.id+":captive_ambush"].text,spoken);
 f.encounter.active=true;assert.equal(captiveDialogueActor(f,a.id),null);f.encounter.active=false;f.paused=true;assert.equal(captiveDialogueActor(f,a.id),null);f.paused=false;
 Object.assign(f.player,{x:39,y:40});assert.equal(captiveDialogueActor(f,a.id),null);Object.assign(f.player,{x:40,y:40});
 assert.ok(surrenderedActorAction(f,a.id,"release").ok);assert.equal(captiveDialogueActor(f,a.id),null);assert.equal(recordHeard(f,a.id,"captive_intent","late"),false);
 assert.equal(normalizeJournal(f.journal).statements[a.id+":captive_ambush"].text,spoken);
}
console.log("COMBAT-002F R3: captive dialogue, remembered refusal, journal provenance, save and access guards");

{
 const {FAUNA_SPECIES,FAUNA_SPAWNS}=await import("../assets/catalogs/fauna/fauna-catalog.js");
 const {ensureFauna,stepFauna,faunaActors,FAUNA_KEY}=await import("../systems/fauna.js");
 const {definition}=await import("../systems/inventory.js");
 const f=defensiveFixture();Object.assign(f.player,{map:s.id,floor:0,x:81,y:85});f.objects={};f.paused=false;
 const record=ensureFauna(f,s);assert.equal(record.actors.length,10);assert.equal(new Set(record.actors.map(a=>a.id)).size,10);assert.equal(new Set(record.actors.map(a=>a.x+","+a.y)).size,10);
 for(const a of record.actors){assert.ok(!s.blocked(a.x,a.y));assert.ok(!s.objects.has(a.y*s.width+a.x));assert.ok(FAUNA_SPECIES[a.species].habitats.includes(s.tile(a.x,a.y)));assert.ok(a.loot.every(r=>definition(r.itemId)));}
 assert.equal(ensureFauna(f,s),record);const copy=structuredClone(f);const loaded=loadGame(JSON.stringify(serializeGame(copy)));assert.ok(loaded);assert.deepEqual(ensureFauna(loaded,s).actors,record.actors);
 const a=record.actors[0];a.hp=0;a.loot=[];const dead=loadGame(JSON.stringify(serializeGame(f)));assert.equal(ensureFauna(dead,s).actors[0].hp,0);assert.deepEqual(ensureFauna(dead,s).actors[0].loot,[]);
 const scene={id:s.id,width:96,height:96,blocked:()=>false,tile:()=>"grass"};const test=defensiveFixture();Object.assign(test.player,{map:s.id,floor:0,x:81,y:85});test.objects={};test.encounter=normalizeEncounter();const animals=ensureFauna(test,scene).actors;
 for(const a of animals){if(a.species==="rabbit"){Object.assign(test.player,{x:a.x-1,y:a.y});const before=Math.abs(test.player.x-a.x)+Math.abs(test.player.y-a.y);assert.ok(stepFauna(test,scene));assert.equal(a.mode,"flee");assert.ok(Math.abs(test.player.x-a.x)+Math.abs(test.player.y-a.y)>before);break;}}
 test.paused=true;const snapshot=JSON.stringify(test.objects[FAUNA_KEY]);assert.equal(stepFauna(test,scene),false);assert.equal(JSON.stringify(test.objects[FAUNA_KEY]),snapshot);
 assert.equal(faunaActors({...test,player:{...test.player,map:"city_001"}}).length,0);
}
console.log("ANIMALS-001 R1A: 10 local fauna, species catalog/loot definitions, habitat, flee, pause and save persistence");

{
 const {ensureFauna,faunaActors}=await import("../systems/fauna.js?v=1.2.0");
 const {huntAction,huntingTargets}=await import("../systems/party-combat.js?v=1.8.26");
 const f=defensiveFixture();f.encounter=normalizeEncounter();f.objects={};f.paused=false;
 Object.assign(f.player,{x:81,y:85});const a=ensureFauna(f,s).actors.find(a=>a.species==="rabbit");
 const scene={id:s.id,width:s.width,height:s.height,blocked:()=>false,tile:()=>"meadow"};
 Object.assign(f.player,{x:a.x-1,y:a.y});f.player.vitals=combatView(f).player;f.encounter.rng=123456789;
 const energy=f.player.vitals.energy;assert.ok(huntingTargets(f).includes(a));assert.equal(huntAction(f,scene,"not-an-animal").ok,false);
 f.encounter.active=true;assert.equal(huntAction(f,scene,a.id).ok,false);f.encounter.active=false;
 a.hp=1;const r=huntAction(f,scene,a.id);assert.ok(r.ok&&r.dead);assert.equal(a.hp,0);assert.ok(f.player.vitals.energy<energy);assert.equal(f.encounter.active,false);assert.equal(huntAction(f,scene,a.id).ok,false);
 const corpse=nearbyObjects(f.player,f).find(o=>o.id===a.id+".body");assert.ok(corpse);assert.ok(isContainer(corpse));
 useObject(f,corpse,"open");const row=containerItems(f,corpse)[0];assert.ok(row);assert.ok(transferObjectItem(f,corpse,"take",row.uid,1).ok);assert.equal(transferObjectItem(f,corpse,"take",row.uid,1).ok,false);
 const loaded=loadGame(JSON.stringify(serializeGame(f)));assert.ok(loaded);const dead=ensureFauna(loaded,s).actors.find(v=>v.id===a.id);assert.equal(dead.hp,0);assert.equal(dead.loot.length,1);
 const prey=faunaActors(f).find(v=>v.hp>0);Object.assign(f.player,{x:prey.x-3,y:prey.y});f.inventory=normalizeInventory([{itemId:"shortbow",quantity:1},{itemId:"arrow",quantity:2}]);f.equipment={mainHand:f.inventory[0].uid,offHand:f.inventory[0].uid};f.encounter.playerCooldown=0;f.player.vitals.energy=100;
 const wall={...scene,blocked:(x,y)=>x===prey.x-1&&y===prey.y};assert.equal(huntAction(f,wall,prey.id).ok,false);assert.equal(f.inventory[1].quantity,2);
 const shot=huntAction(f,scene,prey.id,"heavy");assert.ok(shot.ok);assert.equal(f.inventory.find(r=>r.itemId==="arrow").quantity,1);assert.equal(f.encounter.active,false);assert.equal(huntAction(f,scene,prey.id).ok,false);
}
console.log("ANIMALS-001 R1B1: M08 explicit hunt, shared energy/cooldown/ammunition, carcass M07 and persistence");

{
 const {ensureFauna,hitFauna,stepFauna}=await import("../systems/fauna.js?v=1.2.0");const f=defensiveFixture();f.encounter=normalizeEncounter();f.objects={};f.paused=false;Object.assign(f.player,{x:81,y:85});const scene={id:s.id,width:s.width,height:s.height,blocked:()=>false,tile:()=>"meadow"};const a=ensureFauna(f,scene).actors.find(a=>a.species==="roe");Object.assign(f.player,{x:a.x-8,y:a.y});hitFauna(a,1);assert.ok(stepFauna(f,scene));assert.equal(a.mode,"flee");assert.equal(a.alarmTicks,11);
}

{
 const {FAUNA_ART,FAUNA_DIRECTIONS,FAUNA_CLIPS,faunaFrame}=await import("../assets/catalogs/fauna/fauna-art-v1.js");
 const {faunaClip}=await import("../engine/fauna-artwork.js");
 assert.equal(Object.keys(FAUNA_ART).length,3);assert.equal(FAUNA_DIRECTIONS.length,4);assert.equal(Object.keys(FAUNA_CLIPS).length,5);
 for(const a of Object.values(FAUNA_ART)){const svg=await readFile(new URL("../"+a.atlas,import.meta.url),"utf8");assert.equal((svg.match(/<svg x=/g)||[]).length,80);for(const path of Object.values(a.directions))assert.match(await readFile(new URL("../"+path,import.meta.url),"utf8"),/viewBox="0 0 64 64"/);}
 assert.deepEqual(faunaFrame("idle","south",0),{x:0,y:0,w:64,h:64,frame:0});assert.equal(faunaFrame("walk","east",125).y,384);assert.equal(faunaFrame("death","north",99999).frame,3);assert.equal(faunaFrame("flee","west",320).frame,0);assert.equal(faunaClip({hp:0}),"death");assert.equal(faunaClip({hp:1,mode:"flight"}),"flee");assert.equal(faunaClip({hp:1,mode:"flight",hurtTicks:2}),"hit");
}
console.log("ANIMALS-001 R1B2: 240 atlas cells, direction/clip bounds and one-shot poses");

{
 const {MAIN_PROLOGUE_ID}=await import("../story/quest-catalog.js");
 const {survivorDialogue}=await import("../story/survivor-dialogue.js");
 const {beginDialogue,dialoguePresentation,selectDialogueChoice,nearbyDialogueActor}=await import("../systems/dialogue.js");
 const {graphForActor}=await import("../story/dialogue-catalog.js");
 const {recruitJasonAtAwakening}=await import("../systems/party-combat.js");
 const hero={player:{...v.bundle.spawn,heroProfile:makeProfile("wanderer"),prologue:{id:"prl-caravan-v1",intro:"complete",awakening:"pending"}},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},dialogueMemory:{},quests:{},encounter:normalizeEncounter()};
 assert.deepEqual(updateQuests(hero,QUESTS),[]);
 assert.ok(recruitJasonAtAwakening(hero,s));hero.player.prologue.awakening="complete";
 assert.ok(updateQuests(hero,QUESTS).some(e=>e.id===MAIN_PROLOGUE_ID&&e.type==="discovered"));
 const main=()=>questPresentation(hero,QUESTS).find(q=>q.id===MAIN_PROLOGUE_ID);
 assert.deepEqual(main().goals.map(g=>g.id),["awaken","party","wreck","baggage"]);
 assert.ok(main().goals.find(g=>g.id==="party").done);
 examine("wreck1",hero);assert.ok(main().goals.find(g=>g.id==="survivor"));
 assert.ok(!main().goals.some(g=>g.id==="scout"));
 const survivor="prologue_001.obj.survivor";
 hero.player={...hero.player,x:81,y:56};assert.equal(nearbyDialogueActor(s,hero.player,graphForActor,2)?.id,survivor);
 const mem=beginDialogue(hero.dialogueMemory,survivor,hero.clock.day),ctx={memory:mem};
 assert.equal(selectDialogueChoice(survivorDialogue,"survivor_start","help",ctx).next,"survivor_aid");
 updateQuests(hero,QUESTS);assert.ok(main().goals.find(g=>g.id==="survivor").done);assert.ok(!main().goals.find(g=>g.id==="aid").done);
 assert.equal(selectDialogueChoice(survivorDialogue,"survivor_aid","aid",ctx).next,"survivor_stable");updateQuests(hero,QUESTS);assert.ok(main().goals.find(g=>g.id==="aid").done);
 assert.equal(selectDialogueChoice(survivorDialogue,"survivor_account","acknowledge",ctx,0).ok,false);
 const last=dialoguePresentation(survivorDialogue,"survivor_account",ctx,2);assert.ok(recordHeard(hero,survivor,"survivor_account",last.fullText));
 assert.equal(selectDialogueChoice(survivorDialogue,"survivor_account","acknowledge",ctx,2).next,"survivor_wait");updateQuests(hero,QUESTS);
 assert.ok(main().goals.find(g=>g.id==="scout"));assert.ok(!main().goals.find(g=>g.id==="scout").done);
 hero.encounter.actors[SCOUT]={x:36,y:46,vitals:{hp:20}};updateQuests(hero,QUESTS);assert.ok(!main().goals.find(g=>g.id==="scout").done);
 hero.encounter.actors[SCOUT].surrendered=true;assert.ok(updateQuests(hero,QUESTS).some(e=>e.id===MAIN_PROLOGUE_ID&&e.goal==="scout"));
 assert.equal(main().status,"in_progress");assert.equal(main().continuationPending,undefined);
 assert.ok(main().goals.find(g=>g.id==="camp"));assert.ok(!main().goals.find(g=>g.id==="camp").done);
 const {CAMP_HOSTILES,ensureCampHostiles}=await import("../systems/party-combat.js");
 assert.equal(ensureCampHostiles(hero,s),true);
 assert.equal(CAMP_HOSTILES.filter(id=>hero.encounter.actors[id]).length,4,"all authored camp spawn tiles must be walkable");
 for(const id of CAMP_HOSTILES)hero.encounter.actors[id].surrendered=true;
 assert.ok(updateQuests(hero,QUESTS).some(e=>e.id===MAIN_PROLOGUE_ID&&e.goal==="camp"));
 assert.equal(main().status,"in_progress");assert.equal(main().continuationPending,undefined);
 const {RESCUE_HOSTAGES,RESCUE_SURVIVOR,rescueAction,stepRescueEscort}=await import("../systems/party-combat.js");
 assert.equal(rescueAction(hero,s,"hostages").ok,false);
 const cageApproaches=[[17,20],[17,21],[17,22],[18,19],[19,19],[20,20],[20,21],[20,22],[18,23],[19,23]].filter(([x,y])=>!s.blocked(x,y)&&!Object.values(hero.encounter.actors).some(a=>a.x===x&&a.y===y&&a.vitals.hp>0));
 assert.ok(cageApproaches.length,"reachable cage interaction tile");
 let freed=false,lastRescue;
 for(const [x,y] of cageApproaches){hero.player={...hero.player,x,y};lastRescue=rescueAction(hero,s,"hostages");if(lastRescue.ok){freed=true;break;}}
 assert.ok(freed,lastRescue?.message);
 assert.equal(RESCUE_HOSTAGES.filter(id=>hero.encounter.actors[id]?.escort).length,3);
 assert.equal(rescueAction(hero,s,"hostages").ok,false);
 updateQuests(hero,QUESTS);assert.ok(main().goals.find(g=>g.id==="hostages").done);
 hero.player={...hero.player,x:81,y:56};assert.equal(rescueAction(hero,s,"survivor").ok,true);
 updateQuests(hero,QUESTS);assert.ok(main().goals.find(g=>g.id==="escort").done);
 hero.encounter=normalizeEncounter(JSON.parse(JSON.stringify(hero.encounter)));
 assert.ok([...RESCUE_HOSTAGES,RESCUE_SURVIVOR].every(id=>hero.encounter.actors[id]?.escort));
 const {yieldCompanion:yieldEscort}=await import("../systems/party-combat.js");
 const escort=hero.encounter.actors[RESCUE_SURVIVOR];
 const openScene={id:"prologue_001",width:96,height:96,blocked:(x,y)=>x<0||y<0||x>=96||y>=96};
 const isolated={...hero,player:{...hero.player,x:40,y:40},encounter:normalizeEncounter({version:1,actors:{[RESCUE_SURVIVOR]:{...escort,x:41,y:40,cooldown:0}}})};
 assert.ok(yieldEscort(isolated,openScene,41,40),"civilian yields to hero");
 assert.notDeepEqual([isolated.encounter.actors[RESCUE_SURVIVOR].x,isolated.encounter.actors[RESCUE_SURVIVOR].y],[41,40]);
 const follower=isolated.encounter.actors[RESCUE_SURVIVOR];follower.x=30;follower.y=30;follower.cooldown=0;
 const before=Math.abs(follower.x-40)+Math.abs(follower.y-40);
 assert.ok(stepRescueEscort(isolated,openScene));
 assert.ok(Math.abs(follower.x-40)+Math.abs(follower.y-40)<before);
 assert.equal(main().status,"in_progress");assert.equal(main().continuationPending,undefined);
 const {FINALE_READY}=await import("../story/quest-catalog.js");
 const {questConditionMet:finaleCondition}=await import("../systems/quests.js");
 const {jasonFollowup:finaleDialogue}=await import("../story/jason-awakening.js");
 assert.equal(finaleCondition(FINALE_READY,hero),false);
 hero.player.vitals={...hero.player.vitals,hp:50};
 for(const [i,id] of ["prologue_001.obj.jason",...RESCUE_HOSTAGES,RESCUE_SURVIVOR].entries())Object.assign(hero.encounter.actors[id],{x:hero.player.x+i%3,y:hero.player.y+1+Math.floor(i/3)});
 assert.ok(finaleCondition(FINALE_READY,hero),JSON.stringify(FINALE_READY.conditions.filter(c=>!finaleCondition(c,hero))));
 hero.encounter.active=true;assert.equal(finaleCondition(FINALE_READY,hero),false);hero.encounter.active=false;
 assert.ok(!finaleDialogue(true,false).nodes.wake_hub.choices.some(c=>c.id==="rescue_finale"));
 const graph=finaleDialogue(true,true),memory=beginDialogue(hero.dialogueMemory,"prologue_001.obj.jason",hero.clock.day);
 assert.equal(selectDialogueChoice(graph,"wake_hub","rescue_finale",{memory}).next,"rescue_finale");
 assert.equal(selectDialogueChoice(graph,"rescue_finale","confirm_departure",{memory},1).ok,true);
 updateQuests(hero,QUESTS);assert.ok(main().goals.find(g=>g.id==="finale").done);
 assert.equal(main().continuationPending,true);assert.equal(hero.quests[MAIN_PROLOGUE_ID].resolvedAt,null);
 assert.deepEqual(normalizeQuests(JSON.parse(JSON.stringify(hero.quests))),hero.quests);
 assert.ok(normalizeJournal(JSON.parse(JSON.stringify(hero.journal))).statements[survivor+":survivor_account"]);
 assert.deepEqual(updateQuests(hero,QUESTS),[]);
}
console.log("STORY-001B: main quest discovered on awakening, staged objectives, survivor proximity/aid/testimony, real scout state, persisted progress, no premature finale.");


// Curated finds remain real container stock and use the exact same save and transfer path.
for(const [id,item] of [["prologue_001.obj.stash","amber-road-pendant"],["prologue_001.obj.loot1","road-chronicle"]]){
 const o=objects.find(v=>v.id===id);assert.ok(o,id);
 const at=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({map:s.id,floor:0,x:o.geometry.x+dx,y:o.geometry.y+dy})).find(p=>!s.blocked(p.x,p.y)&&nearbyObjects(p).some(v=>v.id===id));assert.ok(at);
 const f={player:at,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
 useObject(f,o,"open");const row=containerItems(f,o).find(v=>v.itemId===item);assert.ok(row,item);
 assert.ok(transferObjectItem(f,o,"take",row.uid,1).ok);assert.equal(f.inventory.find(v=>v.itemId===item).origin,id);
 const copy=JSON.parse(JSON.stringify(serializeGame(f))).state;assert.ok(!containerItems(copy,o).some(v=>v.itemId===item));
 useObject(copy,o,"open");useObject(copy,o,"open");assert.ok(!containerItems(copy,o).some(v=>v.itemId===item));
 const legacy={...f,inventory:[],objects:{[id]:{opened:true,taken:true}}};assert.equal(containerItems(legacy,o).length,0);
}
{
 const {CAMP_HOSTILES,normalizeEncounter}=await import("../systems/party-combat.js"),id=CAMP_HOSTILES[3];
 const a=normalizeEncounter({version:1,actors:{[id]:{x:17,y:18}}}).actors[id];assert.ok(a.inventory.some(v=>v.itemId==="watch-medallion"));
 a.vitals.hp=0;const at=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({map:s.id,floor:0,x:a.x+dx,y:a.y+dy})).find(p=>!s.blocked(p.x,p.y));assert.ok(at);
 const f={player:at,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},encounter:{version:1,actors:{[id]:a},members:[]}};
 const o=nearbyObjects(at,f).find(v=>v.id===id+".body");assert.ok(o);useObject(f,o,"open");const row=containerItems(f,o).find(v=>v.itemId==="watch-medallion");assert.ok(row);
 assert.ok(transferObjectItem(f,o,"take",row.uid,1).ok);assert.equal(f.inventory[0].owner,"gracz");assert.equal(f.inventory[0].origin,id);
 const loaded=normalizeEncounter(f.encounter);assert.ok(!loaded.actors[id].inventory.some(v=>v.itemId==="watch-medallion"));assert.equal(loaded.actors[id].vitals.hp,0);
}
console.log("PASS M07 curated cache, travel journal, real guard inventory, persistent unique finds");

// M08 Combat 2.0 regression suite, included in the existing runtime CI.
await import("./combat-2.mjs");

// M08 AI regression suite, run with existing runtime CI.
await import("./combat-ai.mjs");

// Regional combat regression suite.
await import("./regional-combat.mjs");

// M04/M05 paid training regression suite.
await import("./training.mjs");

// M05 combat, economy and book study regression.
await import("./perks-books.mjs");

// M06 profession progression and saved qualification.
await import("./professions.mjs");

// M06/M19 paid employment regression.
await import("./employment.mjs");

// M11 active medic and per-member role regression.
await import("./party-roles.mjs");

// M11 event-driven loyalty and morale.
await import("./party-bonds.mjs");

// M11 logistician and commander roles.
await import("./party-support.mjs");

// M11 scout and negotiator support.
await import("./party-recon.mjs");

// M11 mage and specialist.
await import("./party-mage-specialist.mjs");

// M11 personal companion requests.
await import("./party-missions.mjs");

// M11 voluntary separation and conflict recovery.
await import("./party-autonomy.mjs");

// M11 independent companion development.
await import("./party-progression.mjs");
