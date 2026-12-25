import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs,mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {estateManager,grant,abandoned,furnished,condition,quote,shape,capacity,amount,estateMap,propertyUnlocked,salvage,roomLayout} from "../engine/estate.js?v=1.0.0";
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {newPrologue} from "../story/prologue.js";
import {drawEstate,drawEstateRoom} from "../ui/estate.js";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));registerMfs(bundle);
const state={player:{...bundle.spawn,prologue:newPrologue()},clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},buildingEdits:{},doors:{},camera:{zoom:1},quests:{}};
const m=estateManager(bundle,state),sc=bundle.scenes.get("brzezina_001"),buy=id=>m.change(id,"buy"),act=(op,args)=>m.change(abandoned,op,args),rec=()=>m.get()[abandoned],b=()=>rec().building;
function supply(itemId,quantity){addItems(state.inventory,[{itemId,quantity}],{origin:"test",legal:"legal",owner:"gracz"});}
function reject(fn){const snapshot=structuredClone(state);assert.throws(fn);assert.deepEqual(state,snapshot);}
m.sync();assert.equal(m.display()[abandoned].unowned,true);assert.equal(m.display()[furnished].unowned,true);const d0=shape(m.offer(abandoned).plan);assert.ok(sc.blocked(d0.x,d0.y));assert.equal(sc.portals.has(d0.y*sc.width+d0.x),false);
supply("coins",200);reject(()=>buy(abandoned));reject(()=>buy(grant));state.quests["ch1.brzezina.mill.v1"]={status:"success"};reject(()=>buy(abandoned));state.buildingEdits.propertyOfferV1=true;assert.ok(propertyUnlocked(state));
buy(abandoned);assert.equal(amount(state,"coins"),200);reject(()=>buy(abandoned));assert.equal(condition(b(),"wall0"),32);assert.equal(condition(b(),"bed"),12);assert.equal(condition(b(),"chest"),0);assert.equal(capacity(b()),8);
buy(grant);assert.equal(amount(state,"coins"),160);buy(furnished);assert.equal(amount(state,"coins"),50);assert.equal(condition(m.get()[furnished].building,"bed"),100);
const d=shape(b());Object.assign(state.player,{x:d.entryX,y:d.entryY});assert.ok(m.atDoor(rec()));
reject(()=>act("rest",{minutes:60}));act("kit");supply("wood",80);supply("plank",80);
const room=mfsScene(estateMap(abandoned));const dest=sc.portals.get(d.y*sc.width+d.x);Object.assign(state.player,dest);
const L=roomLayout(b());Object.assign(state.player,{x:2,y:1}); // adjacent to the bed, at north wall
act("start",{kind:"repair",target:"wall0"});const cost=quote("repair",b(),rec().job);reject(()=>act("work"));act("deliver");const before=condition(b(),"wall0");act("work");assert.ok(condition(b(),"wall0")>before);
const raw=JSON.stringify(serializeGame(state));m.sync({});m.sync(JSON.parse(raw).state.buildingEdits.estatesV1);assert.ok(loadGame(raw));assert.ok(rec().job.done===1);
while(rec().job)act("work");assert.equal(condition(b(),"wall0"),100);
act("start",{kind:"repair",target:"bed"});act("deliver");while(rec().job)act("work");assert.equal(condition(b(),"bed"),100);
const old=amount(state,"plank");Object.assign(state.player,{x:5,y:1});act("start",{kind:"dismantle",target:"chest",confirm:true});while(rec().job)act("work");assert.equal(b().chest,undefined);assert.equal(amount(state,"plank"),old);assert.equal(room.blocked(6,1),false);
act("start",{kind:"dismantle",target:"floor",confirm:true});while(rec().job)act("work");assert.equal(b().flooring,undefined);
const canvas=new Proxy({}, {get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>(target[key]=value,true)});drawEstateRoom(canvas,room,rec(),state.doors);drawEstate(canvas,m,40,25,640,480,32,state.doors);
state.clock.day+=7;m.age();assert.equal(condition(b(),"wall0"),99);assert.equal(condition(b(),"bed"),99);
reject(()=>act("start",{kind:"demolish",confirm:true}));Object.assign(state.player,{map:sc.id,x:d.entryX,y:d.entryY});
act("start",{kind:"demolish",confirm:true});const recovered=salvage("demolish",b(),"house",100),prevWood=amount(state,"wood"),prevPlank=amount(state,"plank");while(rec().job)act("work");assert.equal(rec().building,undefined);assert.equal(sc.portals.has(d.y*sc.width+d.x),false);assert.equal(amount(state,"wood"),prevWood+recovered.wood);assert.equal(amount(state,"plank"),prevPlank+recovered.plank);assert.ok(m.get()[abandoned]);reject(()=>buy(abandoned));assert.ok(!m.display()[abandoned].unowned);
console.log("PASS houses, story unlock, costs, partial repairs, save/load, unusable furniture, dismantling, decay, salvage and demolition");
