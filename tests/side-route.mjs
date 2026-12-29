import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadAgesDev} from "../engine/mfs/ages-dev-r050004.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {SIDE_ROUTE_MAPS,SIDE_ROUTE_KEYS,buildSideRouteLinks,sideRouteGate,sideRouteExit,planSideRouteTravel} from "../engine/side-route.js";
import {ensureFauna,hitFauna} from "../systems/fauna.js?v=1.2.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {planSideResources} from "../engine/side-resources.js";
import {gatherResource,resourceAt} from "../systems/world-items.js";
const base=new URL("../maps/",import.meta.url).href,fetcher=async u=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(u),"utf8"))});
const inputs=await Promise.all(SIDE_ROUTE_MAPS.slice(0,2).map(id=>loadAgesDev(base,fetcher,id)));
for(const input of inputs)registerMfs(input.bundle);
const [forest,tower]=inputs.map(i=>i.bundle.scenes.get(i.bundle.manifest.mapId));
const links=buildSideRouteLinks(forest,tower),east=links.get(forest.id),west=links.get(tower.id);
assert.deepEqual(east.dest,{map:tower.id,floor:0,x:1,y:25});assert.deepEqual(west.dest,{map:forest.id,floor:0,x:126,y:63});
assert.equal(SIDE_ROUTE_KEYS.save,"kingdoms-side-route-v1");
const p={map:forest.id,floor:0,x:127,y:63,vitals:{hp:100,energy:100}};
const state={player:p,clock:{day:1,hour:8,minute:0},inventory:[],equipment:{},objects:{},doors:{},exploration:{},encounter:{members:["follower","held","gone"],actors:{
 follower:{id:"follower",map:forest.id,floor:0,x:126,y:63,vitals:{hp:100}},
 held:{id:"held",map:forest.id,floor:0,x:125,y:63,vitals:{hp:100},order:"hold"},
 gone:{id:"gone",map:forest.id,floor:0,x:124,y:63,vitals:{hp:100},departed:true}
}}};
assert.equal(sideRouteGate(links,p),east);assert.equal(sideRouteExit(links,p,1,0),east);
for(const [dx,dy] of [[1,1],[0,1],[-1,0]])assert.equal(sideRouteExit(links,p,dx,dy),null);
assert.equal(sideRouteGate(links,{...p,y:62}),null);
const original=ensureFauna(state,forest),animal=original.actors[0];hitFauna(animal,animal.hp,state);assert.equal(animal.hp,0);
const ntl=JSON.parse(await readFile(new URL("../assets/catalogs/nature/NTL_1.0.json",import.meta.url),"utf8")),plan=planSideResources(inputs[0],ntl),node=plan.instances[0],pos={map:forest.id,floor:0,x:node.x,y:node.y},art={plan,images:new Map([...plan.needed].map(path=>[path,{}]))};
Object.assign(p,pos);assert.ok(gatherResource(state,pos,art).ok);Object.assign(p,{x:127,y:63});
const prior=JSON.stringify(state);
assert.equal(planSideRouteTravel(state,east,tower,[{...east.dest,hp:1}]),null);assert.equal(JSON.stringify(state),prior);
assert.equal(planSideRouteTravel({...state,paused:true},east,tower),null);assert.equal(planSideRouteTravel({...state,encounter:{...state.encounter,active:true}},east,tower),null);
const travel=link=>{const dest=link.dest.map===forest.id?forest:tower,plan=planSideRouteTravel(state,link,dest);assert.ok(plan);assert.equal(plan.arrivals.length,1);state.objects=plan.objects;Object.assign(p,plan.dest);for(const a of plan.arrivals)Object.assign(state.encounter.actors[a.id],a);};
travel(east);assert.equal(p.map,tower.id);assert.equal(state.encounter.actors.follower.map,tower.id);assert.equal(state.encounter.actors.held.map,forest.id);
const enemies=ensureFauna(state,tower).actors,enemy=enemies[0];hitFauna(enemy,enemy.hp,state);assert.equal(enemy.hp,0);Object.assign(p,{x:0,y:25});travel(west);
assert.equal(ensureFauna(state,forest).actors.find(a=>a.id===animal.id).hp,0);assert.equal(resourceAt(state,pos,art),null);assert.ok(state.inventory.length);
const restored=loadGame(JSON.stringify(serializeGame(state)));assert.ok(restored);assert.equal(restored.player.map,forest.id);assert.equal(ensureFauna(restored,forest).actors.find(a=>a.id===animal.id).hp,0);assert.equal(resourceAt(restored,pos,art),null);Object.assign(restored.player,east.dest);assert.equal(ensureFauna(restored,tower).actors.find(a=>a.id===enemy.id).hp,0);
console.log("PASS reciprocal AGES gates, atomic party placement, fauna, resources and single-slot persistence");
