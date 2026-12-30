import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compileMap,registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {createNpcWorld,contact,advanceNamedAway} from "../engine/npc-world.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {villageState,populate,present,walk} from "../engine/brzezina-life.js";
import {settle} from "../engine/brzezina-market.js";
import {residentAwayPhase} from "../engine/npc-day.js";
const spec=JSON.parse(await readFile("tests/fixtures/npc-outpost.json","utf8"));
const bundle=registerMfs(compileMap({mapId:"awayport",schemaVersion:"1.0.0",mdsVersion:"1.0",mapRevision:1,name:"Port",
 sourceType:"manual",status:"approved",width:24,height:22,tileMeters:1,baseTilePixels:32,elevationStepMeters:.5,interiorScale:2,sectorSize:16,
 spawnPoints:[{role:"default",id:"awayport.start",sceneId:"awayport",x:2,y:2}],...spec},
 {terrain:{defaultTile:"grass",regions:[]},parcels:[],roads:[],buildings:[],fortifications:{class:"F0",elements:[]},infrastructure:[],npcZones:[],interiors:[],portals:[]}));
const clock=n=>({day:Math.floor(n/1440)+1,hour:Math.floor(n%1440/60),minute:n%60});
const state={player:{...bundle.spawn,vitals:{hp:30}},clock:clock(480),camera:{zoom:1},inventory:[],equipment:{},doors:{}};
const world=createNpcWorld();world.register(bundle);world.tick(state,0);
const marta=world.actors(state)[0];marta.vitals.rest=10;
Object.assign(state.player,{x:marta.x-1,y:marta.y});contact(world,state,marta);
const initial=world.save(state),start=initial.maps.awayport;
assert.equal(start.simMinute,480);
const initialPosition=structuredClone(start.data.positions);
state.player.map="elsewhere";
state.clock=clock(900);world.syncInactive(state);
const mid=world.save(state).maps.awayport;
assert.equal(mid.simMinute,900);
assert.ok(mid.data.market.shops.marta.stock.flour<start.data.market.shops.marta.stock.flour);
assert.ok(mid.data.market.deliverySerial>start.data.market.deliverySerial);
assert.equal(mid.people.marta.memory.visits,1);
assert.deepEqual(mid.data.positions,initialPosition,"no remote tile movement or collision changes");
const copper=m=>Object.values(m.shops).reduce((sum,s)=>sum+s.cash,0)+Object.values(m.people).reduce((sum,p)=>sum+p.cash,0);
assert.equal(copper(mid.data.market),copper(start.data.market),"no newly created coins");
world.syncInactive(state);assert.deepEqual(world.save(state).maps.awayport,mid,"same minute is idempotent");
state.clock=clock(1950);
world.syncInactive(state);
const final=world.save(state).maps.awayport;
assert.equal(final.simMinute,1950);
assert.ok(final.people.marta.vitals.rest>mid.people.marta.vitals.rest,"overnight sleep restores rest");
assert.equal(copper(final.data.market),copper(start.data.market));
assert.equal(final.people.marta.memory.visits,1);
console.log("PASS inactive settlement uses original work, delivery, meal and sleep ledger; money conserved");
// Persist a departure snapshot and travel while the population is not loaded.
// The registry must catch up once when the player next enters.
const restored=createNpcWorld();restored.register(bundle);
const savedState=loadGame(JSON.stringify(serializeGame({...state,player:{...bundle.spawn},clock:clock(1950),npcPopulations:initial})));
assert.ok(savedState);restored.restore(savedState.npcPopulations);restored.tick(savedState,0);
const late=restored.save(savedState).maps.awayport;
assert.equal(late.simMinute,1950);
assert.deepEqual(late.data.market,final.data.market);
for(const k of ["satiety","hydration","rest"])assert.ok(Math.abs(late.people.marta.vitals[k]-final.people.marta.vitals[k])<1e-8,k);
assert.equal(late.people.marta.memory.visits,1);
restored.tick(savedState,1000);assert.deepEqual(restored.save(savedState).maps.awayport.data.market,late.data.market);
const older=structuredClone(initial);delete older.maps.awayport.simMinute;
restored.restore(older);restored.actors(savedState);
assert.equal(restored.save().maps.awayport.simMinute,1950);
assert.deepEqual(restored.save().maps.awayport.data.market,start.data.market,"legacy save gets no invented history");
console.log("PASS save/load, old save migration, chronological catch-up and no duplicate work");
// Long gaps are split into bounded batches, with the remaining cursor retained.
const a={id:"resident",bed:{map:"a",x:1,y:1},job:{map:"a",x:2,y:2},table:{map:"a",x:1,y:2},seat:{map:"a",x:2,y:1},breakSpot:{map:"a",x:1,y:2},offset:0,vitals:{rest:20,satiety:70,hydration:70}};
assert.equal(advanceNamedAway([a],480,10000000,false),1920);
assert.ok(a.vitals.rest>20);
restored.restore(initial);savedState.clock=clock(480+1440*8);
restored.tick(savedState,0);let cursor=restored.save().maps.awayport.simMinute;
assert.ok(cursor<480+1440*8);
assert.equal(restored.canContact(savedState),false);
for(let i=1;i<=8;i++)restored.tick(savedState,i*500);
assert.equal(restored.save().maps.awayport.simMinute,480+1440*8);
assert.equal(restored.canContact(savedState),true);
console.log("PASS bounded catch-up persists incomplete cursor and resumes without lost time");
// Real Brzezina adapter shares the same schedule and existing village market.
const village=(await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}))).bundle;
registerMfs(village);
const vstate={...state,player:{...village.spawn},clock:clock(480),brzezina:villageState()};
const vw=createNpcWorld();
vw.register(village,()=>{
 const runtime=populate(village,vstate.brzezina,vstate.player,vstate.clock);
 return {scheduled:true,localMeals:true,actors:()=>runtime.actors.filter(a=>present(a,vstate.brzezina)),residents:()=>runtime.day.residents,
 background:(actors,clock)=>{const rows=actors.map(a=>residentAwayPhase(a,clock,vstate.brzezina.market)).filter(Boolean);settle(vstate.brzezina.market,rows,clock);return rows;},
 tick:(s,now,f,path)=>walk(runtime,s.brzezina,s.player,s.clock,now,f,path,s.doors)};
});
vw.tick(vstate,0);
const initialMarket=structuredClone(vstate.brzezina.market);
vstate.player.map="elsewhere";vstate.clock=clock(960);vw.syncInactive(vstate);
assert.equal(vw.save().maps.brzezina_001.simMinute,960);
assert.ok(vstate.brzezina.market.deliverySerial>initialMarket.deliverySerial);
assert.equal(copper(vstate.brzezina.market),copper(initialMarket));
assert.equal(vw.save().maps.brzezina_001.people.elder.vitals.hp,100);
console.log("PASS real Brzezina market continues off-map without a new market or duplicate money");
import {loadCityR2,createCityBackground} from "../engine/city-runtime.js";
import {createNamedPopulation} from "../engine/npc-world.js";
import {CITY_RESIDENTS,CITY_HOME_IDS} from "../engine/city-residents.js";
const city=await loadCityR2("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(city);city.namedHomeIds=CITY_HOME_IDS;
const cstate={...state,player:{...city.spawn},clock:clock(480),cityEconomy:{}};
const cw=createNpcWorld(),crowd=createCityBackground(city);
cw.register(city,(s,saved)=>{
 const named=createNamedPopulation(city,CITY_RESIDENTS,saved,s);
 return {urban:true,scheduled:true,actors:()=>[...crowd,...named.actors()],tick:named.tick,save:named.save,reset:named.reset,away:named.away};
});
cw.tick(cstate,0);
const beforeCity=cw.save().maps.city_001;
assert.equal(Object.keys(beforeCity.data.people).length,10);
const beforeCrowd=structuredClone(crowd.map(a=>a.vitals));
cstate.player.map="elsewhere";cstate.clock=clock(1100);cw.syncInactive(cstate);
const afterCity=cw.save().maps.city_001;
assert.equal(afterCity.simMinute,1100);
assert.deepEqual(Object.keys(afterCity.data.people),Object.keys(beforeCity.data.people));
assert.ok(Object.values(afterCity.data.data.market.people).some(r=>r.paid===1));
assert.equal(copper(afterCity.data.data.market),copper(beforeCity.data.data.market));
assert.deepEqual(crowd.map(a=>a.vitals),beforeCrowd,"anonymous city actors still use their existing separate simulation");
console.log("PASS Koronogród named population uses S2 with existing city market and no duplicate background actors");
