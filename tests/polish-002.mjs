import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
import {drawPrologue} from "../engine/prologue-artwork.js";
import {landscapeLOD} from "../engine/prologue-landscape.js";
import {MAP,JASON,SCOUT,normalizeEncounter,combatView,stepEncounter,encounterSecond} from "../systems/party-combat.js";
import {normalizeVitals} from "../systems/vitals.js";
import {defaultProfile} from "../systems/hero-profile.js";

// Wide viewport can straddle 16 chunks although only 4 contain explored terrain.
assert.equal(landscapeLOD(32,16,79,16,79),"overview");
assert.equal(landscapeLOD(32,16,79,16,79,{seenRect:(x,y)=>x>=32&&x<64&&y>=32&&y<64}),"detail");
const marks=[{id:JASON,type:"actor_marker",geometry:{x:52,y:57,w:1,h:1},storyRole:"ally"},{id:SCOUT,type:"actor_marker",geometry:{x:53,y:57,w:1,h:1},storyRole:"hostile"}];
const scene={id:MAP,width:96,height:96,objects:new Map(marks.map((o,i)=>[i,o])),tile:()=>"road",blocked:()=>false};
const ctx=new Proxy({},{get:()=>()=>{},set:()=>true}),depth=[],rendered=[];
const frame=drawPrologue(ctx,scene,52,57,1920,1080,32,14,86,20,90,depth,{overview:{}},o=>{rendered.push(o.id);return true;},0,o=>o,[],null,{liveActors:true});
assert.ok(frame.overview);assert.equal(depth.length,2);depth.forEach(x=>x.draw());assert.deepEqual(rendered,[JASON,SCOUT]);
const low=[];drawPrologue(ctx,scene,48,48,800,400,8,0,95,0,95,low,{overview:{}},()=>assert.fail("DEV overview must remain cheap"));assert.equal(low.length,0);

const old={version:1,members:[JASON],actors:{[JASON]:{x:41,y:40,vitals:{hp:54,energy:108},combatSkills:{oneHanded:{level:30,xp:50}}},[SCOUT]:{x:42,y:40}}};
const migrated=normalizeEncounter(old),j=migrated.actors[JASON];assert.equal(j.vitals.hp,80);assert.equal(j.vitals.energy,160);assert.equal(j.combatSkills.oneHanded.level,75);assert.equal(j.balanceRevision,2);
assert.deepEqual(normalizeEncounter(migrated),migrated);
old.actors[JASON].vitals.hp=0;assert.equal(normalizeEncounter(old).actors[JASON].vitals.hp,0);
const p={map:MAP,floor:0,x:39,y:40,heroProfile:defaultProfile()};p.vitals=normalizeVitals({},p);
const f={player:p,inventory:[],equipment:{},encounter:normalizeEncounter({version:1,members:[JASON],actors:{[JASON]:{x:41,y:40},[SCOUT]:{x:42,y:40}},active:true})};
const battlefield={id:MAP,width:96,height:96,blocked:()=>false};const ally=f.encounter.actors[JASON],enemy=f.encounter.actors[SCOUT];
assert.equal(combatView(f).party[0].max,160);let swings=0;for(let i=0;i<80&&enemy.vitals.hp>0;i++){const r=stepEncounter(f,battlefield,{moveCompanion:false});swings+=r.feedback.filter(x=>x.kind==="attack"&&x.actor===JASON).length;if(i%4===3)encounterSecond(f);}
assert.ok(swings>=3&&enemy.vitals.hp===0,"Jason defeats scout without hero strikes");assert.ok(ally.vitals.hp>80,"Jason survives with substantial health");assert.equal(p.vitals.hp,normalizeVitals({},p).hp);

// Execute the real death-screen and save guard with a small DOM/session harness.
const source=await readFile(new URL("../engine/game.js",import.meta.url),"utf8"), html=await readFile(new URL("../index.html",import.meta.url),"utf8");
assert.ok(!html.includes('id="villageBookEstate"')&&!html.includes('id="villageBook"'));
const el=()=>({open:false,hidden:true,close(){this.open=false;},showModal(){this.open=true;}}),els=new Map(),$=id=>{if(!els.has(id))els.set(id,el());return els.get(id);};
let saved={state:{player:{vitals:{hp:50}}}},abandoned=false,notified=false;
const noop=()=>{},state={player:{vitals:{hp:0}},encounter:{active:true,pending:{},blocking:true}};
const sandbox={state,$,openingTreatment:null,heroDefeated:()=>state.player.vitals.hp<=0,document:{body:{dataset:{mainMenu:"false"}}},activeCampaignId:"a",registry:{get:()=>({payload:saved})},path:[1],drag:{},keyboardQueued:1,keyboardDirection:1,pressedMoveKeys:new Set([1]),keyboardTimer:0,clearInterval:noop,controls:{stop:noop},releaseMouseGuard:noop,queuedCombatAction:1,cancelObjectMotion:noop,standUp:noop,closeNPCDialogue:noop,closeObjectPanel:noop,inventoryUI:{close:noop},journalUI:{close:noop},characterUI:{close:noop},resetTutorialQueue:noop,interfaceUI:{closeOnOverlay:noop},setPartyExpanded:noop,snapVisual:noop,draw:noop,notify:()=>notified=true,mainMenuUI:{show:(_pane,discard)=>{abandoned=discard;sandbox.document.body.dataset.mainMenu="true";}}};
vm.createContext(sandbox);vm.runInContext(source.slice(source.indexOf("function livingCheckpoint()"),source.indexOf('$("loadBtn").addEventListener')),sandbox);
vm.runInContext(source.slice(source.indexOf("function saveCurrent("),source.indexOf('$("saveBtn").addEventListener')),sandbox);
vm.runInContext("showDeathIfNeeded()",sandbox);
assert.equal($("deathMenu").open,true);assert.equal($("deathReload").disabled,false);assert.equal(state.encounter.active,false);assert.equal(state.encounter.pending,null);assert.equal(sandbox.path.length,0);assert.equal(vm.runInContext("saveCurrent(false)",sandbox),false);assert.equal(notified,true);assert.equal(saved.state.player.vitals.hp,50);
vm.runInContext('returnToMenu("Load")',sandbox);assert.equal(abandoned,true);assert.equal($("deathMenu").open,false);
saved.state.player.vitals.hp=0;sandbox.document.body.dataset.mainMenu="false";vm.runInContext("showDeathIfNeeded()",sandbox);assert.equal($("deathReload").disabled,true);
console.log("PASS POLISH-002: visible sprites at wide bridge LOD, Jason migration and solo victory, death modal/checkpoint guard, no campaign estate buttons");
