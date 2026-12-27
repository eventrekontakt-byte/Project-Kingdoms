import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateMap} from "../engine/mfs/validator.js";
import {validateRuralAreas} from "../engine/mfs/rural-areas.js";
const root=new URL("../maps/brzezina_001_r7/",import.meta.url),read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const m=await read("manifest.json"),d={};
for(const [k,p] of Object.entries(m.files))d[k]=await read(p);
d.interiors=await Promise.all(m.interiors.map(read));
assert.equal(d.buildings.length,34);assert.equal(d.interiors.length,40);assert.equal(d.portals.length,40);
assert.equal(d.terrain.regions.filter(r=>r.rural?.kind==="crop").length,14);
assert.equal(d.terrain.regions.filter(r=>r.rural?.kind==="crop").reduce((a,r)=>a+r.geometry.w*r.geometry.h,0),1658);
const report=validateMap(m,d,"infrastructure").report;console.log(JSON.stringify({counts:report.counts,entries:report.entries},null,2));
const rural=validateRuralAreas(m,d);console.log("Rural issues:",JSON.stringify(rural));assert.equal(report.counts.ERROR,0);assert.deepEqual(rural,[]);console.log("Brzezina r7 validation passed");

import {admitBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {planBrzezinaResources} from "../engine/brzezina-resources.js";
import {gatherResource,resourceAt,nearbyWorldItems,campaignMinute,regrowthMinutes,initializeBrzezinaRegrowth,gatheringRows} from "../systems/world-items.js";
import {definition} from "../systems/inventory.js";
const input=admitBrzezinaDev(m,d),bundle=input.bundle,scene=bundle.scenes.get(m.mapId);
const ntl=JSON.parse(await readFile(new URL("../assets/catalogs/nature/NTL_1.0.json",import.meta.url),"utf8"));
const rp=planBrzezinaResources(bundle,d,ntl);
assert.deepEqual(rp,planBrzezinaResources(bundle,d,ntl));
assert.ok(rp.instances.length>20);
assert.equal(rp.cells.size,rp.instances.length);
assert.ok(rp.instances.some(e=>e.assetId.startsWith("herb_")));
assert.ok(rp.instances.some(e=>e.assetId==="gather_mushrooms"));
const parcelCells=new Set([...bundle.parcels.values()].flatMap(p=>[...p.cells]));
for(const e of rp.instances){const k=e.y*scene.width+e.x;assert.ok(!scene.blocked(e.x,e.y)&&!scene.objects.has(k)&&!scene.portals.has(k)&&!parcelCells.has(k));assert.ok(definition("nature."+e.assetId));assert.ok((await readFile(new URL("../"+e.path,import.meta.url))).length>0);}
const art={plan:rp,images:new Map([...rp.needed].map(p=>[p,{}]))};
const e=rp.instances[0],pos={map:m.mapId,floor:0,x:e.x,y:e.y},state={player:{...pos},inventory:[],objects:{},clock:{day:1,hour:8,minute:0}};
assert.equal(resourceAt(state,pos,art)?.assetId,e.assetId);
assert.ok(nearbyWorldItems(state,art,{w:scene.width,h:scene.height}).some(r=>r.resource?.id===e.id));
assert.ok(gatherResource(state,pos,art).ok);assert.equal(state.inventory[0].itemId,"nature."+e.assetId);assert.equal(state.inventory[0].quantity,1);
assert.equal(gatherResource(state,pos,art).ok,false);
const resumed=JSON.parse(JSON.stringify(state));assert.equal(resourceAt(resumed,pos,art),null);assert.equal(gatherResource(resumed,pos,art).ok,false);
assert.equal(gatherResource({...state,player:{...pos,map:"other"}},pos,art).ok,false);
console.log("Brzezina harvest PASS",JSON.stringify({resources:rp.instances.length,types:[...new Set(rp.instances.map(e=>e.assetId))],paths:rp.needed.size}));

import {seatOptions,takeSeat,activeSeat,standUp} from "../systems/seating.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {objectActions,useObject} from "../systems/interactions.js";
import {serializeGame} from "../save/storage.js";
registerMfs(bundle);
const seats=[];
for(const sc of bundle.scenes.values())for(const o of sc.records.values())for(const station of seatOptions(sc,o))seats.push({sc,o,station});
assert.ok(seats.length>10);
assert.ok(seats.some(v=>v.sc.id===m.mapId&&v.o.type==="bench"));
assert.ok(seats.some(v=>v.o.type==="chair"));assert.ok(seats.some(v=>v.o.type==="stool"));
for(const {sc,o,station:s} of seats){
 const player={map:sc.id,floor:0,x:s.approach.x,y:s.approach.y,vitals:{hp:10}},st={player,objects:{},inventory:[],clock:{day:1,hour:8,minute:0}};
 const before={...player};
 assert.ok(objectActions(o,st).some(a=>a.id==="sit"),s.stationId);
 assert.match(useObject(st,o,"sit"),/Siadasz/);
 assert.equal(activeSeat(st)?.stationId,s.stationId);
 assert.deepEqual(st.player,before);assert.ok(!sc.blocked(player.x,player.y));
 assert.ok(sc.objects.get(Math.floor(s.y)*sc.width+Math.floor(s.x))?.id===o.id);
 assert.equal(takeSeat(st,o,sc).ok,false);
 assert.equal(serializeGame(st).state.seating,undefined);
 assert.ok(objectActions(o,st).some(a=>a.id==="stand"));
 assert.match(useObject(st,o,"stand"),/Wstajesz/);assert.equal(activeSeat(st),null);
 assert.ok(takeSeat(st,o,sc).ok);st.player.x+=10;assert.equal(activeSeat(st,sc),null);standUp(st);
 assert.equal(takeSeat(st,o,sc).ok,false);
}
console.log("Brzezina seating PASS",JSON.stringify({stations:seats.length,objects:new Set(seats.map(v=>v.o.id)).size,types:[...new Set(seats.map(v=>v.o.type))],outdoor:seats.filter(v=>v.sc.id===m.mapId).length}));

const clockFrom=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
for(const assetId of new Set(rp.instances.map(e=>e.assetId))){
 const e=rp.instances.find(v=>v.assetId===assetId),pos={map:m.mapId,floor:0,x:e.x,y:e.y};
 const st={player:{...pos},inventory:[],objects:{},clock:{day:30,hour:23,minute:59}};
 const start=campaignMinute(st.clock),delay=regrowthMinutes(assetId),k="worlditem:gather:"+m.mapId+":0:"+e.x+":"+e.y+":"+assetId,skill=assetId.startsWith("herb_")?"herbalism":"foraging";
 assert.ok(delay>0);assert.ok(gatherResource(st,pos,art).ok);assert.equal(st.objects[k].readyAt,start+delay);assert.equal(st.player.gatheringSkills[skill].xp,1);
 const resumed=JSON.parse(JSON.stringify(st));resumed.clock=clockFrom(start+delay-1);
 assert.equal(resourceAt(resumed,pos,art),null);assert.equal(gatherResource(resumed,pos,art).ok,false);assert.equal(resumed.player.gatheringSkills[skill].xp,1);
 resumed.clock=clockFrom(start+delay);assert.equal(resourceAt(resumed,pos,art).id,e.id);
 resumed.paused=true;assert.equal(gatherResource(resumed,pos,art).ok,false);resumed.paused=false;
 assert.ok(gatherResource(resumed,pos,art).ok);assert.equal(resumed.inventory[0].quantity,2);assert.equal(resumed.player.gatheringSkills[skill].xp,2);
 assert.equal(resumed.objects[k].readyAt,start+2*delay);assert.equal(gatherResource(resumed,pos,art).ok,false);
 const legacy={...st,objects:{[k]:{taken:true}}};initializeBrzezinaRegrowth(legacy);assert.equal(legacy.objects[k].readyAt,start+delay);legacy.clock=clockFrom(start+1);initializeBrzezinaRegrowth(legacy);assert.equal(legacy.objects[k].readyAt,start+delay);
 for(let i=0;i<18;i++){resumed.clock=clockFrom(resumed.objects[k].readyAt);assert.ok(gatherResource(resumed,pos,art).ok);}
 assert.deepEqual(resumed.player.gatheringSkills[skill],{level:1,xp:0});assert.equal(gatheringRows(resumed.player).find(r=>r.id===skill).next,25);
}
console.log("Brzezina R1C regrowth and M05 practice PASS: 13 types, boundary, pause, old records, repeat, XP threshold");

import {GUEST_ROOM,isBrzezinaStorage,isBrzezinaBed,equipmentAccess,sleepAtEquipment} from "../systems/brzezina-equipment.js";
import {containerItems,transferObjectItem,isContainer,isRestObject} from "../systems/interactions.js";
import {addItems} from "../systems/inventory.js";
const equipmentScenes=[...bundle.scenes.values()];
const storageObjects=equipmentScenes.flatMap(sc=>[...sc.records.values()].filter(isBrzezinaStorage).map(o=>({sc,o})));
const bedObjects=equipmentScenes.flatMap(sc=>[...sc.records.values()].filter(isBrzezinaBed).map(o=>({sc,o})));
assert.ok(storageObjects.length>20);assert.ok(bedObjects.length>10);
const guestScene=bundle.scenes.get("brzezina_001.b001.f1"),bed=guestScene.records.get(GUEST_ROOM.bed),chest=guestScene.records.get(GUEST_ROOM.chest);
const approach=(sc,o)=>({map:sc.id,floor:0,...o.stations[0].approach});
const guest={player:{...approach(guestScene,bed),vitals:{hp:30,energy:5,satiety:100,hydration:100,rest:10}},clock:{day:1,hour:8,minute:0},inventory:[],objects:{},equipment:{}};
assert.ok(isRestObject(bed));assert.ok(isContainer(chest));
assert.ok(objectActions(bed,guest).some(a=>a.id==="rest"));
const t0=campaignMinute(guest.clock);
assert.match(useObject(guest,bed,"rest"),/Brakuje/);assert.equal(campaignMinute(guest.clock),t0);
addItems(guest.inventory,[{itemId:"coins",quantity:5,owner:"gracz",legal:"legal"},{itemId:"nature.herb_thyme",quantity:3,owner:"gracz",legal:"legal"}]);
const prior=structuredClone(guest);guest.paused=true;assert.equal(objectActions(bed,guest).length,0);assert.match(useObject(guest,bed,"rest"),/Podejdź/);guest.paused=false;
assert.equal(campaignMinute(guest.clock),t0);assert.equal(guest.inventory.find(r=>r.itemId==="coins").quantity,5);
assert.match(useObject(guest,bed,"rest"),/Przespano 8 godzin/);
assert.equal(campaignMinute(guest.clock),t0+480);assert.equal(guest.inventory.find(r=>r.itemId==="coins").quantity,3);
assert.equal(guest.objects[bed.id].receipts[0].quantity,2);assert.equal(guest.objects[bed.id].lodgingUntil,t0+1440);assert.ok(guest.player.vitals.rest>10);assert.ok(guest.player.vitals.hydration<100);
Object.assign(guest.player,approach(guestScene,chest));assert.ok(equipmentAccess(guest,chest,"storage").put);
assert.match(useObject(guest,chest,"open"),/otwarto/);
const herb=guest.inventory.find(r=>r.itemId==="nature.herb_thyme");
assert.ok(transferObjectItem(guest,chest,"put",herb.uid,2).ok);
assert.equal(containerItems(guest,chest)[0].quantity,2);assert.equal(guest.inventory.find(r=>r.itemId===herb.itemId).quantity,1);
const persisted=JSON.parse(JSON.stringify(guest));assert.equal(containerItems(persisted,chest)[0].quantity,2);
assert.equal(serializeGame(guest).state.objects[chest.id].loot[0].quantity,2);
persisted.clock=clockFrom(t0+1440);assert.equal(equipmentAccess(persisted,chest,"storage").put,false);
assert.equal(transferObjectItem(persisted,chest,"put",herb.uid,1).ok,false);
assert.ok(transferObjectItem(persisted,chest,"take",containerItems(persisted,chest)[0].uid,2).ok);
assert.equal(persisted.inventory.find(r=>r.itemId===herb.itemId).quantity,3);assert.equal(persisted.crimes||0,0);
assert.equal(equipmentAccess(persisted,chest,"storage").ok,false);
for(const {sc,o} of storageObjects.filter(v=>v.o.id!==GUEST_ROOM.chest)){
 const denied={player:approach(sc,o),clock:guest.clock,objects:{},inventory:[]};assert.equal(equipmentAccess(denied,o,"storage").ok,false);assert.ok(!objectActions(o,denied).some(a=>a.id==="open"));
}
for(const {sc,o} of bedObjects.filter(v=>v.o.id!==GUEST_ROOM.bed)){
 const denied={player:approach(sc,o),clock:guest.clock,objects:{},inventory:[]};assert.equal(equipmentAccess(denied,o,"sleep").ok,false);assert.ok(!objectActions(o,denied).some(a=>a.id==="rest"));
}
console.log("Brzezina R2A equipment PASS",JSON.stringify({storageObjects:storageObjects.length,beds:bedObjects.length,guestRooms:1,fee:GUEST_ROOM.fee}));

import {PUBLIC_WELL_ID,isBrzezinaWell,wellAccess,fillFlask,drinkAtStream,consumeItem} from "../systems/vitals.js";
const wells=[...scene.records.values()].filter(isBrzezinaWell);
assert.equal(wells.length,7);
const well=scene.records.get(PUBLIC_WELL_ID),waterState={player:{...approach(scene,well),vitals:{hp:30,hydration:20}},inventory:[],clock:{day:1,hour:8,minute:0},objects:{}};
assert.ok(wellAccess(waterState,well.id).ok);
assert.ok(drinkAtStream(waterState,well.id).ok);assert.equal(waterState.player.vitals.hydration,45);
assert.equal(fillFlask(waterState,"missing",well.id).ok,false);
addItems(waterState.inventory,[{itemId:"water-flask",waterPortions:0,owner:"gracz",legal:"legal"}]);
const flask=waterState.inventory[0];assert.ok(fillFlask(waterState,flask.uid,well.id).ok);assert.equal(flask.waterPortions,3);
assert.equal(fillFlask(waterState,flask.uid,well.id).ok,false);
assert.ok(consumeItem(waterState,flask.uid).ok);assert.equal(flask.waterPortions,2);assert.equal(waterState.player.vitals.hydration,70);
const restored=JSON.parse(JSON.stringify(waterState));assert.equal(serializeGame(restored).state.inventory[0].waterPortions,2);
assert.ok(fillFlask(restored,flask.uid,well.id).ok);assert.equal(restored.inventory[0].waterPortions,3);
restored.player.vitals.hydration=100;assert.equal(drinkAtStream(restored,well.id).ok,false);
restored.paused=true;assert.equal(drinkAtStream(restored,well.id).ok,false);restored.paused=false;
restored.player.x+=10;assert.equal(wellAccess(restored,well.id).ok,false);assert.equal(fillFlask(restored,flask.uid,well.id).ok,false);
for(const o of wells.filter(o=>o.id!==PUBLIC_WELL_ID)){Object.assign(restored.player,approach(scene,o));assert.equal(wellAccess(restored,o.id).ok,false);assert.equal(drinkAtStream(restored,o.id).ok,false);}
assert.equal(drinkAtStream(restored,"brzezina_001.out068").ok,false);
console.log("Brzezina R2B water PASS: public well, 6 restricted farm wells, fill/consume, save and access checks");

import {INN_FIRE,isBrzezinaFire,fireAccess,fireMinutes,activeFires,useFire} from "../systems/brzezina-fire.js";
const fireObjects=equipmentScenes.flatMap(sc=>[...sc.records.values()].filter(isBrzezinaFire).map(o=>({sc,o})));
const innScene=bundle.scenes.get("brzezina_001.b001.f0"),stove=innScene.records.get(INN_FIRE.id);
assert.ok(isBrzezinaFire(stove));assert.ok(fireObjects.length>1);
const fs={player:{...approach(innScene,stove),vitals:{hp:30,comfort:30,hydration:100}},clock:{day:1,hour:8,minute:0},objects:{},inventory:[],equipment:{}};
assert.equal(fireAccess(fs,stove).ok,false);
assert.ok(!objectActions(stove,fs).some(a=>a.id.startsWith("fire_")));
const startFire=campaignMinute(fs.clock);fs.objects[GUEST_ROOM.bed]={lodgingUntil:startFire+1440};
assert.ok(fireAccess(fs,stove).ok);assert.match(useObject(fs,stove,"fire_light"),/Potrzebujesz/);
assert.match(useObject(fs,stove,"fire_buy"),/Brakuje/);
addItems(fs.inventory,[{itemId:"coins",quantity:6,owner:"gracz",legal:"legal"}]);
assert.match(useObject(fs,stove,"fire_buy"),/Kupiono/);assert.equal(fs.objects[stove.id].fireStock,11);assert.equal(fs.inventory.find(r=>r.itemId==="coins").quantity,4);
assert.match(useObject(fs,stove,"fire_light"),/Rozpalono/);assert.equal(fireMinutes(fs,stove.id),120);assert.equal(fs.inventory.some(r=>r.itemId==="wood"),false);
assert.equal(activeFires(fs,innScene).length,1);assert.match(useObject(fs,stove,"fire_light"),/zmienił/);
assert.match(useObject(fs,stove,"fire_warm"),/Ogrzewanie/);assert.equal(fs.player.vitals.comfort,35);assert.equal(campaignMinute(fs.clock),startFire+10);assert.equal(fireMinutes(fs,stove.id),110);
assert.match(useObject(fs,stove,"fire_buy"),/Kupiono/);assert.match(useObject(fs,stove,"fire_add"),/Dołożono/);assert.equal(fireMinutes(fs,stove.id),230);
const fsave=serializeGame(fs);assert.equal(fsave.state.objects[stove.id].fireUntil,startFire+240);assert.equal(fsave.state.objects[stove.id].fireStock,10);
const fcopy=JSON.parse(JSON.stringify(fs));fcopy.clock=clockFrom(startFire+240);assert.equal(fireMinutes(fcopy,stove.id),0);assert.equal(activeFires(fcopy,innScene).length,0);
fs.paused=true;assert.match(useObject(fs,stove,"fire_out"),/Nie można/);fs.paused=false;
assert.match(useObject(fs,stove,"fire_out"),/Wygaszono/);assert.equal(fireMinutes(fs,stove.id),0);
assert.equal(fs.inventory.some(r=>r.itemId==="wood"),false);
for(const {sc,o} of fireObjects.filter(v=>v.o.id!==INN_FIRE.id)){Object.assign(fs.player,approach(sc,o));assert.equal(fireAccess(fs,o).ok,false);}
console.log("Brzezina R2C fire PASS",JSON.stringify({fireObjects:fireObjects.length,pilot:1,burnMinutes:120,finiteStock:12}));

import {INN_BAR,INN_TABLES,INN_MENU,isDiningTable,mealAccess,menuStock} from "../systems/brzezina-meals.js";
const diningTables=equipmentScenes.flatMap(sc=>[...sc.records.values()].filter(isDiningTable).map(o=>({sc,o})));
const bar=innScene.records.get(INN_BAR),table=innScene.records.get(INN_TABLES[0]);
const diner={player:{map:innScene.id,floor:0,...bar.stations.find(s=>s.action==="order").approach,vitals:{hp:30,satiety:30,hydration:30}},clock:{day:1,hour:8,minute:0},inventory:[],objects:{},equipment:{}};
assert.ok(mealAccess(diner,bar).ok);assert.match(useObject(diner,bar,"meal_buy:bread"),/Brakuje/);
addItems(diner.inventory,[{itemId:"coins",quantity:7,owner:"gracz",legal:"legal"},{itemId:"water-flask",waterPortions:2,owner:"gracz",legal:"legal"}]);
assert.match(useObject(diner,bar,"meal_buy:bread"),/Kupiono/);assert.match(useObject(diner,bar,"meal_buy:cheese"),/Kupiono/);
assert.equal(menuStock(diner,"bread"),11);assert.equal(menuStock(diner,"cheese"),7);assert.equal(diner.inventory.some(r=>r.itemId==="coins"),false);
assert.equal(diner.objects[INN_BAR].foodReceipts.reduce((n,r)=>n+r.quantity,0),7);
const mealBread=diner.inventory.find(r=>r.itemId==="bread"),mealCheese=diner.inventory.find(r=>r.itemId==="cheese"),mealFlask=diner.inventory.find(r=>r.itemId==="water-flask");
assert.match(useObject(diner,bar,"meal_eat:"+mealBread.uid),/nie jest dostępna/);
Object.assign(diner.player,approach(innScene,table));
const mealStart=campaignMinute(diner.clock);
assert.match(useObject(diner,table,"meal_eat:"+mealBread.uid),/Zjedzono/);assert.equal(diner.inventory.some(r=>r.itemId==="bread"),false);assert.ok(diner.player.vitals.satiety>44);
assert.equal(campaignMinute(diner.clock),mealStart+5);
assert.match(useObject(diner,table,"meal_drink:"+mealFlask.uid),/Wypito/);assert.equal(mealFlask.waterPortions,1);assert.ok(diner.player.vitals.hydration>54);
diner.player.vitals.satiety=100;assert.match(useObject(diner,table,"meal_eat:"+mealCheese.uid),/Nie potrzebujesz/);assert.ok(diner.inventory.includes(mealCheese));
assert.equal(campaignMinute(diner.clock),mealStart+10);
diner.paused=true;assert.equal(mealAccess(diner,table).ok,false);diner.paused=false;
const dinerSave=serializeGame(diner);assert.equal(dinerSave.state.objects[INN_BAR].foodStock.bread,11);assert.equal(dinerSave.state.inventory.find(r=>r.itemId==="water-flask").waterPortions,1);
diner.player.x+=10;assert.equal(mealAccess(diner,table).ok,false);
for(const {sc,o} of diningTables){Object.assign(diner.player,{map:sc.id,floor:0,...o.stations.find(s=>s.action==="eat").approach});assert.equal(mealAccess(diner,o).ok,INN_TABLES.includes(o.id));}
Object.assign(diner.player,{map:innScene.id,floor:0,...bar.stations.find(s=>s.action==="order").approach});
diner.objects[INN_BAR].foodStock.bread=0;assert.match(useObject(diner,bar,"meal_buy:bread"),/Brak produktu/);
console.log("Brzezina R2D meals PASS",JSON.stringify({diningTables:diningTables.length,publicTables:INN_TABLES.length,menu:Object.keys(INN_MENU),mealMinutes:5}));

import {nearbyBrzezinaDoors,brzezinaDoorActions,useBrzezinaDoor,doorStatus} from "../systems/brzezina-doors.js";
const doorPortals=d.portals.filter(p=>p.type==="door");
assert.equal(doorPortals.length,34);
let laneCount=0;
for(const portal of doorPortals){
 const sc=bundle.scenes.get(portal.a.sceneId),other=bundle.scenes.get(portal.b.sceneId);
 const doorState={player:{map:sc.id,floor:0,...portal.a.arrival},doors:{},objects:{},inventory:[]};
 const door=nearbyBrzezinaDoors(doorState).find(v=>v.id===portal.id);assert.ok(door);
 assert.equal(door.status,"open");assert.ok(brzezinaDoorActions(doorState,portal.id).some(a=>a.id==="close"));
 const lanes=[...sc.doors].filter(([,v])=>v.id===portal.id);laneCount+=lanes.length;
 const occupied=lanes.at(-1)[0];doorState.npcs=[{map:sc.id,floor:0,x:occupied%sc.width,y:Math.floor(occupied/sc.width)}];
 assert.equal(useBrzezinaDoor(doorState,portal.id,"close").ok,false);
 doorState.npcs=[];assert.ok(useBrzezinaDoor(doorState,portal.id,"close").ok);
 for(const [,v] of [...sc.doors,...other.doors].filter(([,v])=>v.id===portal.id))assert.equal(doorStatus(doorState,v),"closed");
 assert.equal(serializeGame(doorState).state.doors[portal.id],"closed");
 Object.assign(doorState.player,{map:other.id,floor:0,...portal.b.arrival});assert.ok(useBrzezinaDoor(doorState,portal.id,"open").ok);
 assert.equal(useBrzezinaDoor(doorState,portal.id,"lock").ok,false);
 doorState.doors[portal.id]="locked";assert.equal(useBrzezinaDoor(doorState,portal.id,"open").ok,false);assert.equal(useBrzezinaDoor(doorState,portal.id,"unlock").ok,false);
 doorState.doors[portal.id]="open";doorState.paused=true;assert.equal(useBrzezinaDoor(doorState,portal.id,"close").ok,false);doorState.paused=false;
 doorState.player.x=-5;assert.equal(useBrzezinaDoor(doorState,portal.id,"close").ok,false);
}
assert.equal(d.fortifications.elements.filter(o=>o.kind==="gate").length,0);
console.log("Brzezina R2E doors PASS",JSON.stringify({portals:doorPortals.length,exteriorLanes:laneCount,fortificationGates:0}));

import {registerForestry,isBrzezinaTree,forestryActions,treeFelled,FORESTRY} from "../systems/brzezina-forestry.js?v=1.0.2";
const permittedTrees=registerForestry(bundle,d),allTrees=[...scene.records.values()].filter(isBrzezinaTree);
assert.ok(permittedTrees.size>0);assert.ok(permittedTrees.size<=allTrees.length);
const tree=allTrees.find(o=>permittedTrees.has(o.id));
const fpos=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({map:scene.id,floor:0,x:tree.geometry.x+dx,y:tree.geometry.y+dy})).find(p=>forestryActions({player:p,objects:{}},tree).length);
assert.ok(fpos);
const logger={player:{...fpos,vitals:{hp:100,energy:100,satiety:100,hydration:100,rest:100}},clock:{day:1,hour:8,minute:0},objects:{},inventory:[],equipment:{}};
assert.match(useObject(logger,tree,"forestry_fell"),/topór/);
addItems(logger.inventory,[{itemId:"axe",condition:100,owner:"gracz",legal:"legal"}]);
const axe=logger.inventory[0];logger.equipment.mainHand=axe.uid;
logger.paused=true;assert.equal(forestryActions(logger,tree).length,0);logger.paused=false;
const minute0=campaignMinute(logger.clock);
assert.match(useObject(logger,tree,"forestry_fell"),/Ścięto drzewo/);
assert.equal(campaignMinute(logger.clock),minute0+FORESTRY.minutes);
assert.equal(axe.condition,95);assert.equal(logger.inventory.find(r=>r.itemId==="wood").quantity,3);
assert.equal(logger.player.gatheringSkills.forestry.xp,1);assert.equal(treeFelled(logger,tree.id),true);
assert.equal(forestryActions(logger,tree).length,0);
assert.match(useObject(logger,tree,"forestry_fell"),/już ścięte/);
assert.equal(logger.inventory.find(r=>r.itemId==="wood").quantity,3);
const savedTree=serializeGame(logger);assert.equal(savedTree.state.objects[tree.id].felled,true);
assert.equal(savedTree.state.player.gatheringSkills.forestry.xp,1);
assert.ok(scene.blocked(tree.geometry.x,tree.geometry.y));
console.log("Brzezina R3A forestry PASS",JSON.stringify({authored:allTrees.length,permitted:permittedTrees.size,wood:3,minutes:30}));

