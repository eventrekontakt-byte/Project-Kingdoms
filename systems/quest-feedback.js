// QUEST-HUD-001 / JASON-REACT-001: presentation only; existing quest and dialogue state authoritative.
export const JASON_ID="prologue_001.obj.jason";
const main="prologue.crossroads.v1",personal="prologue.explore-ambush.v1",obj=id=>"prologue_001.obj."+id;
const lines={
 wreck:"To nasze wozy. Rozejrzyjmy się za śladami ocalałych.",
 survivor:"Znaleźliśmy ocalałego. Nie zostawimy go tutaj bez pomocy.",
 aid:"Dobrze. Teraz musimy dowiedzieć się, co stało się z resztą.",
 account:"Musimy odnaleźć uprowadzonych. Trzymajmy się razem.",
 scout:"Zwiadowca już nam nie przeszkodzi. Uważajmy na resztę Orków.",
 camp:"Obóz nie stanowi już zagrożenia. Sprawdźmy klatkę.",
 hostages:"Uwolniliśmy podróżnych. Wróćmy po rannego.",
 escort:"Mamy rannego. Zbierzmy wszystkich w jednym miejscu.",
 regroup:"Wszyscy są już blisko. Porozmawiajmy o drodze do Brzeziny.",
 explore:"Wraki i ślady potwierdzają zasadzkę. Musimy zachować ostrożność."
};
export function reactionIds(events){return [...new Set(events.flatMap(e=>e.id===main&&e.type==="goal"&&Object.hasOwn(lines,e.goal)?[e.goal]:e.id===personal&&e.type==="success"?["explore"]:[]))];}
export function reactionGraph(id){return Object.hasOwn(lines,id)?{start:"reaction_"+id,nodes:{["reaction_"+id]:{text:lines[id],choices:[{id:"ack",label:"Rozumiem. Ruszajmy dalej.",next:null,remember:true}]}}}:null;}
export function alreadyReacted(state,id){return !!state.dialogueMemory?.[JASON_ID]?.choices?.["reaction_"+id+":ack"];}
export function currentGoal(task){const goals=task?.goals||[],completed=new Set(goals.filter(g=>g.done&&g.role==="alternative"&&g.group).map(g=>g.group));return goals.find(g=>!g.done&&g.role==="required")||goals.find(g=>!g.done&&g.role==="alternative"&&!completed.has(g.group))||null;}
const targets={party:["jason"],wreck:["wreck1","wreck2"],tracks:["tracks1","tracks2","tracks3"],survivor:["survivor"],aid:["survivor"],account:["survivor"],scout:["scout"],camp:["orc1","orc2","orc3","orc4"],hostages:["cage"],escort:["survivor"],regroup:["jason","survivor","prisoner1","prisoner2","prisoner3"],finale:["jason"]};
export function questMarkers(task,state,scene,fog){const goal=currentGoal(task),p=state.player;if(!goal||p.map!=="prologue_001"||!scene)return [];const out=[];for(const name of targets[goal.id]||[]){const id=obj(name),actor=state.encounter?.actors?.[id];if(actor&&(actor.map!==p.map||actor.floor!==p.floor||actor.vitals?.hp===0||goal.id==="camp"&&(actor.surrendered||actor.released||actor.escaped)))continue;const record=scene.records?.get(id)||[...scene.objects.values()].find(o=>o.id===id),g=actor||record?.geometry;if(!Number.isFinite(g?.x)||!Number.isFinite(g?.y))continue;const x=g.x,y=g.y;if(fog&&fog.status(x,y)<(actor?2:1))continue;out.push({id,x,y,map:p.map,floor:p.floor,color:task.category==="main"?"#f4cb65":"#a8d7f0"});}return out;}

// A selected active task wins; otherwise keep the highest-priority live objective.
export function chooseActiveTask(tasks,tracked){const live=tasks.filter(q=>["accepted","in_progress","discovered"].includes(q.status));return live.find(q=>q.id===tracked)||[...live].sort((a,b)=>Number(b.category==="main")-Number(a.category==="main")||(b.priority||0)-(a.priority||0))[0]||null;}
