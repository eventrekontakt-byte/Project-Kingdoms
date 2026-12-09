// M12 foundation: reusable authored graphs; no quest side effects.
export function validateDialogue(graph){
 if(!graph?.nodes||!Object.hasOwn(graph.nodes,graph.start))return false;
 for(const node of Object.values(graph.nodes)){
  if(typeof node.text!=="string"||!Array.isArray(node.choices)||!node.choices.length)return false;
  const ids=new Set();
  for(const c of node.choices){
   if(typeof c.id!=="string"||!c.id||ids.has(c.id)||typeof c.label!=="string"||!c.label||!(c.next===null||typeof c.next==="string"&&Object.hasOwn(graph.nodes,c.next)))return false;
   ids.add(c.id);
  }
 }
 return true;
}
export function dialogueNode(graph,id=graph.start){return Object.hasOwn(graph.nodes,id)?graph.nodes[id]:null;}
export function selectDialogueChoice(graph,nodeId,choiceId){
 const choice=dialogueNode(graph,nodeId)?.choices.find(c=>c.id===choiceId);
 return choice?{ok:true,next:choice.next}:{ok:false,next:nodeId};
}
const markerCache=new WeakMap();
export function nearbyDialogueActor(scene,player,resolveGraph,range=2){
 if(!scene||scene.id!==player.map)return null;
 let actors=markerCache.get(scene);
 if(!actors){actors=[...new Map([...scene.objects.values()].filter(o=>o.type==="actor_marker").map(o=>[o.id,o])).values()];markerCache.set(scene,actors);}
 let best=null,dist=Infinity;
 for(const o of actors){
  if(o.storyRole==="hostile")continue;
  const g=o.geometry,d=Math.abs(g.x-player.x)+Math.abs(g.y-player.y);if(d>range||d>=dist)continue;
  const graph=resolveGraph(o);if(!graph)continue;
  best={id:o.id,name:o.name,role:o.storyRole==="ally"?"Podróżnik":"Cywil",map:player.map,x:g.x,y:g.y,dialogue:graph};dist=d;
 }
 return best;
}
