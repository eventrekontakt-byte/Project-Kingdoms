import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {objectActions,useObjectResult,nearbyObjects,transferObjectItem,isContainer} from "../systems/interactions.js";
import {extraNearbyObjects,objectAtPointer,interactionProfile,interactionTarget,stationAt,sameInteractionPosition} from "../systems/object-use.js";
import {activeSeat} from "../systems/seating.js?v=1.0.1";
import {fireMinutes} from "../systems/brzezina-fire.js?v=1.0.0";
import {normalizeInventory,waterPortions} from "../systems/inventory.js?v=1.2.0";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.4";
import {RECIPES} from "../systems/crafting-catalog.js?v=1.0.0";
import {renderAnimationFrame,framePose} from "../assets/catalogs/characters/animation-art.mjs";
const map="brzezina_001.test.object_use",object=(type,x,y,action,owner="gracz")=>({id:map+"."+type,type,name:type,owner,geometry:{type:"rect",x,y,w:1,h:1},blocking:true,stations:[{id:map+"."+type+".s1",action,capacity:1,approach:{x:x-1,y}}]});
const stool=object("rocking_chair",3,1,"rest"),cabinet=object("farm_cupboard",3,2,"storage"),fire=object("fireplace",3,3,"light"),wash=object("washstand",3,4,"wash"),privateBed=object("bed_single",3,5,"sleep","npc"),bed=object("bed_double",3,6,"sleep"),altar=object("altar",3,7,"pray"),read=object("notice_board",3,8,"read");
const clock={id:map+".clock",type:"wall_clock",name:"Zegar",geometry:{type:"rect",x:1,y:2,w:1,h:1},mount:"wall",blocking:false},rug={id:map+".rug",type:"rug_small",name:"Dywan",geometry:{type:"rect",x:2,y:2,w:1,h:1},mount:"floor",blocking:false},mirror={...clock,id:map+".mirror",type:"wall_mirror",name:"Lustro",geometry:{type:"rect",x:1,y:3,w:1,h:1}};
const all=[stool,cabinet,fire,wash,privateBed,bed,altar,read],objects=new Map(all.map(o=>[o.geometry.y*8+o.geometry.x,{...o,kind:"inspect",description:o.name}]));
const scene={id:map,width:8,height:10,records:new Map(all.map(o=>[o.id,o])),objects,decorations:[clock,rug,mirror],portals:new Map(),blocked:(x,y)=>x<0||y<0||x>=8||y>=10||objects.has(y*8+x)};
registerMfs({scenes:new Map([[map,scene]])});
const state={player:{map,floor:0,x:2,y:1,vitals:normalizeVitals({hp:80,comfort:30})},clock:{day:1,hour:8,minute:0},objects:{},inventory:normalizeInventory([{itemId:"wood",quantity:1},{itemId:"water-flask",waterPortions:2}]),equipment:{}};
const at=y=>{state.player.y=y;};const actual=o=>nearbyObjects(state.player,state).find(a=>a.id===o.id);
const act=(o,a)=>useObjectResult(state,o,a),ids=o=>objectActions(actual(o),state).map(a=>a.id);
assert.ok(ids(stool).includes("sit"));assert.equal(act(stool,"sit").ok,true);assert.equal(activeSeat(state).objectId,stool.id);assert.equal(act(stool,"stand").ok,true);assert.equal(activeSeat(state),null);
at(2);assert.ok(extraNearbyObjects(state.player).some(o=>o.id===clock.id));assert.ok(actual(rug));assert.equal(objectAtPointer(nearbyObjects(state.player,state),3,2).id,cabinet.id);assert.equal(objectAtPointer(nearbyObjects(state.player,state),2,2),null);assert.equal(objectAtPointer(nearbyObjects(state.player,state),1,2).id,clock.id);
assert.equal(act(clock,"object_clock").message,"Dzień 1, 08:00.");assert.ok(act(rug,"inspect").ok);assert.equal(state.objects[rug.id].inspected,true);
assert.ok(isContainer(actual(cabinet)));assert.ok(act(cabinet,"open").ok);const wood=state.inventory.find(r=>r.itemId==="wood");assert.ok(transferObjectItem(state,cabinet,"put",wood.uid,1).ok);assert.ok(act(cabinet,"take").ok);
at(3);assert.ok(act(mirror,"object_mirror").ok);assert.ok(act(fire,"fire_light").ok);assert.equal(fireMinutes(state,fire.id),120);assert.equal(state.inventory.some(r=>r.itemId==="wood"),false);assert.equal(act(fire,"fire_light").ok,false);
assert.ok(act(fire,"fire_warm").ok);assert.equal(fireMinutes(state,fire.id),110);assert.ok(act(fire,"fire_out").ok);assert.equal(fireMinutes(state,fire.id),0);
at(4);assert.ok(stationAt(state,wash,"wash"));const beforeWash=waterPortions(state.inventory.find(r=>r.waterPortions>0)),comfort=state.player.vitals.comfort;
assert.equal(beforeWash,2);assert.ok(act(wash,"object_wash").ok);assert.equal(waterPortions(state.inventory.find(r=>r.waterPortions>0)),1);assert.ok(state.player.vitals.comfort>comfort);assert.equal(state.clock.minute,15);
state.player.vitals.comfort=30;assert.ok(act(wash,"object_wash").ok);const beforeRejected=JSON.stringify(state);assert.equal(act(wash,"object_wash").ok,false);assert.equal(JSON.stringify(state),beforeRejected);
at(5);assert.ok(!ids(privateBed).includes("rest"));assert.equal(act(privateBed,"rest").ok,false);
at(6);assert.ok(act(bed,"rest").ok);assert.equal(state.clock.hour,16);
at(7);assert.ok(act(altar,"object_pray").ok);assert.equal(state.clock.minute,25);
at(8);assert.ok(act(read,"object_read").ok);state.paused=true;assert.equal(act(read,"object_read").ok,false);state.paused=false;
assert.equal(act(wash,"object_wash").ok,false);assert.equal(sameInteractionPosition({map,floor:0,x:2,y:8},state.player),true);
assert.equal(interactionTarget(state.player,read).direction,"east");
const ctl=JSON.parse(await readFile(new URL("../assets/catalogs/characters/CTL_1.0.json",import.meta.url),"utf8")),body=ctl.entries.find(x=>x.id==="ctl.body.human.balanced");
const clips=ctl.animationCatalog.clips.filter(c=>["inspect","reach","lift","read","drink","eat","wash","warm","light_fire","draw_water","fish","kneel","sit_down","stand_up","chop","mine","smith","saw","mill","cook","carve","sew","mix","farm","smelt"].includes(c.id));assert.equal(clips.length,25);
let frames=0;for(const dir of ["south","east","north","west"]){const src=await readFile(new URL("../"+body.directions[dir],import.meta.url),"utf8");for(const clip of clips){const imgs=Array.from({length:clip.frames},(_,i)=>renderAnimationFrame(ctl,body,dir,src,{clothing:"traveler",hair:"braided"},"blue",clip.id,i,null,{main:null,off:null}));assert.ok(imgs.every(x=>x.startsWith("<svg")&&!/NaN|undefined|Infinity/.test(x)));assert.ok(new Set(imgs).size>=3,clip.id);frames+=imgs.length;}}
for(const [action,clip] of [["sit","sit_down"],["stand","stand_up"],["rest","sleep"],["fire_light","light_fire"],["fire_warm","warm"],["open","reach"],["take","lift"],["meal_eat:x","eat"],["meal_drink:x","drink"],["object_wash","wash"],["object_pray","kneel"],["craft_plank","saw"],["mine_ore","mine"],["forestry_fell","chop"],["farm_harvest","farm"],["fish","fish"],["inspect","inspect"]])assert.equal(interactionProfile(action).clip,clip);
const facilities={saw:"saw",mill:"mill",inn:"cook",bakery:"cook",carpenter:"carve",smelter:"smelt",smith:"smith",herbs:"mix",sewing:"sew"};
for(const r of RECIPES)assert.equal(interactionProfile("craft_"+r.id).clip,facilities[r.facility],r.id);
console.log("PASS object-use: seat, storage, fire, finite water, prayer, bed access, décor targeting and "+frames+" actual CTL SVG frames");

