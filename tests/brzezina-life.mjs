import {syncInnAdventurerPresence,INN_ADVENTURER} from "../systems/party-combat.js";
import {placeReturningInnGuest} from "../engine/brzezina-life.js";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const {bundle,data}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
const s=bundle.scenes.get("brzezina_001");
import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeVitals,vitalLimits} from "../systems/vitals.js?v=1.3.4";
import {registerFishing,fishAt,fishingSpot} from "../systems/brzezina-fishing.js";
import {findRoute} from "../engine/pathfinding.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {village,villageState,populate,present,walk,tasks,choices,act} from "../engine/brzezina-life.js";
registerMfs(bundle);
registerFishing(bundle,data);
const p={...bundle.spawn,floor:0};
p.vitals=normalizeVitals({},p);
const q=villageState(),v=populate(bundle,q,p);
const state={player:p,brzezina:q,clock:{day:1,hour:9,minute:0},doors:{},objects:{},inventory:[],equipment:{},camera:{zoom:1}};
const actor=id=>v.actors.find(a=>a.id===id);
const at=(x,y)=>v.actors.some(a=>a.x===x&&a.y===y);
const route=goal=>findRoute(p,goal,{},{},{localOnly:true,extraBlocked:at}).path;
function approach(a){
 const goals=[[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy])=>({x:a.x+dx,y:a.y+dy}));
 if(goals.some(g=>v.key(g)===v.key(p)))return;
 const dest=goals.find(g=>!at(g.x,g.y)&&v.key(route(g).at(-1)||{})===v.key(g));
 assert.ok(dest,"No path to "+a.id);Object.assign(p,dest);
}
const doAction=(name,id)=>{const a=actor(name);approach(a);return act(state,v,a,id);};
assert.equal(v.actors.length,21);
for(const a of v.actors.filter(a=>a.important))approach(a);
Object.assign(p,bundle.spawn);
for(let i=0;i<1000;i++){
 const before=v.actors.map(v.key);
 walk(v,q,p,{hour:i%24,minute:i%60},i*1000,"local0");
 assert.equal(new Set([...v.actors.map(v.key),v.key(p)]).size,22);
 v.actors.forEach((a,j)=>{
  const k=v.key(a);
  assert.ok(k===before[j]||v.next(before[j]).includes(k));
  if(a.important||a.index===0)assert.equal(k,before[j]);
  assert.ok(!s.blocked(a.x,a.y)&&!s.portals.has(k)&&!s.doors.has(k)&&!s.objects.has(k));
 });
}
for(const hour of [5,6,20,21]){
 const sim=populate(bundle,villageState(),p),local=sim.actors.find(a=>!a.important);
 const steps=sim.next(sim.key(local)).map(sim.point),before=sim.key(local);
 walk(sim,villageState(),p,{hour,minute:0},0,null,steps);
 assert.equal(sim.key(local),before);
 assert.equal(local.wait,hour<6||hour>=21?4500:930);
}
console.log("PASS roads, access, focus and collision checks (1000 ticks)");
act(state,v,actor("scout"),"start");assert.equal(q.stage,0);
state.paused=true;doAction("scout","start");assert.equal(q.stage,0);state.paused=false;
doAction("scout","start");doAction("elder","accept");assert.equal(q.stage,2);
doAction("thug","fight");doAction("thug","leave");assert.equal(q.fight,null);
p.vitals.hp=2;doAction("thug","fight");doAction("thug","strike");assert.equal(p.vitals.hp,1);assert.equal(q.stage,2);
doAction("herbal","heal");assert.equal(p.vitals.hp,vitalLimits(p).hp);
doAction("thug","fight");doAction("thug","strike");doAction("thug","block");
const saved=serializeGame(state),loaded=loadGame(JSON.stringify(saved));
assert.deepEqual(villageState(loaded.brzezina),q);
assert.deepEqual(populate(bundle,loaded.brzezina,loaded.player).actors.map(v.key),v.actors.map(v.key));
delete saved.state.brzezina;
assert.deepEqual(villageState(loadGame(JSON.stringify(saved)).brzezina),villageState());
doAction("thug","strike");assert.equal(q.stage,3);assert.ok(!present(actor("thug"),q));
doAction("chief","peace");assert.equal(q.stage,3);
for(const id of ["fight","strike","block","strike","strike","block","strike"])doAction("chief",id);
assert.equal(q.ending,"fight");
doAction("elder","finish");assert.equal(q.stage,5);
const loot=structuredClone(state.inventory),xp=p.progression.totalXP;assert.equal(xp,75);doAction("elder","finish");assert.deepEqual(state.inventory,loot);assert.equal(p.progression.totalXP,xp);
console.log("PASS retreat, defeat, healing, save/load, combat ending, rewards");
// Independent replay fixture: discard the previously resolved chief outcome.
Object.assign(q,{stage:3,ending:"",tollRoutes:{thug:q.tollRoutes.thug},tollChecks:{}});
doAction("inn","rod");doAction("inn","rod");doAction("inn","fish");assert.equal(q.fish,1);
assert.equal(state.inventory.filter(r=>r.itemId==="fishing-rod").length,1);
Object.assign(p,{x:15,y:53});
assert.equal(fishAt(state,fishingSpot(state).id).ok,false);state.equipment.mainHand=state.inventory.find(r=>r.itemId==="fishing-rod").uid;
const result=fishAt(state,fishingSpot(state).id);assert.ok(result.ok,result.message);
doAction("inn","fish");assert.equal(q.fish,2);
assert.ok(!state.inventory.some(r=>r.itemId==="river-fish"));
doAction("smith","letter");doAction("guard","seal");doAction("smith","verify");
assert.equal(q.letter,3);
doAction("chief","peace");assert.equal(q.ending,"peace");doAction("elder","finish");
assert.ok(tasks(v,q).slice(0,3).every(([,goal])=>goal.startsWith("✓")));
console.log("PASS fishing, evidence, negotiated ending, journal");

