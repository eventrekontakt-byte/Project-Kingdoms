import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {normalizePrefs,DEFAULTS,surfaceFor,spatialGain,stepChanged,scanNPCs,resetSteps} from "../engine/sfx.js";
assert.deepEqual(normalizePrefs(null),DEFAULTS);
assert.equal(normalizePrefs({master:2,hero:-1,npc:NaN}).master,1);
assert.equal(normalizePrefs({hero:-1}).hero,0);
for(const [tile,surface] of [["meadow","grass"],["road","gravel"],["marble","stone"],["wood","wood"],["water","water"],["snow","snow"],["unknown","earth"]])assert.equal(surfaceFor(tile),surface);
const p={map:"a",floor:0,x:0,y:0};
assert.equal(spatialGain(p,p),.65);assert.equal(spatialGain(p,{...p,x:12}),0);assert.equal(spatialGain(p,{...p,floor:1}),0);assert.ok(spatialGain(p,{...p,x:2})>spatialGain(p,{...p,x:8}));
assert.equal(stepChanged(p,{...p,x:1}),true);assert.equal(stepChanged(p,p),false);assert.equal(stepChanged(p,{...p,x:5}),false);assert.equal(stepChanged(p,{...p,map:"b",x:1}),false);
// Actor collection is deliberately lazy: a 60 Hz render loop must not rebuild
// the population array on frames skipped by the 80 ms audio cadence.
resetSteps();let collections=0,steps=0;
const actors=()=>{collections++;return [{...p,id:"npc",x:collections}]};
const tile=()=>{steps++;return "grass"};
scanNPCs(100,p,actors,tile,true);
for(let t=101;t<180;t++)scanNPCs(t,p,actors,tile,true);
assert.equal(collections,1);
scanNPCs(180,p,actors,tile,true);assert.equal(collections,2);assert.equal(steps,1);
scanNPCs(260,p,actors,tile,false);assert.equal(collections,2);
scanNPCs(261,p,actors,tile,true);assert.equal(collections,3);assert.equal(steps,1);
// Existing array callers remain compatible.
scanNPCs(341,p,[{...p,id:"npc",x:4}],tile,true);assert.equal(steps,2);
// Both startup and gameplay must resolve the same physical ESM audio module;
// two instances would duplicate event listeners and desynchronise volume.
const read=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
const index=await read("index.html"),release=index.match(/game-r(\d+)\.js\?v=\1/)[1];
const alias=name=>name+"-r"+release+".js?v="+release;
const game=await read("engine/"+alias("game").split("?")[0]),music=await read("ui/"+alias("menu-music").split("?")[0]),startup=await read("ui/"+alias("startup-intro").split("?")[0]);
assert.ok(game.includes("./"+alias("sfx")));
assert.ok(music.includes("../engine/"+alias("sfx")));
assert.ok(startup.includes("./"+alias("menu-music")));
assert.ok(index.includes("./ui/"+alias("menu-music"))&&index.includes("./ui/"+alias("startup-intro")));
assert.ok(game.includes("../ui/"+alias("startup-intro")));
console.log("AUDIO-003 policy, lazy scan and singleton release PASS");
