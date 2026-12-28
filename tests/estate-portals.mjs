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
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {transitionAt,doorAt,blocked} from "../engine/world.js?v=0.3.29";
import {findRoute} from "../engine/pathfinding.js";
import {followThroughDoor} from "../engine/campaign-polish.js";
import {nearbyBrzezinaDoors,useBrzezinaDoor} from "../systems/brzezina-doors.js?v=1.0.0";
import {plans,roomLayout,estateMap} from "../engine/estate.js?v=1.0.0";
const staticDoors=[...s.doors],staticPortals=[...s.portals];
let count=0,skipped=0;
const seen=new Set(),props={owner:"gracz",name:"Test",wood:0,plank:0,logs:0,boards:0};
state.doors={};
for(const plot of m.plots.values())for(let type=0;type<plans.length;type++)for(let side=0;side<4;side++){
 const layout=m.suggest(plot,type,side);
 if(!layout){skipped++;continue;}
 count++;seen.add(plot.id);
 const b={...layout,roof:0,stage:3},id=plot.id,d=shape(b),records={[id]:{...props,building:b}};
 const rev=s.geometryRevision||0;m.sync(records);assert.ok(s.geometryRevision>rev);state.buildingEdits.estatesV1=records;
 const ext={map:s.id,floor:0,x:d.entryX,y:d.entryY};
 const door=doorAt(s.id,0,d.x,d.y),dest=transitionAt(s.id,0,d.x,d.y);
 assert.equal(door.owner,"gracz");assert.equal(dest.map,estateMap(id));
 assert.ok(!blocked(dest.map,0,dest.x,dest.y)&&!blocked(ext.map,0,ext.x,ext.y));
 const sc=mfsScene(dest.map),[k]=sc.doors.keys(),x=k%sc.width,y=Math.floor(k/sc.width);
 assert.deepEqual(transitionAt(sc.id,0,x,y),ext);
 assert.equal(Math.abs(x-dest.x)+Math.abs(y-dest.y),1);
 const follower={...ext,id:"jason",vitals:{hp:30}};
 for(const [from,to,tx,ty] of [[ext,dest,d.x,d.y],[dest,ext,x,y]]){
  Object.assign(state.player,from);
  assert.equal(nearbyBrzezinaDoors(state)[0].id,door.id);
  const route=()=>findRoute(from,{x:tx,y:ty},state.doors,{}, {localOnly:true}).path;
  assert.equal(route().length,1);
  assert.ok(useBrzezinaDoor(state,door.id,"close").ok);
  assert.ok(useBrzezinaDoor(state,door.id,"lock").ok);
  assert.ok(!route().some(q=>q.x===tx&&q.y===ty));
  assert.ok(!useBrzezinaDoor(state,door.id,"open").ok);
  assert.ok(useBrzezinaDoor(state,door.id,"unlock").ok);
  assert.ok(useBrzezinaDoor(state,door.id,"open").ok);
  assert.ok(followThroughDoor({player:to,encounter:{actors:{}}},follower,from,to,mfsScene(to.map),[]));
  assert.notDeepEqual([follower.x,follower.y],[to.x,to.y]);assert.equal(follower.map,to.map);
 }
 const invalid=structuredClone(records);invalid[id].building.side=8;assert.throws(()=>m.sync(invalid));
 assert.deepEqual(transitionAt(s.id,0,d.x,d.y),dest);
 const roomRev=sc.geometryRevision||0;m.sync({});assert.ok(sc.geometryRevision>roomRev);assert.equal(doorAt(s.id,0,d.x,d.y),null);
 assert.ok(blocked(dest.map,0,dest.x,dest.y));assert.equal(sc.portals.size,0);
}
assert.deepEqual([...s.doors],staticDoors);assert.deepEqual([...s.portals],staticPortals);
assert.equal(seen.size,20);
console.log("PASS",count,"legal layouts,",skipped,"without space,",seen.size,"plots, both directions, lock, follower, pathfinding, rollback, static portals preserved");
const district={};
for(const plot of m.plots.values()){
 const plan=[0,1,2,3].map(side=>m.suggest(plot,1,side)).find(Boolean);
 district[plot.id]={...props,building:{...plan,stage:3,roof:0}};
}
m.sync(district);
assert.equal(s.portals.size,staticPortals.length+20);
const ids=new Set();
for(const [id,r] of Object.entries(district)){
 const d=shape(r.building),target=transitionAt(s.id,0,d.x,d.y);
 assert.equal(target.map,estateMap(id));ids.add(target.map);
 const route=findRoute(bundle.spawn,{x:d.x,y:d.y},state.doors,{}, {localOnly:true});
 assert.equal(route.path.at(-1)?.x,d.x,id);assert.equal(route.path.at(-1)?.y,d.y,id);
}
assert.equal(ids.size,20);
m.sync({});m.sync(district);m.sync({});
assert.deepEqual([...s.portals],staticPortals);
console.log("PASS 20 buildings simultaneously, doors reachable from spawn, repeated map replacement");
