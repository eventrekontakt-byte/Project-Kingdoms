// M12 foundation: deterministic authored graphs and bounded local dialogue memory.
const LIMIT_ACTORS=256,LIMIT_CHOICES=128,MAX_COUNT=9999;
const validKey=k=>typeof k==="string"&&/^[a-zA-Z0-9_.:-]{1,160}$/.test(k)&&!["__proto__","constructor","prototype"].includes(k);
const count=v=>Number.isSafeInteger(v)&&v>=0?Math.min(MAX_COUNT,v):0;
const day=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const blank=()=>({visits:0,lastDay:0,choices:{}});
const usedRows=v=>Object.entries(v&&typeof v==="object"&&!Array.isArray(v)?v:{}).filter(([k,flag])=>validKey(k)&&flag===true).slice(-LIMIT_CHOICES);
const usedFields=v=>{const rows=usedRows(v);return rows.length?{used:Object.fromEntries(rows)}:{};};
export function normalizeDialogueMemory(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
 const rows=Object.entries(raw).filter(([id,v])=>validKey(id)&&v&&typeof v==="object"&&!Array.isArray(v)).slice(-LIMIT_ACTORS);
 return Object.fromEntries(rows.map(([id,v])=>[id,{visits:count(v.visits),lastDay:day(v.lastDay),choices:Object.fromEntries(Object.entries(v.choices&&typeof v.choices==="object"&&!Array.isArray(v.choices)?v.choices:{}).filter(([k,n])=>validKey(k)&&count(n)>0).slice(-LIMIT_CHOICES).map(([k,n])=>[k,count(n)])),...usedFields(v.used)}]));
}
export function beginDialogue(memory,id,gameDay){
 if(!validKey(id))return blank();
 const entry=Object.hasOwn(memory,id)?memory[id]:blank();
 if(!Object.hasOwn(memory,id)&&Object.keys(memory).length>=LIMIT_ACTORS)return blank();
 entry.visits=Math.min(MAX_COUNT,entry.visits+1);entry.lastDay=day(gameDay);memory[id]=entry;return entry;
}
export function rememberDialogueChoice(entry,nodeId,choice){
 if(!entry||!choice?.remember)return;
 const key=nodeId+":"+choice.id;if(!validKey(key))return;
 if(!Object.hasOwn(entry.choices,key)&&Object.keys(entry.choices).length>=LIMIT_CHOICES)return;
 entry.choices[key]=Math.min(MAX_COUNT,count(entry.choices[key])+1);
}
// UI history is separate from authored remember/seen conditions and counters.
const navigation=new Set(["back","leave","finish","continue","more"]);
function optionKey(node,id){const k=node+":"+id;return validKey(k)?k:null;}
export function markDialogueOption(entry,node,choice){
 if(!entry||!choice||navigation.has(choice.id))return;
 const k=optionKey(node,choice.id);if(!k)return;
 entry.used||={};
 if(!Object.hasOwn(entry.used,k)&&Object.keys(entry.used).length>=LIMIT_CHOICES)return;
 entry.used[k]=true;
}
export function dialogueOptionUsed(graph,node,choice,memory){
 if(!memory||!choice||navigation.has(choice.id)||choice.next===null)return false;
 const seen=k=>k&&(memory.used?.[k]===true||count(memory.choices?.[k])>0);
 if(seen(optionKey(node,choice.id)))return true;
 // Reworded questions leading to the same conversation topic share history.
 if(typeof choice.next==="string"&&graph?.nodes)for(const [id,n] of Object.entries(graph.nodes)){
  for(const other of n.choices)if(other.next===choice.next&&!navigation.has(other.id)&&seen(optionKey(id,other.id)))return true;
 }
 return false;
}
function validCondition(c){
 if(!c||typeof c!=="object")return false;
 switch(c.type){
  case "seen":return validKey(c.key)&&(c.value===undefined||typeof c.value==="boolean");
  case "visits":return Number.isSafeInteger(c.min)&&c.min>=0;
  case "race":return validKey(c.id);
  case "lifepath":return validKey(c.key)&&validKey(c.id);
  case "attribute":return validKey(c.key)&&Number.isFinite(c.min);
  case "reputation":return Number.isFinite(c.min);
  default:return false;
 }
}
const validConditions=conditions=>conditions===undefined||Array.isArray(conditions)&&conditions.every(validCondition);
export function conditionsMet(conditions,context={}){
 if(!validConditions(conditions))return false;
 return (conditions||[]).every(c=>{
  switch(c.type){
   case "seen":return (count(context.memory?.choices?.[c.key])>0)===(c.value??true);
   case "visits":return count(context.memory?.visits)>=c.min;
   case "race":return context.race===c.id;
   case "lifepath":return context.profile?.version===2&&context.profile.lifepath?.[c.key]===c.id;
   case "attribute":return Number.isFinite(context.attributes?.[c.key])&&context.attributes[c.key]>=c.min;
   case "reputation":return Number.isFinite(context.reputation)&&context.reputation>=c.min;
   default:return false;
  }
 });
}
const validPages=p=>p===undefined||Array.isArray(p)&&p.length>=1&&p.length<=12&&p.every(s=>typeof s==="string"&&s.trim().length>0&&s.length<=1200);
export function validateDialogue(graph){
 if(!graph?.nodes||!Object.hasOwn(graph.nodes,graph.start))return false;
 for(const [id,node] of Object.entries(graph.nodes)){
  if(!validKey(id)||!node||typeof node.text!=="string"||!validPages(node.pages)||!Array.isArray(node.choices)||!node.choices.length||!node.choices.some(c=>c&&(!c.when||c.when.length===0)))return false;
  if(node.variants!==undefined&&(!Array.isArray(node.variants)||!node.variants.every(v=>v&&typeof v.text==="string"&&validPages(v.pages)&&validConditions(v.when))))return false;
  const ids=new Set();
  for(const c of node.choices){
   if(!c||!validKey(c.id)||ids.has(c.id)||typeof c.label!=="string"||!c.label||!validConditions(c.when)||!(c.next===null||typeof c.next==="string"&&Object.hasOwn(graph.nodes,c.next))||c.remember!==undefined&&typeof c.remember!=="boolean")return false;
   ids.add(c.id);
  }
 }
 return true;
}
export function dialogueNode(graph,id=graph.start){return Object.hasOwn(graph.nodes,id)?graph.nodes[id]:null;}
export function dialoguePresentation(graph,id,context={},page=0){
 const node=dialogueNode(graph,id);if(!node)return null;
 const variant=node.variants?.find(v=>conditionsMet(v.when,context)),parts=variant?(variant.pages||[variant.text]):(node.pages||[node.text]);
 if(!Number.isInteger(page)||page<0||page>=parts.length)return null;
 const hasNext=page<parts.length-1;
 return {text:parts[page],page,pageCount:parts.length,hasNext,fullText:parts.join("\n\n"),choices:hasNext?[]:node.choices.filter(c=>conditionsMet(c.when,context))};
}
export function selectDialogueChoice(graph,nodeId,choiceId,context={},page=0){
 const choice=dialoguePresentation(graph,nodeId,context,page)?.choices.find(c=>c.id===choiceId);
 if(!choice)return {ok:false,next:nodeId};
 rememberDialogueChoice(context.memory,nodeId,choice);markDialogueOption(context.memory,nodeId,choice);return {ok:true,next:choice.next};
}
const markerCache=new WeakMap();
export function nearbyDialogueActor(scene,player,resolveGraph,range=2,resolveActor=o=>o){
 if(!scene||scene.id!==player.map)return null;
 let actors=markerCache.get(scene);
 if(!actors){actors=[...new Map([...scene.objects.values()].filter(o=>o.type==="actor_marker").map(o=>[o.id,o])).values()];markerCache.set(scene,actors);}
 let best=null,dist=Infinity;
 for(const raw of actors){
  const o=resolveActor(raw);if(!o||o.storyRole==="hostile"||o.runtimeActor?.vitals.hp===0)continue;
  const g=o.geometry,d=Math.abs(g.x-player.x)+Math.abs(g.y-player.y);if(d>range||d>=dist)continue;
  const graph=resolveGraph(o);if(!graph)continue;
  best={id:o.id,name:o.name,role:o.storyRole==="ally"?"Podróżnik":"Cywil",map:player.map,x:g.x,y:g.y,dialogue:graph};dist=d;
 }
 return best;
}