// Exercise the actual panel handlers with a minimal DOM and the registered r7 scene.
import {runInNewContext} from "node:vm";
import {dialogueHarness} from "./fixtures/npc-dialogue-dom.mjs";
import {residentOptions,residentInfo,contact} from "../engine/npc-world.js";
import {conversationPanel,conversation} from "../engine/npc-social.js";
const code=await readFile("engine/game.js","utf8");
const html=await readFile("index.html","utf8");
const dom={};
function element(tag){
 return {tag,children:[],dataset:{},setAttribute(){},append(...nodes){
  this.children.push(...nodes);
  for(const node of nodes)if(node.id){dom[node.id]=node;node.isConnected=true;}
 },remove(){this.isConnected=false;delete dom[this.id];}};
}
for(const id of ["gameShell","villageDevBook"]){
 assert.ok(html.includes('id="'+id+'"'));dom[id]=element("div");
}
const noop=()=>{};
Object.assign(p,bundle.spawn);Object.assign(q,villageState());
import {whereabouts,threshold} from "../engine/brzezina-day.js";
import {isBrzezinaDevMap} from "../engine/mfs/brzezina-dev.js";
import {marketPanel,exchange,tradeInfo,exchangeBasket} from "../engine/brzezina-market.js";
const ui={syncInnAdventurerPresence,INN_ADVENTURER,placeReturningInnGuest,closeCraftWindow:noop,socialButtons:noop,openTradeWindow:config=>{ui.currentTrade=config;},closeTradeWindow:noop,marketPanel,exchange,tradeInfo,exchangeBasket,whereabouts,threshold,isBrzezinaDevMap,state,village,villageState,populate,present,walk,tasks,choices,act,brzezinaBundle:bundle,villageRuntime:null,
 document:{createElement:element},$:id=>dom[id],menuActive:(ignoreObjectPanel=false)=>!ignoreObjectPanel&&!!dom.objectPanel,strategic:{active:()=>false},pressedMoveKeys:new Set(),
 clearInterval,keyboardTimer:null,controls:{stop:noop},interfaceUI:{closeOnOverlay:noop},nearbyInteractionSelector:noop,
 planLocalRoute:g=>({path:route(g)}),syncPlayerGear:noop,draw:noop,notify:msg=>assert.fail(msg)};
