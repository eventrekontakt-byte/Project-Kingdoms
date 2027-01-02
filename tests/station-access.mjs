import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {stationAccess,setStationActors} from "../systems/station-access.js?v=1.0.0";
import {takeSeat,standUp,activeSeat} from "../systems/seating.js?v=1.0.1";
import {equipmentAccess} from "../systems/brzezina-equipment.js?v=1.0.1";
import {useObjectResult} from "../systems/interactions.js";
import {playerSeatBlocks} from "../engine/npc-day.js";
const map="brzezina_001.test.rrs",obj=(id,type,x,y,w,action)=>({id:map+"."+id,type,name:id,kind:action==="sit"?"sit":"inspect",owner:"publiczny",geometry:{type:"rect",x,y,w,h:1},stations:Array.from({length:w},(_,i)=>({id:id+"."+i,action,capacity:1,approach:{x:x+i,y:y+1}}))});
const bench=obj("bench","bench",2,2,2,"sit"),bed=obj("bed","bed_single",2,5,1,"sleep"),objects=new Map(),records=new Map([[bench.id,bench],[bed.id,bed]]);
for(const o of records.values())for(let x=o.geometry.x;x<o.geometry.x+o.geometry.w;x++)objects.set(o.geometry.y*8+x,o);
const scene={id:map,width:8,height:8,records,objects,portals:new Map(),doors:new Map(),blocked:(x,y)=>objects.has(y*8+x)};
registerMfs({scenes:new Map([[map,scene]])});
const p={map,floor:0,x:2,y:3},state={player:p,objects:{},doors:{},encounter:{actors:{}}},actors=[];
setStationActors(state,()=>actors);
assert.equal(stationAccess(state,bench,"sit").status,"free");
const pose={map,objectId:bench.id,stationId:"bench.0",clip:"sit",x:2.5,y:2.5},a={id:"npc",map,x:6,y:6,phase:"rest",seatFurniture:pose,seat:{map,x:2,y:3}};
actors.push(a);const before=JSON.stringify(state);assert.equal(stationAccess(state,bench,"sit").status,"reserved");assert.equal(takeSeat(state,bench).ok,false);assert.equal(useObjectResult(state,bench,"sit").ok,false);assert.equal(JSON.stringify(state),before);
p.x=3;assert.equal(stationAccess(state,bench,"sit").status,"free");assert.ok(takeSeat(state,bench).ok);const seat=activeSeat(state);assert.equal(seat.stationId,"bench.1");assert.equal(playerSeatBlocks(a,"rest",seat),false);assert.equal(playerSeatBlocks({...a,seatFurniture:{...pose,stationId:"bench.1",x:3.5}},"rest",seat),true);standUp(state);
p.x=2;a.waiting=true;assert.equal(stationAccess(state,bench,"sit").status,"free");a.waiting=false;a.furniturePose={...pose,stationId:"other-approach"};assert.equal(stationAccess(state,bench,"sit").status,"occupied");
a.furniturePose=null;a.phase="work";a.job={map,x:2,y:3};assert.equal(stationAccess(state,bench,"sit").status,"reserved");a.phase="errand";assert.equal(stationAccess(state,bench,"sit").status,"free");
p.y=6;a.phase="sleep";a.bed={map,x:2,y:6};a.bedFurniture={map,objectId:bed.id,clip:"sleep"};assert.equal(equipmentAccess(state,bed,"sleep").ok,false);a.departed=true;assert.ok(equipmentAccess(state,bed,"sleep").ok);
scene.portals.set(6*8+2,{});assert.equal(stationAccess(state,bed,"sleep").ok,false);scene.portals.clear();
scene.doors.set(6*8+2,{id:"door",initial:"closed"});assert.equal(stationAccess(state,bed,"sleep").ok,false);state.doors.door="open";assert.ok(stationAccess(state,bed,"sleep").ok);
state.paused=true;assert.equal(stationAccess(state,bed,"sleep").ok,false);state.paused=false;
state.encounter.actors.ally={id:"ally",map,x:2,y:6,vitals:{hp:10}};assert.equal(stationAccess(state,bed,"sleep").status,"occupied");state.encounter.actors.ally.vitals.hp=0;assert.ok(stationAccess(state,bed,"sleep").ok);
console.log("PASS RRS access: real station, reserved vs occupied, capacity, releasing, alternate approach, player-seat guard, portals, doors, pause, party and dead actors");
// Access must be rechecked even after taking a seat.
p.x=3;p.y=3;assert.ok(takeSeat(state,bench).ok);
state.paused=true;assert.ok(activeSeat(state));state.paused=false;
bench.owner="npc";assert.equal(activeSeat(state),null);bench.owner="publiczny";assert.ok(activeSeat(state));
scene.doors.set(3*8+3,{id:"seat-door",initial:"closed"});assert.equal(activeSeat(state),null);scene.doors.clear();
assert.ok(activeSeat(state));const stations=bench.stations;bench.stations=[];assert.equal(activeSeat(state),null);bench.stations=stations;standUp(state);
console.log("PASS active seat: pause preserves, lost access and removed station invalidate");

