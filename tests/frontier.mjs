import assert from "node:assert/strict";
import {ensureFauna,stepFauna,faunaActors} from "../systems/fauna.js?v=1.2.0";
import {huntAction} from "../systems/party-combat.js";
import {createExplorer,nightLevel} from "../systems/environment.js";
import {trophies} from "../systems/frontier.js?v=1.0.0";
import {definition,normalizeInventory} from "../systems/inventory.js?v=1.2.0";
import {normalizeVitals} from "../systems/vitals.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {useObject,nearbyObjects,containerItems} from "../systems/interactions.js";
const s={player:{map:"old_mill_001",floor:0,x:24,y:24,vitals:normalizeVitals({hp:80,energy:100})},inventory:normalizeInventory([{itemId:"sword"}]),equipment:{},objects:{},clock:{day:1,hour:11,minute:0}};
s.equipment.mainHand=s.inventory[0].uid;
const scene={id:s.player.map,width:48,height:48,objects:new Map(),portals:new Map(),records:new Map(),blocked:()=>false,tile:()=>"grass"};
registerMfs({scenes:new Map([[scene.id,scene]])});
const wolf=ensureFauna(s,scene).actors.find(a=>a.species==="wolf");
Object.assign(wolf,{x:25,y:24});const hp=s.player.vitals.hp;
s.paused=true;stepFauna(s,scene);assert.equal(s.player.vitals.hp,hp);s.paused=false;
stepFauna(s,scene);assert.equal(s.player.vitals.hp,hp);assert.ok(wolf.windup);for(let i=0;i<3;i++)stepFauna(s,scene);assert.ok(s.player.vitals.hp<hp);wolf.hp=1;
const hit=huntAction(s,scene,wolf.id);assert.ok(hit.ok,hit.message);assert.equal(wolf.hp,0);
const corpse=nearbyObjects(s.player,s).find(a=>a.id===wolf.id+".body");assert.ok(corpse);useObject(s,corpse,"open");assert.equal(containerItems(s,corpse).length,2);useObject(s,corpse,"take");assert.ok(s.inventory.some(r=>r.itemId==="wolf-pelt"));
const saved=structuredClone(s);ensureFauna(saved,scene);assert.equal(faunaActors(saved).find(a=>a.id===wolf.id).loot.length,0);
saved.player.map="brzezina_001";assert.equal(faunaActors(saved).length,0);
for(const [id] of trophies)assert.equal(definition(id).id,id);
const ex=createExplorer(),memory={};
for(const map of ["brzezina_001","city_001","site-city1","old_mill_001"]){
 const f=ex.observe({memory,map,floor:0,w:48,h:48,x:2,y:2,radius:5});
 assert.equal(f.status(46,46),map===scene.id?0:1);assert.equal(f.status(2,2),2);
}
assert.equal(nightLevel(30,"summer"),1);assert.equal(nightLevel(720,"winter"),0);
console.log("PASS encounters, pause, attack, loot, persistence, locations and daylight");
