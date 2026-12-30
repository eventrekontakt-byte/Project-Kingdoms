import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {roadOptions,resolveDanger,journeyPath,measurePath,rollRoadEvent,rememberRoadEvent} from "../ui/journey.js";
import {projectRegional} from "../engine/atlas-projection.js";
import {definition} from "../systems/inventory.js";
const data=JSON.parse(await readFile(new URL("../maps/atlas-region-v1.json",import.meta.url)));
const near=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-6);
let count=0;
for(const a of data.locations)for(const b of data.locations){
 if(a===b)continue;
 const path=journeyPath(data,a.mapId,b.mapId),sample=measurePath(path.points);
 near(sample(0),projectRegional(data,a.x,a.y));near(sample(1),projectRegional(data,b.x,b.y));
 assert.ok(Number.isFinite(sample(.5).x));count++;
}
const out=journeyPath(data,"brzezina_001","old_mill_001"),back=journeyPath(data,"old_mill_001","brzezina_001");
assert.deepEqual(out.points,back.points.reverse());
assert.equal(rollRoadEvent(120,"water",()=>.99),null);
const titles=new Set(),dangers=new Map();
for(const kind of ["water","land","rock","forest"])for(const hour of [12,22])for(let i=0;i<100;i++){
 const values=[0,.5,i/100],e=rollRoadEvent(30,kind,()=>values.shift(),{hour,minute:0});
 assert.ok(e.at>.3&&e.at<.7&&e.cost+30>0);
 assert.ok(!e.terrain||e.terrain===kind);
 assert.ok(!e.when||e.when===(hour===12?"day":"night"));
 if(e.item)assert.ok(definition(e.item));
 titles.add(e.title);if(e.damage)dangers.set(e.id,e);
}
assert.equal(titles.size,30);
let recent=[];
for(let i=0;i<100;i++){
 const e=rollRoadEvent(45,"forest",()=>0,{hour:22,minute:0},recent);
 assert.ok(!recent.includes(e.id));
 recent=JSON.parse(JSON.stringify(rememberRoadEvent(recent,e.id)));
 assert.ok(recent.length<=4);
}
for(const [hour,period] of [[5,"day"],[19,"night"],[23,"night"]]){
 const periods=new Set();
 for(let i=0;i<100;i++){
  const values=[0,.5,i/100];
  const e=rollRoadEvent(120,"land",()=>values.shift(),{hour,minute:15});
  if(e.when)periods.add(e.when);
 }
 assert.deepEqual([...periods],[period]);
}
console.log("PASS",count,"directed atlas paths, mill, 30 encounters and road memory");
assert.equal(dangers.size,6);
const hero=value=>({vitals:{hp:30},heroProfile:{attributes:Object.fromEntries(["STR","DEX","INT","END","CHA","PER","WIL","LDR"].map(attr=>[attr,value]))}});
for(const event of dangers.values()){
 const low=hero(6),high=hero(16);
 for(const index of [0,1]){
  const option=roadOptions(low,event)[index];
  assert.ok(option.chance<roadOptions(high,event)[index].chance);
  const win=resolveDanger(high,event,index,()=>0);
  assert.equal(win.item,event.item);assert.equal(win.qty,event.qty);assert.equal(win.cost,5);
  const hurt=hero(10),loss=resolveDanger(hurt,event,index,()=>.9999);
  assert.equal(loss.item,undefined);assert.equal(hurt.vitals.hp,30-event.damage);assert.equal(loss.cost,15);
  hurt.vitals.hp=2;resolveDanger(hurt,event,index,()=>.9999);assert.equal(hurt.vitals.hp,1);
 }
 const snapshot=structuredClone(low);
 assert.equal(resolveDanger(low,event,2).cost,25);assert.deepEqual(low,snapshot);
}
console.log("PASS six threats, twelve attribute checks, safe detours and nonlethal damage");
