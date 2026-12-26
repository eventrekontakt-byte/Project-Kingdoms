import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground} from "../engine/city-runtime.js";
import {registerMfs} from "../engine/mfs/core.js";
import {createNamedPopulation} from "../engine/npc-world.js";
import {CITY_RESIDENTS,CITY_HOME_IDS} from "../engine/city-residents.js";
import {createCityCrowd,stepCityCrowd,yieldCityCrowd} from "../engine/city-crowd.js";
import {QUESTS,MAIN_PROLOGUE_ID,MILL_ID,GOGOS_ID,GOGOS,TRAINING_ID,CITY_SIDE,admittedCity,planCityTravel,cityTopics,applyCityTopic} from "../story/chapter-city.js";
import {validateQuestCatalog,updateQuests} from "../systems/quests.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {addItems} from "../systems/inventory.js";
import {normalizeVitals} from "../systems/vitals.js";
import {normalizeMagic,revealMagic} from "../systems/magic.js";
import {normalizeJournal} from "../systems/journal.js";
import {castSpell,clearSpellRay} from "../systems/spellcasting.js";
const b=await loadCityR2("maps/",async u=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+u,import.meta.url),"utf8"))}));
registerMfs(b);b.namedHomeIds=CITY_HOME_IDS;
const p={map:"city_001",floor:0,x:6,y:75,heroProfile:defaultProfile(),vitals:{hp:70}};
p.vitals=normalizeVitals(p.vitals,p);
const state={player:p,clock:{day:1,hour:9,minute:0},doors:{},objects:{},inventory:[],equipment:{},dialogueMemory:{}};
const graph=cityPublicNavigation(b),background=createCityBackground(b),named=createNamedPopulation(b,CITY_RESIDENTS,null,state);
assert.equal(background.length,24);assert.equal(named.actors().length,10);assert.ok(named.actors().every(a=>a.important&&b.scenes.has(a.map)));
assert.equal(new Set(named.actors().map(a=>a.id)).size,10);
for(let i=0;i<30;i++)named.tick(state,1000+i*200,null,[],background);
const saved=named.save(),restored=createNamedPopulation(b,CITY_RESIDENTS,saved,state);assert.equal(restored.actors().length,10);assert.deepEqual(restored.save().people,saved.people);
console.log("PASS Koronogród: 128 scenes, 24 permanent background + 10 scheduled named, persistent personal state");
const crowd=createCityCrowd(),fog={status:(x,y)=>Math.max(Math.abs(x-p.x),Math.abs(y-p.y))<=6?2:1};
for(let i=0;i<6;i++)stepCityCrowd(crowd,graph,p,state.clock,fog,[...background,...named.actors()],i*125);
assert.equal(crowd.actors.length,18);
assert.equal(new Set(crowd.actors.map(a=>a.x+","+a.y)).size,18);
assert.ok(crowd.actors.every(a=>fog.status(a.x,a.y)!==2&&graph.allowed(a.x,a.y)));
const night={...state.clock,hour:23};stepCityCrowd(crowd,graph,p,night,fog,[],1000);assert.equal(crowd.actors.length,5);
const a=crowd.actors[0];assert.ok(yieldCityCrowd(crowd,graph,p,a.x,a.y,[],1100));
console.log("PASS fog-aware crowd: hidden spawn, legal cells, day/night caps and player priority");
assert.ok(validateQuestCatalog(QUESTS));assert.equal(QUESTS.find(q=>q.id===TRAINING_ID).category,"side");
const jason="prologue_001.obj.jason";
const s={...state,player:{...p,map:"brzezina_001",x:1,y:1,prologue:{awakening:"complete"}},quests:{[MAIN_PROLOGUE_ID]:{status:"success"},[MILL_ID]:{status:"success"}},encounter:{actors:{[jason]:{map:"brzezina_001",x:1,y:2,vitals:{hp:100}}}},dialogueMemory:{},inventory:[],equipment:{}};
assert.ok(!admittedCity(s));revealMagic(s.player);assert.ok(admittedCity(s));
updateQuests(s,QUESTS);const moved=planCityTravel(s,b.spawn,graph.scene);assert.equal(s.player.map,"brzezina_001");assert.equal(moved.player.map,"city_001");assert.equal(moved.encounter.actors[jason].order,"hold");updateQuests(moved,QUESTS);
const g={id:GOGOS,map:"city_001",floor:0,x:10,y:75};Object.assign(moved.player,{x:11,y:75});
for(const topic of ["introduction","theory","spark","practice_spark","heal","practice_heal","finish"]){assert.equal(cityTopics(moved,g)[0].id,"training:"+topic);assert.ok(applyCityTopic(moved,g,"training:"+topic).ok,topic);updateQuests(moved,QUESTS);if(topic==="introduction"){assert.equal(moved.quests[GOGOS_ID].status,"success");assert.equal(moved.quests[TRAINING_ID],undefined);}}
assert.equal(moved.quests[GOGOS_ID].status,"success");assert.equal(moved.quests[TRAINING_ID].status,"success");assert.deepEqual(normalizeMagic(moved.player.magic,moved.player).known,["spark","heal"]);
assert.equal(Object.keys(normalizeJournal(moved.journal).statements).filter(k=>k.includes(":training:")).length,7);
for(const d of CITY_SIDE){
 const giver={id:"city_001."+d.giver,map:"city_001",floor:0,x:10,y:75};assert.ok(applyCityTopic(moved,giver,"city:"+d.id+"_accept").ok);updateQuests(moved,QUESTS);
 if(d.item){assert.equal(applyCityTopic(moved,giver,"city:"+d.id+"_finish").ok,false);addItems(moved.inventory,[{itemId:d.item,quantity:d.quantity}]);}
 else{const contact={...giver,id:"city_001."+d.contact};assert.ok(applyCityTopic(moved,contact,"city:"+d.id+"_contact").ok);}
 assert.ok(applyCityTopic(moved,giver,"city:"+d.id+"_finish").ok);updateQuests(moved,QUESTS);
 assert.equal(moved.quests["side."+d.id+".v1"].status,"success");assert.equal(applyCityTopic(moved,giver,"city:"+d.id+"_finish").ok,false);
 if(d.item)assert.ok(!moved.inventory.some(r=>r.itemId===d.item));
}
moved.player.vitals.hp=40;const m=moved.player.magic.mp;assert.ok(castSpell(moved,"heal",graph.scene).ok);assert.ok(moved.player.vitals.hp>40);assert.equal(moved.player.magic.mp,m-8);
const scene={id:"city_001",width:10,blocked:(x,y)=>x===5,doors:new Map()};
assert.equal(clearSpellRay(scene,{map:"city_001",x:4,y:4},{x:6,y:4}),false);assert.equal(clearSpellRay(scene,{map:"city_001",x:3,y:3},{x:4,y:4}),true);
console.log("PASS chapter travel, seven lessons, two stored spells, six quests, single rewards and mana");
