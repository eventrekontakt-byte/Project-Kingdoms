import {conversationPanel,conversation} from "../engine/npc-social.js";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compileMap,registerMfs,loadMfsWorld} from "../engine/mfs/core.js?v=0.3.29";
import {createNpcWorld,contact,residentOptions} from "../engine/npc-world.js";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {villageState,populate,present,walk} from "../engine/brzezina-life.js";
const spec=JSON.parse(await readFile("tests/fixtures/npc-outpost.json","utf8"));
function outpost(id,config){
 const bundle=compileMap({mapId:id,schemaVersion:"1.0.0",mdsVersion:"1.0",mapRevision:1,name:id,
  sourceType:"manual",status:"approved",width:24,height:22,tileMeters:1,baseTilePixels:32,elevationStepMeters:.5,interiorScale:2,sectorSize:16,
  spawnPoints:[{role:"default",id:id+".start",sceneId:id,x:2,y:2}],...structuredClone(config)},
  {terrain:{defaultTile:"grass",regions:[]},parcels:[],roads:[],buildings:[],fortifications:{class:"F0",elements:[]},infrastructure:[],npcZones:[],interiors:[],portals:[]});
 return registerMfs(bundle);
}
const w=createNpcWorld(),one=outpost("outpost",spec),two=outpost("quay",spec);
w.register(one);w.register(two);
// S3 clock observation must never initialize a previously unloaded settlement.
assert.equal(w.readOnlyCursor("outpost"),null);
assert.equal(w.readOnlyCursor("quay"),null);
assert.equal(w.readOnlyCursor("unknown"),null);
assert.deepEqual(w.save().maps,{});

const state={player:{...one.spawn,vitals:{hp:30}},clock:{day:1,hour:8,minute:0},inventory:normalizeInventory([{itemId:"coins",quantity:25}]),equipment:{},camera:{zoom:1},doors:{}};
const p=state.player;
w.tick(state,0);
assert.equal(w.readOnlyCursor("outpost"),480);
assert.equal(w.readOnlyCursor("quay"),null);
assert.equal(w.save().maps.quay,undefined);

let [marta,jan]=w.actors(state);
assert.equal(w.error(p.map),undefined);
assert.equal(marta.name,"Marta");assert.equal(marta.dialogueProfile.welcome,"Witaj w przystani. Jestem Marta.");assert.ok(marta.working);
Object.assign(p,{x:marta.x-1,y:marta.y});
assert.equal(w.at(state,p,marta.x,marta.y),marta);
assert.ok(w.adjacent(state).includes(marta));
contact(w,state,marta);assert.equal(marta.playerMemory.visits,1);
const trade=w.trade(state),bread=trade.offers(state,marta).find(r=>r.k==="bread"&&r.buy);
assert.match(trade.exchange(state,marta,bread),/Kupiono/);
const uid=state.inventory.find(r=>r.itemId==="bread").uid;
marta.vitals.satiety=20;
assert.ok(residentOptions(state,marta).some(o=>o.uid===uid));
contact(w,state,marta,uid);
assert.ok(marta.vitals.satiety>20&&marta.playerMemory.trust>0);
assert.ok(!state.inventory.some(r=>r.uid===uid));
const stock=w.save().maps.outpost.data.market.shops.marta.stock.bread;
assert.equal(stock,3);
Object.assign(p,two.spawn);
w.tick(state,500);
assert.notEqual(w.actors(state)[0],marta);
assert.equal(w.actors(state)[0].playerMemory,null);
assert.equal(w.save().maps.quay.data.market.shops.marta.stock.bread,4);
assert.ok(!contact(w,state,marta).includes("Witaj"));
const copy=loadGame(JSON.stringify(serializeGame({...state,npcPopulations:w.save()})));
w.restore(copy.npcPopulations);
// Reading a stored timestamp also leaves the archived population untouched.
assert.equal(w.readOnlyCursor("outpost"),copy.npcPopulations.maps.outpost.simMinute);
assert.deepEqual(w.save(),copy.npcPopulations);

