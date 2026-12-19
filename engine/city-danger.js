// One local incident. Combat and DEV both supply a map-scoped position.
export function localIncident(scene,event){
 if(event?.map!==scene.id||event.floor!==0)return null;
 const {x,y}=event;
 return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<scene.width&&y<scene.height?event:null;
}
export const radius=a=>8-Math.floor(a.personality.courage/25);
const delay=a=>radius(a)-2;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function restoreDanger(scene,a,saved,minute){
 if(minute===null||!Number.isSafeInteger(saved?.until)||saved.until<=minute||saved.until>minute+delay(a))return;
 const {x,y,until}=saved;
 if(localIncident(scene,{map:scene.id,floor:0,x,y}))a.danger={x,y,until};
}
export function react(actors,minute,event,release){
 if(minute===null)return false;
 let changed=false;
 for(const a of actors){
  if(event&&distance(a.indoor??a,event)<=radius(a)){
   if(!a.danger||a.danger.x!==event.x||a.danger.y!==event.y){
    changed=true;delete a.escapeRoute;a.danger={x:event.x,y:event.y,until:minute+delay(a)};
   }
   a.danger.until=minute+delay(a);
  }else if(a.danger&&minute>=a.danger.until){
   delete a.danger;delete a.escapeRoute;a.nextMove=0;changed=true;
  }
  if(!a.danger)continue;
  if(a.talk){
   const conversation=a.talk;
   for(const peer of actors)if(peer.talk===conversation){peer.talk=null;peer.nextMove=0;}
  }
  release(a);
  a.listenUntil=0;a.delivery=null;a.returning=false;a.goal=null;a.goalName=null;
  a.path.length=0;a.blockedAttempts=0;
 }
 return changed;
}
// Keep an exit clear while a queue is forming behind a resident.
export function exposed(a,actors){
 const d=distance(a,a.danger);
 return d<=radius(a)||d<16&&actors.some(b=>b.danger&&!b.home.sleep&&
  distance(a,b)===1&&distance(b,a.danger)<d&&distance(b.danger,a.danger)===0);
}
export function unsafeCell(scene,k,a,event){
 return distance({x:k%scene.width,y:Math.floor(k/scene.width)},event)<=radius(a);
}
// Only blocked residents need a graph search. Prefer wider exits on ties.
export function directExit(graph,a,occupied){
 const w=graph.scene.width,at=a.y*w+a.x;
 return graph.neighbors(at).filter(k=>!occupied.has(k)&&
  Math.abs(k%w-a.danger.x)+Math.abs(Math.floor(k/w)-a.danger.y)>distance(a,a.danger))
  .sort((i,j)=>graph.neighbors(j).length-graph.neighbors(i).length)[0];
}
// Find a first step towards safety. A short detour may go around a dead end.
export function escapeStep(graph,a,occupied){
 const w=graph.scene.width,start=a.y*w+a.x;
 const queue=[start],parent=new Map([[start,null]]);
 const score=k=>Math.abs(k%w-a.danger.x)+Math.abs(Math.floor(k/w)-a.danger.y);
 let best=start;
 for(let i=0;i<queue.length&&i<240;i++){
  const k=queue[i];
  if(score(k)>score(best))best=k;
  if(score(best)>Math.max(score(start),radius(a)))break;
  for(const next of graph.neighbors(k)){
   if(parent.has(next)||occupied.has(next)||score(next)===0||score(start)>radius(a)&&score(next)<=radius(a))continue;
   parent.set(next,k);queue.push(next);
  }
 }
 const path=[];
 for(let k=best;k!==start;k=parent.get(k))path.push(k);
 a.escapeRoute=path.reverse();
 return a.escapeRoute.shift()??null;
}
