import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,stepCityBackground,advanceCityBackgroundRoutines,exportCityBackground} from "../engine/city-runtime.js";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.2.0";
import {socialView,meetNeighbors} from "../engine/city-social.js?v=1.4.0";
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
import {bond,offer} from "../engine/city-bonds.js?v=1.0.0";
import {greetResident} from "../engine/city-player.js?v=1.0.0";
import {askResident} from "../engine/city-dialogue.js?v=1.4.0";
const begin=pair=>assert.ok(meetNeighbors(g,pair,clock,0,()=>true));
const tick=(pair,t)=>advanceCityBackgroundRoutines(city,pair,t,{...clock,minute:t});
const snapshot=pair=>exportCityBackground(city,pair);
const need=()=>{
 const pair=fixture(),[a,b]=pair;
 a.vitals.satiety=30;a.home.food=0;
 Object.assign(b.personality,{altruism:95,generosity:90});return pair;
};
const pair=need();begin(pair);
assert.match(socialView(pair[0],pair),/kawałek chleba/);
const mid=snapshot(pair);
const restored=createCityBackground(city,2,mid,player,clock);
assert.deepEqual(snapshot(restored),mid);
tick(restored,1);
const [a,b]=restored;
assert.deepEqual([a.home.food,b.home.food,a.vitals.satiety],[1,4,30]);
assert.deepEqual([a.contacts[0].trust,b.contacts[0].trust],[4,0]);
assert.match(socialView(a,restored),/Mira → Aldan/);
const saved=snapshot(restored),later={...clock,minute:2};
const payload=serializeGame({player:{...city.spawn},clock:later,camera:{...player,zoom:1},inventory:[],objects:{},cityBackgroundState:saved});
const again=createCityBackground(city,2,loadGame(JSON.stringify(payload)).cityBackgroundState,player,later);
tick(again,1);assert.deepEqual(snapshot(again),saved);
const state={player:{...player,vitals:{hp:30}},clock:later};
assert.ok(greetResident(state,a).ok);
const news=()=>askResident(state,a,restored,"news").message;
assert.match(news(),/zapasami/);assert.doesNotMatch(news(),/Mira/);
a.playerMemory.trust=10;assert.match(news(),/Mira/);
a.home.food=0;
assert.equal(offer(a,b,2100,"satiety"),null);
assert.equal(offer(a,b,2101,"satiety").from,b.id);
const tampered=structuredClone(saved);tampered.social.meetings[0].gift.minute=99999;
assert.ok(!createCityBackground(city,2,tampered,player,later)[0].contacts[0].gift);
for(const alter of [
 ([a,b])=>b.home.food=2,
 ([a,b])=>b.vitals.hydration=35,
 ([a,b])=>Object.assign(b.personality,{altruism:0,generosity:0}),
 ([a,b])=>Object.assign(b,{x:0,y:0})
]){
 const p=need();begin(p);alter(p);

 tick(p,1);assert.equal(p[0].home.food,0);
}
function known(liking){
 const people=fixture();
 for(const [i,n] of people.entries()){
  n.contacts=[{id:people[1-i].id,minute:10,count:4,liking,trust:16}];
  Object.assign(n.personality,{altruism:90,generosity:90,honesty:90,patience:90,opennessToTrust:80});
 }
 return people;
}
const friends=known(25);friends[0].home.water=1;
assert.equal(bond(...friends),"friend");
begin(friends);assert.match(socialView(friends[1],friends),/przyjaciół/);
tick(friends,3);
assert.deepEqual(friends.map(n=>n.home.water),[2,4]);
friends[0].contacts[0].trust=0;assert.equal(bond(...friends),"ordinary");
const enemies=known(-13);assert.equal(bond(...enemies),"conflict");
const tomorrow={...clock,day:2};
assert.ok(meetNeighbors(g,enemies,tomorrow,0,()=>true));
assert.match(socialView(enemies[0],enemies),/Trudna rozmowa/);
advanceCityBackgroundRoutines(city,enemies,3,{...tomorrow,minute:3});
assert.equal(bond(...enemies),"ordinary");
assert.deepEqual(enemies.map(n=>n.contacts[0].liking),[-8,-8]);
console.log("R15 PASS: mutual bonds, partial reconciliation, physical transfers, donor reserves, cooldown, privacy and persistence");
