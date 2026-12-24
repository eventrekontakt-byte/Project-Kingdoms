import assert from "node:assert/strict";
import {reactionIds,reactionGraph,alreadyReacted,currentGoal,questMarkers,JASON_ID} from "../systems/quest-feedback.js";
const q={id:"prologue.crossroads.v1",category:"main",goals:[{id:"party",role:"required",done:true},{id:"wreck",role:"required",done:false}]};
assert.equal(currentGoal(q).id,"wreck");
assert.deepEqual(reactionIds([{id:q.id,type:"goal",goal:"wreck"},{id:q.id,type:"goal",goal:"wreck"},{id:q.id,type:"goal",goal:"party"}]),["wreck"]);
assert.equal(reactionGraph("wreck").nodes.reaction_wreck.choices[0].remember,true);
assert.equal(alreadyReacted({dialogueMemory:{[JASON_ID]:{choices:{"reaction_wreck:ack":1}}}},"wreck"),true);
const state={player:{map:"prologue_001",floor:0}},scene={records:new Map([["prologue_001.obj.wreck1",{geometry:{x:4,y:5}}]]),objects:new Map()};
assert.equal(questMarkers(q,state,scene,{status:()=>0}).length,0);
assert.equal(questMarkers(q,state,scene,{status:()=>1}).length,1);
console.log("QUEST feedback policy PASS");

import {normalizeJournal} from "../systems/journal.js";
for(const [actor,topic] of [[JASON_ID,"mill_revelation"],["city_001.gogos","training:finish"]]){
 const id=actor+":"+topic,at={day:3,hour:12,minute:15};
 const old={tracked:q.id,statements:{[id]:{actor,topic,at,text:"Szukam Kryształów Adanosa. Kryształ górski."}}};
 const current=normalizeJournal(old);
 assert.equal(current.statements[id].text,"Szukam Klejnotów Adanosa. Kryształ górski.");
 assert.deepEqual(current.statements[id].at,at);
 assert.deepEqual(normalizeJournal(current),current);
}
console.log("PASS Klejnoty Adanosa · journal migration for Jason and Gogos");
