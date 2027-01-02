import {layout,walkInside,open,free} from "./city-interior.js?v=1.1.0";
import {courier,deliver} from "./city-trade.js?v=1.7.0";
import {stationResourceKeys,stationClaimFor} from "../systems/station-access.js?v=1.0.0";
const recipes={
 mill:{kind:2,type:"millstone",action:"mill",duration:12,direction:"up",name:"Przemiał zboża"},
 bakery:{kind:3,type:"stove",action:"cook",duration:18,direction:"down",name:"Wypiek chleba"}
};
const cache=new WeakMap();
const at=(n,p)=>n.map===p.map&&n.x===p.x&&n.y===p.y;
export function workshop(city,stop,refresh=false){
 const r=recipes[stop?.type];
 if(!r)return null;
 if(cache.has(stop)){const prior=cache.get(stop);if(!refresh||liveWorkshop(city,prior))return prior;}
 const house=layout(city,stop);
 for(const map of house.floors)for(const obj of city.scenes.get(map).records.values()){
  if(obj.type!==r.type)continue;
  const st=obj.stations?.find(t=>t.action===r.action&&t.capacity>0);
  if(!st)continue;
  const site={...r,house,stop,target:{map,...st.approach},station:st.id,objectId:obj.id,resourceKeys:stationResourceKeys(obj,st)};
  cache.set(stop,site);return site;
 }
 return null;
}
// The cached layout locates the original worksite; mutable scene data is
// checked at every phase boundary, including directly before settlement.
export function liveWorkshop(city,site){
 if(!site?.target)return false;
 const f=city.scenes.get(site.target.map),o=f?.records.get(site.objectId),st=o?.stations?.find(t=>t.id===site.station);
 if(!st||o.type!==site.type||st.action!==site.action||!Number.isSafeInteger(st.capacity)||st.capacity<1||st.approach?.x!==site.target.x||st.approach?.y!==site.target.y)return false;
 const {x,y}=site.target;
 return x>=0&&y>=0&&x<f.width&&y<f.height&&!f.blocked(x,y)&&!f.portals.has(y*f.width+x)&&stationResourceKeys(o,st).every(k=>site.resourceKeys.includes(k));
}
function competing(city,site,n,actors){
 const scene=city.scenes.get(site.target.map),object=scene?.records.get(site.objectId),station=object?.stations?.find(st=>st.id===site.station);
 if(!station)return true;
 return stationClaimFor(actors,scene,object,station,{exclude:n}).status!=="free";
}
export function needsWorkshop(n){
 return [2,3].includes(n.account.parcel?.kind);
}
function job(site,phase="enter"){
 return {id:site.stop.id,station:site.station,name:site.name,phase,remaining:site.duration,target:{...site.target},resourceKeys:[...site.resourceKeys],objectId:site.objectId,type:site.type,action:site.action,direction:site.direction};
}
export function workshopPose(city,n){
 const w=n.work;
 if(!city||w?.phase!=="perform"||n.danger||n.escaped||n.departed||(n.vitals?.hp??1)<=0||!liveWorkshop(city,w)||!at(n,w.target))return null;
 return {clip:w.type==="millstone"?"mill":"cook",direction:w.direction,dx:0,dy:0};
}
export function startWorkshop(city,n,stop,actors,player,doors,now){
 const site=workshop(city,stop,true);
 if(!liveWorkshop(city,site)||n.danger||n.departed||n.escaped||(n.vitals?.hp??1)<=0||site.kind!==n.account.parcel?.kind||n.account.parcel.to!==stop.id||competing(city,site,n,actors))return false;
 if(!open(site.house,doors)||!free(site.house.entry,n,actors,player))return false;
 n.indoor={x:n.x,y:n.y};n.work=job(site);
 Object.assign(n,site.house.entry,{started:-1,nextMove:now+440,path:[],delivery:null,goal:null,goalName:null});
 return true;
}
export function saveWorkshop(n){
 if(!n.work)return {};
 const {id,phase,remaining,since}=n.work;
 return {work:{id,phase,...(phase==="perform"?{since,remaining}:{}),map:n.map,x:n.x,y:n.y}};
}
export function restoreWorkshop(city,n,raw,points,actors,player,minute,anchor){
 if(!raw||n.home.sleep||n.routine)return;
 const stop=points.find(p=>p.id===raw.id),site=workshop(city,stop);
 const street=city.scenes.get(city.manifest.mapId);
 if(!site||competing(city,site,n,actors)||anchor.x!==stop.cell%street.width||anchor.y!==Math.floor(stop.cell/street.width))return;
 const f=site.house.floors.includes(raw.map)&&city.scenes.get(raw.map);
 if(!f||!Number.isInteger(raw.x)||!Number.isInteger(raw.y)||f.blocked(raw.x,raw.y)||f.portals.has(raw.y*f.width+raw.x)||!free(raw,n,actors,player))return;
 const parcel=n.account.parcel;
 const active=liveWorkshop(city,site)&&parcel?.to===stop.id&&parcel.kind===site.kind;
 const task=job(site,active?"enter":"exit");
 if(raw.phase==="exit")task.phase="exit";
 else if(active&&raw.phase==="perform"&&at(raw,site.target)&&Number.isSafeInteger(raw.remaining)&&raw.remaining>0&&raw.remaining<=site.duration&&Number.isSafeInteger(raw.since)&&raw.since>=0&&raw.since<=minute){
  Object.assign(task,{phase:"perform",remaining:raw.remaining,since:raw.since});
 }
 n.work=task;n.indoor={x:anchor.x,y:anchor.y};n.returning=false;
 Object.assign(n,{map:raw.map,x:raw.x,y:raw.y,goal:null,goalName:null});
}
function finish(n){
 n.work.phase="exit";delete n.work.since;delete n.roomRoute;
}
function valid(n,points,clock){
 return !n.danger&&!n.departed&&!n.escaped&&(n.vitals?.hp??1)>0&&n.account.parcel?.to===n.work.id&&courier(n,clock.day,clock.hour,points)?.id===n.work.id;
}
export function advanceWorkshop(city,n,points,clock,minute,elapsed,actors=[]){
 const w=n.work;
 if(!w||w.phase==="exit"||minute===null)return;
 if(!valid(n,points,clock)){finish(n);return;}
 if(!liveWorkshop(city,w)){finish(n);return;}
 if(w.phase!=="perform")return;
 const stop=points.find(p=>p.id===w.id),site=workshop(city,stop);
 if(!liveWorkshop(city,site)||!at(n,w.target)||w.station!==site.station||competing(city,site,n,actors)){finish(n);return;}
 const delta=Math.min(elapsed,minute-w.since);
 if(delta<=0)return;
 w.since=minute;w.remaining=Math.max(0,w.remaining-delta);
 if(w.remaining===0){
  // The trade ledger rechecks stock, capacity, profession and wages atomically.
  deliver(n,clock.day,clock.hour,points,stop.cell,n.market);
  finish(n);
 }
}
export function stepWorkshop(city,n,actors,player,doors,minute,now,used,points,clock){
 const w=n.work,stop=points.find(p=>p.id===w.id),site=workshop(city,stop);
 if(!site)return false;
 if(w.phase!=="exit"&&(!valid(n,points,clock)||!liveWorkshop(city,w)||competing(city,site,n,actors)))finish(n);
 if(w.phase==="perform")return false;
 const target=w.phase==="exit"?site.house.entry:w.target;
 if(!at(n,target))return walkInside(city,site.house,n,target,actors,player,now);
 if(w.phase==="enter"){
  w.phase="perform";w.since=minute;n.direction=site.direction;n.started=-1;
 }else{
  if(!open(site.house,doors)||n.danger||used.has(stop.cell))return false;
  used.add(stop.cell);Object.assign(n,n.indoor,{map:city.manifest.mapId,started:-1,nextMove:now+440});
  delete n.work;delete n.indoor;delete n.roomRoute;
 }
 return true;
}
