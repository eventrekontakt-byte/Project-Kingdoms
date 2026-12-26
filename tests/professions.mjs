import assert from "node:assert/strict";
import {CAREER_KEY,CAREER_RANKS,PROFESSIONS,careerState,professionRows,selectProfession,professionExams,certifyProfession,referenceWage,recordProfessionDelivery} from "../systems/professions.js";
import {normalizeVitals} from "../systems/vitals.js";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeEncounter,LAB} from "../systems/party-combat.js";
import {labBundle} from "../engine/lab.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {normalizeInventory} from "../systems/inventory.js";
function fixture(map="brzezina_001"){
 const player={map,floor:0,x:10,y:10,heroProfile:defaultProfile(),craftingSkills:{smithing:{level:42,xp:0}},combatSkills:{oneHanded:{level:60,xp:0},shields:{level:19,xp:0}}};
 player.vitals=normalizeVitals({},player);
 return {player,inventory:normalizeInventory([{itemId:"coins",quantity:20}]),objects:{},equipment:{},camera:{},encounter:normalizeEncounter({version:1}),clock:{day:1,hour:10,minute:0}};
}
const s=fixture(),npc={id:"smith",map:s.player.map,floor:0,x:11,y:10};
const before=structuredClone(s),rows=professionRows(s);
assert.deepEqual(s,before);assert.equal(rows.length,18);assert.equal(new Set(PROFESSIONS.map(p=>p.id)).size,18);
const get=(state,id)=>professionRows(state).find(p=>p.id===id);
assert.equal(get(s,"smith").title,"Czeladnik");assert.equal(get(s,"guard").competence,19);assert.equal(get(s,"smith").recognized,"Początkujący");
for(const r of CAREER_RANKS){s.player.craftingSkills.smithing.level=r.min;assert.equal(get(s,"smith").factor,r.factor);assert.equal(referenceWage(100,r.factor,1,1),100*r.factor);}
assert.equal(referenceWage(100,2,.5,2),200);assert.equal(referenceWage(100,3,3,1),null);
s.player.craftingSkills.smithing.level=42;
const snapshot=structuredClone(s);assert.equal(professionExams(s,npc).find(p=>p.id==="smith").rank,40);assert.deepEqual(s,snapshot);
assert.equal(certifyProfession(s,{...npc,x:12},"smith").ok,false);assert.deepEqual(s,snapshot);
assert.equal(certifyProfession(s,{...npc,sleeping:true},"smith").ok,false);
assert.ok(certifyProfession(s,npc,"smith").ok);assert.equal(s.clock.minute,30);assert.equal(s.player.vitals.energy,snapshot.player.vitals.energy-5);assert.equal(get(s,"smith").recognized,"Czeladnik");assert.deepEqual(s.inventory,snapshot.inventory);assert.equal(s.player.craftingSkills.smithing.level,42);
const certified=structuredClone(s);assert.equal(certifyProfession(s,npc,"smith").ok,false);assert.deepEqual(s,certified);
assert.ok(selectProfession(s,"smith"));assert.ok(selectProfession(s,"fisher"));assert.equal(get(s,"smith").certificate.rank,40);assert.equal(careerState(s).focus,"fisher");assert.equal(selectProfession(s,"not-real"),false);
assert.deepEqual(recordProfessionDelivery(s,"brzezina_001","flour",[{itemId:"flour",creator:"gracz"}]),["Pośrednik handlowy","Młynarz"]);
assert.deepEqual(recordProfessionDelivery(s,"city_001","flour",[{itemId:"flour",creator:"npc"}]),["Pośrednik handlowy"]);
assert.equal(get(s,"miller").reputation.brzezina_001,1);assert.equal(get(s,"miller").reputation.city_001,0);
assert.equal(get(s,"supplier").reputation.city_001,1);
for(let i=0;i<110;i++)recordProfessionDelivery(s,"city_001","flour",[{itemId:"flour",creator:"npc"}]);assert.equal(get(s,"supplier").reputation.city_001,100);
const broken=structuredClone(s);broken.objects[CAREER_KEY].certificates.smith={rank:100,teacher:"smith",day:1};assert.equal(get(broken,"smith").certificate,null);
const d=fixture(LAB),bundle=labBundle();const sc=bundle.scenes.get(LAB);let pos;
for(let y=1;y<sc.height&&!pos;y++)for(let x=1;x<sc.width-1&&!pos;x++)if(!sc.blocked(x,y)&&!sc.blocked(x+1,y))pos={x,y};
assert.ok(pos);Object.assign(d.player,pos);d.player.craftingSkills.smithing.level=100;
const steve={id:"inn",labSteve:true,map:LAB,floor:0,x:pos.x+1,y:pos.y};assert.ok(certifyProfession(d,steve,"smith").ok);assert.ok(selectProfession(d,"smith"));recordProfessionDelivery(d,"brzezina_001","flour",[{itemId:"flour",creator:"gracz"}]);
const loaded=loadGame(JSON.stringify(serializeGame(d)));assert.ok(loaded);assert.deepEqual(careerState(loaded),careerState(d));assert.equal(certifyProfession(loaded,steve,"smith").ok,false);
console.log("PASS M06: 18 supported professions, six ranks and wage multipliers, skill not level, teacher exams and access, no double certificates, focus, real provenance, regional reputation, cap, corrupt records, actual save/load");
