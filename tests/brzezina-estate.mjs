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
assert.equal(m.plots.size,20);
for(const plot of m.plots.values())assert.ok([0,1,2,3].some(side=>m.suggest(plot,1,side)),plot.id);
assert.throws(()=>act("plan",{}));
assert.throws(()=>m.change("brzezina_001.p001","buy"));
act("buy");assert.throws(()=>act("buy"));
const a=m.suggest(p,0,2);
assert.throws(()=>act("plan",{...a,x:p.left-1}));
act("plan",a);const rec=()=>m.get()[grant];
Object.assign(state.player,a);assert.throws(()=>act("build",{stage:0}));
state.player={...bundle.spawn};
for(let stage=0;stage<3;stage++){
 act("build",{stage});assert.throws(()=>act("build",{stage}));
 assert.ok(s.blocked(a.x,a.y));assert.throws(()=>act("plan",a));
}
assert.equal(state.clock.hour,11);
act("furnish",{item:"bed",pos:0});assert.throws(()=>act("furnish",{item:"chest",pos:0}));
assert.throws(()=>act("rest",{minutes:60}));
Object.assign(state.player,p.fronts[0]);
act("rest",{minutes:60});
assert.throws(()=>act("furnish",{item:"chest",pos:1}));
state.inventory=normalizeInventory([{itemId:"plank",quantity:2},{itemId:"wood",quantity:12},{itemId:"coins",quantity:100}]);
act("furnish",{item:"chest",pos:1});act("furnish",{item:"bed",pos:2});
assert.equal(capacity(rec().building),24);
act("store",{item:"wood"});assert.equal(amount(state,"wood"),11);
assert.throws(()=>act("remove",{confirm:true}));
act("name",{name:"Sosnowy Zakątek"});act("roof",{roof:1});
const raw=JSON.stringify(serializeGame(state));
const restored=loadGame(raw);
assert.deepEqual(restored.buildingEdits,state.buildingEdits);
m.sync({});assert.equal(s.tile(a.x,a.y),"meadow");
m.sync(restored.buildingEdits.estatesV1);assert.ok(s.blocked(a.x,a.y));
act("take",{item:"wood"});assert.equal(amount(state,"wood"),12);
assert.throws(()=>act("take",{item:"wood"}));
act("remove",{confirm:true});assert.equal(s.tile(a.x,a.y),"meadow");
assert.equal(rec().logs+rec().boards,0);
const second=[...m.plots.values()][1];
state.inventory.find(r=>r.itemId==="coins").legal="stolen";
assert.throws(()=>m.change(second.id,"buy"));
state.inventory.find(r=>r.itemId==="coins").legal="legal";
m.change(second.id,"buy");assert.equal(amount(state,"coins"),100-second.price);
act("plan",a);state.paused=true;assert.throws(()=>act("build",{stage:0}));state.paused=false;
act("build",{stage:0});assert.equal(amount(state,"wood"),10);
act("build",{stage:1});const before=JSON.stringify(state);
assert.throws(()=>act("build",{stage:2}));assert.equal(JSON.stringify(state),before);
console.log("Brzezina estate OK • 20 plots, ownership, stages, collision, storage, furnishing, rest, persistence");
import {findRoute} from "../engine/pathfinding.js";
for(const plot of m.plots.values()){
 const f=plot.fronts[0],route=findRoute(bundle.spawn,f,{}, {},{localOnly:true});
 assert.equal(route.path?.at(-1)?.x,f.x,plot.id);
 assert.equal(route.path?.at(-1)?.y,f.y,plot.id);
}
import {openEstate,drawEstate} from "../ui/estate.js?v=1.0.0";
class El{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attributes={};this.scrollTop=0;this.value="";}
 append(el){el.parent=this;this.children.push(el);}
 replaceChildren(){for(const el of this.children)el.parent=null;this.children=[];}
 setAttribute(k,v){this.attributes[k]=v;}
 get isConnected(){return this===doc.body||Boolean(this.parent?.isConnected);}
 showModal(){this.open=true;}
 close(){this.open=false;this.onclose?.();}
 remove(){this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null;}
}
const doc={createElement:t=>new El(t),body:new El("body")};
globalThis.document=doc;
state.buildingEdits={};state.inventory=[];state.player={...bundle.spawn};m.sync();
let saves=0,closes=0,target=null;
openEstate(m,state,()=>{saves++;return true;},()=>closes++,f=>{target=f;return true;});
const dialog=doc.body.children[0],all=(el)=>[el,...el.children.flatMap(all)],button=t=>all(dialog).find(e=>e.tag==="button"&&e.textContent===t),click=t=>{const b=button(t);assert.ok(b,t);b.onclick();return b;};
const oldButton=click("Odbierz działkę");oldButton.onclick();assert.equal(saves,1);
click("Chata 4×3");
function clickStart(t){const b=all(dialog).find(e=>e.tag==="button"&&e.textContent.startsWith(t));assert.ok(b,t);b.onclick();}
clickStart("Połóż fundamenty");clickStart("Wznieś konstrukcję");clickStart("Wykończ budynek");
const cell=all(dialog).find(e=>e.attributes["aria-label"]==="Wnętrze 1");cell.onclick();
click("Łupek");
assert.equal(m.get()[grant].building.bed,0);assert.equal(m.get()[grant].building.roof,2);
assert.equal(saves,7);
let painted=0,ctx=new Proxy({}, {get(o,k){return o[k]||(()=>painted++);}});
drawEstate(ctx,m,30,51,400,400,16);assert.ok(painted>10);
click("Idź do wjazdu");assert.deepEqual(target,p.fronts[0]);assert.equal(closes,1);assert.equal(doc.body.children.length,0);
delete globalThis.document;
console.log("Estate UI OK • complete button workflow, stale click, rendering calls, route and close (DOM double)");