// CTL equipment and tools: actual equipped IDs, independent from gameplay
// stats; each overlay is generated through the existing directional rig.
const {equippedArtwork,equipItem}=await import("../systems/inventory.js?v=1.2.0");
const {interactionAppearance}=await import("../systems/object-use.js");
const {selectedLayers}=await import("../assets/catalogs/characters/layer-art.mjs");
const base={bodyId:body.id,preset:"custom-hero",palette:"blue",selection:{clothing:"tunic",hair:"braided"},player:true};
const kit=normalizeInventory(["chainmail","leather-vest","iron-helmet","linen-hood","fishing-rod","pickaxe","axe","shield"].map(itemId=>({itemId}))),gear={};
const attrs={STR:30,DEX:30,CON:30},equip=(itemId,slot)=>assert.ok(equipItem(kit,gear,kit.find(r=>r.itemId===itemId).uid,slot,attrs).ok);
const naked=equippedArtwork(base,kit,gear);
assert.deepEqual(naked.gearOverlay,{armor:null,headgear:null});assert.equal(naked.held.main,null);
equip("chainmail","body");equip("iron-helmet","head");equip("fishing-rod","mainHand");
const armed=equippedArtwork(base,kit,gear);
assert.deepEqual(armed.gearOverlay,{armor:"mail",headgear:"helmet"});assert.equal(armed.held.main,"fishing-rod");
const fishing=interactionAppearance(armed,interactionProfile("fish"),"fish");
assert.equal(fishing.held.main,"fishing-rod");assert.deepEqual(fishing.gearOverlay,armed.gearOverlay);
for(const dir of ["south","east","north","west"]){
 const src=await readFile(new URL("../"+body.directions[dir],import.meta.url),"utf8"),selection={...armed.selection,...armed.gearOverlay};
 assert.ok(selectedLayers(ctl,body,dir,selection,"blue").some(l=>l.layer==="armor"&&l.id==="mail"));
 const img=renderAnimationFrame(ctl,body,dir,src,selection,"blue","fish",2,null,fishing.held);
 assert.match(img,/data-ctl-item="fishing-rod"/);assert.ok(!/NaN|undefined|Infinity/.test(img));
 const unarmed=renderAnimationFrame(ctl,body,dir,src,{...base.selection,...naked.gearOverlay},"blue","fish",2,null,naked.held);
 assert.doesNotMatch(unarmed,/data-ctl-item="fishing-rod"/);assert.notEqual(img,unarmed);
}
equip("leather-vest","body");equip("linen-hood","head");equip("pickaxe","mainHand");
const miner=equippedArtwork(base,kit,gear);assert.deepEqual(miner.gearOverlay,{armor:"leather",headgear:"hood"});assert.equal(interactionAppearance(miner,interactionProfile("mine_ore"),"mine_ore").held.main,"pickaxe");
assert.equal(interactionAppearance(miner,interactionProfile("fish"),"fish").held.main,null);
equip("axe","mainHand");const woodworker=equippedArtwork(base,kit,gear);
assert.equal(interactionAppearance(woodworker,interactionProfile("forestry_fell"),"forestry_fell").held.main,"axe");
assert.equal(equippedArtwork(base,kit,gear,{statusEffects:{disarm:1}}).held.main,null);
delete gear.body;delete gear.head;assert.deepEqual(equippedArtwork(base,kit,gear).gearOverlay,naked.gearOverlay);
const smith=RECIPES.find(r=>r.facility==="smith"),anvil={type:"anvil",stations:[{action:"smith",capacity:1}]};
const smithAction="craft_"+smith.id,smithArt=interactionAppearance(naked,interactionProfile(smithAction,anvil),smithAction);
assert.equal(smithArt.held.main,"hammer");assert.equal(interactionAppearance(naked,interactionProfile(smithAction,{}),smithAction).held.main,null);
assert.deepEqual(base.selection,{clothing:"tunic",hair:"braided"});assert.equal(kit.length,8);
console.log("PASS CTL gear: armor, helmet, removal, rod in four directions, pickaxe/axe, disarm and real anvil tool; no inventory mutation");

