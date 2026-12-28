import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame,saveGame,restoreSavedRecord,SAVE_SCHEMA,SAVE_APP} from "../save/storage.js";
import {CAMPAIGN_KEY,createCampaignRegistry} from "../save/campaigns.js";
const {bundle}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));
registerMfs(bundle);
const state={player:{...bundle.spawn,custom:{rank:3}},clock:{day:2,hour:8,minute:15},camera:{x:1,y:2,zoom:1},inventory:[],equipment:{},buildingEdits:{},objects:{},doors:{}};
const snapshot=serializeGame(state);
assert.equal(snapshot.schema,SAVE_SCHEMA);assert.equal(snapshot.app,SAVE_APP);
state.player.custom.rank=5;assert.equal(snapshot.state.player.custom.rank,3);
snapshot.state.player.custom.rank=9;assert.equal(state.player.custom.rank,5);
const original=serializeGame(state),raw=JSON.stringify(original);
for(let schema=1;schema<=SAVE_SCHEMA;schema++){
 const payload=structuredClone(original);payload.schema=schema;
 const loaded=loadGame(JSON.stringify(payload));assert.ok(loaded,"schema "+schema);assert.equal(loaded.player.custom.rank,5);
}
for(const clock of [{day:0,hour:0,minute:0},{day:2,hour:24,minute:0},{day:2,hour:0,minute:60},{day:2,hour:0,minute:.5},{day:2,hour:"8",minute:0}]){
 const payload=structuredClone(original);payload.state.clock=clock;assert.equal(loadGame(JSON.stringify(payload)),null);
}
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
let i=0;const registry=createCampaignRegistry({storage,id:()=>String(++i)});
const one=registry.create("One",original),legacy=structuredClone(original);delete legacy.state.player.custom;legacy.state.clock={day:1,hour:3,minute:5};
const two=registry.create("Two",legacy);
const player=state.player,clock=state.clock;restoreSavedRecord(player,loadGame(JSON.stringify(registry.get(two).payload)).player);restoreSavedRecord(clock,legacy.state.clock);
assert.equal(state.player,player);assert.equal(state.clock,clock);assert.equal(player.custom,undefined);assert.deepEqual(clock,legacy.state.clock);
restoreSavedRecord(player,loadGame(JSON.stringify(registry.get(one).payload)).player);assert.equal(player.custom.rank,5);
player.custom.rank=7;assert.equal(registry.get(one).payload.state.player.custom.rank,5);
const prior=registry.get(two).payload;
assert.equal(prior.state.player.custom,undefined);
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:storage});
assert.ok(saveGame(state,"test-save"));const stored=db.get("test-save");
const oldError=console.error;console.error=()=>{};
try{assert.equal(saveGame({...state,objects:{invalid:()=>{}}},"test-save"),false);assert.equal(db.get("test-save"),stored);}finally{console.error=oldError;}
assert.ok(loadGame(raw));assert.ok(db.has(CAMPAIGN_KEY));
console.log("PASS snapshot isolation, schema 1–10, invalid clocks, cross-campaign restoration and serialization failure preserving last save");