Object.assign(p,one.spawn);
[marta,jan]=w.actors(state);
assert.ok(marta.playerMemory.trust>0);
assert.equal(w.save().maps.outpost.data.market.shops.marta.stock.bread,stock);
assert.ok(w.save().maps.quay);
state.clock.hour=9;
for(let i=0;i<80;i++)w.tick(state,1000+i*500,"marta");
assert.equal(marta.x,12);
for(let i=0;i<80;i++)w.tick(state,41000+i*500);
assert.equal(marta.activity,"praca","completed delivery returns immediately to work");
assert.equal(w.save().maps.outpost.data.market.shops.jan.stock.bread,7);
state.clock.hour=23;
for(let i=0;i<120;i++)w.tick(state,90000+i*500);
assert.ok(marta.sleeping&&jan.sleeping);
assert.equal(w.save().maps.outpost.data.positions.marta.x,4);
console.log("PASS two data-only settlements, same local IDs, contacts, aid, shops, delivery, sleep, campaign reload");
// A new identifier, using the full district simulation without a game.js branch.
const [district]=await loadMfsWorld("maps/",async path=>({ok:true,json:async()=>{
 if(path==="maps/world.json")return {schemaVersion:"1.0.0",locations:[{mapId:"port",mapRevision:2,manifest:"city_001_r2/manifest.json"}]};
 return JSON.parse((await readFile(path,"utf8")).replaceAll("city_001","port"));
}}));
district.manifest.npcDistrict=12;registerMfs(district);w.register(district);
Object.assign(p,district.spawn);state.clock.hour=9;w.tick(state,180000);
assert.equal(w.actors(state).length,12);
for(let i=1;i<=20;i++){state.clock.minute=i;w.tick(state,180000+i*600);}
const snap=w.save();
assert.equal(snap.maps.port.data.actors.length,12);
w.restore(snap);assert.equal(w.actors(state).length,12);
assert.ok(w.actors(state).every(a=>a.map.startsWith("port")&&a.home&&a.account));
console.log("PASS urban profile on port · 12 residents with accounts and homes");
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);Object.assign(p,bundle.spawn);state.brzezina=villageState();
w.register(bundle,()=>{
 const runtime=populate(bundle,state.brzezina,p,state.clock);
 return {localMeals:true,actors:()=>runtime.actors.filter(a=>present(a,state.brzezina)),residents:()=>runtime.day.residents,
  tick:(s,now,f,path)=>walk(runtime,s.brzezina,s.player,s.clock,now,f,path,s.doors)};
});
w.tick(state,200000);const lena=w.actors(state)[0];
assert.ok(lena.vitals);Object.assign(p,{x:lena.x-1,y:lena.y});
contact(w,state,lena);assert.equal(lena.playerMemory.visits,1);
const record=w.save();w.restore(record);
assert.equal(w.actors(state)[0].playerMemory.visits,1);
assert.equal(w.actors(state).length,23);
console.log("PASS Brzezina · shared memory and registry, preserved local profile");
// Bad data in one manifest must not prevent the rest of the world from loading.
const oldError=console.error;
try{
 console.error=()=>{};
 for(const [id,bad] of [
  ["duplicate",{npcs:[spec.npcs[0],spec.npcs[0]]}],
  ["invalid",{npcs:[{...spec.npcs[1],home:{x:-2,y:4}}]}],
  ["mixed",{npcs:spec.npcs,npcDistrict:5}],
  ["huge",{npcDistrict:99}],
  ["unknown",{npcs:[{...spec.npcs[1],shop:{stock:{unknown:4}}}]}]
 ]){
  const b=outpost(id,bad);w.register(b);Object.assign(p,b.spawn);
  assert.deepEqual(w.actors(state),[]);assert.ok(w.error(id));
 }
}finally{console.error=oldError;}
Object.assign(p,one.spawn);assert.equal(w.actors(state).length,2);
const archive=w.save();archive.maps.outpost.revision=0;w.restore(archive);
assert.equal(w.actors(state)[0].playerMemory,null);
assert.equal(w.save().maps.quay.revision,1);
console.log("PASS malformed profiles isolated, incompatible save revision rejected");
import {runInNewContext} from "node:vm";
import {dialogueHarness} from "./fixtures/npc-dialogue-dom.mjs";
import {residentInfo} from "../engine/npc-world.js";
const code=await readFile("engine/game.js","utf8");
const shell=(await readFile("service-worker.js","utf8")).split("// BEGIN ACTIVE SHELL")[1].split("// END ACTIVE SHELL")[0];
const {readReleaseRegistry,moduleUrl}=await import("../scripts/release-graph.mjs");
const {revisions}=readReleaseRegistry(await readFile("scripts/release-engine.mjs","utf8"));
const sourceFiles=new Set(["game.js"]);
for(const f of sourceFiles){
 const source=await readFile("engine/"+f,"utf8");
 for(const [,file,version] of source.matchAll(/from "\.\/((?:npc-|dns-regional|brzezina-(?:life|market|day|residents)|city-(?:social|player|home|crime|reputation|npc-needs))[a-z-]*\.js)\?v=([.0-9]+)"/g)){
  const key="engine/"+file.slice(0,-3),url=revisions[key]?moduleUrl(key,revisions[key]):key+".js?v="+version;
  assert.ok(shell.includes('"./'+url+'"'),url);
  sourceFiles.add(file);
 }
}
for(const f of ["npc-world","npc-day","npc-social","npc-market","npc-enterprise","dns-regional","brzezina-residents"])assert.ok(sourceFiles.has(f+".js"));
const dom={};
function element(tag){
 return {tag,children:[],dataset:{},append(...nodes){
  this.children.push(...nodes);
  for(const n of nodes)if(n.id){dom[n.id]=n;n.isConnected=true;}
 },remove(){this.isConnected=false;delete dom[this.id];}};
}
dom.gameShell=element("section");
const noop=()=>{},ui={openTradeWindow:config=>{ui.currentTrade=config;},closeTradeWindow:noop,conversationPanel,conversation,state,npcWorld:w,residentOptions,residentInfo,contact,isNewCity:()=>false,isBrzezinaDevMap:()=>false,
 $:id=>dom[id],menuActive:(ignoreObjectPanel=false)=>!ignoreObjectPanel&&!!dom.objectPanel,strategic:{active:()=>false},document:{createElement:element},
 interfaceUI:{closeOnOverlay:noop},closeObjectPanel:()=>dom.objectPanel?.remove(),nearbyInteractionSelector:noop,
 playerAttributes:()=>({STR:10}),syncPlayerGear:noop,draw:noop};
