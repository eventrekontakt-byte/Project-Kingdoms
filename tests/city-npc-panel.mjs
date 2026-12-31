import {canRob,robBread} from "../engine/city-crime.js";
import {laborStatus} from "../engine/city-labor.js?v=1.0.0";
import {goalView} from "../engine/city-goals.js?v=1.0.0";
import {promiseList,promiseLabel,pledgeOption,promise,reputation,checkDeadline} from "../engine/city-reputation.js?v=1.1.0";
import {familyView} from "../engine/city-family.js?v=1.1.0";
import {career} from "../engine/city-trade.js?v=1.4.0";
import {homeView,provisionOptions,giveProvision} from "../engine/city-home.js";
// Test the actual panel functions in isolation with a minimal DOM double.
// The browser workflow separately covers rendering, touch interaction and startup.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
import {dialogueHarness} from "./fixtures/npc-dialogue-dom.mjs";
import {residentInfo} from "../engine/npc-world.js";
import {cityNpcVitals,cityNpcNeedsView,canSupplyCityNpc,cityNpcSupplies,gameMinute} from "../engine/city-npc-needs.js?v=1.0.0";
import {cityNpcRoutineView} from "../engine/city-npc-routine.js?v=1.2.0";
import {cityNpcProfile} from "../engine/city-npc-appearance.js?v=1.0.0";
import {personalityFor,relationshipView} from "../engine/city-relations.js?v=1.0.0";
import {canGreet,greetResident,offerSupply,playerMemoryView} from "../engine/city-player.js?v=1.2.0";
import {QUESTIONS,askResident} from "../engine/city-dialogue.js?v=1.6.0";
import {socialView} from "../engine/city-social.js?v=1.6.0";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.hidden=false;this.textContent="";this.parentElement=null;}
 get isConnected(){return this===shell||!!this.parentElement?.isConnected}
 append(...nodes){for(const node of nodes){node.parentElement=this;this.children.push(node)}}
 appendChild(node){this.append(node);return node}
 replaceChildren(...nodes){for(const node of this.children)node.parentElement=null;this.children=[];this.append(...nodes)}
 setAttribute(){}
 matches(sel){
  if(sel[0]==="#")return this.id===sel.slice(1);
  const m=sel.match(/^(\w*)\[data-([\w-]+)(?:=([^\]]+))?\]$/);
  if(!m)return this.tagName===sel;
  const key=m[2].replace(/-([a-z])/g,(_,v)=>v.toUpperCase());
  return (!m[1]||m[1]===this.tagName)&&Object.hasOwn(this.dataset,key)&&(!m[3]||this.dataset[key]===m[3]);
 }
 querySelectorAll(sel){return this.children.flatMap(n=>[...(n.matches(sel)?[n]:[]),...n.querySelectorAll(sel)])}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
 remove(){const p=this.parentElement;if(p){p.children=p.children.filter(n=>n!==this);this.parentElement=null}}
}
const shell=new El("div");shell.id="gameShell";
const $=id=>id===shell.id?shell:shell.querySelector("#"+id);
const document={createElement:tag=>new El(tag),body:{dataset:{interface:"player"}}};
const actor=(i,x)=>({id:"city-bg-"+i,name:i?"Mira":"Aldan",map:"city_001",x,y:2,appearanceId:"profile",visualProfile:cityNpcProfile("city-bg-"+i),vitals:cityNpcVitals("city-bg-"+i,{hydration:100,satiety:100,rest:90}),personality:personalityFor("city-bg-"+i),contacts:[],rumors:[],playerMemory:null});
const a=actor(0,2),b=actor(1,4),cityBackground=[a,b];
const state={player:{map:a.map,x:3,y:2,floor:0,vitals:{hp:30}},clock:{day:1,hour:11,minute:0},inventory:normalizeInventory([{itemId:"water-flask",waterPortions:1}]),equipment:{}};
const noop=()=>{};
const context=vm.createContext({npcWorld:{actors:()=>cityBackground,adjacent:()=>cityBackground.filter(n=>n.map===state.player.map&&Math.abs(n.x-state.player.x)+Math.abs(n.y-state.player.y)===1)},residentInfo,isBrzezinaDevMap:()=>false,menuActive:()=>false,canRob,robBread,laborStatus,goalView,promiseList,promiseLabel,pledgeOption,promise,reputation,checkDeadline,familyView,career,homeView,provisionOptions,giveProvision,$,document,state,cityBackground,gameMinute,cityNpcNeedsView,cityNpcRoutineView,canSupplyCityNpc,cityNpcSupplies,canGreet,greetResident,offerSupply,playerMemoryView,QUESTIONS,askResident,socialView,relationshipView,
 path:[],drag:null,keyboardDirection:null,keyboardQueued:null,pressedMoveKeys:new Set(),clearInterval:noop,keyboardTimer:null,
 controls:{stop:noop},interfaceUI:{closeOnOverlay:noop},strategic:{active:()=>false},combatActive:()=>false,
 syncCityNeeds:noop,notify:noop,syncPlayerGear:noop,draw:noop,appearance:n=>n.visualProfile,characterArt:{drawPortrait:async()=>true},closeObjectPanel:()=>$("objectPanel")?.remove(),
 hud:()=>{context.refreshCityNpcNeeds();context.updateCityPromises();}});