// Residents keep the single assigned bed when outside the rendered map, and
// delivery couriers reserve their actual approach only while heading there.
p.x=2;p.y=6;
const migrant={id:"migrant",map:"road",x:1,y:1,phase:"work",home:{id:map,bed:bed.id},settlement:{complete:false},vitals:{hp:100}};
actors.push(migrant);
assert.equal(stationAccess(state,bed,"sleep").status,"reserved");
migrant.waiting=true;assert.equal(stationAccess(state,bed,"sleep").status,"reserved");
migrant.vitals.hp=0;assert.equal(stationAccess(state,bed,"sleep").status,"free");
migrant.vitals.hp=100;migrant.waiting=false;migrant.phase="errand";migrant.errand={map,x:2,y:3};
p.y=3;assert.equal(stationAccess(state,bench,"sit").status,"reserved");
migrant.waiting=true;assert.equal(stationAccess(state,bench,"sit").status,"free");
migrant.waiting=false;migrant.map=map;migrant.x=2;migrant.y=3;assert.equal(stationAccess(state,bench,"sit").status,"occupied");
console.log("PASS migrant permanent bed and delivery approach claims; release on death/wait");
migrant.phase="supply";migrant.supplyTarget={map,x:3,y:3};p.x=3;
assert.equal(stationAccess(state,bench,"sit").status,"reserved");
migrant.waiting=true;assert.equal(stationAccess(state,bench,"sit").status,"free");
console.log("PASS supply route reserves its actual destination, not unrelated work target");

// A signed room reservation is shared before the migrant physically moves.
// Scene IDs keep equal coordinates on different floors independent.
import {stationClaimFor} from "../systems/station-access.js?v=1.0.0";
migrant.waiting=false;migrant.vitals.hp=0;p.x=2;p.y=6;
const future={id:"future",map:"city_001",x:2,y:6,migrationAgreement:{home:map,bed:bed.id,signed:0,expires:100},vitals:{hp:100}};
actors.push(future);state.clock={day:1,hour:1,minute:0};
assert.equal(stationAccess(state,bed,"sleep").status,"reserved");
assert.equal(stationClaimFor([future],scene,bed,bed.stations[0],{exclude:future,minute:60}).status,"free");
const upper={...scene,id:map+".f1"},upperBed={...bed,id:upper.id+".bed"};
assert.equal(stationClaimFor([future],upper,upperBed,bed.stations[0],{minute:60}).status,"free");
state.clock={day:1,hour:1,minute:40};assert.equal(stationAccess(state,bed,"sleep").status,"free");
const worker={id:"worker",map:"other",x:1,y:1,work:{phase:"enter",target:{map,x:2,y:6},resourceKeys:["approach:2,6"]},vitals:{hp:100}};
assert.equal(stationClaimFor([worker],scene,bed,bed.stations[0]).status,"reserved");
worker.work.phase="exit";assert.equal(stationClaimFor([worker],scene,bed,bed.stations[0]).status,"free");
worker.map=map;worker.x=2;worker.y=6;assert.equal(stationClaimFor([worker],scene,bed,bed.stations[0]).status,"occupied");
worker.vitals.hp=0;assert.equal(stationClaimFor([worker],scene,bed,bed.stations[0]).status,"free");
console.log("PASS common claims: signed lodging, expiry, scene/floor, self exclusion, exiting worker and physical occupancy");
