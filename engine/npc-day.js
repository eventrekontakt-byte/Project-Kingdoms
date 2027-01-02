import {rasterize} from "./mfs/core.js?v=0.3.29";
import {findRoute,localDiagonalClear} from "./pathfinding.js?v=0.3.31";
import {localStepDuration} from "./movement.js?v=1.1.0";

const cell=p=>p.map+":"+p.x+","+p.y;
const same=(a,b)=>a.map===b.map&&a.x===b.x&&a.y===b.y;
const pos=({map,x,y})=>({map,x,y});
const onMap=(map,p)=>({map,x:p.x,y:p.y});
const status={supply:"zaopatrzenie",errand:"zaopatrzenie",sleep:"sen",breakfast:"śniadanie",work:"praca",lunch:"obiad",rest:"odpoczynek",supper:"kolacja"};
export function errandWindow(a,clock){
 if(!a.errand)return null;
 const t=clock.hour*60+clock.minute,index=a.index??0,start=495+(index*17)%125,second=790+(index*23)%130;
 return t>=start&&t<start+85?"errand0":t>=second&&t<second+85?"errand1":null;
}
function errandPending(a,clock,market){
 const slot=errandWindow(a,clock),r=market?.people?.[a.id];
 if(!slot||a.errandDone===clock.day+":"+slot||r?.marks?.[slot]>=clock.day)return false;
 if(a.errandKind==="delivery"&&r&&!r.cargo)return false;
 if(a.errandKind==="purchase"&&r&&(r.provisions>=1||!r.cash))return false;
 return true;
}
function timetable(a,clock,market){
 const t=clock.hour*60+clock.minute,offset=a.offset;
 if(t<345+offset||t>=1290+offset)return "sleep";
 if(t<405+offset)return "breakfast";
 if(t>=720+offset&&t<780+offset)return "lunch";
 if(errandPending(a,clock,market))return "errand";
 if(t<1050+offset)return "work";
 if(t<1140+offset)return "rest";
 if(t<1200+offset)return "supper";
 return "rest";
}
// S2: evaluate the existing authored schedule without moving the rendered actor.
export function residentAwayPhase(a,clock,market){
 if(!a.bed||!a.job||!Number.isInteger(a.offset))return null;
 const phase=timetable(a,clock,market),target=destination(a,phase);
 if(!target)return null;
 return {...a,...target,phase,activity:status[phase],working:phase==="work",sleeping:phase==="sleep",arrived:true,waiting:false,errandReady:phase==="errand",justAte:false};
}
export function onDuty(a,clock){
 const t=clock.hour*60+clock.minute,offset=a.offset||0;
 return a.phase==="work"&&a.working&&same(a,a.job)&&t>=405+offset&&t<1050+offset&&!(t>=720+offset&&t<780+offset);
}
function destination(a,phase){
 if(phase==="sleep")return a.bed;
 if(phase==="work")return a.job;
 if(phase==="errand")return a.errand;
 if(phase==="supply")return a.supplyTarget;
 if(phase==="lunch")return a.breakSpot;
 if(phase==="rest")return a.seat;
 return a.table;
}
export function residentFurniturePose(a,phase=a.phase){
 const target=destination(a,phase);
 if(!target||a.waiting||!same(a,target))return null;
 if(phase==="sleep"&&a.bedFurniture?.objectId)return a.bedFurniture;
 if(phase==="rest")return a.seatFurniture||null;
 if(["breakfast","lunch","supper"].includes(phase))return a.mealFurniture||null;
 return null;
}
function describe(a,phase,now=Infinity){
 a.phase=phase;
 const arrived=same(a,destination(a,phase))&&!(a.started>=0&&now<a.started+a.duration);
 const label=phase==="errand"?(a.errandKind==="delivery"?"dostawa":a.errandKind==="purchase"?"zakup zapasów":"zaopatrzenie")+(a.errandLabel?" · "+a.errandLabel:""):status[phase];
 a.activity=a.waiting?"czeka na przejście":arrived?label:"w drodze · "+label;
 a.arrived=arrived&&!a.waiting;
 a.sleeping=a.arrived&&phase==="sleep";
 a.furniturePose=a.arrived?residentFurniturePose(a,phase):null;
 a.working=arrived&&!a.waiting&&phase==="work";
}
function point(scene,k){return {map:scene.id,x:k%scene.width,y:Math.floor(k/scene.width)};}
export function startSchedule(v,bundle,q,p,clock,profiles){
 const outside=bundle.manifest.mapId;
 const scenes=bundle.scenes,street=scenes.get(outside),entries=new Map(),claimed=new Set(),taken=new Set([cell(p)]);
 const residents=v.actors.filter(a=>profiles.has(a.id));
 const excluded=new Set([cell(bundle.spawn)]);
 for(const e of street.worldExits||[])excluded.add(cell(onMap(outside,e)));
 for(const z of street.records.values())if(z.type==="N0"){
  for(const k of rasterize(z.geometry,street.width,street.height))excluded.add(cell(point(street,k)));
 }
 for(const [k,to] of street.portals){
  const scene=scenes.get(to.map);
  // External world/DEV links are not resident home/work interiors.
  if(!scene)continue;
  const exit=[...scene.portals].find(([,e])=>e.map===outside);
  if(!exit)continue;
  const [back,landing]=exit;
  entries.set(to.map,{parent:outside,up:point(street,k),front:point(street,k),back:point(scene,back),landing,inside:to,
   door:street.doors.get(k)?.id,name:bundle.buildings.get(to.map.split(".f")[0])?.name||to.map});
  claimed.add(cell(to));claimed.add(cell(landing));
 }
 // MFS interiors are separate scenes. Build a deterministic tree from the
 // authored reciprocal stair portals, not a synthetic floor/coordinate jump.
 for(const [map,entry] of entries){
  const scene=scenes.get(map),building=map.split(".f")[0];
  for(const [k,to] of scene.portals){
   const upper=scenes.get(to.map),up=point(scene,k);
   if(!upper||entries.has(to.map)||to.map.split(".f")[0]!==building||upper.level!==scene.level+1||scene.tile(up.x,up.y)!=="stairs-up")continue;
   const exit=[...upper.portals].find(([j,e])=>e.map===map&&upper.tile(j%upper.width,Math.floor(j/upper.width))==="stairs-down"&&
     Math.abs(e.x-up.x)+Math.abs(e.y-up.y)===1&&Math.abs(to.x-j%upper.width)+Math.abs(to.y-Math.floor(j/upper.width))===1);
   if(!exit)continue;
   const [back,landing]=exit;
   entries.set(to.map,{parent:map,up,front:entry.front,back:point(upper,back),landing,inside:to,door:entry.door,name:upper.name});
   claimed.add(cell(to));claimed.add(cell(landing));
  }
 }
 function free(t){
  const s=scenes.get(t?.map);
  if(!s||!Number.isInteger(t.x)||!Number.isInteger(t.y)||t.x<0||t.y<0||t.x>=s.width||t.y>=s.height)return false;
  const k=t.y*s.width+t.x;
  return !excluded.has(cell(t))&&!s.blocked(t.x,t.y)&&!s.portals.has(k)&&!s.doors.has(k)&&!s.objects.has(k);
 }
 // A resident at a table must not cut off the only route through a room.
 function cutsRoom(t){
  if(t.map===outside)return false;
  const near=({x,y,map})=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(([x,y])=>({map,x,y})).filter(free);
  const links=near(t);
  if(links.length<2)return false;
  const queue=[links[0]],seen=new Set([cell(t),cell(links[0])]);
  for(let i=0;i<queue.length;i++){
   for(const n of near(queue[i]))if(!seen.has(cell(n))){seen.add(cell(n));queue.push(n);}
   if(links.every(n=>seen.has(cell(n))))return false;
  }
  return true;
 }
 function spot(map,types,origin,avoid=null){
  const s=scenes.get(map),objects=[...s.records.values()];
  const refs=types.flatMap(type=>objects.filter(o=>o.type===type).map(o=>o.stations?.[0]?.approach||o.geometry));
  const ref=refs[0]||origin,options=[];
  for(let y=Math.max(0,ref.y-6);y<=Math.min(ref.y+6,s.height-1);y++)
  for(let x=Math.max(0,ref.x-6);x<=Math.min(ref.x+6,s.width-1);x++){
   const t={map,x,y},d=Math.abs(ref.x-x)+Math.abs(ref.y-y);
   if(d<=6&&!claimed.has(cell(t))&&(!avoid||!same(t,avoid))&&free(t))options.push({...t,d});
  }
  const pick=options.sort((a,b)=>a.d-b.d).find(t=>!cutsRoom(t))||options[0];
  if(!pick)throw Error("Brak miejsca w "+map);
  claimed.add(cell(pick));return pos(pick);
 }
 // Use the authored seating approach, just like player seating. A bench can
 // have multiple independent stations. Never assign the same physical seat twice.
 function seatAt(map,origin){
  const scene=scenes.get(map),options=[];
  for(const o of scene.records.values()){
   if(!["chair","farm_bench","bench","stool","rocking_chair"].includes(o.type)||o.geometry?.type!=="rect")continue;
   const g=o.geometry,related=scene.records.get(o.relatedObjectId)?.geometry;
   for(const station of o.stations||[]){
    if(!["sit","rest"].includes(station.action)||!station.approach)continue;
    const t=onMap(map,station.approach),x=Math.max(g.x,Math.min(g.x+g.w-1,t.x)),y=Math.max(g.y,Math.min(g.y+g.h-1,t.y));
    if(Math.abs(t.x-x)+Math.abs(t.y-y)!==1)continue;
    // If the authored approach would isolate part of the room, use another
    // legal adjacent tile for the same seat instead of blocking the passage.
    const approaches=[t,...[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({map,x:x+dx,y:y+dy}))];
    const approach=approaches.find(p=>free(p)&&!claimed.has(cell(p))&&!cutsRoom(p));
    if(!approach)continue;
    if(claimed.has(cell({map,x,y})))continue;
    const dx=related?related.x+related.w/2-x-.5:t.x-x,dy=related?related.y+related.h/2-y-.5:t.y-y;
    const direction=Math.abs(dx)>Math.abs(dy)?dx>0?"east":"west":dy<0?"north":"south";
    options.push({target:approach,pose:{clip:"sit",map,objectId:o.id,stationId:station.id,dining:!!related||["farm_bench","bench"].includes(o.type),x:x+.5,y:y+.5,depth:g.y+g.h+.02,direction},d:Math.abs(approach.x-origin.x)+Math.abs(approach.y-origin.y)});
   }
  }
  const best=options.sort((a,b)=>a.d-b.d)[0];
  if(best){claimed.add(cell(best.target));claimed.add(cell({map,x:Math.floor(best.pose.x),y:Math.floor(best.pose.y)}));}
  return best;
 }
 for(const a of v.actors){
  if(!profiles.has(a.id))taken.add(cell(a));
  if(!profiles.has(a.id)||a.important)claimed.add(cell(a));
 }
 for(const a of residents){
  const {home,bed:index=0,familyId}=profiles.get(a.id);
  if(familyId!=null){
   if(typeof familyId!=="string"||!familyId.trim()||familyId.length>80)throw Error("Niepoprawna rodzina "+a.id);
   a.familyId=familyId;
  }
  if(typeof home==="object"){
   const map=home.map||outside;
   if(map!==outside&&!entries.has(map))throw Error("Nieznany dom "+a.id);
   a.bed=spot(map,[],home);a.bedFurniture={...a.bed,w:1,h:1};continue;
  }
  const map=home;
  if(!entries.has(map))throw Error("Nieznany dom "+a.id);
  const bed=[...scenes.get(map).records.values()].filter(o=>o.type==="bed_single")[index];
  if(!bed?.stations?.[0]?.approach)throw Error("Brak łóżka "+a.id);
  if(claimed.has(cell(onMap(map,bed.stations[0].approach))))throw Error("Zajęte łóżko "+a.id);
  const g=bed.geometry;
  // CTL sleep is horizontal (head to the right); furniture rotation uses
  // the source bed facing north, so align the head to its actual pillow.
  a.bedFurniture={...g,objectId:bed.id,stationId:bed.stations[0].id,map,clip:"sleep",x:g.x+g.w/2,y:g.y+g.h/2,depth:g.y+g.h+.02,direction:"south",rotation:((bed.rotation||0)-90)*Math.PI/180};
  a.bed=onMap(map,bed.stations[0].approach);claimed.add(cell(a.bed));
 }
 const previous=q.routines||{};
 q.routines={};
 residents.forEach((a,i)=>{
  const {job,station,offset}=profiles.get(a.id),map=a.bed.map;
  a.offset=offset??i*13%46;a.outside=outside;
  const seat=seatAt(map,a.bed);
  a.seatFurniture=seat?.pose||null;
  a.seat=seat?.target||spot(map,[],a.bed);
  // Meals take place at home, using a reserved chair/bench when available.
  // Without a free chair the resident stands at a real table; no phantom seats.
  a.table=seat?.pose.dining?seat.target:spot(map,["farm_table","table_small","table_large","stove"],a.bed);
  a.mealFurniture=seat?.pose.dining?seat.pose:null;
  const targetMap=job.map||outside;
  if(targetMap!==outside&&!entries.has(targetMap))throw Error("Nieznana praca "+a.id);
  const origin=Number.isInteger(job.x)?job:entries.get(targetMap)?.inside;
  if(!origin)throw Error("Brak stanowiska "+a.id);
  a.job=a.important&&same(a,onMap(targetMap,origin))&&free(a)?pos(a):spot(targetMap,station?[station]:[],origin);
  if(same(a.table,a.job)){
   a.table=spot(map,["farm_table","table_small","table_large","stove"],a.bed,a.job);
   a.mealFurniture=null;
  }
  a.breakSpot=a.table;
 });
 const byId=new Map(residents.map(a=>[a.id,a]));
 for(const a of residents){
  const profile=profiles.get(a.id),recipientId=profile.shop?.delivery?.[0]||profile.errandShop;
  if(!profile.errand)continue;
  const recipient=byId.get(recipientId);
  if(recipientId&&!recipient)throw Error("Nieznany odbiorca "+a.id);
  if(recipient){
   a.errand=spot(recipient.job.map,[],recipient.job);
   a.errandKind=profile.shop?.delivery?"delivery":"purchase";
   a.errandLabel=profiles.get(recipientId).shop?.name||recipient.name;
   a.errandRecipient=recipient.id;
   a.errandTargetJob=recipient.job;
  }else{
   a.errand=spot(outside,[],profile.errand);
   a.errandKind="visit";
  }
 }
 residents.forEach(a=>{
  const phase=timetable(a,clock,q.market),target=destination(a,phase),saved=previous[a.id];
  const initial=[saved,target,a.bed,a.table,a.seat,a.job].find(t=>t&&(t.map===outside||entries.has(t.map))&&free(t)&&!taken.has(cell(t)));
  if(!initial)throw Error("Brak wolnego miejsca "+a.id);
  Object.assign(a,pos(initial),{floor:0,route:[],started:-1,wait:0});
  taken.add(cell(a));describe(a,phase);q.routines[a.id]=pos(a);
 });
 v.day={entries,residents,scenes,outside};
}
export function whereabouts(v,a){
 const room=v.day?.entries.get(a.map);
 return (room?room.name:"("+a.x+", "+a.y+")")+(a.activity?" · "+a.activity:"");
}
// Physical, directed hops between rooms. Every hop must still refer to the
// actual scene portal, and its landing must be a real walkable non-portal tile.
export function scheduleHops(v,from,to){
 if(!v.day)return null;
 const {entries,scenes,outside}=v.day;
 const chain=map=>{
  const result=[map];
  while(map!==outside){
   map=entries.get(map)?.parent;
   if(!map||result.includes(map))return null;
   result.push(map);
  }
  return result;
 };
 const a=chain(from),b=chain(to);
 if(!a||!b)return null;
 const common=a.find(map=>b.includes(map)),maps=[...a.slice(0,a.indexOf(common)+1),...b.slice(0,b.indexOf(common)).reverse()],hops=[];
 for(let i=0;i<maps.length-1;i++){
  const map=maps[i],dest=maps[i+1],entry=entries.get(map),child=entries.get(dest),down=entry?.parent===dest,
    trigger=down?entry.back:child?.parent===map?child.up:null,expected=down?entry?.landing:child?.inside;
  const scene=scenes.get(map),room=scenes.get(dest);
  if(!trigger||!expected||!scene||!room)return null;
  const k=trigger.y*scene.width+trigger.x,arrival=scene.portals.get(k),j=arrival?.y*room.width+arrival?.x;
  if(!arrival||!same(arrival,expected)||arrival.floor!==0||arrival.map!==dest||scene.blocked(trigger.x,trigger.y)||room.blocked(arrival.x,arrival.y)||
     scene.objects.has(k)||room.portals.has(j)||room.doors.has(j)||room.objects.has(j))return null;
  hops.push({trigger,arrival,door:scene.doors.get(k)});
 }
 return hops;
}
export function threshold(v,from,to){
 return scheduleHops(v,from,to)?.[0]?.trigger??null;
}
// A visit is a short interaction at a real destination, rather than an 85-minute
// idle pose. Economic settlement is performed by the market only when ready.
export function playerSeatBlocks(a,phase,seat){
 const pose=phase==="rest"?a.seatFurniture:["breakfast","lunch","supper"].includes(phase)?a.mealFurniture:null;
 return !!(seat&&pose&&seat.map===pose.map&&seat.objectId===pose.objectId&&(seat.stationId===pose.stationId||Math.floor(seat.x)===Math.floor(pose.x)&&Math.floor(seat.y)===Math.floor(pose.y)));
}
export function stepDay(v,q,p,clock,now,focus,path=[],doors={},playerSeat=null,external=[],phaseFor=null){
 const {residents,scenes}=v.day;
 const used=new Set([...v.actors,...external].map(cell));used.add(cell(p));
 for(const a of residents)if(a.started>=0&&now<a.started+a.duration){
  used.add(cell({map:a.map,x:a.fromX,y:a.fromY}));
  if(a.fromX!==a.x&&a.fromY!==a.y){used.add(cell({map:a.map,x:a.fromX,y:a.y}));used.add(cell({map:a.map,x:a.x,y:a.fromY}));}
 }
 let prev=p;
 for(const t of path.slice(0,6)){
  used.add(cell(onMap(p.map,t)));used.add(cell({map:p.map,x:t.x,y:prev.y}));used.add(cell({map:p.map,x:prev.x,y:t.y}));prev=t;
 }
 let changed=false;
 for(const a of residents){
  if(a.id===focus||a.talk||a.wait>now)continue;
  const phase=phaseFor?.(a)||timetable(a,clock,q.market),target=destination(a,phase),oldActivity=a.activity;
  if(phase!==a.phase){a.route=[];a.waiting=false;a.errandStarted=null;a.errandReady=false;changed=true;}
  if(playerSeatBlocks(a,phase,playerSeat)){if(!a.waiting)changed=true;a.waiting=true;a.route=[];a.wait=now+400;describe(a,phase,now);continue;}
  describe(a,phase,now);
  if(same(a,target)){
   a.waiting=false;describe(a,phase,now);
   if(phase==="errand"){
    if(a.errandStarted==null){
     a.errandStarted=now;
     const job=a.errandTargetJob;if(job)a.direction=job.x>a.x?"right":job.x<a.x?"left":job.y>a.y?"down":"up";
     changed=true;
    }
    if(now-a.errandStarted>=1000&&!a.errandReady){
     a.errandReady=true;
     if(!q.market?.people?.[a.id])a.errandDone=clock.day+":"+errandWindow(a,clock);
     changed=true;
    }
   }
   if(a.activity!==oldActivity)changed=true;
   continue;
  }
  a.errandStarted=null;a.errandReady=false;
  const delay=()=>{if(!a.waiting)changed=true;a.waiting=true;a.route=[];a.wait=now+400;describe(a,phase,now);};
  const hop=a.map===target.map?null:scheduleHops(v,a.map,target.map)?.[0];
  if(a.map!==target.map&&!hop){delay();continue;}
  const goal=hop?.trigger||target,door=hop?.door;
  const closed=door&&(doors[door.id]||door.initial)!=="open";
  if(closed&&Math.abs(goal.x-a.x)+Math.abs(goal.y-a.y)===1){delay();continue;}
  const extraBlocked=(x,y)=>(x!==a.x||y!==a.y)&&used.has(cell({map:a.map,x,y}));
  if(!a.route.length){
   const r=findRoute(a,goal,closed?{...doors,[door.id]:"open"}:doors,{},{extraBlocked,localOnly:true});
   const last=r.path.at(-1);
   if(!last||last.x!==goal.x||last.y!==goal.y){delay();continue;}
   a.route=r.path;
  }
  const t=onMap(a.map,a.route[0]),s=scenes.get(a.map),k=t.y*s.width+t.x,dx=t.x-a.x,dy=t.y-a.y;
  const portal=s.portals.get(k),next=portal?pos(portal):t,stepDoor=s.doors.get(k);
  if((!dx&&!dy)||Math.abs(dx)>1||Math.abs(dy)>1||(portal&&(!hop||!same(hop.trigger,t)||!same(hop.arrival,portal)))||(stepDoor&&(doors[stepDoor.id]||stepDoor.initial)!=="open")||s.blocked(t.x,t.y)||used.has(cell(next))||used.has(cell(t))||
     dx&&dy&&!localDiagonalClear(a,dx,dy,doors,{},extraBlocked)){delay();continue;}
  // Keep the same cadence and geometric diagonal speed as the player. A
  // slight timer overshoot is absorbed rather than pausing each tile.
  const duration=localStepDuration(dx,dy,a.needPace??1),started=a.started>=0&&a.wait<=now&&now-a.wait<=65?a.wait:now;
  a.route.shift();if(portal)a.route=[];used.add(cell(next));
  if(dx&&dy){used.add(cell({map:a.map,x:t.x,y:a.y}));used.add(cell({map:a.map,x:a.x,y:t.y}));}
  a.direction=dx>0?"right":dx<0?"left":dy>0?"down":"up";
  Object.assign(a,{fromX:a.x,fromY:a.y,started:portal?-1:started,duration,wait:started+duration,waiting:false,...next});
  describe(a,phase,now);q.routines[a.id]=pos(a);changed=true;
 }
 return changed;
}
