import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,advanceCityBackgroundRoutines,exportCityBackground} from "../engine/city-runtime.js";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.1.0";
import {socialView,meetNeighbors} from "../engine/city-social.js?v=1.2.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
registerMfs(city);
const g=cityPublicNavigation(city),s=g.scene,stations=cityRoutineIndex(g).stations;
const open=k=>g.neighbors(k).length>=3&&!stations.some(st=>st.cell===k);
const left=g.pool.find(k=>open(k)&&g.neighbors(k).filter(open).length>=2);
const [right,third]=g.neighbors(left).filter(open);
const point=k=>({x:k%s.width,y:Math.floor(k/s.width)});
const player={map:s.id,floor:0,...point(third)},clock={day:1,hour:11,minute:0};
function fixture(){
 const group=createCityBackground(city,2);
 for(const [i,n] of group.entries()){
  Object.assign(n,point([left,right][i]));
  Object.assign(n.vitals,{satiety:90,hydration:90,rest:90});
 }
 return group;
}
import {relationshipView,personalityFor,reaction} from "../engine/city-relations.js";
const group=fixture(),[a,b]=group;
const all=createCityBackground(city,24);
assert.equal(new Set(all.map(n=>JSON.stringify(n.personality))).size,24);
for(const n of all){
 assert.equal(Object.keys(n.personality).length,10);
 assert.deepEqual(n.personality,personalityFor(n.id));
 assert.ok(Object.values(n.personality).every(x=>Number.isInteger(x)&&x>=0&&x<=100));
}
Object.assign(a.personality,{patience:25,dominance:0,altruism:100,openness:0,honesty:100});
Object.assign(b.personality,{patience:0,dominance:100,altruism:0,openness:68,opennessToTrust:100});
const meet=(actors,time)=>meetNeighbors(g,actors,time,8000,()=>true);
assert.ok(meet(group,clock));
advanceCityBackgroundRoutines(city,group,3,clock);
assert.ok(a.contacts[0].liking<=-10);
assert.ok(b.contacts[0].liking>0&&b.contacts[0].trust>0);
const snap=exportCityBackground(city,group);
const payload=serializeGame({player:{...city.spawn},clock,camera:{...player,zoom:1},inventory:[],objects:{},cityBackgroundState:snap});
const restore=data=>createCityBackground(city,2,data,player,clock);
const restored=restore(loadGame(JSON.stringify(payload)).cityBackgroundState);
assert.deepEqual(exportCityBackground(city,restored),snap);
assert.deepEqual(restored[0].contacts,a.contacts);
assert.deepEqual(restored[1].contacts,b.contacts);
assert.match(relationshipView(a,group),/niechęć/);
assert.doesNotMatch(relationshipView(a,group),/zaufanie [0-9]/);
assert.match(relationshipView(b,group,true),/zaufanie 4/);
assert.equal(meet(restored,{...clock,hour:15}),false);
const tomorrow={...clock,day:2};
assert.ok(meet(restored,tomorrow));
assert.match(socialView(restored[1],restored),/Nie mam dziś/);
restored[1].vitals.rest=10;
advanceCityBackgroundRoutines(city,restored,3,tomorrow);
assert.deepEqual(exportCityBackground(city,restored).social,snap.social);
const old=structuredClone(snap);
for(const n of old.actors)delete n.personality;
for(const r of old.social.meetings){delete r.firstToSecond;delete r.secondToFirst;}
for(const n of restore(old)){
 assert.deepEqual(n.personality,personalityFor(n.id));
 assert.deepEqual([n.contacts[0].liking,n.contacts[0].trust,n.contacts[0].count],[0,0,1]);
}
old.social.meetings[0].firstToSecond={liking:101,trust:-1};
old.actors[0].personality={patience:"99",loyalty:101};
assert.deepEqual(exportCityBackground(city,restore(old)),exportCityBackground(city,restore({...old,actors:snap.actors.map(({personality,...n})=>n)})));
assert.equal(restore(old)[0].contacts[0].trust,0);
const trio=createCityBackground(city,3);
for(const [i,n] of trio.entries()){
 Object.assign(n,point([left,right,third][i]));
 Object.assign(n.vitals,{satiety:95,hydration:95,rest:95});
}
for(const [i,liking] of [[1,1],[2,50]]){
 for(const [x,y] of [[0,i],[i,0]])trio[x].contacts.push({id:trio[y].id,count:5,minute:0,liking,trust:20});
}
assert.ok(meet(trio,clock));
assert.equal(trio[0].talk.second,trio[2].id);
assert.match(socialView(trio[2],trio),/zwierzyć/);
a.contacts[0].liking=-100;b.contacts[0].liking=100;b.contacts[0].trust=100;
assert.deepEqual(reaction(a,b),{liking:-100,trust:0});
assert.deepEqual(reaction(b,a),{liking:100,trust:100});
console.log("R7 PASS: 24 profiles, directional feelings, preference, avoidance, dialogue, save migration, bounds");
