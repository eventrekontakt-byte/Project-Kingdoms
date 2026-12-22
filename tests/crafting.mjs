import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {RECIPES,craftingRows,craftingRecipes,craftPreview,craftBatch,craftQuality,normalizeCraftingSkills} from "../systems/brzezina-crafting.js";
import {recipeById,marketRecipe} from "../systems/crafting-catalog.js?v=1.0.0";
import {normalizeInventory,definition} from "../systems/inventory.js?v=1.2.0";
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
assert.equal(RECIPES.length,21);assert.equal(craftingRows({}).length,7);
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
console.log("PASS 21 shared recipes, station access, 7 skills, four methods, batch atomicity, unique gear, payment, elapsed time, material legality, stove and skill gates");
