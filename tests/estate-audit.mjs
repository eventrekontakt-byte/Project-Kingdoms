import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const {bundle,data}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
const s=bundle.scenes.get("brzezina_001");
import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {estateManager,grant,amount,capacity,shape} from "../engine/estate.js?v=1.0.0";
registerMfs(bundle);
const state={buildingEdits:{},inventory:[],equipment:{},player:{...bundle.spawn},clock:{day:1,hour:8,minute:0},camera:{zoom:1}};
const m=estateManager(bundle,state),p=m.plots.get(grant),act=(op,args)=>m.change(grant,op,args);
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {transitionAt,doorAt} from "../engine/world.js?v=0.3.29";
import {crops,estateMap,quote,roomLayout} from "../engine/estate.js?v=1.0.0";
import {useBrzezinaDoor} from "../systems/brzezina-doors.js?v=1.0.0";
import {findRoute} from "../engine/pathfinding.js";
const rec=()=>m.get()[grant];
function fail(op,a){
 const prior=structuredClone(state);assert.throws(()=>act(op,a));assert.deepEqual(state,prior);
}
function supply(itemId,quantity){addItems(state.inventory,[{itemId,quantity}],{legal:"legal",owner:"gracz"});}
function resume(){
 const raw=JSON.stringify(serializeGame(state));
 m.sync({});m.sync(JSON.parse(raw).state.buildingEdits.estatesV1);
 const result=loadGame(raw);assert.ok(result);
 for(const k of ["player","clock","inventory","equipment","buildingEdits","doors"])state[k]=result[k];
}
act("buy");const plan=m.suggest(p,2,2);
fail("plan",plan);fail("kit");Object.assign(state.player,p.fronts[0]);
act("kit");fail("kit");act("plan",plan);act("roof",{roof:2});
const d=shape(plan),[wood,plank,steps]=quote("house",rec().building);
act("start",{kind:"house"});act("cancel");assert.equal(rec().building.stage,0);
act("start",{kind:"house"});state.paused=true;fail("deliver");fail("work");state.paused=false;act("deliver");fail("deliver");fail("cancel");fail("work");
assert.equal(rec().job.wood,5);assert.equal(rec().job.plank,6);resume();
supply("wood",wood);supply("plank",plank);
act("deliver");assert.equal(amount(state,"wood"),5);assert.equal(amount(state,"plank"),6);
fail("deliver");Object.assign(state.player,{x:d.entryX,y:d.entryY});
for(let i=0;i<steps;i++){
 assert.equal(transitionAt(s.id,0,d.x,d.y),null);
 assert.equal(rec().job.done,i);act("work");if(i===2)resume();
}
fail("work");
const dest=transitionAt(s.id,0,d.x,d.y);assert.equal(dest.map,estateMap(grant));
const door=doorAt(s.id,0,d.x,d.y),sc=mfsScene(dest.map),[k]=sc.doors.keys();
const exit={x:k%sc.width,y:Math.floor(k/sc.width)};
assert.ok(!useBrzezinaDoor(state,door.id,"close",[{...dest,...exit}]).ok);
Object.assign(state.player,dest);
assert.ok(useBrzezinaDoor(state,door.id,"close").ok);
assert.ok(useBrzezinaDoor(state,door.id,"lock").ok);resume();
assert.equal(state.doors[door.id],"locked");assert.ok(useBrzezinaDoor(state,door.id,"unlock").ok);assert.ok(useBrzezinaDoor(state,door.id,"open").ok);
assert.equal(m.indoors(),grant);fail("remove",{confirm:true});fail("start",{kind:"field",x:28,y:50,size:0});
const L=roomLayout(rec().building);
const target={x:1,y:1};assert.ok(findRoute(state.player,target,state.doors,{}, {localOnly:true}).path.length);
act("start",{kind:"bed",pos:0});act("deliver");
for(let i=0;i<3;i++)act("work");
Object.assign(state.player,target);fail("work");Object.assign(state.player,dest);act("work");
assert.ok(sc.blocked(1,1));assert.ok(!findRoute(state.player,target,state.doors,{}, {localOnly:true}).path.length);
assert.ok(findRoute(state.player,exit,state.doors,{}, {localOnly:true}).path.length);
fail("start",{kind:"chest",pos:L.start});fail("start",{kind:"chest",pos:0});
Object.assign(state.player,transitionAt(dest.map,0,exit.x,exit.y));
const a=estateManager(bundle,state,()=>[{map:dest.map,x:2,y:2}]);assert.throws(()=>a.change(grant,"remove",{confirm:true}));
act("remove",{confirm:true});assert.equal(state.doors[door.id],undefined);
assert.equal(transitionAt(s.id,0,d.x,d.y),null);assert.ok(sc.blocked(dest.x,dest.y));
supply("wood",40);
for(let size=0;size<=2;size++){
 const x=p.left,y=p.top;
 act("start",{kind:"field",x,y,size});act("deliver");Object.assign(state.player,{x,y});
 const n=rec().job.total;
 for(let i=0;i<n;i++)act("work");
 for(const crop of Object.keys(crops)){
  const farm=task=>act("farm",{task,crop,index:0});
  farm("till");supply(crop,3);const count=amount(state,crop);
  farm("sow");assert.equal(amount(state,crop),count-size-1);
  const a=rec().yard[0];state.clock.day+=3;
  assert.equal(m.status(a).left,0);resume();
  Object.assign(state.player,p.fronts[0]);fail("farm",{task:"harvest",index:0});
  Object.assign(state.player,{x,y});farm("harvest");assert.equal(amount(state,crop),count+2*(size+1));fail("farm",{task:"harvest",index:0});
 }
 rec().yard=[];m.sync();
}
console.log("PASS partial delivery, exact cost, paused work, lock persistence, occupied threshold and furniture, demolition, 12 crop/size cycles with reloads");