// Live local discovery — a cache cannot resurrect removed furniture.
at(8);assert.ok(extraNearbyObjects(state.player,scene).some(o=>o.id===read.id));
scene.records.delete(read.id);
assert.ok(!extraNearbyObjects(state.player,scene).some(o=>o.id===read.id));
const newDesk=object("workbench",3,8,"craft");
scene.records.set(newDesk.id,newDesk);objects.set(8*8+3,newDesk);
assert.ok(extraNearbyObjects(state.player,scene).some(o=>o.id===newDesk.id));
assert.ok(!extraNearbyObjects(state.player,scene).some(o=>o.id===read.id));
scene.records.delete(newDesk.id);scene.records.set(read.id,read);objects.set(8*8+3,read);

// Final CTL wear coverage on all rig sizes and facing directions.
const wearItems=["gambeson","iron-bracers","iron-greaves","leather-boots","travel-cloak","water-flask","garnet-medallion","amber-ring","iron-ring"];
const fullKit=normalizeInventory(wearItems.map(itemId=>({itemId}))),slots=["body","hands","legs","feet","back","belt","neck","ring1","ring2"];
const fullGear=Object.fromEntries(slots.map((slot,i)=>[slot,fullKit.find(r=>r.itemId===wearItems[i]).uid]));
const wear=equippedArtwork(base,fullKit,fullGear);
assert.equal(wear.gearOverlay.gambeson,true);assert.equal(wear.gearOverlay.worn_ring1,"amber-ring");assert.equal(wear.gearOverlay.worn_belt,"water-flask");
let checkedFrames=0;
for(const rig of ctl.entries)for(const dir of ["south","east","north","west"]){
 const src=await readFile(new URL("../"+rig.directions[dir],import.meta.url),"utf8");
 for(const clip of ["idle","walk","sit"]){
  const img=renderAnimationFrame(ctl,rig,dir,src,{...wear.selection,...wear.gearOverlay},"blue",clip,Math.min(1,ctl.animationCatalog.clips.find(c=>c.id===clip).frames-1),null,wear.held);
  for(const id of ["iron-bracers","iron-greaves","leather-boots","travel-cloak","amber-ring","iron-ring"])assert.ok(img.includes('data-ctl-worn="'+id+'"'),rig.id+" "+dir+" "+clip+" "+id);
  if(dir!=="north")for(const id of ["gambeson","water-flask","garnet-medallion"])assert.ok(img.includes('data-ctl-worn="'+id+'"'));
  assert.ok(!/NaN|undefined|Infinity/.test(img));checkedFrames++;
 }
}
const alternatives=normalizeInventory([{itemId:"leather-gloves"},{itemId:"linen-trousers"},{itemId:"purse"},{itemId:"wood-pendant"}]);
const altSlots={hands:alternatives[0].uid,legs:alternatives[1].uid,belt:alternatives[2].uid,neck:alternatives[3].uid};
const alt=equippedArtwork(base,alternatives,altSlots),altFrame=renderAnimationFrame(ctl,body,"south",await readFile(new URL("../"+body.directions.south,import.meta.url),"utf8"),{...alt.selection,...alt.gearOverlay},"blue","idle",0,null,alt.held);
for(const id of ["leather-gloves","linen-trousers","purse","wood-pendant"])assert.ok(altFrame.includes('data-ctl-worn="'+id+'"'));
assert.ok(!altFrame.includes('data-ctl-worn="iron-greaves"'));
console.log("PASS final RRS discovery + CTL equipment: "+checkedFrames+" articulated frames on all bodies, four directions and three clips");
