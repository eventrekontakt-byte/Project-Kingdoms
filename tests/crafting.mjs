import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {RECIPES,craftingRows,craftingRecipes,craftPreview,craftBatch,craftQuality,normalizeCraftingSkills,repairCandidates,repairPreview,repairItem,salvageCandidates,salvagePreview,salvageItem,salvageYield,improvementPreview,improveItem} from "../systems/brzezina-crafting.js";
import {recipeById,marketRecipe} from "../systems/crafting-catalog.js?v=1.0.0";
import {normalizeInventory,definition,addItems,normalizeEquipment} from "../systems/inventory.js?v=1.2.0";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.4";
import {villageState} from "../engine/brzezina-life.js";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));registerMfs(bundle);
function setup(id,n=1,level=0){
 const r=recipeById(id),map=r.pilot.split(".").slice(0,-1).join("."),o=bundle.scenes.get(map).records.get(r.pilot);
 assert.ok(o,id+" station not found");assert.ok(craftingRecipes(o).includes(r),id+" station unavailable");
 const {x,y}=o.stations.find(s=>s.action===r.station).approach,player={map,x,y,floor:0};
 player.vitals=normalizeVitals({},player);player.craftingSkills=normalizeCraftingSkills(player);player.craftingSkills[r.skill].level=level;
 const inv=Object.entries(r.inputs).map(([itemId,quantity])=>({itemId,quantity:quantity*n,owner:"gracz",legal:"legal"}));inv.push({itemId:"coins",quantity:100});
 const state={player,clock:{day:1,hour:8,minute:0},inventory:normalizeInventory(inv),equipment:{},objects:{},brzezina:villageState()};
 if(r.fire){state.objects["brzezina_001.b001.f1.o1"]={lodgingUntil:2000};state.objects[o.id]={fireUntil:1800};}
 return {state,o,r};
}
const qty=(s,id)=>s.inventory.filter(row=>row.itemId===id).reduce((a,r)=>a+r.quantity,0);
for(const r of RECIPES){
 const {state,o}=setup(r.id,1,r.minLevel);
 for(const id of [...Object.keys(r.inputs),r.output])assert.equal(definition(id).id,id);
 const preview=craftPreview(state,o,r.id);
 assert.ok(preview.ok,r.id+": "+preview.message);
 const res=craftBatch(state,o,r.id);
 assert.ok(res.ok,r.id+": "+res.message);assert.equal(state.player.progression.totalXP,5);assert.equal(qty(state,r.output),r.quantity);
 assert.equal(qty(state,"coins"),100-r.fee);
 for(const id of Object.keys(r.inputs))assert.equal(qty(state,id),0);
}
assert.equal(RECIPES.length,58);assert.equal(craftingRows({}).length,7);
assert.equal(craftQuality(0,30).score,37.5);assert.equal(craftQuality(0,30,100,100,50,10).quality,"good");
assert.deepEqual(marketRecipe({id:"plank",max:10,runs:2}),[{wood:2},"plank",1,10,2]);
const {state,o}=setup("dagger",2);
const before=structuredClone(state);
for(const n of [0,21,1.5,NaN]){assert.equal(craftBatch(state,o,"dagger",n).ok,false);assert.deepEqual(state,before);}
assert.equal(craftBatch(state,o,"dagger",2,"master").ok,false);
assert.equal(craftBatch(state,o,"dagger",2,"unknown").ok,false);
assert.deepEqual(state,before);
assert.equal(craftPreview(state,o,"dagger",2,"quick").minutes,52);
assert.equal(craftPreview(state,o,"dagger",2,"precise").minutes,120);
const shop=state.brzezina.market.shops.smith,cash=shop.cash;
assert.equal(craftBatch(state,o,"dagger",2,"standard").ok,true);
assert.equal(qty(state,"dagger"),2);assert.equal(new Set(state.inventory.filter(r=>r.itemId==="dagger").map(r=>r.uid)).size,2);
assert.equal(qty(state,"coins"),94);assert.equal(shop.cash,cash+6);assert.equal(state.clock.hour,9);assert.equal(state.clock.minute,20);
assert.equal(state.player.craftingSkills.smithing.xp,2);
for(const breakState of [
 s=>s.player.x+=10,s=>s.player.vitals.energy=1,s=>s.inventory.find(r=>r.itemId==="iron-bar").legal="stolen",
 s=>s.equipment.weapon=s.inventory.find(r=>r.itemId==="iron-bar").uid,s=>s.inventory.find(r=>r.itemId==="coins").quantity=1,
 s=>s.inventory.find(r=>r.itemId==="iron-bar").quantity=0,s=>s.paused=true
]){
 const {state,o}=setup("dagger");breakState(state);const snap=structuredClone(state);
 assert.equal(craftBatch(state,o,"dagger").ok,false);assert.deepEqual(state,snap);
}
const fish=setup("fish");fish.state.objects[fish.o.id].fireUntil=481;assert.equal(craftBatch(fish.state,fish.o,"fish").ok,false);
const locked=setup("sword");assert.equal(craftBatch(locked.state,locked.o,"sword").ok,false);
console.log("PASS 58 shared recipes, station access, 7 skills, four methods, batch atomicity, unique gear, payment, elapsed time, material legality, stove and skill gates");