import {FARM,registerFarming,farmActions,farmStage} from "../systems/brzezina-farming.js?v=1.0.2";
assert.equal(registerFarming(bundle,d),14);
const farmMarker=scene.records.get(FARM.marker),farmKey="farm-cycle:"+FARM.field;
const farmer={player:{map:scene.id,floor:0,...farmMarker.stations[0].approach,vitals:{hp:100,energy:100,satiety:100,hydration:100,rest:100}},clock:{day:2,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
assert.match(useObject(farmer,farmMarker,"farm_contract"),/Brakuje/);
addItems(farmer.inventory,[{itemId:"coins",quantity:24,owner:"gracz",legal:"legal"}]);
assert.match(useObject(farmer,farmMarker,"farm_contract"),/Zawarto/);assert.equal(farmer.inventory.find(r=>r.itemId==="coins").quantity,12);
const crop=farmer.objects[farmKey],firstReady=crop.readyAt;
assert.equal(farmStage(farmer.objects,firstReady),"growing");assert.match(useObject(farmer,farmMarker,"farm_harvest"),/nie jest teraz dostępna/);
assert.match(useObject(farmer,farmMarker,"farm_tend"),/pielęgnację/);
assert.equal(farmStage(farmer.objects,firstReady-1),"growing");assert.equal(farmStage(farmer.objects,firstReady),"ripe");
farmer.clock=clockFrom(firstReady);assert.match(useObject(farmer,farmMarker,"farm_harvest"),/Zebrano/);
assert.equal(farmer.inventory.find(r=>r.itemId==="grain").quantity,12);assert.equal(crop.agreement,false);assert.equal(farmStage(farmer.objects,firstReady),"harvested");
assert.match(useObject(farmer,farmMarker,"farm_harvest"),/nie jest teraz dostępna/);
assert.match(useObject(farmer,farmMarker,"farm_contract"),/Zawarto/);assert.equal(crop.phase,"fallow");
assert.match(useObject(farmer,farmMarker,"farm_sow"),/Zasiano/);assert.equal(farmer.inventory.find(r=>r.itemId==="grain").quantity,8);
assert.equal(farmStage(farmer.objects,crop.sownAt),"sown");assert.equal(farmer.player.gatheringSkills.farming.xp,3);
assert.equal(serializeGame(farmer).state.objects[farmKey].phase,"planted");
for(const o of scene.records.values())if(o.type==="rural_work_marker"&&o.id!==FARM.marker){Object.assign(farmer.player,o.stations[0].approach);assert.ok(farmActions(farmer,o).some(a=>a.id==="farm_inspect"));}
console.log("Brzezina R3B farming PASS: 14 fields, one paid contract, care, harvest, sow, seasonal work, clock, persistence");

import {registerFishing,fishingSpot,fishStock,fishAt,FISHING} from "../systems/brzezina-fishing.js?v=1.0.0";
const fishSpots=registerFishing(bundle,d),fishReaches=new Set(fishSpots.map(s=>s.id));
assert.ok(fishSpots.length>0);assert.ok(fishReaches.size>1&&fishReaches.size<=6);
for(const s of fishSpots){assert.equal(scene.tile(s.waterX,s.waterY),"water");assert.equal(Math.abs(s.x-s.waterX)+Math.abs(s.y-s.waterY),1);assert.ok(!parcelCells.has(s.y*scene.width+s.x));assert.ok(!scene.blocked(s.x,s.y));}
const spot=fishSpots[0],otherBank=fishSpots.find(s=>s.id===spot.id&&(s.x!==spot.x||s.y!==spot.y));assert.ok(otherBank);
const angler={player:{map:scene.id,floor:0,x:spot.x,y:spot.y,vitals:{hp:100,energy:100,satiety:100,hydration:100,rest:100},gatheringSkills:{farming:{level:0,xp:3}}},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
assert.equal(fishingSpot(angler).id,spot.id);assert.equal(fishStock(angler,spot.id),3);
assert.match(fishAt(angler,spot.id).message,/wędkę/);
addItems(angler.inventory,[{itemId:"fishing-rod",condition:100,legal:"legal"}]);
assert.equal(fishAt(angler,spot.id).ok,false,"Wędka w plecaku nie wystarcza");
angler.equipment.mainHand=angler.inventory.find(r=>r.itemId==="fishing-rod").uid;
assert.match(fishAt(angler,spot.id).message,/przynęty/);
addItems(angler.inventory,[{itemId:"grain",quantity:5,legal:"legal"}]);
const rod=angler.inventory.find(r=>r.itemId==="fishing-rod"),fishStart=campaignMinute(angler.clock);
angler.paused=true;assert.equal(fishAt(angler,spot.id).ok,false);angler.paused=false;
assert.equal(fishAt(angler,"fake").ok,false);
for(let i=0;i<3;i++){assert.ok(fishAt(angler,spot.id).ok);assert.equal(fishStock(angler,spot.id),2-i);}
assert.equal(campaignMinute(angler.clock),fishStart+90);assert.equal(rod.condition,94);assert.equal(angler.inventory.find(r=>r.itemId==="grain").quantity,2);assert.equal(angler.inventory.find(r=>r.itemId==="river-fish").quantity,3);
assert.equal(angler.player.gatheringSkills.fishing.xp,3);assert.equal(angler.player.gatheringSkills.farming.xp,3);
Object.assign(angler.player,{x:otherBank.x,y:otherBank.y});assert.match(fishAt(angler,spot.id).message,/wyczerpane/);
const fishSaved=serializeGame(angler);assert.equal(fishSaved.state.objects[spot.id].renewAt.length,3);assert.equal(fishSaved.state.player.gatheringSkills.fishing.xp,3);
const firstRenew=angler.objects[spot.id].renewAt[0];angler.clock=clockFrom(firstRenew-1);assert.equal(fishStock(angler,spot.id),0);angler.clock=clockFrom(firstRenew);assert.equal(fishStock(angler,spot.id),1);
assert.ok(fishAt(angler,spot.id).ok);assert.equal(angler.inventory.find(r=>r.itemId==="river-fish").quantity,4);
angler.player.x=spot.waterX;angler.player.y=spot.waterY;assert.equal(fishingSpot(angler),null);assert.equal(fishAt(angler,spot.id).ok,false);
console.log("Brzezina R3C fishing PASS",JSON.stringify({spots:fishSpots.length,reaches:fishReaches.size,stock:3,renewMinutes:1440}));

import {RECIPES,craftActions,craftQuality,normalizeCraftingSkills} from "../systems/brzezina-crafting.js?v=1.0.0";
const artisan={player:{map:scene.id,floor:0,vitals:{hp:100,energy:100,satiety:100,hydration:100,rest:100},gatheringSkills:{fishing:{level:0,xp:3}}},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
const craftAt=r=>{const sc=equipmentScenes.find(s=>s.records.has(r.pilot)),o=sc.records.get(r.pilot);Object.assign(artisan.player,{map:sc.id,floor:0,...o.stations.find(s=>s.action===r.station).approach});return o;};
const saw=craftAt(RECIPES[0]);assert.equal(craftActions(artisan,saw).length,1);assert.match(useObject(artisan,saw,"craft_plank"),/Brakuje surowca/);
addItems(artisan.inventory,[{itemId:"wood",quantity:2,legal:"legal"}]);assert.match(useObject(artisan,saw,"craft_plank"),/Brakuje/);
addItems(artisan.inventory,[{itemId:"coins",quantity:2,legal:"legal"},{itemId:"grain",quantity:1,legal:"legal"},{itemId:"river-fish",quantity:1,legal:"legal"}]);
const craftStart=campaignMinute(artisan.clock);assert.match(useObject(artisan,saw,"craft_plank"),/Wytworzono/);
assert.equal(artisan.inventory.find(r=>r.itemId==="plank").quantity,1);assert.equal(artisan.inventory.some(r=>r.itemId==="wood"),false);assert.equal(artisan.objects[saw.id].craftReceipts[0].quantity,1);
const quern=craftAt(RECIPES[1]);assert.match(useObject(artisan,quern,"craft_flour"),/Wytworzono/);assert.equal(artisan.inventory.find(r=>r.itemId==="flour").quantity,1);assert.equal(artisan.inventory.some(r=>r.itemId==="coins"),false);
const cookStove=craftAt(RECIPES[2]);assert.ok(craftActions(artisan,cookStove).some(a=>a.id==="craft_fish"));assert.match(useObject(artisan,cookStove,"craft_fish"),/nocleg/i);
artisan.objects[GUEST_ROOM.bed]={lodgingUntil:craftStart+240};assert.match(useObject(artisan,cookStove,"craft_fish"),/żaru/);
artisan.objects[cookStove.id]={fireUntil:craftStart+120};assert.match(useObject(artisan,cookStove,"craft_fish"),/Wytworzono/);
assert.equal(artisan.inventory.find(r=>r.itemId==="cooked-fish").quantity,1);assert.equal(artisan.inventory.some(r=>r.itemId==="river-fish"),false);
assert.equal(campaignMinute(artisan.clock),craftStart+65);assert.equal(artisan.objects[cookStove.id].fireUntil,craftStart+120);
assert.deepEqual(normalizeCraftingSkills(artisan.player),{carpentry:{level:0,xp:1},milling:{level:0,xp:1},cooking:{level:0,xp:1},smithing:{level:0,xp:0},smelting:{level:0,xp:0},herbalism:{level:0,xp:0},tailoring:{level:0,xp:0}});assert.equal(artisan.player.gatheringSkills.fishing.xp,3);
assert.equal(craftQuality(0,30).quality,"normal");assert.equal(craftQuality(100,100,100,100,100).quality,"masterwork");
assert.equal(serializeGame(artisan).state.player.craftingSkills.cooking.xp,1);
console.log("Brzezina R3D crafting PASS: saw, mill, cook, material/payment/heat, time and skills");

// Authored mining is a separate registered resource layer. A catalog graphic, stone paving,
// storage container or wall prop is not authority to generate ore.
const miningAssetIds=new Set(ntl.entries.filter(e=>e.category==="rocks"&&e.interactionType==="resource").map(e=>e.id));
assert.ok(miningAssetIds.has("ore_iron_surface")&&miningAssetIds.has("ore_copper_surface")&&miningAssetIds.has("ore_coal_surface"));
assert.equal(ntl.entries.find(e=>e.id==="rock_mossy").interactionType,"decorative");
const mineralToken=v=>typeof v==="string"&&(miningAssetIds.has(v)||/^(?:mine|mining|quarry|ore_deposit|mineral_deposit|extract_ore|mine_ore|rock_deposit)$/.test(v));
const authoredRecords=[...d.terrain.regions,...d.parcels,...d.buildings,...d.infrastructure,...d.portals,...d.interiors.flatMap(f=>f.objects)];
const miningCandidates=authoredRecords.filter(o=>[o.type,o.kind,o.plannedUse,o.assetId,o.templateRef?.id,...(o.functions||[]),...(o.capabilities||[]),...(o.stations||[]).map(s=>s.action)].some(mineralToken));
assert.deepEqual(miningCandidates.map(o=>o.id),[]);
assert.deepEqual(d.terrain.regions.filter(r=>r.tile==="stone").map(r=>r.id),["brzezina_001.terrain.green"]);
assert.ok(rp.instances.every(e=>!miningAssetIds.has(e.assetId)));
const smithScene=bundle.scenes.get("brzezina_001.b005.f0"),oreCrate=smithScene.records.get("brzezina_001.b005.f0.o12");
assert.equal(oreCrate.type,"ore_crate");assert.deepEqual(oreCrate.stations.map(s=>s.action),["storage"]);
const smithFloor=d.interiors.find(f=>f.id===smithScene.id);
assert.ok(smithFloor.decorations.some(o=>o.type==="wall_mining_pick"));assert.ok(smithFloor.decorations.some(o=>o.type==="prop_ore"));
const miner={player:{map:smithScene.id,floor:0,...oreCrate.stations[0].approach,vitals:{hp:100,energy:100}},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{}};
const minerBefore=structuredClone(miner);
assert.ok(objectActions(oreCrate,miner).every(a=>a.id!=="take"&&a.id!=="open"&&!mineralToken(a.id)));
assert.deepEqual(containerItems(miner,oreCrate),[]);
assert.equal(useObject(miner,oreCrate,"mine"),"Nieznana czynność.");
assert.deepEqual(miner,minerBefore);
const {registerBrzezinaMining}=await import("../engine/brzezina-mining.js?v=1.0.0");
const {miningNodes}=await import("../systems/mining.js?v=1.0.0");
assert.equal(registerBrzezinaMining(bundle,d),8);
assert.equal(miningNodes(bundle.scenes.get("brzezina_001")).length,8);
assert.equal(miningNodes(smithScene).length,0);
console.log("Brzezina mining audit PASS: eight registered deposits; stone plaza and smithy props do not generate ore");


// RRS shared station and reservation regression.
await import("./station-access.mjs");
