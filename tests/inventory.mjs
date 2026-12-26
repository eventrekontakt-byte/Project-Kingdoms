import assert from "node:assert/strict";
import {ITEMS,CATEGORIES,SLOTS} from "../assets/catalogs/items/item-catalog.js";
import {normalizeInventory,normalizeEquipment,addItems,inventorySummary,carryCapacity,burdenFor,conditionMultiplier,equipItem,unequip,heldArtwork,equipmentArmor,armorPieces} from "../systems/inventory.js";
import {dropItem,pickupItem,gatherResource,resourceAt,groundItems,nearbyWorldItems} from "../systems/world-items.js";
import {serializeGame} from "../save/storage.js";
import {normalizeVitals,vitalLimits,advanceNeeds,regenerateEnergy,consumeItem,restPlayer,fillFlask,needLevel,conditionEffects,conditionAttributes,conditionSummary} from "../systems/vitals.js";
assert.equal(Object.keys(CATEGORIES).length,16);assert.equal(Object.keys(SLOTS).length,12);
assert.equal(Object.keys(ITEMS).length,125);assert.equal(ITEMS.builder_kit.category,"tools");for(const [id,item] of Object.entries(ITEMS).filter(([id])=>id.startsWith("fauna."))){assert.equal(item.id,id);assert.equal(item.category,"raw");assert.ok(item.stackable&&item.weightKg>0);assert.deepEqual(item.effects,[]);}assert.equal(Object.keys(ITEMS).filter(id=>id.startsWith("fauna.")).length,6);assert.ok(ITEMS.shortbow.twoHanded);assert.ok(ITEMS.arrow.stackable);assert.equal(ITEMS['fishing-rod'].category,'tools');assert.equal(ITEMS['fishing-rod'].stackable,false);assert.equal(ITEMS['river-fish'].category,'raw');assert.equal(ITEMS.flour.category,'intermediate');assert.equal(ITEMS['cooked-fish'].category,'food');assert.deepEqual(ITEMS['river-fish'].effects,[]);
const inventory=normalizeInventory(["Chleb","legacy",{foo:1}]),equipment={};
assert.equal(inventory[0].itemId,"bread");assert.equal(inventory[1].legacy,"legacy");assert.deepEqual(inventory[2].legacy,{foo:1});
assert.equal(normalizeInventory(["Chleb","Chleb"])[0].quantity,2);
addItems(inventory,[{itemId:"bread",quantity:2}]);assert.equal(inventory[0].quantity,3);
addItems(inventory,[{itemId:"bread",quality:"good"},{itemId:"bread",owner:"kupiec"}]);assert.equal(inventory.filter(r=>r.itemId==="bread").length,3);
addItems(inventory,[{itemId:"sword"},{itemId:"greatsword"},{itemId:"shield"},{itemId:"ring",quantity:2}]);
const get=id=>inventory.find(r=>r.itemId===id).uid;
assert.equal(equipItem(inventory,equipment,get("greatsword"),"mainHand",{STR:10}).ok,false);
assert.ok(equipItem(inventory,equipment,get("sword"),"mainHand",{STR:10}).ok);
assert.ok(equipItem(inventory,equipment,get("shield"),"offHand",{STR:10}).ok);
const mass=inventorySummary(inventory,10).mass;
assert.ok(equipItem(inventory,equipment,get("greatsword"),"mainHand",{STR:11}).ok);assert.equal(equipment.mainHand,equipment.offHand);assert.equal(inventorySummary(inventory,10).mass,mass);
assert.ok(equipItem(inventory,equipment,get("shield"),"offHand",{STR:11}).ok);assert.equal(equipment.mainHand,undefined);
assert.ok(equipItem(inventory,equipment,get("ring"),"ring1",{}).ok);assert.ok(equipItem(inventory,equipment,get("ring"),"ring2",{}).ok);assert.notEqual(equipment.ring1,equipment.ring2);
assert.ok(unequip(equipment,"ring1"));assert.equal(equipment.ring1,undefined);
assert.deepEqual(normalizeEquipment(equipment,inventory),equipment);
assert.equal(carryCapacity(10),40);assert.equal(inventorySummary(inventory,10).unknown,2);
assert.deepEqual([.5,.51,.75,.751,1,1.001,1.25,1.251].map(r=>burdenFor(r*40,40).speed),[1,.95,.95,.85,.85,.5,.5,0]);
assert.deepEqual([100,90,89,70,69,40,39,10,9,1,0].map(conditionMultiplier),[1,1,.95,.95,.85,.85,.65,.65,.4,.4,0]);
const payload=serializeGame({player:{map:"overworld",floor:0,x:1,y:1},clock:{day:1,hour:8,minute:0},inventory,equipment});
assert.deepEqual(payload.state.inventory,normalizeInventory(inventory));assert.deepEqual(payload.state.equipment,equipment);
assert.deepEqual(normalizeInventory(payload.state.inventory),payload.state.inventory);
console.log("M07 catalog, legacy preservation, stack identity, gear, two-handed conflicts, weight and condition thresholds verified");

