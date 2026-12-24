import assert from "node:assert/strict";
import {MAP,JASON,SCOUT,INN_ADVENTURER as M,localParty,normalizeEncounter,stepEncounter,stepCompanionMovement,transferCompanionItem,chooseHostileTarget,yieldCompanion} from "../systems/party-combat.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals} from "../systems/vitals.js";
import {normalizeInventory} from "../systems/inventory.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {followThroughDoor} from "../engine/campaign-polish.js";
import {planCityTravel,MAIN_PROLOGUE_ID,MILL_ID} from "../story/chapter-city.js";
import {revealMagic} from "../systems/magic.js";
const player={map:MAP,floor:0,x:40,y:40,heroProfile:defaultProfile(),prologue:{awakening:"complete"}};
player.vitals=normalizeVitals({},player);
const scene={id:MAP,width:96,height:96,blocked:()=>false};
const state={player,inventory:normalizeInventory([{itemId:"bandage",quantity:2}]),equipment:{},camera:{zoom:1},clock:{day:1,hour:11,minute:0},doors:{},encounter:normalizeEncounter({version:1,members:[JASON,M,M],actors:{[JASON]:{x:41,y:40},[M]:{x:42,y:40}}})};
const e=state.encounter,j=e.actors[JASON],m=e.actors[M];
assert.equal(localParty(state).length,2);
assert.notEqual(j.vitals,m.vitals);assert.notEqual(j.inventory,m.inventory);
const uid=state.inventory[0].uid;
assert.ok(transferCompanionItem(state,M,"give",uid,2).ok);
assert.ok(!transferCompanionItem(state,M,"give",uid,2).ok);
assert.equal(m.inventory.find(a=>a.itemId==="bandage").quantity,2);
assert.ok(!j.inventory.some(a=>a.itemId==="bandage"));
const corridor={...scene,blocked:(x,y)=>y!==40||x<40||x>42};
for(const x of [41,42]){
 assert.ok(yieldCompanion(state,corridor,x,40));player.x=x;
 assert.equal(new Set([j.x,m.x,player.x]).size,3);
}
const previous={...player};
Object.assign(player,{map:"brzezina_001",x:10,y:10});
const village={...scene,id:player.map};
for(const a of [j,m])assert.ok(followThroughDoor(state,a,previous,player,village));
assert.notDeepEqual([m.x,m.y],[j.x,j.y]);
player.x=22;
for(let i=0;i<20;i++){
 stepCompanionMovement(state,village,500);
 assert.notDeepEqual([m.x,m.y],[j.x,j.y]);
}
assert.ok([m,j].every(a=>Math.abs(a.x-player.x)+Math.abs(a.y-player.y)<=2));
state.quests={[MAIN_PROLOGUE_ID]:{status:"success"},[MILL_ID]:{status:"success"}};
revealMagic(player);
const city={...scene,id:"city_001",width:192,height:192},spawn={map:city.id,floor:0,x:6,y:75};
const moved=planCityTravel(state,spawn,city);
assert.equal(moved.encounter.actors[JASON].map,village.id);
assert.deepEqual(localParty(moved).map(a=>a.id),[M]);
const returned=planCityTravel(moved,{map:village.id,floor:0,x:15,y:11},village);
assert.equal(localParty(returned).length,2);
m.order="hold";assert.equal(localParty(planCityTravel(state,spawn,city)).length,0);
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);Object.assign(player,bundle.spawn);delete player.prologue;
for(const [map,x] of [["city_001",167],["city_001.b001.f0",4],["old_mill_001.b001.f0",4]]){
 Object.assign(m,{map,x,y:5});
 const restored=loadGame(JSON.stringify(serializeGame(state)));
 assert.equal(restored.encounter.actors[M].map,map);
 assert.equal(restored.encounter.actors[M].x,x);
 assert.equal(restored.encounter.actors[M].inventory.find(a=>a.itemId==="bandage").quantity,2);
}
Object.assign(player,{map:MAP,x:40,y:40});
state.encounter=normalizeEncounter({version:1,active:true,members:[JASON,M],actors:{[JASON]:{x:40,y:39},[M]:{x:42,y:40},[SCOUT]:{x:43,y:40}}});
const battle=state.encounter,orc=battle.actors[SCOUT];
assert.equal(chooseHostileTarget(state,orc).id,M);
const first=stepEncounter(state,scene,{moveCompanion:false});
assert.ok(first.feedback.some(f=>f.actor===M&&f.target===SCOUT));
assert.equal(normalizeEncounter(battle).pending.target,M);
battle.members=[JASON];assert.equal(normalizeEncounter(battle).pending,null);
assert.ok(!stepEncounter(state,scene).feedback.some(f=>f.actor===M||f.target===M));
battle.members=[];assert.equal(localParty(state).length,0);
console.log("PASS party: corridor, two followers, gear, room saves, city return, hold, combat and removal");
