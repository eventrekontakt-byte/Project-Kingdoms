import assert from "node:assert/strict";
import {validateDialogue,dialogueNode,selectDialogueChoice,nearbyDialogueActor,beginDialogue,normalizeDialogueMemory,dialoguePresentation,conditionsMet} from "../systems/dialogue.js";
import {authoredDialogues,graphForActor} from "../story/dialogue-catalog.js";
for(const g of authoredDialogues)assert.ok(validateDialogue(g));
const [jason]=authoredDialogues;
assert.equal(selectDialogueChoice(jason,"hello","name").next,"name");
assert.equal(selectDialogueChoice(jason,"name","back").next,"hello");
assert.deepEqual(selectDialogueChoice(jason,"hello","leave"),{ok:true,next:null});
assert.deepEqual(selectDialogueChoice(jason,"hello","bogus"),{ok:false,next:"hello"});
assert.equal(dialogueNode(jason,"missing"),null);
assert.equal(validateDialogue({start:"a",nodes:{a:{text:"x",choices:[{id:"x",label:"x",next:"missing"}]}}}),false);
const actor={id:"prologue_001.obj.jason",type:"actor_marker",name:"Jason Woolf",storyRole:"ally",geometry:{x:81,y:81}};
const hostile={...actor,id:"hostile",storyRole:"hostile",geometry:{x:81,y:83}};
const scene={id:"prologue_001",objects:new Map([[0,actor],[1,actor],[2,hostile]])};
assert.equal(nearbyDialogueActor(scene,{map:scene.id,x:81,y:85},graphForActor),null);
assert.equal(nearbyDialogueActor(scene,{map:scene.id,x:81,y:83},graphForActor).id,actor.id);
assert.equal(nearbyDialogueActor(scene,{map:"other",x:81,y:83},graphForActor),null);
console.log("M12 authored graphs, choices, proximity and hostile exclusion verified");

const memory={},record=beginDialogue(memory,actor.id,3),context={memory:record,race:"elf",attributes:{INT:17},reputation:2};
assert.equal(record.visits,1);
assert.ok(dialoguePresentation(jason,"hello",context).choices.some(c=>c.id==="name"));
assert.equal(selectDialogueChoice(jason,"hello","known",context).ok,false);
assert.equal(selectDialogueChoice(jason,"hello","name",context).ok,true);
assert.equal(record.choices["hello:name"],1);
assert.equal(selectDialogueChoice(jason,"hello","name",context).ok,false);
assert.ok(dialoguePresentation(jason,"hello",context).choices.some(c=>c.id==="known"));
const restored=normalizeDialogueMemory(JSON.parse(JSON.stringify(memory)));
const second=beginDialogue(restored,actor.id,4);
assert.equal(second.visits,2);assert.equal(second.lastDay,4);assert.match(dialoguePresentation(jason,"hello",{memory:second}).text,/Znowu/);
assert.equal(dialoguePresentation(jason,"hello",{memory:beginDialogue({},actor.id,4)}).choices.some(c=>c.id==="known"),false);
assert.ok(conditionsMet([{type:"race",id:"elf"},{type:"attribute",key:"INT",min:17},{type:"reputation",min:2}],context));
assert.equal(conditionsMet([{type:"attribute",key:"INT",min:18}],context),false);
assert.equal(conditionsMet([{type:"unknown"}],context),false);
assert.deepEqual(normalizeDialogueMemory(undefined),{});
assert.deepEqual(normalizeDialogueMemory(JSON.parse('{"__proto__":{"visits":1},"bad":{"visits":-9,"choices":{"ok":3,"bad":-4}}}')),{bad:{visits:0,lastDay:0,choices:{ok:3}}});
assert.equal(Object.keys(normalizeDialogueMemory(Object.fromEntries(Array.from({length:300},(_,i)=>["npc."+i,{visits:1}])))).length,256);
assert.equal(validateDialogue({start:"a",nodes:{a:{text:"x",choices:[{id:"x",label:"x",next:null,when:[{type:"unknown"}]}]}}}),false);
console.log("M12 memory, conditional choices, repeat greeting, malformed legacy data and isolated state verified");

import {jasonAwakening} from "../story/jason-awakening.js";
assert.ok(validateDialogue(jasonAwakening));const opening=jasonAwakening;
assert.ok(dialoguePresentation(opening,"wake").hasNext);assert.deepEqual(dialoguePresentation(opening,"wake").choices,[]);
assert.equal(selectDialogueChoice(opening,"wake","pain").ok,false);
assert.equal(selectDialogueChoice(opening,"wake","pain",{},1).next,"wake_pain");
assert.equal(dialoguePresentation(opening,"wake",{},-1),null);
assert.equal(dialoguePresentation(opening,"wake",{},2),null);
assert.equal(validateDialogue({start:"a",nodes:{a:{text:"x",pages:[],choices:[{id:"x",label:"x",next:null}]}}}),false);
const visited=new Set(),pending=[opening.start];while(pending.length){const id=pending.pop();if(visited.has(id))continue;visited.add(id);for(const q of opening.nodes[id].choices)if(q.next)pending.push(q.next);}
assert.equal(visited.size,Object.keys(opening.nodes).length);
for(const [id,node] of Object.entries(opening.nodes)){assert.ok(node.pages.every(p=>p.length<=420),id);for(let i=0;i<node.pages.length;i++){const p=dialoguePresentation(opening,id,{},i);assert.equal(p.pageCount,node.pages.length);assert.equal(p.text,node.pages[i]);assert.equal(p.hasNext,i<node.pages.length-1);if(p.hasNext)assert.equal(p.choices.length,0);}}
const endings=Object.entries(opening.nodes).filter(([,n])=>n.choices.some(c=>c.next===null));assert.deepEqual(endings.map(([id])=>id),["wake_depart"]);
for(const adulthood of ["labor","trade","service","craft","travel","care"]){const context={profile:{version:2,lifepath:{adulthood}}},bio=dialoguePresentation(opening,"wake_bio",context);assert.equal(bio.choices.filter(c=>c.id.startsWith("life_")).length,1);assert.equal(selectDialogueChoice(opening,"wake_bio","life_"+adulthood,context).next,"wake_life_"+adulthood);}
assert.equal(dialoguePresentation(opening,"wake_bio",{}).choices.filter(c=>c.id.startsWith("life_")).length,0);
console.log("STORY-001A R2: "+visited.size+" opening nodes; paginated utterances, mandatory finale, six Lifepath branches and legacy dialogue compatibility.");
