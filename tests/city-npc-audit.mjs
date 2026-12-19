import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCityR2,cityPublicNavigation,createCityBackground,advanceCityBackgroundRoutines,stepCityBackground,exportCityBackground,CITY_NPC_RULES} from "../engine/city-runtime.js";
import {createCityNeedsClock} from "../engine/city-npc-needs.js?v=1.0.0";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.2.0";
import {RUMOR_RULES} from "../engine/city-rumors.js?v=1.0.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
const g=cityPublicNavigation(city),width=g.scene.width,at=n=>n.y*width+n.x;
const well=cityRoutineIndex(g).stations.find(s=>s.kind==="drink");
const days=process.argv.includes("--fortnight")?14:process.argv.includes("--week")?7:2;
const nearby=g.neighbors(well.cell)[0];
for(const [scenario,k] of [["well occupied",well.cell],["well free",nearby]]){
 const p={map:g.scene.id,floor:0,x:k%width,y:Math.floor(k/width)},timer=createCityNeedsClock();
 let actors=createCityBackground(city,24,null,p),steps=0,stops=0,snapshots=0,turns=0,dayOne=0,remoteMoves=0;
 const remote=n=>Math.abs(Math.floor(n.x/16)-Math.floor(p.x/16))>2||Math.abs(Math.floor(n.y/16)-Math.floor(p.y/16))>2;
 for(let i=0;i<days*1440;i++){
  const min=i+480,time={day:1+Math.floor(min/1440),hour:Math.floor(min/60)%24,minute:min%60};
  stops+=advanceCityBackgroundRoutines(city,actors,timer.sync(actors,time,{active:true,player:p}),time);
  for(let j=Math.ceil(i*1000/220);j<(i+1)*1000/220;j++){
   const prev=actors.map(n=>[at(n),remote(n)]),oldRumors=actors.map(n=>n.rumors.length);
   stepCityBackground(city,actors,p,{},j*220,time);turns++;
   let moved=0;const cells=new Set([k]),claims=new Set();
   for(const [idx,n] of actors.entries()){
    const pos=at(n);assert.ok(g.legal[pos]);if(!n.home.sleep){assert.ok(!cells.has(pos));cells.add(pos);}
    if(pos!==prev[idx][0]){assert.ok(g.neighbors(prev[idx][0]).includes(pos));moved++;if(prev[idx][1])remoteMoves++;}
    if(n.routine){assert(!claims.has(n.routine.stationId));claims.add(n.routine.stationId);if(k===well.cell)assert.notEqual(n.routine.stationId,well.id);}
    assert.ok(!(n.routine&&n.talk));if(n.talk)assert.equal(actors.filter(a=>a.talk===n.talk).length,2);
    assert.ok(n.rumors.length<=RUMOR_RULES.capacity&&n.rumors.every(r=>r.route.length<=RUMOR_RULES.maxHops));
    assert.equal(n.rumors.length,oldRumors[idx]);
    assert.ok(["satiety","hydration","rest"].every(v=>n.vitals[v]>=0&&n.vitals[v]<=100));
   }
   assert(moved<=CITY_NPC_RULES.stepsPerTick);steps+=moved;
  }
  if((i+1)%120===0){
   const s=exportCityBackground(city,actors),r=createCityBackground(city,24,JSON.parse(JSON.stringify(s)),p,time);
   assert.deepEqual(exportCityBackground(city,r),s);snapshots++;
   if(i+1===1440)dayOne=s.social.meetings.reduce((v,r)=>v+r.count,0);
  }
 }
 const s=exportCityBackground(city,actors),meetings=s.social.meetings.reduce((v,r)=>v+r.count,0);
 assert.ok(meetings>dayOne,"social activity must continue on day two");
 assert.ok(steps>0&&stops>0&&remoteMoves>0&&actors.some(n=>n.rumors.length));
 const result={scenario,nights:actors.map(n=>n.home.nights),turns,steps,remoteMoves,stops,meetings,snapshots,heard:actors.reduce((v,n)=>v+n.rumors.length,0),hungry:actors.filter(a=>a.vitals.satiety<=50).length,thirsty:actors.filter(a=>a.vitals.hydration<=50).length,tired:actors.filter(a=>a.vitals.rest<=50).length};
 if(days<=7){
  assert.deepEqual([result.hungry,result.thirsty,result.tired],[0,0,0]);
  assert.ok(actors.length===24&&actors.every(a=>a.home.nights===days));
 }else assert.ok(actors.every(a=>a.home.pantry===0&&a.home.food===0));
 console.log(days+" day audit PASS",JSON.stringify(result));
}
