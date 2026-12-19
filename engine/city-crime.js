import {addItems} from "../systems/inventory.js?v=1.2.0";
import {gameMinute} from "./city-npc-needs.js?v=1.0.0";
import {canGreet} from "./city-player.js?v=1.2.0";
import {radius,react} from "./city-danger.js?v=1.1.0";
import {releaseCityRoutine} from "./city-npc-routine.js?v=1.2.0";
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
// Trace the cells touched by the segment, including both sides at a corner.
export function clearView(scene,a,b,doors={}){
 if(![a.x,a.y,b.x,b.y].every(Number.isInteger))return false;
 let x=a.x,y=a.y,i=0,j=0;
 const dx=Math.abs(b.x-x),dy=Math.abs(b.y-y),sx=Math.sign(b.x-x),sy=Math.sign(b.y-y);
 const clear=(u,v)=>{
  const door=scene.doors.get(v*scene.width+u);
  return !scene.blocked(u,v)&&(!door||(doors[door.id]??door.initial)==="open");
 };
 while(i<dx||j<dy){
  const diff=(2*i+1)*dy-(2*j+1)*dx;
  if(!diff&&(!clear(x+sx,y)||!clear(x,y+sy)))return false;
  if(diff<=0){x+=sx;i++;}
  if(diff>=0){y+=sy;j++;}
  if(!clear(x,y))return false;
 }
 return true;
}
export function canRob(state,n){
 const now=gameMinute(state.clock);
 return n.map==="city_001"&&canGreet(state,n)&&distance(n,state.player)===1&&n.home?.food>0&&
  !n.reputation?.thefts?.some(e=>e.victim===n.id&&now-e.at<1440);
}
export function robBread(state,actors,n,scene){
 const p=state.player,now=gameMinute(state.clock);
 if(!actors.includes(n)||!canRob(state,n)||scene?.id!==p.map||!clearView(scene,p,n,state.doors))
  return {ok:false,message:"Nie można teraz zabrać chleba."};
 const range=state.clock.hour>=20||state.clock.hour<6?3:6;
 const seen=actors.filter(a=>a.map===p.map&&a.vitals.hp>0&&!a.indoor&&
  (a===n||distance(a,p)<=range&&clearView(scene,a,p,state.doors)&&clearView(scene,a,n,state.doors)));
 if(!addItems(state.inventory,[{itemId:"bread",quantity:1}]).length)return {ok:false,message:"Brak miejsca na chleb."};
 n.home.food--;
 let fleeing=0;
 for(const a of seen){
  const r=a.reputation;
  r.thefts=[{at:now,victim:n.id,source:a.id,heard:now},...(r.thefts||[]).filter(t=>t.victim!==n.id)];
  if(a===n||a.personality.courage<50){
   a.danger={x:p.x,y:p.y,until:now+radius(a)-2};delete a.escapeRoute;fleeing++;
  }
 }
 react(actors,now,null,releaseCityRoutine);
 return {ok:true,witnesses:seen.length-1,fleeing,message:"Zabierasz chleb. "+n.name+" woła o pomoc!"};
}
