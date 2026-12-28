import assert from "node:assert/strict";
import {createExplorer,observeMap,normalizeExploration} from "../systems/environment.js";
import {createFogRenderer} from "../engine/fog-of-war.js";
import {createMinimap} from "../ui/minimap.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
function canvas(){
 const c={width:0,height:0,image:null,uploads:[],getContext(){return g;}};
 const g={createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(im,x,y,dx=0,dy=0,dw=im.width,dh=im.height){
  if(!c.image||c.image.length!==im.data.length)c.image=new Uint8ClampedArray(im.data.length);
  for(let row=dy;row<dy+dh;row++){const start=(row*im.width+dx)*4;c.image.set(im.data.subarray(start,start+dw*4),start);}c.uploads.push(dw*dh);
 }};
 for(const name of ["save","restore","drawImage","fillRect","beginPath","rect","clip","arc","fill","stroke","moveTo","lineTo","closePath","strokeRect"])g[name]=()=>{};
 return c;
}
const view={cx:8,cy:8,w:800,h:400,size:32};
for(const [map,w,h] of [["city_001",128,128],["prologue_001",257,259]]){
 const ex=createExplorer(),memory={},inc=canvas(),full=canvas(),a=createFogRenderer(()=>inc),b=createFogRenderer(()=>full),ctx=canvas().getContext("2d");let prior=null;
 for(let i=0;i<32;i++){
  const p={memory,map,floor:0,w,h,x:30+i,y:33+Math.floor(i/8),radius:i<17?12:8,revision:i<12?"open":"closed",opaque:(x,y)=>i>=12&&x===44&&y%5!==0};
  const f=ex.observe(p),reference=observeMap(prior?.record,w,h,p.x,p.y,p.radius,p.opaque,null,map==="city_001");
  assert.deepEqual(f.record,reference.record);assert.deepEqual(f.visible,reference.visible);assert.deepEqual(f.seen,reference.seen);
  if(i===14){prior=reference;continue;} // renderer did not consume one observation: must use full fallback.
  const got=a.draw(ctx,f,view),expected=b.draw(ctx,reference,view);
  assert.deepEqual(inc.image,full.image,"pixel equivalence including feather and skipped frame");
  assert.equal(got.visible,expected.visible);assert.equal(got.explored,expected.explored);prior=reference;
 }
 assert.equal(inc.uploads[14],full.uploads[14],"skipped observation forces full rebuild");
 const pixels=inc.uploads.reduce((x,y)=>x+y,0),baseline=full.uploads.reduce((x,y)=>x+y,0);
 assert.ok(pixels<baseline/4);console.log("PASS dirty fog pixels",map,pixels,"vs",baseline);
 const pos={memory,map,floor:0,w,h,x:61,y:36,radius:8,revision:"closed"};
 const old=ex.observe(pos);memory[map+":0"]={w,h,bits:"0".repeat(Math.ceil(w*h/4))};assert.notEqual(ex.observe(pos),old,"external record replacement invalidates cache");
}
const map="brzezina_001.b005.f0",w=8,h=8;
const scene={id:map,width:w,height:h,geometryRevision:0,tiles:Array(w*h).fill("grass"),places:[],objects:new Map(),records:new Map(),portals:new Map(),doors:new Map(),tile(x,y){return this.tiles[y*w+x]??"void";},blocked(x,y){return this.tile(x,y)==="wall";}};
registerMfs({scenes:new Map([[map,scene]])});
const record=observeMap(null,w,h,4,4,3).record;
assert.deepEqual(normalizeExploration({[map+":0"]:record}),{[map+":0"]:record});
const state={player:{map,floor:0,x:4,y:4},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},exploration:{[map+":0"]:record}};
const restored=loadGame(JSON.stringify(serializeGame(state)));assert.ok(restored);assert.deepEqual(restored.exploration,state.exploration);
const output=canvas();output.width=120;output.height=120;const rasters=[],mini=createMinimap(output,{makeCanvas:()=>{const c=canvas();rasters.push(c);return c;}});
const f={player:state.player,camera:{x:4,y:4},view,now:1};
assert.ok(mini.draw(f));assert.equal(mini.draw({...f,now:2}),false);assert.equal(mini.stats().builds,1);
const oldColor=rasters[0].image.slice(0,4);scene.tiles[0]="wall";scene.geometryRevision++;
assert.ok(mini.draw({...f,now:3}));assert.equal(mini.stats().builds,2);assert.notDeepEqual(rasters[1].image.slice(0,4),oldColor);
assert.ok(mini.draw({...f,now:300}));assert.equal(mini.stats().builds,2);
console.log("PASS indoor exploration save, minimap revision invalidation even inside throttle, cache reuse");
const ex=createExplorer(),memory={},fogCanvasList=[];
const miniWithFog=createMinimap(output,{makeCanvas:()=>{const c=canvas();fogCanvasList.push(c);return c;}});
const refList=[],miniRef=createMinimap(output,{makeCanvas:()=>{const c=canvas();refList.push(c);return c;}});
let oldRecord=null;
for(let i=0;i<5;i++){
 const x=1+i,y=3,params={memory,map,floor:0,w,h,x,y,radius:1};
 const fog=ex.observe(params),ref=observeMap(oldRecord,w,h,x,y,1);oldRecord=ref.record;
 miniWithFog.draw({...f,now:300+i*300,fog});miniRef.draw({...f,now:300+i*300,fog:ref});
 assert.deepEqual(fogCanvasList[1].image,refList[1].image);
}
assert.equal(fogCanvasList.length,2,"terrain and single reused fog canvas");
assert.ok(fogCanvasList[1].uploads.reduce((a,b)=>a+b,0)<refList[1].uploads.reduce((a,b)=>a+b,0));
console.log("PASS minimap fog raster reuse and pixel-identical dirty updates");