runInNewContext(code.slice(code.indexOf("function approachResident("),code.indexOf("function villageActors(")),ui);
runInNewContext(code.slice(code.indexOf("function renderResidentDialogue("),code.indexOf("function showNPCDialogue(")),ui);
const dialogue=dialogueHarness(ui);
w.restore(null);state.clock=clockAtWork();
function clockAtWork(){return {day:2,hour:8,minute:0};}
w.tick(state,300000);
const merchant=w.actors(state)[0];
Object.assign(p,{x:merchant.x-1,y:merchant.y});
ui.openResident(merchant);
assert.equal(merchant.playerMemory.visits,1);assert.ok(dialogue.choices().some(c=>c.startsWith("Witaj")));assert.ok(!dialogue.choices().includes("Handluj"));
dialogue.button("Witaj")();dialogue.button("Porozmawiaj")();dialogue.button("Czym się zajmujesz")();assert.match(dialogue.text(),/Pracuję przy piecu/);dialogue.button("Co jest najtrudniejsze")();assert.match(dialogue.text(),/ile mąki/);
dialogue.button("Wróć do rozmowy")();dialogue.button("Handluj")();
const panel=ui.currentTrade;
assert.equal(panel.merchant,merchant);
const buy=panel.info().offers.find(o=>o.buy&&o.k==="bread");
assert.ok(panel.commit([{...buy,quantity:2}]).ok);
assert.equal(w.save().maps.outpost.data.market.shops.marta.stock.bread,2);
panel.onClose();assert.ok(dialogue.choices().includes("Handluj"));
console.log("PASS data-driven dialogue and shared basket shop handlers (DOM double)");
