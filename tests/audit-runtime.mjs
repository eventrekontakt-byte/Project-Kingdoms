import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import {MOVE_VECTORS} from "../engine/movement.js";
const source=await readFile("engine/game.js","utf8");
const part=(start,end)=>{
 const i=source.indexOf(start),j=source.indexOf(end,i+1);
 assert.ok(i>=0&&j>i,start);return source.slice(i,j);
};
const state={player:{map:"test",floor:0,x:1,y:1},doors:{},encounter:{active:false}};
const toast={classList:{add(){},remove(){}}},document={body:{dataset:{}}};
let tick,attempts=0,next,now=0;
const api={state,document,MOVE_VECTORS,menuActive:()=>false,activeNpc:null,interiorLoading:false,strategic:{active:()=>false},
 performance:{now:()=>(now+=500)},nextPathStep:0,nextLocalStep:0,combatActive:()=>false,
 movementBurden:()=>({movable:true}),draw(){},setInterval:fn=>{tick=fn;},move:()=>false,
 planLocalRoute:goal=>{attempts++;return {path:[{x:1,y:2},goal]};},
 path:[{x:2,y:1},{x:3,y:1}],retryCounts:new WeakMap(),$:()=>toast,toastTimeout:null,
 setTimeout:fn=>{next=fn;return 1;},clearTimeout:()=>{next=null;},
 blocked:(_m,_f,x,y)=>x===2&&y===1,transitionAt:()=>null,doorAt:()=>null};
runInNewContext(part("const notices=[];","let pendingJasonReactions=")+
 part("function canSpeakTo(","function companionDialogue(")+
 part("setInterval(()=>{if(!menuActive()&&!activeNpc&&!state.paused&&!document.hidden&&path.length","setInterval(()=>{if(!menuActive()&&!interiorLoading"),api);
tick();assert.equal(attempts,1);assert.equal(api.path[0].y,2);assert.equal(api.path.at(-1).x,3);
for(let i=0;i<20;i++)tick();
assert.equal(attempts,3);assert.equal(api.path.length,0);
api.path=[{x:1,y:2}];state.paused=true;tick();assert.equal(api.path.length,1);
state.paused=false;api.move=()=>true;tick();assert.equal(api.path.length,0);
assert.ok(!api.canSpeakTo({map:"test",x:3,y:1}));
assert.ok(!api.canSpeakTo({map:"test",x:2,y:2}));
assert.ok(api.canSpeakTo({map:"test",x:1,y:3}));
assert.ok(!api.canSpeakTo({map:"elsewhere",x:1,y:2}));
api.clearNotices();api.notify("A");api.notify("A");api.notify("B");
assert.equal(toast.textContent,"A");next();assert.equal(toast.textContent,"B");
state.encounter.active=true;api.notify("C");assert.equal(toast.textContent,"C");
api.clearNotices();assert.equal(next,null);
console.log("PASS runtime: bounded reroute, pause, dialogue obstruction, duplicate and stale messages");