const ws={player:{map:"test",floor:0,x:1,y:2},objects:{},equipment:{},inventory:normalizeInventory([{itemId:"bread",quantity:3}])};
const breadUid=ws.inventory[0].uid;assert.equal(dropItem(ws,breadUid,4).ok,false);
ws.equipment.mainHand=breadUid;assert.equal(dropItem(ws,breadUid,1).ok,false);ws.equipment={};
assert.ok(dropItem(ws,breadUid,2).ok);assert.equal(ws.inventory[0].quantity,1);
const pile=groundItems(ws,ws.player);assert.equal(pile[0].quantity,2);
assert.equal(pickupItem(ws,{...ws.player,x:9},pile[0].uid,1).ok,false);
assert.ok(pickupItem(ws,ws.player,pile[0].uid,2).ok);assert.equal(ws.inventory[0].quantity,3);assert.equal(groundItems(ws,ws.player).length,0);
const e={id:"visual-nature:1:2",kind:"detail",assetId:"rock_small",x:1,y:2,path:"stone.svg"};
const art={plan:{instances:[e]},images:new Map([["stone.svg",{}]])};
assert.equal(resourceAt(ws,ws.player,art),e);assert.ok(gatherResource(ws,ws.player,art).ok);assert.equal(gatherResource(ws,ws.player,art).ok,false);
assert.equal(ws.inventory.find(r=>r.itemId==="nature.rock_small").quantity,1);
const restored=JSON.parse(JSON.stringify(ws));assert.equal(resourceAt(restored,restored.player,art),null);
assert.equal(resourceAt({...ws,objects:{}},ws.player,art),e);
console.log("World items: drop/pickup conservation, equipment guard, range, persisted gathering");

const oldNatural=normalizeInventory([{itemId:"nature.rock_small",quantity:1,owner:"gracz",origin:"prologue_001:visual-nature:1:2"},{itemId:"nature.rock_small",quantity:3,owner:"gracz",origin:"prologue_001:visual-nature:2:2"},{itemId:"nature.rock_small",quantity:2,owner:"gracz",quality:"good",origin:"prologue_001:visual-nature:3:2"}]);
assert.equal(oldNatural.length,2);assert.equal(oldNatural[0].quantity,4);assert.equal(oldNatural[1].quantity,2);assert.equal(oldNatural[0].origin,"nature.gathered");
const e2={...e,id:"visual-nature:2:2",x:2};const art2={plan:{instances:[e,e2]},images:art.images};assert.ok(gatherResource(ws,{...ws.player,x:2},art2).ok);assert.equal(ws.inventory.filter(r=>r.itemId==="nature.rock_small").length,1);assert.equal(ws.inventory.find(r=>r.itemId==="nature.rock_small").quantity,2);
assert.ok(equipItem(inventory,equipment,get("sword"),"mainHand",{STR:10}).ok);assert.ok(equipItem(inventory,equipment,get("shield"),"offHand",{STR:10}).ok);assert.deepEqual(heldArtwork(inventory,equipment),{main:"sword",off:"shield"});assert.ok(equipItem(inventory,equipment,get("greatsword"),"mainHand",{STR:11}).ok);assert.deepEqual(heldArtwork(inventory,equipment),{main:"greatsword",off:null});unequip(equipment,"mainHand");assert.deepEqual(heldArtwork(inventory,equipment),{main:null,off:null});

