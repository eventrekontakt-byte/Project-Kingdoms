import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const {bundle,data}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
const s=bundle.scenes.get("brzezina_001");
import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {estateManager,grant,amount,capacity,shape} from "../engine/estate.js?v=1.0.0";
registerMfs(bundle);
const state={buildingEdits:{},inventory:[],equipment:{},player:{...bundle.spawn},clock:{day:1,hour:8,minute:0},camera:{zoom:1}};
const m=estateManager(bundle,state),p=m.plots.get(grant),act=(op,args)=>m.change(grant,op,args);
import {labBundle,prepareLab,roundLab,warpLab,addLabPartner,giveLab,kits,WILD,drawLab} from "../engine/lab.js";
import {LAB,KUBA,INN_ADVENTURER,DEV_HOSTILES,combatView,stepEncounter,playerCombatAction,combatActive} from "../systems/party-combat.js?v=1.8.30";
import {craftingRecipes,craftAccess,RECIPES} from "../systems/brzezina-crafting.js?v=1.0.0";
const lab=labBundle().scenes.get(LAB);
const canvas=new Proxy({}, {get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>(target[key]=value,true)});
drawLab(canvas,lab,17,6,640,480,32);
prepareLab(state,m);m.sync();
assert.ok(state.encounter.members.includes(KUBA));
assert.equal(Object.keys(m.get()).length,3);
const restored=loadGame(JSON.stringify(serializeGame(state)));
assert.equal(restored.encounter.actors[KUBA].map,LAB);
assert.equal(restored.player.map,LAB);
const {applyPartyMission,partyMissionView,PARTY_MISSIONS}=await import("../systems/party-missions.js");
const missionState=restored,devQuest=PARTY_MISSIONS[1].id;
giveLab(missionState,{plank:1});
assert.ok(partyMissionView(missionState,KUBA,lab).enabled);
assert.ok(applyPartyMission(missionState,KUBA,"accept",lab).ok);
const missionReload=loadGame(JSON.stringify(serializeGame(missionState)));
assert.equal(missionReload.quests[devQuest].status,"in_progress");
assert.ok(applyPartyMission(missionReload,KUBA,"deliver",lab).ok);
const completeReload=loadGame(JSON.stringify(serializeGame(missionReload)));
assert.equal(completeReload.quests[devQuest].status,"success");
assert.ok(!applyPartyMission(completeReload,KUBA,"deliver",lab).ok);
assert.equal(completeReload.encounter.actors[KUBA].inventory.find(r=>r.itemId==="plank").quantity,1);
console.log("PASS DEV personal request: actual save/load before and after transfer");
const {awardCompanionXP,companionDevelopmentView}=await import("../systems/party-progression.js");
const devCompanion=completeReload.encounter.actors[KUBA];
awardCompanionXP(completeReload,devCompanion,"test-save",1000);
const beforeDev=companionDevelopmentView(devCompanion),devReload=loadGame(JSON.stringify(serializeGame(completeReload)));
assert.deepEqual(companionDevelopmentView(devReload.encounter.actors[KUBA]),beforeDev);
console.log("PASS DEV companion general XP: campaign save/load");
const {advancePartyAutonomy,labParty}=await import("../systems/party-combat.js");
const departState=loadGame(JSON.stringify(serializeGame(completeReload))),kuba=departState.encounter.actors[KUBA];
kuba.loyalty=10;kuba.vitals.morale=25;
advancePartyAutonomy(departState,1);advancePartyAutonomy(departState,120);
const departedReload=loadGame(JSON.stringify(serializeGame(departState)));
assert.ok(departedReload.encounter.actors[KUBA].departed);assert.ok(!departedReload.encounter.members.includes(KUBA));
assert.deepEqual(departedReload.encounter.actors[KUBA].inventory,kuba.inventory);
assert.ok(labParty(departedReload,{map:LAB,x:18,y:6},KUBA));assert.ok(departedReload.encounter.members.includes(KUBA));assert.ok(!departedReload.encounter.actors[KUBA].departed);
console.log("PASS DEV autonomy: actual save/load after departure, inventory retained and explicit return");
for(const [id,r] of Object.entries(m.get()))if(r.building){
 assert.equal(Object.keys(r.building.workshops).length,4);
 warpLab(state,{map:id+".dom",x:2,y:3});
 assert.equal(loadGame(JSON.stringify(serializeGame(state))).encounter.actors[KUBA].map,id+".dom");
}
const recipes=new Set();
for(const o of lab.records.values()){
 warpLab(state,{map:LAB,...o.stations[0].approach});
 state.objects={[o.id]:{fireUntil:10000}};
 for(const r of craftingRecipes(o)){
  const a=craftAccess(state,o,r);assert.ok(a.ok,r.id+" "+a.message);recipes.add(r.id);
 }
}
assert.equal(recipes.size,RECIPES.length);
for(const mode of ["solo","mixed","melee","ranged"]){
 warpLab(state,{map:LAB,x:18,y:17});
 assert.ok(roundLab(state,mode));
 assert.equal(DEV_HOSTILES.filter(id=>state.encounter.actors[id]).length,mode==="solo"?1:2);
 for(let i=0;i<6;i++)stepEncounter(state,lab);
 assert.ok(combatActive(state));
 assert.equal(combatView(state,lab).party[0].name,"Kuba");
 const round=loadGame(JSON.stringify(serializeGame(state)));
 assert.equal(round.encounter.actors[DEV_HOSTILES[0]].map,LAB);
}
console.log("PASS lab: stations",recipes.size,"Kuba, saves, 4 rounds");
import {labResident} from "../engine/lab.js";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {createNpcWorld,contact} from "../engine/npc-world.js";
import {tradeInfo,exchangeBasket} from "../engine/brzezina-market.js?v=1.3.0";
import {villageState} from "../engine/brzezina-life.js";
import {ensureFauna,faunaActors} from "../systems/fauna.js";
import {wellAccess} from "../systems/vitals.js";
import {equipmentAccess} from "../systems/brzezina-equipment.js";
prepareLab(state,m);state.brzezina=villageState(null);
const world=createNpcWorld();
world.register({scenes:new Map([[LAB,lab]]),manifest:{mapId:LAB,mapRevision:1}},labResident);
const steve=world.actors(state)[0];
warpLab(state,{map:LAB,x:16,y:8});assert.ok(world.adjacent(state).includes(steve));
assert.equal(steve.name,"Steve");world.tick(state,2000,null,[]);
console.log("Steve",contact(world,state,steve),tradeInfo(state,steve).message);
assert.ok(tradeInfo(state,steve).allowed);
assert.ok(world.save().maps[LAB]);
state.buildingEdits.labV1.mode="sleep";
for(let i=0;i<15;i++)world.tick(state,3000+i*600,null,[]);
assert.equal(steve.sleeping,true);
assert.equal(steve.furniturePose.clip,"sleep");
state.buildingEdits.labV1.mode="work";
for(let i=0;i<15;i++)world.tick(state,14000+i*600,null,[]);
assert.equal(steve.working,true);
for(const o of lab.records.values()){
 warpLab(state,{map:LAB,...o.stations[0].approach});
 if(o.type==="well")assert.ok(wellAccess(state,o.id).ok);
 if(o.type==="chest"||o.type==="bed_single")assert.ok(equipmentAccess(state,o,o.stations[0].action).ok);
}
warpLab(state,{map:WILD,x:17,y:3});ensureFauna(state,mfsScene(WILD));
assert.equal(faunaActors(state).length,10);
assert.equal(loadGame(JSON.stringify(serializeGame(state))).encounter.actors[KUBA].map,WILD);
for(const k of Object.values(kits))giveLab(state,k);
console.log("PASS Steve, merchant, NPC save, water, storage, sleep, kits, wild population");
prepareLab(state,m);state.brzezina=villageState(null);
Object.assign(state.player,{x:16,y:8});
const buy=tradeInfo(state,steve).offers.find(o=>o.buy&&o.k==="bread");
const result=exchangeBasket(state,{day:{residents:[steve]},actors:[steve]},steve,[{...buy,quantity:1}],12);
assert.ok(result.ok,result.message);
warpLab(state,{map:LAB,x:18,y:17});roundLab(state,"solo");
const enemy=state.encounter.actors[DEV_HOSTILES[0]];
Object.assign(enemy,{x:17,y:17});stepEncounter(state,lab);
let hits=false;
for(let i=0;i<60;i++){
 const hit=playerCombatAction(state,"light",lab);
 if(hit.ok)hits=true;
 stepEncounter(state,lab);
 if(enemy.vitals.hp===0||!combatActive(state))break;
}
assert.ok(hits);assert.ok(enemy.vitals.hp<100);
console.log("PASS barter, light attacks, enemy HP",enemy.vitals.hp);

warpLab(state,{map:LAB,x:17,y:6});assert.ok(addLabPartner(state));assert.equal(addLabPartner(state),false);assert.equal(state.encounter.members.filter(id=>id===INN_ADVENTURER).length,1);
warpLab(state,{map:WILD,x:17,y:3});const party=state.encounter.members.map(id=>state.encounter.actors[id]);assert.equal(party.length,2);assert.ok(party.every(a=>a.map===WILD));assert.equal(new Set([state.player,...party].map(a=>a.x+","+a.y)).size,3);
const two=loadGame(JSON.stringify(serializeGame(state)));assert.ok(two);assert.deepEqual(two.encounter.members,state.encounter.members.slice().sort((a,b)=>a===INN_ADVENTURER?-1:b===INN_ADVENTURER?1:0));
console.log("PASS DEV optional second companion, no duplicate, shared warp, separate cells and save");
