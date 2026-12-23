import assert from "node:assert/strict";
import {withJasonHistory,villageJasonGraph} from "../story/chapter-one.js";
import {privateNightEntry,darkInterior,followThroughDoor,stepRefugees,resetRefugeeMotion,INN,VILLAGE} from "../engine/campaign-polish.js";
import {JASON,RESCUE_IDS,normalizeEncounter,yieldCompanion,stepCompanionMovement} from "../systems/party-combat.js";
import {createActorMotion} from "../engine/actor-motion.js";
import {definition} from "../systems/inventory.js";
const scene=(id,w=10,h=10)=>({id,width:w,height:h,doors:new Map(),portals:new Map(),elevation:new Int16Array(w*h),blocked(x,y){return x<0||y<0||x>=w||y>=h;}});
const ext=scene(VILLAGE),inn=scene(INN);ext.portals.set(55,{map:INN,floor:0,x:1,y:1});inn.portals.set(1,{map:VILLAGE,floor:0,x:5,y:6});
const encounter=normalizeEncounter({version:1,members:[JASON],actors:{[JASON]:{map:VILLAGE,x:4,y:3,order:"follow"},...Object.fromEntries(RESCUE_IDS.map((id,i)=>[id,{map:VILLAGE,x:1,y:i+2}]))}});
const state={player:{map:VILLAGE,floor:0,x:4,y:4},encounter,doors:{}};
const graph=withJasonHistory(villageJasonGraph(state));
assert.ok(graph.nodes[graph.start].choices.some(c=>c.id==="history"));
assert.ok(graph.nodes.wake_hub.choices.some(c=>c.id==="world"));
assert.ok(graph.nodes.wake_hub.choices.some(c=>c.id==="return_current"));
assert.ok(!graph.nodes.wake_hub.choices.some(c=>c.id==="recruit"));
const home=VILLAGE+".b002.f0";assert.ok(privateNightEntry({hour:23},VILLAGE,{map:home},new Set([home])));
assert.ok(!privateNightEntry({hour:12},VILLAGE,{map:home},new Set([home])));
assert.ok(!privateNightEntry({hour:23},home,{map:VILLAGE},new Set([home])));
assert.ok(darkInterior({hour:1},home));assert.ok(!darkInterior({hour:1},INN));
const j=encounter.actors[JASON],previous={...state.player};
state.player={map:INN,floor:0,x:1,y:1};
assert.ok(followThroughDoor(state,j,previous,state.player,inn,[]));
assert.equal(j.map,INN);assert.notDeepEqual([j.x,j.y],[1,1]);
assert.ok(yieldCompanion(state,inn,j.x,j.y));
const motion=createActorMotion({duration:200});motion.update(j,0);j.x++;assert.equal(motion.update(j,100).moving,true);assert.ok(motion.update(j,150).x<j.x);
assert.equal(normalizeEncounter(encounter).actors[JASON].map,INN);
resetRefugeeMotion();
const bundle={scenes:new Map([[VILLAGE,ext],[INN,inn]])};
for(let t=0;t<45000;t+=500)stepRefugees(state,bundle,[],t);
assert.equal(RESCUE_IDS.filter(id=>encounter.actors[id].map===INN).length,4);
assert.ok(RESCUE_IDS.every(id=>normalizeEncounter(encounter).actors[id].map===INN));
assert.deepEqual(definition("fishing-rod").slots,["mainHand"]);
console.log("PASS campaign polish: dialogue history, curfew, interior following, yielding, interpolation, four refugees, save normalization and rod slot");

import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const real=(await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}))).bundle;
const street=real.scenes.get(VILLAGE),spawn=real.spawn,free=[];
for(let y=spawn.y-4;y<=spawn.y+4;y++)for(let x=spawn.x-4;x<=spawn.x+4;x++){
 if(!street.blocked(x,y)&&Math.abs(x-spawn.x)+Math.abs(y-spawn.y)<=3&&(x!==spawn.x||y!==spawn.y)&&!street.portals.has(y*street.width+x))free.push({x,y});
}
free.sort((a,b)=>Math.abs(a.x-spawn.x)+Math.abs(a.y-spawn.y)-Math.abs(b.x-spawn.x)-Math.abs(b.y-spawn.y));
const realState={player:spawn,doors:{},encounter:normalizeEncounter({version:1,members:[JASON],actors:{[JASON]:{...spawn,...free[0],order:"follow"},...Object.fromEntries(RESCUE_IDS.map((id,i)=>[id,{...spawn,...free[i+1]}]))}})};
resetRefugeeMotion();for(let t=0;t<90000;t+=500){stepRefugees(realState,real,[],t);if(RESCUE_IDS.every(id=>realState.encounter.actors[id].map===INN))break;}
assert.ok(RESCUE_IDS.every(id=>realState.encounter.actors[id].map===INN),"real r7 portal and route");
console.log("PASS actual Brzezina r7: four rescued travellers reach the inn");
