import assert from "node:assert/strict";
import {calendarAt,weatherAt,outdoorMap,observationRadius,observeMap,lineVisible,normalizeExploration,createExplorer,drawAtmosphere} from "../systems/environment.js";
for(const [d,season,year] of [[1,"spring",1],[90,"spring",1],[91,"summer",1],[180,"summer",1],[181,"autumn",1],[270,"autumn",1],[271,"winter",1],[360,"winter",1],[361,"spring",2]]){assert.equal(calendarAt({day:d}).season,season);assert.equal(calendarAt({day:d}).year,year);}
assert.deepEqual(calendarAt({day:31}),{year:1,yearDay:31,month:2,monthDay:1,season:"spring",seasonLabel:"Wiosna",seasonDay:31});
for(let d=1;d<=720;d++){const a=weatherAt({day:d,hour:0},"pogranicze"),b=weatherAt({day:d,hour:23},"pogranicze");assert.deepEqual(a,b);assert.ok(a.visibility>0&&a.visibility<=1);assert.equal(a.kind==="snow"&&a.season!=="winter",false);}
assert.equal(weatherAt({day:1}).kind,"clear");assert.ok(outdoorMap("prologue_001"));assert.ok(!outdoorMap("underground_mine_001"));assert.ok(!outdoorMap("interior-city1-tavern"));
assert.ok(observationRadius({hour:10},{visibility:.42})<observationRadius({hour:10},{visibility:1}));assert.ok(observationRadius({hour:22},{visibility:1})<observationRadius({hour:10},{visibility:1}));assert.equal(observationRadius({hour:22},{visibility:.42},false),7);
const wall=(x,y)=>x===5;assert.ok(lineVisible(3,3,5,3,wall));assert.ok(!lineVisible(3,3,6,3,wall));assert.ok(!lineVisible(1,1,2,2,(x,y)=>(x===2&&y===1)||(x===1&&y===2)));
let a=observeMap(null,16,16,3,3,4,wall);assert.equal(a.status(3,3),2);assert.equal(a.status(5,3),2);assert.equal(a.status(6,3),0);assert.equal(a.status(15,15),0);assert.equal(a.record.bits.length,64);
let b=observeMap(a.record,16,16,13,13,3);assert.equal(b.status(3,3),1);assert.equal(b.status(13,13),2);assert.equal(b.status(15,0),0);
assert.deepEqual(normalizeExploration({"prologue_001:0":b.record,bad:b.record,"invalid:0":{w:16,h:16,bits:"oops"}}),{"prologue_001:0":b.record});assert.deepEqual(normalizeExploration(undefined),{});assert.equal(observeMap(null,0,0,0,0,4),null);
const ex=createExplorer(),m={},n={};const params={map:"test",floor:0,w:16,h:16,x:2,y:2,radius:3};
const first=ex.observe({...params,memory:m});assert.equal(ex.observe({...params,memory:m}),first);
assert.equal(ex.observe({...params,memory:m,x:13,y:13}).status(2,2),1);assert.equal(ex.observe({...params,memory:n,x:13,y:13}).status(2,2),0);
assert.equal(ex.observe({...params,memory:m,floor:1,x:13,y:13}).status(2,2),0);
const reloaded=JSON.parse(JSON.stringify(m));ex.reset();assert.equal(ex.observe({...params,memory:reloaded,x:13,y:13}).status(2,2),1);
const calls=[];const ctx={save(){calls.push("save")},restore(){calls.push("restore")},fillRect(){calls.push("fill")},beginPath(){},moveTo(){},lineTo(){},stroke(){calls.push("stroke")}};drawAtmosphere(ctx,800,400,{season:"winter",kind:"snow"},5);assert.equal(calls[0],"save");assert.equal(calls.at(-1),"restore");assert.ok(calls.filter(x=>x==="fill").length>2);
console.log("ENVIRONMENT-001 R1: calendar, weather, LOS, three fog states, campaign/map/floor persistence and atmosphere.");

import {createFogRenderer,isObserved,FOG_COLOR,FOG_MEMORY_ALPHA,FOG_SCALE} from "../engine/fog-of-war.js";
let raster,allocated=0,blits=[];
const renderer=createFogRenderer(()=>{allocated++;return {width:0,height:0,getContext:()=>({createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(im){raster=im}})}});
const paint={save(){},restore(){},drawImage(...args){blits.push(args)}};
let fog=observeMap(null,16,16,3,3,3);
fog=observeMap(fog.record,16,16,10,10,3);
const view={cx:8,cy:8,w:320,h:240,size:20};
const stats=renderer.draw(paint,fog,view);
assert.ok(stats.visible>0&&stats.explored>stats.visible);
const pixel=(x,y,u=1,v=1)=>Array.from(raster.data.slice(((y*FOG_SCALE+v)*raster.width+x*FOG_SCALE+u)*4,((y*FOG_SCALE+v)*raster.width+x*FOG_SCALE+u)*4+4));
assert.deepEqual(pixel(0,15),[...FOG_COLOR,255]);
assert.deepEqual(pixel(3,3),[...FOG_COLOR,FOG_MEMORY_ALPHA]);
assert.deepEqual(pixel(10,10),[...FOG_COLOR,0]);
assert.ok(isObserved(fog,{x:10,y:10}));assert.ok(!isObserved(fog,{x:3,y:3}));assert.ok(!isObserved(fog,{x:0,y:15}));assert.ok(isObserved(null,{x:0,y:15}));
assert.deepEqual(blits[0].slice(1),[0,-40,320,320]);
assert.equal(renderer.draw(paint,fog,{...view,cx:9}).builds,stats.builds);
assert.equal(allocated,1);assert.equal(renderer.draw(paint,null,view),null);
assert.equal(renderer.draw(paint,observeMap(fog.record,16,16,11,10,3),view).builds,stats.builds+1);assert.equal(allocated,1);
console.log("ENVIRONMENT R2A: opaque unknown, remembered terrain, observed center, hidden actors, camera-independent reusable mask.");

import {fogCull} from "../engine/fog-culling.js";
const index=fogCull(fog);
assert.equal(fogCull(fog),index);assert.equal(fogCull(null),null);
assert.ok(index.seenRect(2,2,2,2));assert.ok(index.seenRect(9.8,9.8,.4,.4));
assert.ok(!index.seenRect(0,14,2,2));assert.ok(!index.seenRect(-10,-10,2,2));assert.ok(!index.seenRect(3,3,0,1));
assert.ok(index.observed(10,10));assert.ok(!index.observed(3,3));
for(let y=-1;y<16;y++)for(let x=-1;x<16;x++)for(const n of [1,3,7]){
 let expected=false;for(let yy=y;yy<y+n;yy++)for(let xx=x;xx<x+n;xx++)if(fog.status(xx,yy)>0)expected=true;
 assert.equal(index.seenRect(x,y,n,n),expected);
}
console.log("PERF R1: constant-time knowledge rectangle matches tile-level reference.");