const src=await readFile(new URL("../engine/game.js",import.meta.url),"utf8");
const extract=(name,next)=>src.slice(src.indexOf("function "+name+"("),src.indexOf("function "+next+"("));
const journal=new El("details");journal.id="cityPromises";journal.append(new El("summary"),new El("div"));shell.append(journal);
vm.runInContext(extract("updateCityPromises","updateJournalHud")+extract("refreshCityNpcNeeds","hud")+extract("showCityNpcInspection","showObjectPanel"),context);
vm.runInContext(extract("renderResidentDialogue","showNPCDialogue"),context);
const dialogue=dialogueHarness(context);
const topic=k=>$("objectPanel").querySelector("[data-city-topic="+k+"]");
a.profession="Piekarz";a.account={parcel:{kind:3}};a.delivery="Piekarnia";
context.showCityNpcInspection(a);
assert.equal($("cityNpcProfession").textContent,"Piekarz");
a.profession="Dostawca zboża";context.refreshCityNpcNeeds();
assert.equal($("cityNpcProfession").textContent,"Dostawca zboża");a.profession="Piekarz";
a.returning=true;a.home={relocation:{pending:true}};context.refreshCityNpcNeeds();
assert.equal($("cityNpcDayPlan").textContent,"Droga do nowego domu");
delete a.home;delete a.returning;context.refreshCityNpcNeeds();
assert.match($("cityNpcDayPlan").textContent,/Wypiek chleba · Piekarnia/);
assert.equal($("cityNpcDayPlan").dataset.activity,"delivery");
assert.doesNotMatch($("cityPlayerMemory").textContent,/Portfel/);
delete a.account;delete a.delivery;context.refreshCityNpcNeeds();
assert.ok(topic("rumors").hidden);
assert.equal($("cityNpcSupplyList").children.length,0);
state.paused=true;context.refreshCityNpcNeeds();assert.equal($("cityNpcGreet").disabled,true);assert.match($("cityNpcHint").textContent,/Wznów/);
state.paused=false;a.vitals.hydration=5;context.refreshCityNpcNeeds();assert.equal($("cityNpcSupplyList").children.length,1);
a.danger={x:a.x,y:a.y,until:100};context.refreshCityNpcNeeds();
assert.equal($("cityNpcGreet").disabled,true);assert.equal($("cityNpcDayPlan").dataset.activity,"danger");
assert.equal($("cityNpcSupplyList").children.length,0);
delete a.danger;
a.home={sleep:{minutes:0,walk:true}};context.refreshCityNpcNeeds();
assert.match($("cityNpcDayPlan").textContent,/Droga do łóżka/);
assert.equal($("cityNpcGreet").disabled,true);
a.home.sleep={minutes:212};context.refreshCityNpcNeeds();
assert.match($("cityNpcDayPlan").textContent,/Sen · 212/);
a.home.sleep.minutes=480;context.refreshCityNpcNeeds();
assert.match($("cityNpcDayPlan").textContent,/Wyjście z domu/);
delete a.home;
a.work={name:"Wypiek chleba",station:"oven",phase:"perform",remaining:9};context.refreshCityNpcNeeds();
assert.match($("cityNpcDayPlan").textContent,/Wypiek chleba · pozostało 9 min/);
assert.equal($("cityNpcDayPlan").dataset.station,"oven");assert.equal($("cityNpcGreet").disabled,true);
assert.equal($("cityNpcSupplyList").children.length,0);
delete a.work;context.refreshCityNpcNeeds();
$("cityNpcGreet").onclick();
assert.equal($( "objectPanel"),null);
assert.ok(!dialogue.choices().includes(QUESTIONS.rumors));dialogue.button("Witaj")();dialogue.button("Porozmawiaj")();
assert.ok(dialogue.choices().includes(QUESTIONS.rumors));
a.account={cash:8,practice:0,paid:0,parcel:null};a.home={nights:1,food:5,water:5};
dialogue.button(QUESTIONS.work)();assert.match(dialogue.text(),/Roznoszę przesyłki/);
assert.doesNotMatch(dialogue.text(),/pieniędzmi|stopień/);
a.account.goals={kind:"savings",target:120};a.account.cash=40;
dialogue.button(QUESTIONS.plans)();assert.match(dialogue.text(),/dojść do siebie/);
dialogue.button(QUESTIONS.family)();assert.match(dialogue.text(),/bliskimi znajomymi/);
dialogue.button("Wróć do rozmowy")();dialogue.button("Czy czegoś ci potrzeba")();dialogue.button("Podaj wodę")();assert.equal(state.inventory[0].waterPortions,0);
assert.match(dialogue.text(),/Dziękuję za wodę/);
dialogue.button("Wróć do rozmowy")();dialogue.button("Porozmawiaj")();dialogue.button(QUESTIONS.plans)();assert.match(dialogue.text(),/odłożyć/);assert.doesNotMatch(dialogue.text(),/120/);
a.account.labor={applied:state.clock.day,closed:0,missed:0,permit:false};
a.market={cash:56,food:12,water:12};
document.body.dataset.interface="dev";dialogue.button("Wróć do rozmowy")();dialogue.button("Diagnostyka NPC (DEV)")();document.body.dataset.interface="player";context.refreshCityNpcNeeds();
assert.doesNotMatch($("cityPlayerMemory").textContent,/Oczekuje na zlecenie/);
document.body.dataset.interface="dev";context.refreshCityNpcNeeds();
assert.match($("cityPlayerMemory").textContent,/Oczekuje na zlecenie/);
document.body.dataset.interface="player";
delete a.account;delete a.home;
a.reputation={pledge:null,deeds:[],reports:[]};
a.home={food:2,water:5,pantry:0,cistern:0,nights:0};a.vitals.satiety=100;
state.inventory=normalizeInventory([{itemId:"bread",quantity:1}]);context.refreshCityNpcNeeds();
$("cityNpcGreet").onclick();
dialogue.button("Witaj")();dialogue.button("Czy czegoś ci potrzeba")();dialogue.button("Obiecuję")();assert.equal(journal.hidden,false);
assert.match(journal.querySelector("div").textContent,/Aldan · jedzenie · dzień 1, 13:00/);
assert.ok(!dialogue.choices().some(c=>c.startsWith("Obiecuję")));
dialogue.button("Daj na później")();context.updateCityPromises();
assert.equal(journal.hidden,true);assert.equal(a.home.food,3);assert.equal(a.reputation.pledge,null);
dialogue.button("Wróć do rozmowy")();dialogue.button("Porozmawiaj")();dialogue.button(QUESTIONS.reputation)();assert.match(dialogue.text(),/dotrzymać słowa/);assert.equal(state.inventory.length,0);
a.rumors=[{kind:"rest",minute:650,heard:653,route:[b.id],confidence:80}];
dialogue.button(QUESTIONS.rumors)();assert.match(dialogue.text(),/Podobno.*ławce/);assert.doesNotMatch(dialogue.text(),/wiarygodność/);
document.body.dataset.interface="dev";dialogue.button(QUESTIONS.rumors)();assert.match(dialogue.text(),/wiarygodność 80/);
dialogue.button("Wróć do rozmowy")();dialogue.button("Diagnostyka NPC (DEV)")();context.showCityNpcInspection(b);
assert.equal($("objectPanel").dataset.speaker,undefined);assert.ok(topic("rumors").hidden);
state.player.map="elsewhere";context.refreshCityNpcNeeds();assert.equal($("objectPanel"),null);
console.log("NPC shared dialogue PASS: city needs, greeting, real aid, rumors, privacy, switch and close");
state.player.map="city_001";document.body.dataset.interface="player";
context.marketGraph={scene:{id:"city_001",width:10,blocked:()=>false,doors:new Map()}};
for(const n of [a,b]){
 n.home={food:3,water:5};n.reputation={pledge:null,deeds:[],reports:[]};
 n.path=[];n.work=null;n.routine=null;n.talk=null;n.danger=null;
}
context.showCityNpcInspection(a);
const steal=$("cityRobBread");
assert.ok(!steal.disabled&&!steal.parentElement.open);
steal.parentElement.open=true;state.paused=true;context.refreshCityNpcNeeds();
assert.ok(steal.disabled&&!steal.parentElement.open);
steal.onclick();assert.equal(a.home.food,3);
state.paused=false;context.refreshCityNpcNeeds();steal.parentElement.open=true;
steal.onclick();assert.equal(a.home.food,2);assert.equal($("objectPanel"),null);
steal.onclick();assert.equal(a.home.food,2);assert.equal(state.inventory[0].quantity,1);
console.log("R23 panel PASS · hidden action, pause, click and stale button");
