import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,exportCityBackground,cityBackgroundAt,cityBackgroundSummary,CITY_NPC_RULES} from "../engine/city-runtime.js";
import {registerMfs,rasterize} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {createCityNeedsClock,cityNpcNeedPace,cityNpcVitals} from "../engine/city-npc-needs.js";
const fetcher=async p=>{try{const data=await readFile(new URL("../"+p,import.meta.url),"utf8");return {ok:true,json:async()=>JSON.parse(data)};}catch{return {ok:false};}};
const city=await loadCityR2("maps/",fetcher);registerMfs(city);
const graph=cityPublicNavigation(city),s=graph.scene;
assert.equal(cityPublicNavigation(city),graph,"navigation compiled once per bundle");
const zones=[...s.records.values()].filter(o=>/^N[0-9]$/.test(o.type));
const publicCells=new Set(zones.filter(o=>/^N[34]$/.test(o.type)&&o.ambientSpawn===true&&(!o.access||o.access==="Z0")).flatMap(o=>[...rasterize(o.geometry,s.width,s.height)]));
const restricted=new Set(zones.filter(o=>!(/^N[34]$/.test(o.type)&&o.ambientSpawn===true&&(!o.access||o.access==="Z0"))).flatMap(o=>[...rasterize(o.geometry,s.width,s.height)]));
const parcels=new Set([...city.parcels.values()].flatMap(p=>[...p.cells]));
assert.ok(graph.pool.length>100);
for(const k of graph.pool){assert.ok(publicCells.has(k)&&!restricted.has(k)&&!parcels.has(k));assert.ok(!s.blocked(k%s.width,Math.floor(k/s.width))&&!s.objects.has(k)&&!s.portals.has(k)&&!s.doors.has(k));}
const a=createCityBackground(city),baseline=createCityBackground(city);
assert.equal(a.length,24);assert.equal(new Set(a.map(n=>n.id)).size,24);assert.equal(new Set(a.map(n=>n.name)).size,24);assert.equal(new Set(a.map(n=>n.appearanceId)).size,24);assert.deepEqual(a,baseline);
assert.equal(createCityBackground(city,50).length,24);assert.equal(createCityBackground(null).length,0);
const k=n=>n.y*s.width+n.x;
const legal=()=>{assert.equal(new Set(a.map(k)).size,a.length);for(const n of a){assert.ok(graph.allowed(n.x,n.y));assert.equal(cityBackgroundAt(a,{map:n.map,floor:0},n.x,n.y)?.id,n.id);}};
legal();
let moved=0;const movedIds=new Set(),goalIds=new Set(),startAt=new Map(a.map(n=>[n.id,k(n)]));
let t=0;
for(let i=0;i<240;i++){
 const anchor=a[Math.floor(i/30)%a.length],p={map:s.id,floor:0,x:anchor.x,y:anchor.y};
 // Place simulated player at a free public cell near the group (never on a NPC).
 const taken=new Set(a.map(k)),free=graph.neighbors(k(anchor)).find(q=>!taken.has(q));if(free===undefined)continue;
 p.x=free%s.width;p.y=Math.floor(free/s.width);
 const before=new Map(a.map(n=>[n.id,{x:n.x,y:n.y}]));t+=220;stepCityBackground(city,a,p,{},t);
 let nstep=0;
 for(const n of a){const old=before.get(n.id),d=Math.abs(n.x-old.x)+Math.abs(n.y-old.y);assert.ok(d<=1,"no teleport");if(d){nstep++;movedIds.add(n.id);assert.ok(Math.abs(s.elevation[k(n)]-s.elevation[k(old)])<=1);assert.notEqual(k(n),free);}if(n.goal!==null)goalIds.add(n.id);}
 assert.ok(nstep<=CITY_NPC_RULES.stepsPerTick);moved+=nstep;legal();
}
assert.ok(moved>60&&movedIds.size>4&&goalIds.size>4,{moved,actors:movedIds.size,goals:goalIds.size});
const snap=exportCityBackground(city,a),restored=createCityBackground(city,24,snap);
assert.deepEqual(exportCityBackground(city,restored),snap);assert.deepEqual(restored.map(n=>n.name),baseline.map(n=>n.name));
assert.deepEqual(restored.map(n=>n.visualProfile),baseline.map(n=>n.visualProfile));
const legacyAppearance=structuredClone(snap);for(const n of legacyAppearance.actors)delete n.appearanceId;
assert.deepEqual(exportCityBackground(city,createCityBackground(city,24,legacyAppearance)),snap);
const corruptAppearance=structuredClone(snap);corruptAppearance.actors[0].appearanceId="city-bg-1.appearance.v1";assert.deepEqual(exportCityBackground(city,createCityBackground(city,24,corruptAppearance)),snap);
assert.ok(restored.every(n=>n.started===-1&&n.path.length===0));
const legacyNeeds=structuredClone(snap);for(const n of legacyNeeds.actors)delete n.vitals;
assert.deepEqual(exportCityBackground(city,createCityBackground(city,24,legacyNeeds)),snap);
const depleted=createCityBackground(city,24,snap),clock=createCityNeedsClock(),focus={active:true,player:{map:s.id,floor:0,x:depleted[0].x,y:depleted[0].y}};clock.sync(depleted,{day:1,hour:8,minute:0},focus);clock.sync(depleted,{day:2,hour:8,minute:0},focus);
const depletedSnapshot=exportCityBackground(city,depleted);assert.notDeepEqual(depletedSnapshot,snap);assert.deepEqual(exportCityBackground(city,createCityBackground(city,24,depletedSnapshot)),depletedSnapshot);
const healthy=createCityBackground(city,1),tired=createCityBackground(city,1);tired[0].vitals=cityNpcVitals(tired[0].id,{hydration:0});tired[0].needPace=cityNpcNeedPace(tired[0].vitals);const neighbor=graph.neighbors(k(healthy[0]))[0];for(const group of [healthy,tired]){group[0].path=[neighbor];group[0].goal=neighbor;}const focusPlayer={map:s.id,floor:0,x:healthy[0].x,y:healthy[0].y};assert.equal(stepCityBackground(city,healthy,focusPlayer,{},0),true);assert.equal(stepCityBackground(city,tired,focusPlayer,{},0),true);assert.equal(k(healthy[0]),k(tired[0]));assert.ok(tired[0].duration>healthy[0].duration&&tired[0].nextMove>healthy[0].nextMove);
const player={...city.spawn},payload=serializeGame({player,clock:{day:1,hour:8,minute:0},camera:{x:player.x,y:player.y,zoom:1},inventory:[],objects:{},cityBackgroundState:depletedSnapshot});
assert.equal(payload.schema,10);assert.deepEqual(loadGame(JSON.stringify(payload)).cityBackgroundState,depletedSnapshot);
const corrupt=structuredClone(snap);corrupt.actors[0].x=-1;corrupt.actors[1].x=corrupt.actors[2].x;corrupt.actors[1].y=corrupt.actors[2].y;
const repaired=createCityBackground(city,24,corrupt,{map:s.id,...city.spawn});assert.equal(repaired.length,24);assert.equal(new Set(repaired.map(k)).size,24);assert.ok(repaired.every(n=>graph.allowed(n.x,n.y)));
assert.deepEqual(createCityBackground(city,24,{...snap,mapRevision:999}),baseline);
const off=structuredClone(a);assert.equal(stepCityBackground(city,a,{map:"elsewhere",x:0,y:0,floor:0},{},t+1000),false);assert.deepEqual(a,off);
assert.ok(cityBackgroundSummary(city,a,{...a[0],floor:0}).local>0);
console.log("City NPC R1 PASS",JSON.stringify({publicCells:graph.pool.length,actors:a.length,moved,movedActors:movedIds.size,goalActors:goalIds.size,revision:city.manifest.mapRevision}));
