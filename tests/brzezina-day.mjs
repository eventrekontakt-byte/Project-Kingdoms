import {readFile} from "node:fs/promises";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
const {bundle,data}=await loadBrzezinaDev("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));

import assert from "node:assert/strict";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {village,villageState,populate,walk,choices,act} from "../engine/brzezina-life.js";
import {whereabouts,threshold} from "../engine/brzezina-day.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.4";
registerMfs(bundle);
const clock=t=>({day:1+Math.floor(t/1440),hour:Math.floor(t/60)%24,minute:t%60});
const key=a=>[a.map,a.x,a.y].join(":");
const p={...bundle.spawn,floor:0};
p.vitals=normalizeVitals({},p);
const q=villageState(),v=populate(bundle,q,p,clock(0));
// World/estate/DEV portals may refer to a separately registered scene.
const street=bundle.scenes.get(village),outer={...bundle,scenes:new Map(bundle.scenes)};
const portals=new Map(street.portals),externalCell=street.tiles.findIndex((t,k)=>t==="road"&&!portals.has(k)&&!street.doors.has(k)&&!street.objects.has(k));
assert.ok(externalCell>=0);portals.set(externalCell,{map:"external-test",x:1,y:1});outer.scenes.set(village,{...street,portals});
const externalRuntime=populate(outer,villageState(),p,clock(0));assert.equal(externalRuntime.day.residents.length,19);
const list=v.day.residents;
assert.equal(list.length,19);
assert.equal(new Set(list.map(a=>key(a.bed))).size,19);
assert.ok(list.every(a=>a.sleeping&&!choices(a,q).actions.length));
// Every resident has a physical bed and a unique seat, including benches,
// stools and rocking chairs. Logical positions stay on walkable approaches.
const seatIds=new Set(),bedIds=new Set();
for(const a of list){
 const bed=bundle.scenes.get(a.bed.map).records.get(a.furniturePose.objectId),g=bed.geometry;
 assert.equal(bed.type,"bed_single");assert.equal(a.furniturePose.clip,"sleep");
 assert.equal(a.furniturePose.x,g.x+g.w/2);assert.equal(a.furniturePose.y,g.y+g.h/2);
 assert.ok(a.furniturePose.depth>g.y+g.h);assert.ok(!bedIds.has(bed.id));bedIds.add(bed.id);
 assert.ok(a.seatFurniture,"no furniture for "+a.id);
 const seat=a.seatFurniture,object=bundle.scenes.get(seat.map).records.get(seat.objectId),r=object.geometry;
 assert.ok(seat.x>r.x&&seat.x<r.x+r.w&&seat.y>r.y&&seat.y<r.y+r.h);
 assert.ok(seat.depth>r.y+r.h);assert.ok(!seatIds.has(key(seat)));seatIds.add(key(seat));
 assert.notEqual(key(a.breakSpot),key(a.job),a.id+" lunch at work");
 assert.equal(a.breakSpot.map,a.bed.map);
}
const lunchTravel=new Set(),lunchArrival=new Set(),restSeats=new Set();
const activities=new Map(list.map(a=>[a.id,new Set()]));
let transitions=0;
const interval=Number(process.argv[2]||220);
assert.ok([220,250].includes(interval));
for(let i=0;i*interval<1440000;i++){
 const c=clock(Math.floor(i*interval/1000)),before=list.map(({map,x,y})=>({map,x,y}));
 walk(v,q,p,c,i*interval,null);
 assert.equal(new Set([key(p),...v.actors.map(key)]).size,v.actors.length+1);
 list.forEach((a,j)=>{
  const old=before[j],scene=bundle.scenes.get(a.map),k=a.y*scene.width+a.x;
  assert.ok(!scene.blocked(a.x,a.y)&&!scene.portals.has(k)&&!scene.doors.has(k));
  assert.equal(key(q.routines[a.id]),key(a));
  if(old.map===a.map){
   const dx=Math.abs(a.x-old.x),dy=Math.abs(a.y-old.y);
   assert.ok(Math.max(dx,dy)<=1);
   if(dx&&dy){
    assert.ok(!scene.blocked(old.x,a.y)&&!scene.blocked(a.x,old.y),"diagonal shoulders "+a.id);
    assert.ok(!scene.portals.has(old.y*scene.width+a.x)&&!scene.portals.has(a.y*scene.width+old.x));
   }
  }else{
   const gate=threshold(v,old.map,a.map),src=bundle.scenes.get(old.map);
   assert.equal(Math.max(Math.abs(gate.x-old.x),Math.abs(gate.y-old.y)),1);
   assert.equal(key(src.portals.get(gate.y*src.width+gate.x)),key(a));transitions++;
  }
  if(a.phase==="lunch"&&a.activity.startsWith("w drodze"))lunchTravel.add(a.id);
  if(a.phase==="lunch"&&a.activity==="obiad"){
   assert.equal(key(a),key(a.breakSpot));assert.ok(a.arrived);
   if(a.mealFurniture)assert.deepEqual(a.furniturePose,a.mealFurniture);
   lunchArrival.add(a.id);
  }
  if(a.phase==="rest"&&a.activity==="odpoczynek"){
   assert.deepEqual(a.furniturePose,a.seatFurniture);restSeats.add(a.id);
  }
  if(a.furniturePose)assert.ok(a.arrived&&!a.waiting);
  activities.get(a.id).add(a.activity);
 });
 if([420,546,1091,1380].some(m=>i===Math.ceil(m*1000/interval))){
  const state={brzezina:q,player:p,clock:c,inventory:[],equipment:{},camera:{zoom:1}};
  const loaded=loadGame(JSON.stringify(serializeGame(state)));
  const copy=populate(bundle,villageState(loaded.brzezina),loaded.player,c);
  assert.deepEqual(copy.day.residents.map(key),list.map(key));
 }
}
for(const a of list){
 for(const status of ["sen","śniadanie","praca","obiad","odpoczynek","kolacja"])
  assert.ok(activities.get(a.id).has(status),a.id+" missing "+status);
 if(a.errand)assert.ok([...activities.get(a.id)].some(s=>s.startsWith(a.errandKind==="delivery"?"dostawa":a.errandKind==="purchase"?"zakup zapasów":"zaopatrzenie")),a.id+" missing real errand");
 assert.equal(key(a),key(a.bed),a.id);
}
assert.ok(transitions>50);
assert.equal(lunchTravel.size,19);assert.equal(lunchArrival.size,19);assert.equal(restSeats.size,19);
console.log("PASS 19 occupied beds, 19 distinct seats, 19 physical lunch journeys and arrivals");
console.log("PASS full day · 19 residents, ",Math.ceil(1440000/interval),"ticks,",transitions,"portal crossings, 4 reloads");
const lena=list[0],entry=v.day.entries.get(lena.map),locked={[entry.door]:"closed"};
assert.ok(whereabouts(v,lena).includes("Dom przy starym trakcie"));
for(let i=0;i<200;i++)walk(v,q,p,clock(1920),1500000+i*500,null,[],locked);
assert.equal(lena.map,lena.bed.map);assert.ok(lena.waiting);
const before=key(lena);
for(let i=0;i<50;i++)walk(v,q,p,clock(1920),1600000+i*500,lena.id);
assert.equal(key(lena),before);
for(let i=0;i<200;i++)walk(v,q,p,clock(1920),1700000+i*500,null);
assert.equal(key(lena),key(lena.job));
const morning=clock(390),q2=villageState(),v2=populate(bundle,q2,p,morning),a=v2.day.residents[0];
assert.notEqual(a.map,village);
const player={...p,x:a.x-1,y:a.y},state={player,brzezina:q2};
act(state,v2,a,"start");assert.equal(q2.stage,0);
player.map=a.map;act(state,v2,a,"start");assert.equal(q2.stage,1);
console.log("PASS doors, conversation focus, resumed route, indoor and cross-map action checks");
