// M08: shared local terrain and bounded cardinal search; no teleportation or portal traversal.
export function terrainBlocked(state,scene,x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=scene.width||y>=scene.height||scene.blocked(x,y))return true;
 const door=scene.doors?.get(y*scene.width+x);
 return !!door&&(state.doors?.[door.id]||door.initial)!=="open";
}
export function terrainStep(state,scene,from,to){
 if(terrainBlocked(state,scene,to.x,to.y)||scene.portals?.has(to.y*scene.width+to.x))return false;
 const z=scene.elevation;
 return !z||Math.abs(z[from.y*scene.width+from.x]-z[to.y*scene.width+to.x])<=1;
}
const DIRECTIONS=[[0,-1,"north"],[1,0,"east"],[0,1,"south"],[-1,0,"west"]];
export function tacticalSearch(start,canStep,{maxDepth=12,maxNodes=400}={}){
 const queue=[{x:start.x,y:start.y,depth:0,first:null}],seen=new Set([start.x+","+start.y]);
 for(let i=0;i<queue.length&&queue.length<maxNodes;i++){
  const q=queue[i];if(q.depth>=maxDepth)continue;
  for(const [dx,dy,dir] of DIRECTIONS){
   const x=q.x+dx,y=q.y+dy,key=x+","+y;
   if(seen.has(key)||!canStep(q,{x,y}))continue;
   seen.add(key);queue.push({x,y,depth:q.depth+1,first:q.first||{x,y,dir}});
   if(queue.length>=maxNodes)break;
  }
 }
 return queue;
}
