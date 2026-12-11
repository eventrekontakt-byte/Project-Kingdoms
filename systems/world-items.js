import {addItems,definition,itemName,NATURAL_ORIGIN} from "./inventory.js?v=1.2.0";
// State uses existing campaign-local objects delta. Tile coordinates and resource IDs are stable.
const key=(p,kind)=>"worlditem:"+kind+":"+p.map+":"+p.floor+":"+p.x+":"+p.y;
const indexCache=new WeakMap();
export function resourceIndex(art){
 if(!art?.plan)return null;
 if(!indexCache.has(art.plan)){
  const rows=new Map();for(const e of art.plan.instances)if(e.kind==="detail"&&definition("nature."+e.assetId)&&art.images.has(e.path))rows.set(e.x+":"+e.y,e);
  indexCache.set(art.plan,rows);
 }
 return indexCache.get(art.plan);
}
export function groundItems(state,p){const rows=state.objects?.[key(p,"drop")]?.loot;return Array.isArray(rows)?rows:[];}
export function placeGroundItem(state,p,row){state.objects||={};const rows=groundItems(state,p);addItems(rows,[row]);state.objects[key(p,"drop")]={loot:rows};}
export function gathered(state,p,e){return !!state.objects?.[key(p,"gather")+":"+e.assetId]?.taken;}
export function resourceAt(state,p,art){if(p.floor!==0)return null;const e=resourceIndex(art)?.get(p.x+":"+p.y);return e&&!gathered(state,p,e)?e:null;}
const inReach=(a,b)=>a.map===b.map&&a.floor===b.floor&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=1;
export function nearbyWorldItems(state,art,bounds){
 const p=state.player,out=[];
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
  const pos={map:p.map,floor:p.floor,x:p.x+dx,y:p.y+dy};if(pos.x<0||pos.y<0||pos.x>=bounds.w||pos.y>=bounds.h)continue;
  const items=groundItems(state,pos),resource=resourceAt(state,pos,art);
  if(items.length||resource)out.push({pos,items,resource});
 }
 return out;
}
function takeAmount(from,to,uid,amount){
 const row=from.find(r=>r.uid===uid);
 if(!row||!Number.isSafeInteger(amount)||amount<1||amount>row.quantity)return {ok:false,message:"Nieprawidłowa ilość."};
 const moved={...row,quantity:amount};addItems(to,[moved]);row.quantity-=amount;if(!row.quantity)from.splice(from.indexOf(row),1);
 return {ok:true,message:itemName(moved)+" ×"+amount};
}
export function dropItem(state,uid,amount){
 if(Object.values(state.equipment||{}).includes(uid))return {ok:false,message:"Najpierw zdejmij wyposażenie."};
 const p=state.player,k=key(p,"drop");state.objects||={};
 const rows=groundItems(state,p),result=takeAmount(state.inventory,rows,uid,amount);
 if(result.ok){state.objects[k]={loot:rows};result.message="Odłożono na ziemię: "+result.message;}
 return result;
}
export function pickupItem(state,p,uid,amount){
 if(!inReach(state.player,p))return {ok:false,message:"Podejdź bliżej."};
 const rows=groundItems(state,p),result=takeAmount(rows,state.inventory,uid,amount);
 if(result.ok){if(!rows.length)delete state.objects[key(p,"drop")];result.message="Podniesiono: "+result.message;}
 return result;
}
export function gatherResource(state,p,art){
 if(!inReach(state.player,p))return {ok:false,message:"Podejdź bliżej."};
 const e=resourceAt(state,p,art);if(!e)return {ok:false,message:"Nie ma tu dostępnego zasobu."};
 const id="nature."+e.assetId;state.objects||={};
 addItems(state.inventory,[{itemId:id}],{owner:"gracz",origin:NATURAL_ORIGIN,legal:"legal"});
 state.objects[key(p,"gather")+":"+e.assetId]={taken:true};
 return {ok:true,message:"Zebrano: "+definition(id).name};
}