const eater={player:{heroProfile:{attributes:{END:12},modifiers:{END:2}}},inventory:normalizeInventory([{itemId:"bread",quantity:2},{itemId:"bandage"},{itemId:"water-flask"},{itemId:"cheese",condition:0}]),equipment:{}};
assert.equal(vitalLimits(eater.player).hp,116);
assert.deepEqual(normalizeVitals(undefined,eater.player),{hp:116,energy:116,satiety:100,hydration:100,rest:100,morale:100,comfort:100});
assert.equal(consumeItem(eater,eater.inventory[0].uid).ok,false);
advanceNeeds(eater.player,60);assert.equal(eater.player.vitals.satiety,97);assert.equal(eater.player.vitals.hydration,95);assert.equal(eater.player.vitals.rest,96);
advanceNeeds(eater.player,60,"high");assert.equal(eater.player.vitals.satiety,92.5);assert.equal(eater.player.vitals.hydration,87.5);
const foodUid=eater.inventory[0].uid;assert.ok(consumeItem(eater,foodUid).ok);assert.equal(eater.player.vitals.satiety,100);assert.equal(eater.inventory[0].quantity,1);
assert.equal(consumeItem(eater,foodUid).ok,false);advanceNeeds(eater.player,60);assert.ok(consumeItem(eater,foodUid).ok);assert.equal(eater.inventory.some(r=>r.uid===foodUid),false);
assert.ok(eater.inventory.every(r=>!consumeItem(eater,r.uid).ok));
eater.player.vitals.energy=50;regenerateEnergy(eater.player,2);assert.ok(Math.abs(eater.player.vitals.energy-61.6)<1e-8);eater.player.vitals.hp=0;regenerateEnergy(eater.player,2);assert.equal(eater.player.vitals.hp,0);assert.ok(Math.abs(eater.player.vitals.energy-61.6)<1e-8);
const savedVitals=serializeGame({...eater,clock:{day:1,hour:8,minute:0}}).state.player.vitals;
assert.deepEqual(savedVitals,eater.player.vitals);assert.notEqual(savedVitals,eater.player.vitals);
assert.equal(normalizeVitals({hp:-1,energy:999,satiety:-10},eater.player).hp,0);assert.equal(normalizeVitals({hp:-1,energy:999,satiety:-10},eater.player).energy,116);
console.log("M10 needs: effective END, decay, consumption, limits, rejection, energy, persisted snapshot");

const waterState={player:{vitals:{hydration:50,hp:70}},inventory:normalizeInventory([{itemId:"water-flask",waterPortions:2},{itemId:"bandage",quantity:2}]),equipment:{}};
const flask=waterState.inventory[0],bandage=waterState.inventory[1];assert.equal(flask.waterPortions,2);assert.equal(normalizeInventory([{itemId:"water-flask"}])[0].waterPortions,0);
assert.equal(normalizeInventory([{itemId:"water-flask",waterPortions:99}])[0].waterPortions,3);
assert.equal(fillFlask(waterState,flask.uid).ok,false);
assert.ok(equipItem(waterState.inventory,waterState.equipment,flask.uid,"belt",{}).ok);
const waterMass=inventorySummary(waterState.inventory,10).mass;
assert.ok(consumeItem(waterState,flask.uid).ok);assert.equal(waterState.player.vitals.hydration,75);assert.equal(flask.waterPortions,1);
assert.ok(Math.abs(inventorySummary(waterState.inventory,10).mass-(waterMass-.25))<1e-8);
assert.ok(consumeItem(waterState,flask.uid).ok);assert.equal(flask.waterPortions,0);assert.equal(waterState.inventory[0].uid,flask.uid);assert.equal(consumeItem(waterState,flask.uid).ok,false);
assert.ok(consumeItem(waterState,bandage.uid).ok);assert.equal(waterState.player.vitals.hp,80);assert.equal(bandage.quantity,1);
waterState.player.vitals.hp=0;assert.equal(consumeItem(waterState,bandage.uid).ok,false);assert.equal(bandage.quantity,1);
const resting={player:{vitals:{rest:40,energy:20,satiety:70,hydration:80}},clock:{day:2,hour:23,minute:30}};
assert.ok(restPlayer(resting,60).ok);assert.deepEqual(resting.clock,{day:3,hour:0,minute:30});assert.equal(resting.player.vitals.rest,49);assert.equal(resting.player.vitals.energy,100);assert.equal(resting.player.vitals.satiety,67.75);assert.equal(resting.player.vitals.hydration,76.25);
const waterSave=serializeGame({...waterState,clock:resting.clock}).state;assert.equal(waterSave.inventory.find(x=>x.uid===flask.uid).waterPortions,0);assert.equal(waterSave.equipment.belt,flask.uid);
console.log("M10-B: finite water, worn flask, water mass, first aid, critical guard, rest clock rollover and save");