// Real Brzezina workshop, including a destroyed named item and live market.
{
 const {state,o}=setup("dagger",4);
 const [uid]=addItems(state.inventory,[{itemId:"greatsword",condition:0,quality:"masterwork",rarity:"rare",customName:"Dziedzictwo",creator:"kowal",origin:"pamiątka",legal:"legal"}]);
 const original=structuredClone(state.inventory.find(r=>r.uid===uid));
 assert.deepEqual(normalizeEquipment({mainHand:uid,offHand:uid},state.inventory),{});
 const p=repairPreview(state,o,uid);assert.ok(p.ok,p.message);assert.equal(p.minutes,40);assert.equal(p.materials[0].need,4);assert.equal(p.fee,12);
 const cash=state.brzezina.market.shops.smith.cash;
 assert.ok(repairItem(state,o,uid).ok);assert.deepEqual(state.inventory.find(r=>r.uid===uid),{...original,condition:100});
 assert.equal(qty(state,"iron-bar"),0);assert.equal(qty(state,"coins"),88);assert.equal(state.brzezina.market.shops.smith.cash,cash+12);
 assert.equal(state.clock.minute,40);assert.equal(repairCandidates(state,o).length,0);
 const snapshot=structuredClone(state);assert.equal(repairItem(state,o,uid).ok,false);assert.deepEqual(state,snapshot);
}
for(const alter of [
 s=>s.player.x+=10,s=>s.player.vitals.energy=1,s=>s.paused=true,s=>s.inventory.find(r=>r.itemId==="iron-bar").legal="stolen",
 s=>s.inventory.find(r=>r.itemId==="sword").legal="stolen",s=>s.inventory.find(r=>r.itemId==="coins").quantity=1,
 s=>s.encounter={active:true}
]){
 const {state,o}=setup("dagger",4);const [uid]=addItems(state.inventory,[{itemId:"sword",condition:10}]);alter(state);
 const snapshot=structuredClone(state);assert.equal(repairItem(state,o,uid).ok,false);assert.deepEqual(state,snapshot);
}
for(const [recipe,id,material] of [["bowl","shortbow","plank"],["clothes","clothes","nature.gather_wild_flax"]]){
 const {state,o}=setup(recipe,2,10);addItems(state.inventory,[{itemId:material,quantity:2}]);const [uid]=addItems(state.inventory,[{itemId:id,condition:60}]);
 assert.ok(repairItem(state,o,uid).ok);assert.equal(state.inventory.find(r=>r.uid===uid).condition,100);
}
console.log("PASS M07 repair: metal, wood, textile, zero condition, identity, station, fees, time, rejected transactions and replay");

{
 const {state,o}=setup("leather-vest",2,10);const [uid]=addItems(state.inventory,[{itemId:"leather-vest",condition:50,quality:"excellent"}]);
 assert.ok(repairItem(state,o,uid).ok);assert.equal(state.inventory.find(r=>r.uid===uid).quality,"excellent");assert.equal(qty(state,"fauna.roe-hide"),2);
 const market=state.brzezina.market;assert.ok(market.shops.smith.stock["iron-helmet"]);assert.ok(market.shops.inn.stock["roast-rabbit"]);assert.ok(market.shops.local6.stock["gambeson"]);
 const legacy=structuredClone(market);delete legacy.shops.local6.stock["gambeson"];legacy.shops.local6.stock.clothes=0;
 const restored=villageState({market:legacy}).market;assert.equal(restored.shops.local6.stock.gambeson,1);assert.equal(restored.shops.local6.stock.clothes,0);
}
console.log("PASS M07 new gear repair, shop assortment, old market migration");