runInNewContext(code.slice(code.indexOf("function approachResident("),code.indexOf("function showCompanionInventory(")),ui);
ui.npcWorld={actors:()=>ui.villageActors(),error:()=>undefined,adjacent:()=>ui.villageActors().filter(n=>n.map===p.map&&Math.abs(n.x-p.x)+Math.abs(n.y-p.y)===1),trade:()=>null};
Object.assign(ui,{residentOptions,residentInfo,contact,conversationPanel,conversation,cityBackground:[],notify:noop});
runInNewContext(code.slice(code.indexOf("function renderResidentDialogue("),code.indexOf("function showNPCDialogue(")),ui);
const dialogue=dialogueHarness(ui);
const click=label=>dom.objectPanel.children.find(el=>el.tag==="button"&&el.textContent.startsWith(label)).onclick;
ui.openResident(ui.villageActors().find(a=>a.id==="scout"));assert.ok(ui.path.length);assert.equal(dom.objectPanel,undefined);assert.equal(dialogue.choices().length,0);
dom.villageDevBook.onclick();click("Lena")();
assert.ok(ui.path.length);const last=ui.path.at(-1);Object.assign(p,{x:last.x,y:last.y});
dom.villageDevBook.onclick();click("Lena")();
assert.equal(dom.objectPanel,undefined);assert.equal(dialogue.choices().length,0,"Selecting nearby NPC in board only navigates");
ui.openResident(ui.villageRuntime.actors.find(a=>a.id==="scout"));
assert.ok(dialogue.choices().every(c=>/Witaj|Do widzenia/.test(c)));assert.equal(state.brzezina.stage,0);
dialogue.button("Witaj")();dialogue.button("Co dzieje się we wsi")();assert.match(dialogue.text(),/poborców/);assert.equal(dom.objectPanel,undefined);
dialogue.button("Wróć do rozmowy")();dialogue.button("Chcę zapytać")();assert.match(dialogue.text(),/Kupcy wrócili/);
dialogue.button("Dlaczego sama")();assert.match(dialogue.text(),/zachodnia droga/);assert.equal(state.brzezina.stage,0);
const start=dialogue.button("Przekażę");start();assert.equal(state.brzezina.stage,1);
state.brzezina.stage=0;start();assert.equal(state.brzezina.stage,0);
console.log("PASS village board route, shared dialogue action and stale handler");

import {addItems} from "../systems/inventory.js?v=1.2.0";
ui.playerAttributes=()=>({STR:10});
const shopkeeper=ui.villageRuntime.actors.find(a=>a.id==="inn");
Object.assign(p,{x:shopkeeper.x-1,y:shopkeeper.y});
addItems(state.inventory,[{itemId:"coins",quantity:20}],{owner:"gracz",legal:"legal"});
ui.closeNPCDialogue();ui.openResident(shopkeeper);
assert.equal(dialogue.choices().some(c=>c==="Handluj"),false);dialogue.button("Witaj")();dialogue.button("Handluj")();
const trade=ui.currentTrade,stock=state.brzezina.market.shops.inn.stock,n=stock.bread;
assert.equal(trade.merchant,shopkeeper);
const buy=trade.info().offers.find(o=>o.buy&&o.k==="bread");
assert.ok(trade.commit([{...buy,quantity:2}]).ok);assert.equal(stock.bread,n-2);
const sell=trade.info().offers.find(o=>!o.buy&&o.k==="bread");
assert.ok(trade.commit([{...sell,quantity:2}]).ok);assert.equal(stock.bread,n);
trade.onClose();assert.ok(dialogue.choices().includes("Handluj"));
console.log("PASS shared trade window, multi-item purchase, resale and return to dialogue");
