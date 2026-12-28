// Story actors share authoritative encounter coordinates. Only the player-facing
// entrance policy is time-dependent; residents retain access to their own homes.
export const VILLAGE="brzezina_001",INN=VILLAGE+".b001.f0";
import {validLocation,blocked,doorAt} from "./world.js?v=0.3.29";
const cardinal=[[1,0],[-1,0],[0,1],[0,-1]];
const d=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const night=clock=>clock.hour>=22||clock.hour<6;
export const privateNightEntry=(clock,source,dest,homes)=>night(clock)&&source===VILLAGE&&homes.has(dest?.map);
export const darkInterior=(clock,map,interior=map.startsWith(VILLAGE+".")||map.startsWith("interior-"))=>interior&&(clock.hour>=20||clock.hour<6);
function accessible(scene,x,y){return !!scene&&Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.blocked(x,y);}
function occupants(state,actors,map,x,y,except,floor=0){return [state.player,...Object.values(state.encounter?.actors||{}),...actors].some(a=>a&&!a.escaped&&!a.departed&&(except===undefined||a.id!==except)&&a.map===map&&(a.floor??0)===floor&&a.x===x&&a.y===y&&(a.vitals?.hp??a.hp??1)>0);}
export function portalArrivalAvailable(state,dest,actors=[]){
 if(!dest||!validLocation(dest.map,dest.floor)||!Number.isInteger(dest.x)||!Number.isInteger(dest.y)||blocked(dest.map,dest.floor,dest.x,dest.y))return false;
 const door=doorAt(dest.map,dest.floor,dest.x,dest.y);
 if(door&&(state.doors?.[door.id]||door.initial)!=="open")return false;
 return !occupants({...state,player:null},actors,dest.map,dest.x,dest.y,undefined,dest.floor);
}
export function followsPortal(a,previous){return !!a&&!a.escaped&&!a.departed&&a.vitals?.hp>0&&a.order!=="hold"&&a.map===previous.map&&a.floor===previous.floor;}
export function planPartyPortal(state,previous,dest,scene,actors=[],bringParty=true){
 if(!portalArrivalAvailable(state,dest,actors))return null;
 const copies={...state.encounter?.actors},arrivals=[];
 if(bringParty)for(const id of state.encounter?.members||[]){
  const a=copies[id];if(!followsPortal(a,previous))continue;
  copies[id]={...a};
  if(!followThroughDoor({player:dest,encounter:{actors:copies}},copies[id],previous,dest,scene,actors))return null;
  arrivals.push(copies[id]);
 }
 return arrivals;
}
export function followThroughDoor(state,j,previous,dest,scene,actors=[]){
 if(!followsPortal(j,previous)||scene?.id!==dest.map||!accessible(scene,dest.x,dest.y))return false;
 const seen=new Set(),queue=[{x:dest.x,y:dest.y}];
 for(let i=0;i<queue.length&&i<32;i++){
  const p=queue[i];for(const [dx,dy] of cardinal){const x=p.x+dx,y=p.y+dy,k=y*scene.width+x;
   if(seen.has(k)||!accessible(scene,x,y)||scene.portals?.has(k)||scene.doors?.has(k))continue;seen.add(k);
   if(!occupants(state,actors,dest.map,x,y,j.id)){Object.assign(j,{map:dest.map,floor:dest.floor,x,y,cooldown:0,movePace:"walk"});return true;}
   queue.push({x,y});
  }
 }
 return false;
}
const waits=new Map(),activities=new Map();
export function resetRefugeeMotion(){waits.clear();activities.clear();}
function nextTile(scene,actor,target,canStep){
 const queue=[{x:actor.x,y:actor.y,first:null}],seen=new Set([actor.y*scene.width+actor.x]);
 for(let i=0;i<queue.length;i++){const p=queue[i];if(d(p,target)===0)return p.first;
  for(const [dx,dy] of cardinal){const x=p.x+dx,y=p.y+dy,k=y*scene.width+x;if(seen.has(k)||!accessible(scene,x,y)||!canStep(x,y,k))continue;seen.add(k);queue.push({x,y,first:p.first||{x,y,direction:dx>0?"east":dx<0?"west":dy>0?"south":"north"}});}
 }
 return null;
}
export function stepRefugees(state,bundle,actors,now){
 const exterior=bundle?.scenes.get(VILLAGE),interior=bundle?.scenes.get(INN);
 if(!exterior||!interior)return false;
 const entries=[...exterior.portals].filter(([,p])=>p.map===INN);
 if(!entries.length)return false;
 let changed=false;
 const group=Object.values(state.encounter?.actors||{}).filter(a=>a.escort&&!a.escaped&&!a.departed&&a.map===VILLAGE&&a.vitals?.hp>0);
 for(const a of group){
  if(now<(waits.get(a.id)||0))continue;
  waits.set(a.id,now+420);
  const entry=entries.reduce((best,e)=>d(a,{x:e[0]%exterior.width,y:Math.floor(e[0]/exterior.width)})<d(a,{x:best[0]%exterior.width,y:Math.floor(best[0]/exterior.width)})?e:best,entries[0]);
  const [k,to]=entry,target={x:k%exterior.width,y:Math.floor(k/exterior.width)};
  const tile=nextTile(exterior,a,target,(x,y,key)=>{
   const door=exterior.doors?.get(key);return (!door||(state.doors?.[door.id]||door.initial)==="open")&&(!exterior.portals.has(key)||key===k)&&!occupants(state,actors,VILLAGE,x,y,a.id);
  });
  if(!tile&&d(a,target)!==0)continue;
  if(!tile||d(tile,target)===0){
   const door=exterior.doors?.get(k);if(door&&(state.doors?.[door.id]||door.initial)!=="open")continue;
   const landing=[to,...cardinal.map(([dx,dy])=>({x:to.x+dx,y:to.y+dy}))].find(p=>accessible(interior,p.x,p.y)&&!interior.portals.has(p.y*interior.width+p.x)&&!occupants(state,actors,INN,p.x,p.y,a.id));
   if(!landing)continue;Object.assign(a,{map:INN,floor:0,x:landing.x,y:landing.y,movePace:"walk"});changed=true;continue;
  }
  Object.assign(a,tile,{movePace:"walk",moveDurationMs:420});changed=true;
 }
 // Guests spread into the public room to keep the threshold clear.
 const guests=[...Object.values(state.encounter?.actors||{}).filter(a=>a.escort&&!a.escaped&&!a.departed&&a.map===INN&&a.vitals?.hp>0),...actors.filter(a=>a.innGuest&&a.map===INN&&!a.talking)];
 for(const a of guests){
  if(now<(waits.get(a.id)||0))continue;waits.set(a.id,now+650);
  const to=entries[0][1],spots=[];
  for(let y=0;y<interior.height;y++)for(let x=0;x<interior.width;x++)if(d({x,y},to)>=3&&accessible(interior,x,y)&&!interior.portals.has(y*interior.width+x)&&!occupants(state,actors,INN,x,y,a.id))spots.push({x,y});
  const index=guests.indexOf(a),phase=activities.get(a.id)||{phase:index,target:null,until:0};
  if(now<phase.until)continue;
  const fixtures=[...(interior.records?.values()||[])].filter(o=>["bar","table_large","table_small","bench","chair","water_jug_stand"].includes(o.type));
  if(!phase.target){
   const typeOrder=a.id==="inn_helper"?["bar","water_jug_stand","table_large"]:a.id==="inn_merchant"?["table_large","bar","table_small"]:a.id==="inn_bard"?["bench","table_small","bar"]:["table_large","bar","bench","chair"];
   const types=typeOrder[phase.phase%typeOrder.length],matches=fixtures.filter(o=>o.type===types);
   const f=matches[phase.phase%Math.max(1,matches.length)]||fixtures[phase.phase%Math.max(1,fixtures.length)],g=f?.geometry;
   const targets=g?spots.slice().sort((p,q)=>d(p,g)-d(q,g)):spots.slice().sort((p,q)=>p.y-q.y||p.x-q.x);
   phase.target=targets.find(t=>d(a,t)>1&&nextTile(interior,a,t,(x,y,k)=>!interior.portals.has(k)&&!occupants(state,actors,INN,x,y,a.id)))||null;
   activities.set(a.id,phase);
  }
  if(!phase.target)continue;
  if(d(a,phase.target)===0){a.innActivity=phase.phase%2?"work":"rest";phase.phase++;phase.target=null;phase.until=now+3500+index*450;changed=true;continue;}
  const step=nextTile(interior,a,phase.target,(x,y,k)=>!interior.portals.has(k)&&!occupants(state,actors,INN,x,y,a.id));
  if(step){delete a.innActivity;Object.assign(a,{fromX:a.x,fromY:a.y,started:now,duration:650},step,{movePace:"walk",moveDurationMs:650});changed=true;}else phase.target=null;
 }
 return changed;
}