// M07/M17: partial material recovery, real station, destructive action and refusal.
{
 const {state,o}=setup("sword",1,10);
 const [uid]=addItems(state.inventory,[{itemId:"sword",quality:"excellent",condition:100,origin:"test",legal:"legal"}]);
 const cash=state.brzezina.market.shops.smith.cash,iron=qty(state,"iron-bar");
 const p=salvagePreview(state,o,uid);assert.ok(p.ok,p.message);assert.deepEqual(p.recover,[{itemId:"iron-bar",quantity:1}]);assert.equal(p.fee,3);
 assert.ok(salvageItem(state,o,uid).ok);assert.equal(qty(state,"sword"),0);assert.equal(qty(state,"iron-bar"),iron+1);assert.equal(qty(state,"coins"),97);assert.equal(state.clock.minute,15);assert.equal(state.brzezina.market.shops.smith.cash,cash+3);assert.equal(state.player.progression,undefined);
 assert.ok(state.inventory.some(r=>r.origin==="salvage:"+o.id+":sword"&&r.quality==="normal"));
 const snapshot=structuredClone(state);assert.equal(salvageItem(state,o,uid).ok,false);assert.deepEqual(state,snapshot);
}
for(const alter of [
 (s,uid)=>s.equipment.mainHand=uid,(s,uid)=>s.inventory.find(r=>r.uid===uid).legal="stolen",
 (s,uid)=>s.inventory.find(r=>r.uid===uid).rarity="unique",(s,uid)=>s.inventory.find(r=>r.uid===uid).condition=0,
 s=>s.player.x+=10,s=>s.player.vitals.energy=1,s=>s.inventory.find(r=>r.itemId==="coins").quantity=1,s=>s.paused=true
]){
 const {state,o}=setup("sword",1,10);const [uid]=addItems(state.inventory,[{itemId:"sword",condition:100}]);alter(state,uid);
 const snapshot=structuredClone(state);assert.equal(salvageItem(state,o,uid).ok,false);assert.deepEqual(state,snapshot);
}
for(const r of RECIPES)for(const condition of [0,20,50,100]){
 const res=salvageYield(r,condition),count=Object.values(r.inputs).reduce((n,v)=>n+v,0);assert.ok(res.reduce((n,v)=>n+v.quantity,0)<=Math.floor(count/2));
 for(const row of res)assert.ok(row.quantity<=r.inputs[row.itemId]);assert.ok(res.reduce((sum,row)=>sum+definition(row.itemId).weightKg*row.quantity,0)<=definition(r.output).weightKg+1e-9);
}
{
 const {state,o}=setup("gambeson",1,10);const [uid]=addItems(state.inventory,[{itemId:"gambeson",condition:0}]);
 assert.ok(salvageCandidates(state,o).some(r=>r.uid===uid));assert.ok(salvageItem(state,o,uid).ok);assert.equal(qty(state,"gambeson"),0);assert.equal(qty(state,"nature.gather_wild_flax"),7);
}
console.log("PASS M07/M17 salvage: partial recovery, fee, worn gear, no duplicate, immutable rejection, no craft XP");

// Upgrade and personalize the same row; material/fee/skill gates are atomic.
{
 const {state,o}=setup("sword",6,20),[uid]=addItems(state.inventory,[{itemId:"sword",quality:"normal",condition:95,creator:"Witek",origin:"test",rarity:"rare"}]);
 const iron=qty(state,"iron-bar"),cash=state.brzezina.market.shops.smith.cash;
 const p=improvementPreview(state,o,uid);assert.ok(p.ok,p.message);assert.equal(p.next,"good");
 assert.ok(improveItem(state,o,uid).ok);const row=()=>state.inventory.find(r=>r.uid===uid);
 assert.equal(row().quality,"good");assert.equal(row().condition,95);assert.equal(row().creator,"Witek");assert.equal(row().origin,"test");assert.equal(row().rarity,"rare");
 assert.equal(qty(state,"iron-bar"),iron-3);assert.equal(state.brzezina.market.shops.smith.cash,cash+9);assert.equal(row().workHistory[0].kind,"upgrade");
 assert.ok(improveItem(state,o,uid,"personalize","Wierny miecz","Na drogę").ok);assert.equal(row().customName,"Wierny miecz");assert.equal(row().engraving,"Na drogę");assert.equal(row().workHistory.length,2);
 assert.deepEqual(normalizeInventory(state.inventory).find(r=>r.uid===uid),row());
 const snapshot=structuredClone(state);assert.equal(improveItem(state,o,uid).ok,false);assert.equal(improveItem(state,o,uid,"personalize","Wierny miecz","Na drogę").ok,false);assert.deepEqual(state,snapshot);
 assert.ok(improveItem(state,o,uid,"personalize","","").ok);assert.equal(row().customName,undefined);assert.equal(row().engraving,undefined);assert.equal(row().workHistory.length,3);
}
for(const alter of [
 (s,uid)=>s.equipment.mainHand=uid,(s,uid)=>s.inventory.find(r=>r.uid===uid).legal="stolen",(s,uid)=>s.inventory.find(r=>r.uid===uid).rarity="unique",
 (s,uid)=>s.inventory.find(r=>r.uid===uid).quality="masterwork",(s,uid)=>s.inventory.find(r=>r.uid===uid).quality="legendary",(s,uid)=>s.inventory.find(r=>r.uid===uid).condition=89,
 s=>s.player.x+=10,s=>s.player.vitals.energy=1,s=>s.inventory.find(r=>r.itemId==="coins").quantity=1,s=>s.paused=true,s=>s.player.craftingSkills.smithing.level=0
]){
 const {state,o}=setup("sword",6,20),[uid]=addItems(state.inventory,[{itemId:"sword"}]);alter(state,uid);const snapshot=structuredClone(state);assert.equal(improveItem(state,o,uid).ok,false);assert.deepEqual(state,snapshot);
}
{
 const {state,o}=setup("sword",6,20),[uid]=addItems(state.inventory,[{itemId:"sword"}]);const snap=structuredClone(state);
 for(const invalid of ["x".repeat(41),"a\u0000b"])assert.equal(improveItem(state,o,uid,"personalize",invalid,"").ok,false);
 assert.deepEqual(state,snap);
}
console.log("PASS M07 upgrade and personalization: skill, resources, identity, history, cap, sanitization, rollback");