const conditionPlayer={vitals:{hp:100,energy:20,satiety:100,hydration:100,rest:100}};
assert.deepEqual([100,50.01,50,25.01,25,.01,0].map(needLevel),["normal","normal","mild","mild","severe","severe","critical"]);
for(const [hp,band,factor] of [[100,"normal",1],[75.01,"normal",1],[75,"light",1],[50.01,"light",1],[50,"moderate",.9],[25.01,"moderate",.9],[25,"severe",.75],[.01,"severe",.75],[0,"critical",0]]){
 conditionPlayer.vitals.hp=hp;const c=conditionEffects(conditionPlayer);assert.equal(c.health,band);assert.equal(c.hpPhysical,factor);assert.equal(c.movable,hp>0);
}
conditionPlayer.vitals={hp:40,energy:20,satiety:25,hydration:20,rest:90};
let c=conditionEffects(conditionPlayer);assert.equal(c.level,"severe");assert.equal(c.physical,.9*.85);assert.equal(c.energy,.5);assert.equal(c.needs.rest,"normal");
assert.deepEqual(conditionAttributes({STR:10,DEX:10,END:10,INT:10},conditionPlayer),{STR:7.65,DEX:7.65,END:7.65,INT:10});
assert.equal(vitalLimits(conditionPlayer).hp,100);assert.ok(conditionSummary(conditionPlayer).includes("Głód"));
regenerateEnergy(conditionPlayer,2);assert.equal(conditionPlayer.vitals.energy,25);assert.equal(conditionPlayer.vitals.hp,40);
conditionPlayer.vitals.hydration=0;assert.equal(conditionEffects(conditionPlayer).energy,.25);assert.ok(conditionEffects(conditionPlayer).movable);
conditionPlayer.vitals.hp=0;regenerateEnergy(conditionPlayer,10);assert.equal(conditionPlayer.vitals.energy,25);assert.equal(conditionEffects(conditionPlayer).physical,0);assert.equal(conditionEffects(conditionPlayer).movable,false);
conditionPlayer.vitals={hp:80,energy:20,satiety:70,hydration:70,rest:70,morale:0,comfort:0};assert.equal(conditionEffects(conditionPlayer).level,"normal");regenerateEnergy(conditionPlayer,1);assert.equal(conditionPlayer.vitals.energy,25);assert.equal(conditionSummary(conditionPlayer),"");
const recovering={player:{vitals:{hp:40,energy:20,satiety:24,hydration:75,rest:80}},inventory:normalizeInventory([{itemId:"bread",quantity:2},{itemId:"bandage",quantity:2}]),equipment:{}};
const food=recovering.inventory[0].uid,med=recovering.inventory[1].uid;assert.equal(conditionEffects(recovering.player).level,"severe");assert.ok(consumeItem(recovering,food).ok);assert.equal(conditionEffects(recovering.player).level,"mild");assert.ok(consumeItem(recovering,food).ok);assert.equal(conditionEffects(recovering.player).level,"normal");assert.ok(consumeItem(recovering,med).ok);assert.equal(conditionEffects(recovering.player).health,"moderate");assert.ok(consumeItem(recovering,med).ok);assert.equal(conditionEffects(recovering.player).health,"light");assert.equal(conditionEffects(recovering.player).physical,1);
console.log("M10-C health thresholds, worst-need scaling, attributes, energy regen, critical guard, recovery");

