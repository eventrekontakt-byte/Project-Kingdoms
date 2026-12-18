import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,advanceCityBackgroundRoutines,exportCityBackground} from "../engine/city-runtime.js";
import {cityRoutineIndex,beginCityRoutine} from "../engine/city-npc-routine.js?v=1.0.0";
import {socialView,meetNeighbors} from "../engine/city-social.js?v=1.0.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {serializeGame,loadGame} from "../save/storage.js";
import {createCityNeedsClock} from "../engine/city-npc-needs.js?v=1.0.0";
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
const step=(group,time=clock)=>stepCityBackground(city,group,player,{},5000,time);
const save=group=>JSON.parse(JSON.stringify(exportCityBackground(city,group)));
const load=raw=>createCityBackground(city,2,raw,player,clock);
const group=fixture();step(group);
assert.ok(group[0].talk);assert.equal(group[0].talk,group[1].talk);
assert.match(socialView(group[0],group),/Miło cię poznać/);
const initial=save(group);
step(group);advanceCityBackgroundRoutines(city,group,0,clock);
assert.deepEqual(save(group),initial);
advanceCityBackgroundRoutines(city,group,2,clock);
const payload=serializeGame({player:{...city.spawn},clock,camera:{...player,zoom:1},inventory:[],objects:{},cityBackgroundState:save(group)});
const resumed=load(loadGame(JSON.stringify(payload)).cityBackgroundState);
assert.equal(resumed[0].talk.remaining,1);
assert.deepEqual(save(resumed),save(group));
advanceCityBackgroundRoutines(city,resumed,1,clock);
advanceCityBackgroundRoutines(city,resumed,10,clock);
for(const n of resumed){assert.equal(n.talk,null);assert.equal(n.contacts[0].count,1);}
const again=load(save(resumed));
assert.deepEqual(save(again),save(resumed));
assert.equal(meetNeighbors(g,again,{...clock,hour:13,minute:59},10000,()=>true),false);
step(again,{...clock,hour:14});
assert.match(socialView(again[1],again),/Pamiętasz/);
advanceCityBackgroundRoutines(city,again,3,{...clock,hour:14,minute:3});
assert.equal(save(again).social.meetings[0].count,2);
const interrupted=load(initial);interrupted[1].vitals.hydration=20;
advanceCityBackgroundRoutines(city,interrupted,3,clock);
assert.deepEqual(save(interrupted).social,{talks:[],meetings:[]});
const legacy=structuredClone(initial);delete legacy.social;
assert.deepEqual(save(load(legacy)).social,{talks:[],meetings:[]});
for(const patch of [{remaining:999},{second:"city-bg-0"},{first:"unknown"}]){
 const bad=structuredClone(initial);Object.assign(bad.social.talks[0],patch);
 assert.equal(load(bad)[0].talk,null);
}
for(const st of stations){
 const a=fixture();Object.assign(a[0],point(st.cell));Object.assign(a[1],point(g.neighbors(st.cell)[0]));
 assert.equal(meetNeighbors(g,a,clock,0,()=>true),false);
}
const busy=fixture();beginCityRoutine(busy[0],stations[0]);
assert.equal(meetNeighbors(g,busy,clock,0,()=>true),false);
const night=fixture();step(night,{...clock,hour:23});assert.equal(night[0].talk,null);
const crowd=createCityBackground(city,24),center={map:s.id,floor:0,x:95,y:95};
const timer=createCityNeedsClock();
for(let i=0;i<1200;i++){
 const time={day:1,hour:8+Math.floor(i/300),minute:Math.floor(i/5)%60};
 const elapsed=timer.sync(crowd,time,{active:true,player:center});
 if(elapsed)advanceCityBackgroundRoutines(city,crowd,elapsed,time);
 stepCityBackground(city,crowd,center,{},i*220,time);
 assert.equal(new Set(crowd.map(n=>n.y*s.width+n.x)).size,24);
 for(const n of crowd)if(n.talk){assert.ok(!n.routine);assert.equal(crowd.filter(j=>j.talk===n.talk).length,2);}
}
const meetings=save(crowd).social.meetings.reduce((n,m)=>n+m.count,0);
assert.ok(meetings>0);
console.log("R6 PASS: introductions, recognition, cooldown, needs, reload, stations, 1200 ticks, natural meetings:",meetings);