{
 const {state,o}=setup("iron-helmet",6,45),[uid]=addItems(state.inventory,[{itemId:"iron-helmet",quality:"good",condition:100}]);
 const {equipmentArmor,equipItem}=await import("../systems/inventory.js");
 assert.ok(improveItem(state,o,uid).ok);assert.equal(state.inventory.find(r=>r.uid===uid).quality,"excellent");
 assert.ok(equipItem(state.inventory,state.equipment,uid,"head",{STR:10}).ok);
 assert.ok(Math.abs(equipmentArmor(state.inventory,state.equipment)-10.8)<1e-8);
 delete state.equipment.head;state.inventory.find(r=>r.uid===uid).condition=95;
 assert.ok(repairItem(state,o,uid).ok);assert.equal(state.inventory.find(r=>r.uid===uid).workHistory[0].to,"excellent");
}
console.log("PASS upgraded armor protection and repair history");

// M11 actual workshop integration: preview and output share the bonus,
// only a trained, eligible nearby member; no bypass of inputs or qualifications.
{
 const {KUBA,normalizeEncounter,setCompanionRoles}=await import("../systems/party-combat.js");
 const {partyCraftBonus}=await import("../systems/party-support.js");
 const {state,o}=setup("plank"),base=craftPreview(state,o,"plank");
 const sc=bundle.scenes.get(state.player.map),p=state.player;
 state.encounter=normalizeEncounter({version:1,members:[KUBA],actors:{[KUBA]:{map:p.map,x:p.x,y:p.y}}});
 const k=state.encounter.actors[KUBA];
 const spots=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).filter(q=>q.x>=0&&q.y>=0&&q.x<sc.width&&q.y<sc.height&&!sc.blocked(q.x,q.y));
 assert.ok(setCompanionRoles(state,KUBA,["specialist"]));
 assert.ok(spots.some(q=>{Object.assign(k,q);return partyCraftBonus(state,"carpentry",sc);}));
 const before=structuredClone(state),withSupport=craftPreview(state,o,"plank");assert.deepEqual(state,before);
 assert.equal(withSupport.support.bonus,4);assert.equal(withSupport.quality.score,base.quality.score+4);assert.ok(withSupport.ok);
 k.order="hold";assert.equal(craftPreview(state,o,"plank").quality.score,base.quality.score);k.order="assist";
 const result=craftBatch(state,o,"plank");assert.ok(result.ok);assert.equal(result.quality,withSupport.quality.quality);assert.equal(qty(state,"wood"),0);assert.equal(qty(state,"plank"),1);assert.equal(state.player.progression.totalXP,5);
 assert.equal(state.encounter.actors[KUBA].progression.totalXP,8);assert.equal(craftBatch(state,o,"plank").ok,false);assert.equal(state.encounter.actors[KUBA].progression.totalXP,8);
}
console.log("PASS M11 specialist: real workshop preview and transaction, matching skill, no extra output, committed support XP");