// GAMEPLAY-001E read-only projection.
const {characterSheet}=await import("../systems/character-sheet.js");
const {scenarioHistory,balancedAttributes,LIFEPATH_VERSION}=await import("../systems/hero-profile.js");
const {BAGGAGE_ID,initializeStartingBaggage}=await import("../systems/starting-baggage.js");
const cardState={player:{map:"prologue_001",floor:0,x:81,y:85,hero:{name:"Test",raceId:"elf",build:"slender",hair:"long",palette:"forest"},heroProfile:{version:2,lifepathVersion:LIFEPATH_VERSION,scenario:"soldier",creationMode:"preset",attributes:balancedAttributes(),lifepath:scenarioHistory("soldier")},prologue:{intro:"pending"},vitals:{hp:30,satiety:25,hydration:80,rest:90,energy:20}},objects:{},inventory:normalizeInventory([{itemId:"coins",quantity:7}]),equipment:{}};
assert.ok(initializeStartingBaggage(cardState));const beforeCard=JSON.stringify(cardState),sheet=characterSheet(cardState);
assert.equal(JSON.stringify(cardState),beforeCard);assert.equal(sheet.attributes.length,8);assert.equal(sheet.history.length,6);assert.equal(sheet.race,"Elf");assert.equal(sheet.coins,7);assert.equal(sheet.baggage.coins,29);assert.equal(sheet.baggage.available,true);assert.equal(sheet.vitalRows.length,7);assert.equal(sheet.condition.level,"severe");
assert.ok(sheet.attributes.find(a=>a.id==="STR").condition<0);assert.equal(sheet.attributes.find(a=>a.id==="INT").condition,0);assert.equal(sheet.load.capacity,10+3*sheet.attributes.find(a=>a.id==="STR").effective);
assert.equal(sheet.limits.hp,vitalLimits(cardState.player).hp);assert.equal(sheet.regenPerSecond,sheet.limits.energy*.05*.5);
cardState.objects[BAGGAGE_ID].loot=[];assert.equal(characterSheet(cardState).baggage.coins,0);assert.equal(characterSheet(cardState).baggage.count,0);
const legacySheet=characterSheet({player:{},inventory:[],equipment:{},objects:{}});assert.equal(legacySheet.hasProfile,false);assert.equal(legacySheet.attributes.find(a=>a.id==="INT").effective,10);assert.equal(legacySheet.baggage.available,false);assert.equal(legacySheet.formula,null);
console.log("001E read-only sheet: eight attributes, history, actual inventory/baggage, condition, legacy");

{
 const migrated=normalizeInventory([{uid:"item.1",itemId:"shortbow",quantity:1,name:"shortbow",legacy:{itemId:"shortbow"},origin:"dev.ranged-kit"},{uid:"item.2",itemId:"arrow",quantity:20,name:"arrow",legacy:{itemId:"arrow"},origin:"dev.ranged-kit"}]);
 const gear={};assert.equal(migrated[0].condition,100);assert.equal(migrated[0].quality,"normal");assert.equal(migrated[0].legacy,undefined);assert.equal(inventorySummary(migrated,10).unknown,0);assert.ok(Math.abs(inventorySummary(migrated,10).mass-1.6)<1e-8);
 assert.ok(equipItem(migrated,gear,"item.1","mainHand",{DEX:10}).ok);assert.equal(gear.mainHand,gear.offHand);assert.deepEqual(heldArtwork(migrated,gear),{main:"shortbow",off:null});
}

