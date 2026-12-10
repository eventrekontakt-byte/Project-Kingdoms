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
const objects=[...new Set(s.objects.values())];assert.equal(objects.filter(o=>o.type==="actor_marker").length,11);assert.equal(objects.filter(o=>o.type==="corpse").length,8);assert.ok(objects.some(o=>o.type==="wagon"));assert.ok(objects.some(o=>o.type==="tree"));assert.equal(s.worldExits.length,0);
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
for(const scenario of Object.keys(SCENARIOS)){const plan=plannedBaggage(makeProfile(scenario));assert.ok(plan?.loot.length);assert.equal(plan.loot.find(r=>r.itemId==="coins")?.quantity||0,plan.coins);assert.ok(plan.loot.every(r=>r.owner==="gracz"&&r.legal==="legal"&&r.origin===BAGGAGE_ID));assert.equal(plan.loot.find(r=>r.itemId==="water-flask").waterPortions,3);}
for(const stage of LIFEPATH_STAGES){assert.deepEqual(Object.keys(LIFE_BAGGAGE[stage.id]).sort(),stage.options.map(o=>o.id).sort());for(const option of stage.options)assert.ok(plannedBaggage(makeProfile("wanderer","custom",{...scenarioHistory("wanderer"),[stage.id]:option.id}))?.loot.length);}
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
