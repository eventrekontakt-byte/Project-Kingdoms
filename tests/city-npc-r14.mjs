import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground,stepCityBackground} from "../engine/city-runtime.js";
import {career,depots,courier,deliver} from "../engine/city-trade.js?v=1.2.0";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.2.0";
import {greetResident} from "../engine/city-player.js?v=1.0.0";
import {askResident} from "../engine/city-dialogue.js?v=1.2.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
const g=cityPublicNavigation(city),points=depots(city,g),group=createCityBackground(city,24),b=group[3],other=group[9];
assert.equal(b.profession,other.profession);
assert.notEqual(career(b).score,career(other).score);
for(const n of [b,other]){
 n.home.nights=1;Object.assign(n.vitals,{hydration:85,satiety:90,rest:90});
}
assert.equal(courier(b,2,11,points),null);
assert.ok(courier(other,2,11,points));
const x=g.neighbors(b.y*g.scene.width+b.x)[0];
const state={clock:{day:2,hour:11,minute:0},player:{map:b.map,floor:0,x:x%g.scene.width,y:Math.floor(x/g.scene.width),vitals:{hp:30}}};
const work=()=>askResident(state,b,group,"work");
assert.equal(work().ok,false);assert.ok(greetResident(state,b).ok);
assert.match(work().message,/Piekę chleb.*poczekać/);
b.account.cash=23;
assert.ok(courier(b,2,8,points));
assert.doesNotMatch(work().message,/pieniędzmi|stopień/);
b.playerMemory.trust=10;
assert.match(work().message,/pieniędzmi.*uczeń/);
function complete(n,day){
 for(let stage=0;stage<2;stage++){
  const target=courier(n,day,12,points);assert.ok(target);
  assert.ok(deliver(n,day,12,points,target.cell,n.market));
 }
 assert.equal(courier(n,day,12,points),null);
}
complete(b,2);
assert.equal(b.account.practice,0,"ordinary courier jobs must not improve baking");
assert.match(work().message,/Zapłata/);
const m=b.market;const start=career(b).score;
for(let d=3;d<=5;d++){m.flour=100;m.loaves=0;complete(b,d);}
assert.equal(career(b).score,start+1);
const saved=exportCityBackground(city,group);
assert.deepEqual(exportCityBackground(city,createCityBackground(city,24,saved)),saved);
delete saved.actors[3].account.practice;
assert.equal(createCityBackground(city,24,saved)[3].account.practice,0);
saved.actors[3].account.practice=999;
assert.equal(createCityBackground(city,24,saved)[3].account.practice,b.account.jobs);
for(const [score,title] of [[40,"Czeladnik"],[60,"Specjalista"],[80,"Mistrz"],[100,"Arcymistrz"]]){
 b.account.jobs=b.account.practice=(score-start)*3;
 assert.equal(career(b).title,title);
}
m.flour=100;m.loaves=0;m.cash=5000;
complete(b,6);
assert.equal(m.loaves,48);assert.equal(m.cash,4980);
assert.equal(career(b).score,100);
// Crossing a bench approach on the way home, even after reloading.
const bench=cityRoutineIndex(g).stations.find(s=>s.kind==="rest");
const night={day:2,hour:22,minute:20},single=createCityBackground(city,1),[a]=single;
Object.assign(a,{x:bench.x,y:bench.y,returning:true});a.vitals.rest=30;
const nightSave=exportCityBackground(city,single);
const restored=createCityBackground(city,1,nightSave,null,night);
stepCityBackground(city,restored,{map:g.scene.id,floor:0,x:0,y:0},{},400,night);
assert.equal(restored[0].returning,true);assert.equal(restored[0].routine,null);
console.log("R14 PASS: personal choices, work dialogue, progression, payment, migration and night routing");