{
 const {applyCombatStatus,advanceStatuses,statusSummary}=await import("../systems/vitals.js");
 const state={player:{vitals:normalizeVitals({hp:90},{})},inventory:normalizeInventory([{itemId:"bandage"}]),equipment:{}};
 assert.equal(applyCombatStatus(state.player.vitals,{type:"slash",heavy:true,damage:8}),"bleeding");
 assert.equal(applyCombatStatus(state.player.vitals,{type:"slash",critical:true,damage:8}),"bleeding");assert.equal(state.player.vitals.statusEffects.bleeding,6);
 assert.equal(advanceStatuses(state.player,2),2);assert.equal(state.player.vitals.hp,88);assert.equal(state.player.vitals.statusEffects.bleeding,4);
 assert.equal(applyCombatStatus(state.player.vitals,{type:"blunt",heavy:true,damage:0}),null);
 assert.equal(applyCombatStatus(state.player.vitals,{type:"blunt",heavy:true,damage:4}),"slow");assert.equal(conditionEffects(state.player).movement,.8);assert.equal(conditionEffects(state.player).physical,1);assert.match(statusSummary(state.player.vitals),/Krwawienie/);
 assert.ok(consumeItem(state,state.inventory[0].uid).ok);assert.equal(state.player.vitals.statusEffects.bleeding,undefined);assert.equal(state.player.vitals.hp,98);assert.equal(state.inventory.length,0);
 assert.equal(advanceStatuses(state.player,4),0);assert.equal(conditionEffects(state.player).movement,1);assert.equal(state.player.vitals.statusEffects,undefined);
 assert.deepEqual(normalizeVitals({hp:90,statusEffects:{bleeding:900,slow:-1,unknown:3}},{}).statusEffects,{bleeding:6});
 state.player.vitals={hp:1,statusEffects:{bleeding:6}};assert.equal(advanceStatuses(state.player,1),1);assert.equal(state.player.vitals.hp,0);assert.equal(state.player.vitals.statusEffects,undefined);
}
console.log("COMBAT-002A: status effects, refresh, nonstacking, periodic damage, bandage, expiry, validation");

{
 const {applyCombatStatus,advanceStatuses,combatActionBlocked}=await import("../systems/vitals.js");
 const p={vitals:normalizeVitals({}, {})};
 applyCombatStatus(p.vitals,{type:"blunt",heavy:true,critical:true,damage:5});
 assert.deepEqual(p.vitals.statusEffects,{slow:4,stun:2});assert.equal(conditionEffects(p).movable,false);assert.ok(combatActionBlocked(p.vitals,"light"));assert.ok(combatActionBlocked(p.vitals,"dodge"));
 advanceStatuses(p,2);assert.equal(conditionEffects(p).movable,true);assert.equal(conditionEffects(p).movement,.8);assert.equal(combatActionBlocked(p.vitals,"heavy"),"");
 applyCombatStatus(p.vitals,{type:"slash",heavy:true,critical:true,damage:5});assert.equal(p.vitals.statusEffects.stagger,1);assert.ok(combatActionBlocked(p.vitals,"heavy"));assert.ok(combatActionBlocked(p.vitals,"parry"));assert.equal(combatActionBlocked(p.vitals,"light"),"");
 applyCombatStatus(p.vitals,{type:"pierce",critical:true,damage:5});assert.equal(p.vitals.statusEffects.weakness,5);assert.equal(conditionEffects(p).physical,.9);assert.equal(conditionEffects(p).energy,.75);
 advanceStatuses(p,5);assert.equal(conditionEffects(p).physical,1);assert.equal(conditionEffects(p).energy,1);assert.equal(combatActionBlocked(p.vitals,"heavy"),"");
 assert.equal(applyCombatStatus(p.vitals,{type:"blunt",critical:true,damage:0}),null);
}
console.log("COMBAT-002A R2: stun, stagger, weakness, expiry and action gates");

