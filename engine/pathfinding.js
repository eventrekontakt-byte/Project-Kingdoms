// PATH-001: weighted eight-direction A*; road preference is a planning cost, not a speed change.
import {blocked,doorAt,mapSize,objectAt,transitionAt,tileAt} from "./world.js?v=0.3.29";
import {cityStepAllowed,cityGateBarrierAt} from "./city-one.js";
import {elevationAt,resolveSurfaceStep} from "./elevation.js?v=0.3.29";
import {diagonalClear} from "./movement.js?v=1.1.0";
const CARDINAL=[[0,-1],[1,0],[0,1],[-1,0]],DIRS=[...CARDINAL,[1,-1],[1,1],[-1,1],[-1,-1]];
const key=(x,y,z=0)=>x+","+y+","+z;
export const ROUTE_COSTS=Object.freeze({road:1,stone:1,wood:1,marble:1,rampart:1,"stairs-up":1,"stairs-down":1,door:1,grass:1.28,meadow:1.28,"forest-floor":1.65,hill:1.55,rock:1.75});
export const routeTerrainCost=tile=>ROUTE_COSTS[tile]??1;
const octile=(a,b)=>{const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy);};
// Binary heap: no whole-frontier sort for each expanded tile.
class MinHeap{
 constructor(){this.a=[];}
 less(a,b){return a.f<b.f||a.f===b.f&&(a.h<b.h||a.h===b.h&&a.serial<b.serial);}
 push(v){const a=this.a;a.push(v);for(let i=a.length-1;i>0;){const p=(i-1)>>1;if(!this.less(a[i],a[p]))break;[a[i],a[p]]=[a[p],a[i]];i=p;}}
 pop(){const a=this.a,root=a[0],last=a.pop();if(a.length){a[0]=last;for(let i=0;;){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&this.less(a[j+1],a[j]))j++;if(!this.less(a[j],a[i]))break;[a[i],a[j]]=[a[j],a[i]];i=j;}}return root;}
 get length(){return this.a.length;}
}
// Shared with manual movement: both shoulders and destination must be clear,
// at the same elevation, without portals or closed doors/gates.
export function localDiagonalClear(player,dx,dy,doors={},gateStates={},extraBlocked=()=>false){
 if(!dx||!dy)return true;
 const {map,floor,x,y}=player,{w,h}=mapSize(map),z=elevationAt(map,x,y,floor);
 return diagonalClear(x,y,dx,dy,(tx,ty)=>{
  if(tx<0||ty<0||tx>=w||ty>=h||blocked(map,floor,tx,ty)||transitionAt(map,floor,tx,ty)||elevationAt(map,tx,ty,floor)!==z||extraBlocked(tx,ty))return false;
  const door=doorAt(map,floor,tx,ty),gate=map==="site-city1"?cityGateBarrierAt(tx,ty):null;
  return !(door&&(doors[door.id]||door.initial)!=="open"||gate&&gateStates[gate.id]==="closed"||map==="site-city1"&&!cityStepAllowed(x,y,tx,ty));
 });
}
// Pure weighted grid search, also used in deterministic regression fixtures.
// Neighbor costs are geometric length times a symmetric mean of surface costs.
export function searchLocalRoute(start,goals,{passable,step,cost=()=>1,maxExpanded=60000,diagonals=true}){
 const targets=new Set(goals.map(p=>key(p.x,p.y,p.z))),heuristic=p=>Math.min(...goals.map(q=>diagonals?octile(p,q):Math.abs(p.x-q.x)+Math.abs(p.y-q.y)));
 const initial=key(start.x,start.y,start.z),open=new MinHeap(),best=new Map([[initial,0]]),parent=new Map(),closed=new Set();let serial=0,expanded=0;
 const h=heuristic(start);open.push({...start,g:0,h,f:h,serial:serial++});
 while(open.length&&expanded<maxExpanded){
  const cur=open.pop(),ck=key(cur.x,cur.y,cur.z);
  if(closed.has(ck)||cur.g>(best.get(ck)??Infinity)+1e-9)continue;
  if(targets.has(ck)){
   const path=[];let at=ck;while(at!==initial){const [x,y,z]=at.split(",").map(Number);path.push({x,y,z});at=parent.get(at);}
   return {path:path.reverse(),cost:cur.g,expanded,limited:false};
  }
  closed.add(ck);expanded++;
  for(const [dx,dy] of diagonals?DIRS:CARDINAL){
   const x=cur.x+dx,y=cur.y+dy;if(!passable(x,y))continue;
   const next=step(cur,x,y,dx,dy);if(!next)continue;
   const k=key(x,y,next.z),g=cur.g+Math.hypot(dx,dy)*(cost(cur.x,cur.y)+cost(x,y))/2;
   if(closed.has(k)||g>=(best.get(k)??Infinity)-1e-9)continue;
   const h=heuristic({x,y});best.set(k,g);parent.set(k,ck);open.push({x,y,z:next.z,g,h,f:g+h,serial:serial++});
  }
 }
 return {path:[],cost:null,expanded,limited:open.length>0};
}
export function findRoute(player,goal,doors={},gateStates={},options={}){
 const {map,floor}=player,{w,h}=mapSize(map),extraBlocked=options.extraBlocked||(()=>false);
 const passable=(x,y)=>{
  if(x<0||y<0||x>=w||y>=h||blocked(map,floor,x,y)||extraBlocked(x,y))return false;
  const gate=map==="site-city1"?cityGateBarrierAt(x,y):null;
  if(gate&&gateStates[gate.id]==="closed")return false;
  const door=doorAt(map,floor,x,y);return !door||(doors[door.id]||door.initial)==="open";
 };
 if(!Number.isInteger(goal?.x)||!Number.isInteger(goal?.y)||goal.x<0||goal.y<0||goal.x>=w||goal.y>=h)return {path:[],reason:"Cel jest niedostępny."};
 const targetIsObject=Boolean(objectAt(map,floor,goal.x,goal.y)),targetDoor=doorAt(map,floor,goal.x,goal.y),targetClosed=targetDoor&&(doors[targetDoor.id]||targetDoor.initial)!=="open";
 const goals=(targetIsObject||targetClosed?CARDINAL.map(([dx,dy])=>({x:goal.x+dx,y:goal.y+dy})):[goal]).filter(p=>passable(p.x,p.y)).map(p=>({...p,z:elevationAt(map,p.x,p.y,floor)}));
 if(!goals.length)return {path:[],reason:"Cel jest niedostępny."};
 const start={x:player.x,y:player.y,z:Number.isInteger(player.z)?player.z:elevationAt(map,player.x,player.y,floor)};
 const targets=new Set(goals.map(p=>key(p.x,p.y,p.z)));
 if(targets.has(key(start.x,start.y,start.z)))return {path:[],reason:targetClosed?"Podejdź do drzwi i użyj E / Otwórz.":targetIsObject?"Użyj E / Zbadaj.":"Jesteś na miejscu."};
 const result=searchLocalRoute(start,goals,{passable,diagonals:options.diagonals!==false,maxExpanded:Math.min(60000,w*h*2),cost:(x,y)=>options.preferRoads===false?1:routeTerrainCost(tileAt(map,floor,x,y)),step:(cur,x,y,dx,dy)=>{
  if(dx&&dy&&!localDiagonalClear({...cur,map,floor},dx,dy,doors,gateStates,extraBlocked))return null;
  const next=resolveSurfaceStep(map,cur,{x,y},floor);
  // No intermediate portal: local route cannot unexpectedly change floors/maps.
  if(transitionAt(map,floor,x,y)&&!targets.has(key(x,y,next.z)))return null;
  if(!next.allowed||map==="site-city1"&&!cityStepAllowed(cur.x,cur.y,x,y))return null;
  return next;
 }});
 return {...result,reason:result.path.length?null:result.limited?"Trasa zbyt złożona. Wybierz bliższy cel.":"Nie znaleziono trasy do celu."};
}
