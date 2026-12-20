import {findRoute} from "./pathfinding.js?v=0.3.31";

const outside="brzezina_001";
const plans={
 // home, bed index, workplace, preferred furnishing
 scout:[26,0],elder:[28,0],inn:[31,0],smith:[33,0],herbal:[32,0],guard:[26,1],saw:[30,0],
 local0:[23,0,23,"farm_table"],local1:[13,0,12,"grain_bin"],local2:[30,1,6,"carpentry_bench"],
 local3:[27,0,27,"table_small"],local4:[15,0,3,"stove"],local5:[19,0,34,"horse_trough"],
 local6:[29,0,11,"counter"],local7:[21,0,2,"millstone"],local8:[28,1,28,"table_small"],
 local9:[17,0,4,"log_stack"],local10:[27,1,10,"alchemy"],local11:[25,0,0,"river"]
};
const cell=p=>p.map+":"+p.x+","+p.y;
const same=(a,b)=>a.map===b.map&&a.x===b.x&&a.y===b.y;
const pos=({map,x,y})=>({map,x,y});
// Delivery points near the shop, granary, workshops, farms and inn.
const errands=[[75,45],[36,109],[105,58],[75,46],[58,60],[31,96],[58,61],[22,86],[74,45],[104,71],[44,70],[58,59]];
const room=n=>outside+".b"+String(n).padStart(3,"0")+".f0";
const onMap=(map,p)=>({map,x:p.x,y:p.y});
const status={errand:"zaopatrzenie",sleep:"sen",breakfast:"śniadanie",work:"praca",lunch:"obiad",rest:"odpoczynek",supper:"kolacja"};
function timetable(a,clock){
 const t=clock.hour*60+clock.minute,offset=a.offset;
 if(t<345+offset||t>=1290+offset)return "sleep";
 if(t<405+offset)return "breakfast";
 if(t>=720+offset&&t<780+offset)return "lunch";
 if(a.errand){
  const start=495+(a.index*17)%125,second=790+(a.index*23)%130;
  if((t>=start&&t<start+85)||(t>=second&&t<second+85))return "errand";
 }
 if(t<1050+offset)return "work";
 if(t<1140+offset)return "rest";
 if(t<1200+offset)return "supper";
 return "rest";
}
export function onDuty(a,clock){return timetable(a,clock)==="work"&&same(a,a.job);}
function destination(a,phase){
 if(phase==="sleep")return a.bed;
 if(phase==="work")return a.job;
 if(phase==="errand")return a.errand;
 if(phase==="lunch")return a.breakSpot;
 if(phase==="rest")return a.seat;
 return a.table;
}
function describe(a,phase){
 a.phase=phase;
 a.activity=a.waiting?"czeka na przejście":same(a,destination(a,phase))?status[phase]:"w drodze · "+status[phase];
 a.sleeping=a.activity==="sen";
 a.working=a.activity==="praca";
}
function point(scene,k){return {map:scene.id,x:k%scene.width,y:Math.floor(k/scene.width)};}
export function startDay(v,bundle,q,p,clock){
 const scenes=bundle.scenes,street=scenes.get(outside),entries=new Map(),claimed=new Set(),taken=new Set([cell(p)]);
 const residents=v.actors.filter(a=>plans[a.id]);
 for(const [k,to] of street.portals){
  const scene=scenes.get(to.map),exit=[...scene.portals].find(([,e])=>e.map===outside);
  if(!exit)continue;
  const [back,landing]=exit;
  entries.set(to.map,{front:point(street,k),back:point(scene,back),landing,inside:to,
   door:street.doors.get(k)?.id,name:bundle.buildings.get(to.map.split(".f")[0])?.name||to.map});
  claimed.add(cell(to));claimed.add(cell(landing));
 }
 function free(t){
  const s=scenes.get(t?.map);
  if(!s||!Number.isInteger(t.x)||!Number.isInteger(t.y)||t.x<0||t.y<0||t.x>=s.width||t.y>=s.height)return false;
  const k=t.y*s.width+t.x;
  return !s.blocked(t.x,t.y)&&!s.portals.has(k)&&!s.doors.has(k)&&!s.objects.has(k);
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
 function spot(map,types,origin){
  const s=scenes.get(map),objects=[...s.records.values()];
  const refs=types.flatMap(type=>objects.filter(o=>o.type===type).map(o=>o.stations?.[0]?.approach||o.geometry));
  const ref=refs[0]||origin,options=[];
  for(let y=Math.max(0,ref.y-6);y<=Math.min(ref.y+6,s.height-1);y++)
  for(let x=Math.max(0,ref.x-6);x<=Math.min(ref.x+6,s.width-1);x++){
   const t={map,x,y},d=Math.abs(ref.x-x)+Math.abs(ref.y-y);
   if(d<=6&&!claimed.has(cell(t))&&free(t))options.push({...t,d});
  }
  const pick=options.sort((a,b)=>a.d-b.d).find(t=>!cutsRoom(t))||options[0];
  if(!pick)throw Error("Brak miejsca w "+map);
  claimed.add(cell(pick));return pos(pick);
 }
 for(const a of v.actors){
  if(!plans[a.id])taken.add(cell(a));
  if(a.important)claimed.add(cell(a));
 }
 for(const a of residents){
  const [home,index]=plans[a.id],map=room(home);
  const bed=[...scenes.get(map).records.values()].filter(o=>o.type==="bed_single")[index];
  a.bedFurniture=bed.geometry;
  a.bed=onMap(map,bed.stations[0].approach);claimed.add(cell(a.bed));
 }
 const previous=q.routines||{};
 q.routines={};
 residents.forEach((a,i)=>{
  const [,,job,type]=plans[a.id],map=a.bed.map;
  a.offset=i*13%46;
  a.table=spot(map,["farm_table","table_small","table_large","stove"],a.bed);
  a.seat=spot(map,["chair","farm_bench","bench"],a.table);
  a.job=a.important?pos(a):job?spot(room(job),[type],entries.get(room(job)).inside):spot(outside,[],{x:15,y:54});
  if(!a.important){
   const [x,y]=errands[a.index];
   a.errand=spot(outside,[],{x,y});
  }
  a.breakSpot=spot(a.job.map,[],a.job);
  const phase=timetable(a,clock),target=destination(a,phase),saved=previous[a.id];
  const initial=[saved,target,a.bed,a.table,a.seat,a.job].find(t=>t&&(t.map===outside||entries.has(t.map))&&free(t)&&!taken.has(cell(t)));
  Object.assign(a,pos(initial),{floor:0,route:[],started:-1,wait:0});
  taken.add(cell(a));describe(a,phase);q.routines[a.id]=pos(a);
 });
 v.day={entries,residents,scenes};
}
export function whereabouts(v,a){
 const room=v.day?.entries.get(a.map);
 return (room?room.name:"("+a.x+", "+a.y+")")+(a.activity?" · "+a.activity:"");
}
export function threshold(v,from,to){
 if(from===to)return null;
 return from===outside?v.day.entries.get(to)?.front:v.day.entries.get(from)?.back;
}
export function stepDay(v,q,p,clock,now,focus,path=[],doors={}){
 const {residents,entries,scenes}=v.day;
 const used=new Set(v.actors.map(cell));used.add(cell(p));
 let prev=p;
 for(const t of path.slice(0,6)){
  used.add(cell(onMap(p.map,t)));used.add(cell({map:p.map,x:t.x,y:prev.y}));used.add(cell({map:p.map,x:prev.x,y:t.y}));prev=t;
 }
 let changed=false;
 for(const a of residents){
  if(a.id===focus||a.wait>now)continue;
  const phase=timetable(a,clock),target=destination(a,phase);
  if(phase!==a.phase){a.route=[];a.waiting=false;changed=true;}
  describe(a,phase);
  if(same(a,target)){a.waiting=false;continue;}
  const door=threshold(v,a.map,target.map),goal=door||target;
  const entry=door&&entries.get(a.map===outside?target.map:a.map);
  const delay=()=>{if(!a.waiting)changed=true;a.waiting=true;a.route=[];a.wait=now+1200;describe(a,phase);};
  const closed=entry&&doors[entry.door]&&doors[entry.door]!=="open";
  if(closed&&Math.abs(goal.x-a.x)+Math.abs(goal.y-a.y)===1){delay();continue;}
  if(!a.route.length){
   const blocked=(x,y)=>used.has(cell({map:a.map,x,y}))&&(x!==a.x||y!==a.y);
   const r=findRoute(a,goal,closed?{...doors,[entry.door]:"open"}:doors,{},{diagonals:false,extraBlocked:blocked,localOnly:true});
   const last=r.path.at(-1);
   if(!last||last.x!==goal.x||last.y!==goal.y){delay();continue;}
   a.route=r.path;
  }
  const t=onMap(a.map,a.route[0]),s=scenes.get(a.map),k=t.y*s.width+t.x;
  const portal=s.portals.get(k),next=portal?pos(portal):t;
  if(used.has(cell(next))||used.has(cell(t))){delay();continue;}
  a.route.shift();used.delete(cell(a));used.add(cell(next));
  a.direction=t.x>a.x?"right":t.x<a.x?"left":t.y>a.y?"down":"up";
  Object.assign(a,{fromX:a.x,fromY:a.y,started:portal?-1:now,duration:370,wait:now+390,waiting:false},next);
  describe(a,phase);q.routines[a.id]=pos(a);changed=true;
 }
 return changed;
}
