import {conversationPanel,conversation} from "../engine/npc-social.js";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compileMap,registerMfs,loadMfsWorld} from "../engine/mfs/core.js?v=0.3.29";
import {createNpcWorld,contact,residentOptions} from "../engine/npc-world.js";
import {normalizeInventory} from "../systems/inventory.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {villageState,populate,present,walk} from "../engine/brzezina-life.js";
const spec=JSON.parse(await readFile("tests/fixtures/npc-outpost.json","utf8"));
function outpost(id,config){
 const bundle=compileMap({mapId:id,schemaVersion:"1.0.0",mdsVersion:"1.0",mapRevision:1,name:id,
  sourceType:"manual",status:"approved",width:24,height:22,tileMeters:1,baseTilePixels:32,elevationStepMeters:.5,interiorScale:2,sectorSize:16,
  spawnPoints:[{role:"default",id:id+".start",sceneId:id,x:2,y:2}],...structuredClone(config)},
  {terrain:{defaultTile:"grass",regions:[]},parcels:[],roads:[],buildings:[],fortifications:{class:"F0",elements:[]},infrastructure:[],npcZones:[],interiors:[],portals:[]});
 return registerMfs(bundle);
}
import {reputation,pledgeOption,promiseList} from "../engine/city-reputation.js";
import {terms} from "../engine/npc-social.js";
const clock=t=>({day:Math.floor(t/1440)+1,hour:Math.floor(t/60)%24,minute:t%60});
const profile={npcs:[
 {id:"a",name:"Anna",familyId:"family",role:"Kupiec",home:{x:3,y:3},job:{x:10,y:10},shop:{stock:{axe:2,bread:5}}},
 {id:"b",name:"Borys",familyId:"family",role:"Piekarz",home:{x:7,y:3},job:{x:11,y:10},shop:{stock:{bread:3}}},
 {id:"c",name:"Cyryl",role:"Strażnik",home:{x:18,y:3},job:{x:18,y:14}}
]};
const world=createNpcWorld(),bundle=outpost("grodek",profile);
world.register(bundle);
const state={player:{...bundle.spawn,x:9,y:10,vitals:{hp:30}},clock:clock(480),inventory:normalizeInventory([{itemId:"bread",quantity:3},{itemId:"coins",quantity:200}]),equipment:{},camera:{zoom:1},doors:{}};
const tick=t=>{state.clock=clock(t);world.tick(state,t*1000);};
const reload=()=>{
 const data=loadGame(JSON.stringify(serializeGame({...state,npcPopulations:world.save()})));
 world.restore(data.npcPopulations);Object.assign(state,data);world.tick(state,0);return world.actors(state);
};
tick(480);
let [a,b,c]=world.actors(state);
assert.equal(a.family.kin[0].id,"b");assert.ok(!c.family);
assert.equal(Math.abs(a.x-b.x)+Math.abs(a.y-b.y),1);
const ask=(a,act)=>conversation(world,state,a,act);
const price=()=>world.trade(state).offers(state,a).find(o=>o.buy&&o.k==="axe");
const old=price();
contact(world,state,a);a.vitals.satiety=24;a.vitals.hydration=99;
assert.equal(pledgeOption(a,480),"food");
state.paused=true;ask(a,"food");assert.equal(a.reputation.pledge,null);state.paused=false;
ask(a,"food");assert.equal(promiseList([a],480).length,1);
[a,b,c]=reload();assert.equal(a.reputation.pledge.at,480);
const uid=residentOptions(state,a).find(o=>o.type==="satiety").uid;
contact(world,state,a,uid);
assert.equal(state.inventory.find(r=>r.itemId==="bread").quantity,2);
assert.equal(reputation(a,480),4);assert.ok(price().price<old.price);
assert.match(world.trade(state).exchange(state,a,old),/wygasła/);
tick(481);tick(482);assert.equal(a.talk.remaining,2);
assert.equal(b.rumors.length,0);assert.equal(b.contacts.length,0);
[a,b,c]=reload();assert.equal(a.talk,b.talk);assert.equal(a.talk.remaining,2);
tick(483);tick(484);
assert.equal(a.contacts[0].count,1);assert.equal(b.contacts[0].count,1);
assert.ok(b.rumors.some(r=>r.kind==="satiety"));
assert.equal(reputation(b,484),2);assert.equal(reputation(c,484),0);
assert.equal(terms(b,state.clock).rate,95);
state.player.x=12;assert.match(ask(b,"news"),/jedzenie/);
[a,b,c]=reload();assert.equal(b.rumors.length,1);assert.equal(b.contacts.length,1);
tick(485);assert.equal(b.talk,null);
const prior=state.inventory.length;
assert.ok(!world.trade(state).exchange(state,a,{action:"stealBread"}).includes("Zabierasz"));
assert.equal(state.inventory.length,prior);
console.log("PASS promise, aid, quote invalidation, 3-minute conversation, save mid-talk, kin, news and discount");
// New campaign. A skipped interval cannot finish an encounter or create a memory.
world.restore(null);state.player.x=9;tick(480);[a,b,c]=world.actors(state);
tick(481);world.interrupt(state,a);assert.equal(a.talk,null);assert.equal(b.talk,null);
tick(482);tick(500);assert.equal(a.contacts.length,0);
contact(world,state,a);a.vitals.hydration=15;ask(a,"water");tick(620);
assert.ok(a.reputation.pledge);tick(621);
assert.equal(a.reputation.deeds[0].kind,"broken");assert.equal(world.trade(state).offers(state,a).length,0);
console.log("PASS interrupted conversations and deadline at 120/121 minutes");
world.restore(null);tick(480);[a,b,c]=world.actors(state);
const steal=()=>world.trade(state).exchange(state,a,{action:"stealBread"});
const shop=()=>world.save().maps.grodek.data.market.shops.a;
const count=shop().stock.bread;
assert.match(steal(),/Świadkowie · 1/);
assert.equal(shop().stock.bread,count-1);
assert.equal(state.inventory.find(r=>r.legal==="stolen").itemId,"bread");
assert.equal(reputation(a,480),-10);assert.equal(reputation(b,480),-6);assert.equal(reputation(c,480),0);
assert.equal(world.trade(state).offers(state,a).length,0);
assert.equal(world.trade(state).offers(state,b).length,0);
[a,b,c]=reload();steal();assert.equal(shop().stock.bread,count-1);
assert.equal(reputation(a,480),-10);
assert.equal(terms(a,clock(480+30*1440)).rate,100);
console.log("PASS actual theft, witness, trade refusal, cooldown, save and expiry");
import {provisionOptions} from "../engine/city-home.js";
state.inventory=state.inventory.filter(r=>r.legal==="stolen");
a.vitals.satiety=10;
assert.ok(!residentOptions(state,a).some(o=>o.uid));
assert.deepEqual(provisionOptions(state,{home:{food:1}}),[]);
console.log("PASS stolen bread excluded from gifts and provisions");
// Full schedule integration on an unchanged, real village map.
{
 const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
 registerMfs(bundle);
 const w=createNpcWorld(),p=bundle.spawn,state={player:p,brzezina:villageState(),clock:clock(0),doors:{}};
 w.register(bundle,()=>{
  const runtime=populate(bundle,state.brzezina,p,state.clock);
  return {localMeals:true,actors:()=>runtime.actors.filter(a=>present(a,state.brzezina)),residents:()=>runtime.day.residents,
   tick:(s,now,f,path)=>walk(runtime,s.brzezina,s.player,s.clock,now,f,path,s.doors)};
 });
 for(let i=0;i<2880;i++){
  state.clock=clock(Math.floor(i/2));w.tick(state,i*500);
 }
 const social=w.save().maps.brzezina_001.social;
 assert.ok(social.meetings.length>0);
 assert.ok(w.actors(state).filter(a=>!a.innGuest).every(a=>a.sleeping&&!a.talk));
 assert.equal(w.actors(state).length,23);
 console.log("PASS Brzezina ·",social.meetings.length,"pairs,",social.meetings.reduce((sum,m)=>sum+m.count,0),"completed meetings, residents home");
}