{
 const {STATUS_RULES,applyCombatStatus,advanceStatuses,combatActionBlocked}=await import("../systems/vitals.js");
 assert.equal(Object.keys(STATUS_RULES).length,8);
 const p={vitals:normalizeVitals({hp:90},{})};
 applyCombatStatus(p.vitals,{type:"slash",counter:true,critical:true,damage:8});assert.equal(p.vitals.statusEffects.disarm,4);assert.ok(combatActionBlocked(p.vitals,"parry"));assert.equal(combatActionBlocked(p.vitals,"light"),"");
 applyCombatStatus(p.vitals,{type:"blunt",heavy:true,damage:12});assert.equal(p.vitals.statusEffects.knockdown,3);assert.equal(conditionEffects(p).movable,false);assert.ok(combatActionBlocked(p.vitals,"dodge"));advanceStatuses(p,3);assert.equal(conditionEffects(p).movable,true);assert.equal(p.vitals.statusEffects.disarm,1);
 applyCombatStatus(p.vitals,{type:"slash",heavy:true,damage:5,healthRatio:.25});assert.equal(p.vitals.statusEffects.panic,5);assert.ok(combatActionBlocked(p.vitals,"light"));assert.equal(combatActionBlocked(p.vitals,"block"),"");assert.equal(combatActionBlocked(p.vitals,"dodge"),"");advanceStatuses(p,5);assert.deepEqual(p.vitals.statusEffects,{bleeding:1});advanceStatuses(p,1);assert.equal(p.vitals.statusEffects,undefined);
 assert.equal(applyCombatStatus(p.vitals,{type:"blunt",heavy:true,damage:0}),null);
}
console.log("COMBAT-002A R3: all eight effects, disarm, panic, knockdown and expiry");

{
 const rows=normalizeInventory([{itemId:"mace"},{itemId:"warhammer"},{itemId:"shield"}]),eq={};
 assert.ok(equipItem(rows,eq,rows[0].uid,"mainHand",{STR:10}).ok);
 assert.ok(equipItem(rows,eq,rows[2].uid,"offHand",{STR:10}).ok);
 assert.deepEqual(heldArtwork(rows,eq),{main:"mace",off:"shield"});
 assert.equal(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:11}).ok,false);
 assert.ok(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:12}).ok);assert.equal(eq.mainHand,eq.offHand);assert.deepEqual(heldArtwork(rows,eq),{main:"warhammer",off:null});
}

{
 const rows=normalizeInventory([{itemId:"dagger"},{itemId:"axe"},{itemId:"greataxe"},{itemId:"shield"}]),eq={};
 assert.equal(equipItem(rows,eq,rows[0].uid,"mainHand",{DEX:7}).ok,false);
 assert.ok(equipItem(rows,eq,rows[0].uid,"mainHand",{DEX:8}).ok);
 assert.ok(equipItem(rows,eq,rows[3].uid,"offHand",{STR:10}).ok);
 assert.deepEqual(heldArtwork(rows,eq),{main:"dagger",off:"shield"});
 assert.ok(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:10}).ok);
 assert.deepEqual(heldArtwork(rows,eq),{main:"axe",off:"shield"});
 assert.equal(equipItem(rows,eq,rows[2].uid,"mainHand",{STR:12}).ok,false);
 assert.ok(equipItem(rows,eq,rows[2].uid,"mainHand",{STR:13}).ok);
 assert.equal(eq.mainHand,eq.offHand);assert.deepEqual(heldArtwork(rows,eq),{main:"greataxe",off:null});
}

{
 const rows=normalizeInventory([{itemId:"spear"},{itemId:"halberd"},{itemId:"shield"}]),eq={};
 assert.ok(equipItem(rows,eq,rows[2].uid,"offHand",{STR:10,DEX:10}).ok);
 assert.equal(equipItem(rows,eq,rows[0].uid,"mainHand",{STR:10,DEX:8}).ok,false);
 assert.ok(equipItem(rows,eq,rows[0].uid,"mainHand",{STR:10,DEX:9}).ok);
 assert.equal(eq.mainHand,eq.offHand);assert.deepEqual(heldArtwork(rows,eq),{main:"spear",off:null});
 assert.equal(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:11,DEX:9}).ok,false);
 assert.ok(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:12,DEX:9}).ok);
 assert.equal(eq.mainHand,eq.offHand);assert.deepEqual(heldArtwork(rows,eq),{main:"halberd",off:null});
}

