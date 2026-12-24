import {readFile,access} from "node:fs/promises";
import assert from "node:assert/strict";
import {ITEMS,CATEGORIES,SLOTS} from "../assets/catalogs/items/item-catalog.js";
import {QUESTS} from "../story/chapter-city.js";
import {validateQuestCatalog} from "../systems/quests.js";
import {loadBrzezinaDev} from "../engine/mfs/brzezina-dev.js";
import {loadOldMill} from "../engine/mfs/old-mill.js";
import {loadCityR2} from "../engine/city-runtime.js";
import {followThroughDoor} from "../engine/campaign-polish.js";
const fetcher=async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))});
assert.ok(validateQuestCatalog(QUESTS));
assert.equal(new Set(QUESTS.map(q=>q.id)).size,QUESTS.length);
for(const [id,item] of Object.entries(ITEMS)){
 assert.equal(item.id,id);assert.ok(item.name.trim()&&Object.hasOwn(CATEGORIES,item.category),id);
 assert.ok(item.weightKg>=0&&item.baseValue>=0,id);
 for(const slot of item.slots)assert.ok(Object.hasOwn(SLOTS,slot),id+" "+slot);
 if(item.icon)await access(item.icon);
}
console.log("PASS catalog",Object.keys(ITEMS).length,"items",QUESTS.length,"quests");
for(const load of [loadBrzezinaDev,loadOldMill,loadCityR2]){
 const data=await load("maps/",fetcher),b=data.bundle??data;
 let lanes=0,placements=0;const issues=[];
 for(const scene of b.scenes.values())for(const [tile,dest] of scene.portals){
  lanes++;
  const next=b.scenes.get(dest.map),label=scene.id+"#"+tile+" → "+dest.map;
  assert.ok(next,label);
  assert.ok(dest.x>=0&&dest.y>=0&&dest.x<next.width&&dest.y<next.height&&!next.blocked(dest.x,dest.y),label);
  assert.ok([...next.portals.values()].some(p=>p.map===scene.id),label);
  const old={map:scene.id,floor:0},actors={},s={player:dest,encounter:{actors}};
  for(const id of ["one","two"]){
   const actor=actors[id]={...old,id,vitals:{hp:1},order:"follow"};
   if(!followThroughDoor(s,actor,old,dest,next)){issues.push(label);break;}
   placements++;
  }
  assert.equal(new Set([dest,...Object.values(actors)].map(p=>[p.map,p.x,p.y].join())).size,3,label);
 }
 console.log(b.spawn.map,b.scenes.size,"scenes",lanes,"portal cells",placements,"placements");
 assert.deepEqual(issues,[]);
}
