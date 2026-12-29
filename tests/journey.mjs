import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {journeyPath,measurePath,rollRoadEvent} from "../ui/journey.js";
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
const titles=new Set();
for(const kind of ["water","land","rock"])for(let i=0;i<60;i++){
 const values=[0,i/60,.5],e=rollRoadEvent(30,kind,()=>values.shift());
 assert.ok(e.at>.3&&e.at<.7&&e.cost+30>0);
 if(e.item)assert.ok(definition(e.item));
 titles.add(e.title);
}
assert.equal(titles.size,6);
console.log("PASS",count,"directed atlas paths, mill, six encounters");