{
 const rows=normalizeInventory([{itemId:"longbow"},{itemId:"crossbow"},{itemId:"bolt",quantity:20}]),eq={};
 assert.equal(equipItem(rows,eq,rows[0].uid,"mainHand",{STR:10,DEX:10}).ok,false);
 assert.ok(equipItem(rows,eq,rows[0].uid,"mainHand",{STR:10,DEX:11}).ok);assert.equal(eq.mainHand,eq.offHand);
 assert.ok(equipItem(rows,eq,rows[1].uid,"mainHand",{STR:10,DEX:9}).ok);assert.deepEqual(heldArtwork(rows,eq),{main:"crossbow",off:null});
 assert.equal(rows[2].quantity,20);
}

{
 const {COMBAT_SKILLS,skillThreshold,weaponSkill,normalizeCombatSkills,grantCombatPractice}=await import("../systems/combat-skills.js");
 assert.equal(Object.keys(COMBAT_SKILLS).length,8);assert.equal(Array.from({length:100},(_,i)=>skillThreshold(i)).reduce((a,b)=>a+b,0),26750);
 const p={};assert.equal(grantCombatPractice(p,"oneHanded",19).level,0);assert.equal(grantCombatPractice(p,"oneHanded",1).level,1);assert.equal(p.combatSkills.oneHanded.xp,0);assert.equal(skillThreshold(1),25);assert.equal(p.combatSkills.archery.level,0);
 assert.equal(weaponSkill("longbow"),"archery");assert.equal(weaponSkill("crossbow"),"crossbows");assert.equal(weaponSkill("halberd"),"polearms");
 assert.equal(grantCombatPractice(p,"oneHanded",26750).level,100);assert.equal(p.combatSkills.oneHanded.xp,0);assert.equal(grantCombatPractice(p,"oneHanded",5),null);
 assert.deepEqual(normalizeCombatSkills({shields:{level:2,xp:999}}).shields,{level:2,xp:29});
 assert.equal(characterSheet({player:p}).combatSkills.length,8);
}
console.log("M05 combat practice: eight skills, exact thresholds, caps, safe normalization, sheet");


// M07 expanded gear: individual slots, condition and quality, no rarity bonus.
{
 const inv=normalizeInventory([{itemId:"gambeson",quality:"good"},{itemId:"iron-helmet",condition:50},{itemId:"leather-boots",condition:0},{itemId:"linen-trousers"},{itemId:"wood-pendant",rarity:"rare"},{itemId:"berry-juice",quantity:2},{itemId:"roast-rabbit"}]),eq={};
 const uid=id=>inv.find(r=>r.itemId===id).uid;
 assert.equal(equipItem(inv,eq,uid("iron-helmet"),"head",{STR:7}).ok,false);
 for(const [id,slot] of [["gambeson","body"],["iron-helmet","head"],["linen-trousers","legs"],["wood-pendant","neck"]])assert.ok(equipItem(inv,eq,uid(id),slot,{STR:10}).ok);
 assert.equal(equipItem(inv,eq,uid("leather-boots"),"feet",{}).ok,false);
 assert.equal(armorPieces(inv,eq).length,3);assert.ok(Math.abs(equipmentArmor(inv,eq)-(8*1.1+9*.85+2))<1e-8);
 const state={player:{},inventory:inv,equipment:eq};state.player.vitals=normalizeVitals({},state.player);state.player.vitals.hydration=50;state.player.vitals.satiety=40;
 assert.ok(consumeItem(state,uid("berry-juice")).ok);assert.equal(state.player.vitals.hydration,72);assert.equal(inv.find(r=>r.itemId==="berry-juice").quantity,1);
 assert.ok(consumeItem(state,uid("roast-rabbit")).ok);assert.equal(state.player.vitals.satiety,68);
}
console.log("PASS M07 expanded equipment, armor quality/condition, slot requirements and nutrition");
