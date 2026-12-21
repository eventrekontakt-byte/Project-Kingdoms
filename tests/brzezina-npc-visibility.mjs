import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {village,villageState,populate,present,walk} from "../engine/brzezina-life.js";
import {createNpcWorld} from "../engine/npc-world.js";
import {visibleNPCs} from "../engine/npcs.js";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);
const code=await readFile("engine/game.js","utf8");
const state={player:{map:"overworld",floor:0,x:12,y:12},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},doors:{}};
const world=createNpcWorld(),runtime={brzezinaBundle:bundle,bundle,state,villageState,populate,present,walk,villageRuntime:null,npcWorld:world};
runInNewContext(code.slice(code.indexOf("function villageActors()"),code.indexOf("function villageDistanceFrom(")),runtime);
const registration=code.slice(code.indexOf("npcWorld.register(bundle,()=>{"),code.indexOf("registerForestry(bundle,data)"));
runInNewContext(registration,runtime);
assert.equal(world.actors(state,village).length,19,"first registry query before entering");
assert.equal(world.error(village),undefined);
Object.assign(state.player,bundle.spawn);
const actors=world.actors(state),exterior=actors.filter(a=>a.map===village);
assert.equal(exterior.length,8);
assert.ok(exterior.some(a=>a.id==="scout"&&Math.abs(a.x-state.player.x)+Math.abs(a.y-state.player.y)<=3));
assert.ok(visibleNPCs(actors,state.player).length<exterior.length,"legacy radius excludes some visible NPCs");
let markers=0;
const ctx=new Proxy({}, {get(o,k){if(k==="measureText")return ()=>({width:30});if(k==="arc")return ()=>markers++;return o[k]||(()=>{});}});
const draw={state,performance:{now:()=>1},isObserved:()=>true,isBrzezinaDevMap:m=>m.startsWith(village),appearance:()=>({}),characterArt:{draw:()=>null},ctx,canvas:{dataset:{}},ambient:{},visibleNPCs};
runInNewContext(code.slice(code.indexOf("function drawNPCs("),code.indexOf("function drawTavernDecor(")),draw);
// The same wide viewport can display all outdoor residents, even when the hero stays at spawn.
let depth=[];
assert.equal(draw.drawNPCs(60,60,480,480,4,actors,depth),8);
assert.equal(depth.length,8);for(const item of depth)item.draw();assert.ok(markers>=8);
depth=[];
assert.equal(draw.drawNPCs(29.5,55.5,360,600,32,actors,depth),1,"near Lena at spawn");
depth=[];
assert.equal(draw.drawNPCs(103.5,58.5,240,240,32,actors,depth),1,"manual pan to distant Olek");
assert.equal(depth[0].id,"saw");
const room=actors.find(a=>a.map!==village).map;
state.player.map=room;depth=[];
assert.ok(draw.drawNPCs(6,6,480,480,16,actors,depth)>0);
assert.ok(depth.every(r=>actors.find(a=>a.id===r.id).map===room));
console.log("PASS actual registry adapter before arrival, outdoor residents and frame-based drawing, nearby and distant NPCs, room isolation");
// Verify the observed schedule without changing it: residents exist indoors at night.
for(const [hour,expected] of [[0,0],[6,0],[8,8],[10,15],[15,15],[19,0],[23,0]]){
 const q=villageState(),r=populate(bundle,q,bundle.spawn,{day:1,hour,minute:0});
 assert.equal(r.actors.filter(a=>present(a,q)).length,19);
 assert.equal(r.actors.filter(a=>present(a,q)&&a.map===village).length,expected);
}
console.log("PASS 19 residents throughout the day, empty streets at night by schedule");
