// Home navigation uses MFS floor scene IDs. Street anchors remain stable in saves.
const cache=new WeakMap();
const same=(a,b)=>a?.map===b.map&&a.x===b.x&&a.y===b.y;
const point=(map,{x,y})=>({map,x,y});
const key=p=>p.map+":"+p.x+","+p.y;
const dirs=[[1,0,"right"],[-1,0,"left"],[0,1,"down"],[0,-1,"up"]];
export function layout(city,home){
 if(!cache.has(city))cache.set(city,new Map());
 const index=cache.get(city);
 if(index.has(home.id))return index.get(home.id);
 const floors=city.buildings.get(home.id).floorIds,street=city.scenes.get(city.manifest.mapId);
 const [door,arrival]=[...street.portals].find(([,dest])=>floors.includes(dest.map));
 const beds=new Map();
 for(const map of floors)for(const obj of city.scenes.get(map).records.values()){
  for(const st of obj.stations||[])if(st.action==="sleep"&&st.capacity>0)beds.set(st.id,point(map,st.approach));
 }
 const result={floors,beds,entry:point(arrival.map,arrival),door:street.doors.get(door)};
 index.set(home.id,result);return result;
}
export const open=(house,doors)=>!house.door||(doors?.[house.door.id]??house.door.initial)==="open";
export function free(p,n,actors,player){
 return !same(player,p)&&!actors.some(a=>a!==n&&same(a,p));
}
export function canEnter(city,n,actors,player,doors){
 const house=layout(city,n.home);
 return open(house,doors)&&free(house.entry,n,actors,player);
}
export function enterRoom(city,n){
 const house=layout(city,n.home);
 n.indoor={x:n.x,y:n.y};
 Object.assign(n,house.entry);
 n.home.sleep.walk=true;
 return true;
}
export function restoreRoom(city,n,raw,actors,player){
 const house=layout(city,n.home),bed=house.beds.get(n.home.bed),s=n.home.sleep;
 const f=house.floors.includes(raw?.map)&&city.scenes.get(raw.map);
 const valid=f&&Number.isInteger(raw.x)&&Number.isInteger(raw.y)&&!f.blocked(raw.x,raw.y)&&!f.portals.has(raw.y*f.width+raw.x);
 const walking=raw?.walk===true&&s.minutes===0;
 const moving=s.minutes===480||walking;
 let pos=moving&&valid?point(raw.map,raw):bed;
 if(!free(pos,n,actors,player)){
  pos=[bed,house.entry,...options(city,house,bed),...options(city,house,house.entry)].find(p=>free(p,n,actors,player));
  if(!pos)return;
 }
 n.indoor={x:n.x,y:n.y};
 Object.assign(n,pos);
 if((!same(n,bed)||walking)&&s.minutes<480)s.walk=true;
}
export function interiorSave(n){
 return n.indoor&&!n.work?{room:{...point(n.map,n),...(n.home.sleep.walk?{walk:true}:{})}}:{};
}
function options(city,house,p){
 const scene=city.scenes.get(p.map),out=[];
 for(const [dx,dy,direction] of dirs){
  const x=p.x+dx,y=p.y+dy;
  if(x<0||y<0||x>=scene.width||y>=scene.height)continue;
  const portal=scene.portals.get(y*scene.width+x);
  if(portal){
   if(house.floors.includes(portal.map))out.push({...point(portal.map,portal),direction});
  }else if(!scene.blocked(x,y))out.push({map:p.map,x,y,direction});
 }
 return out;
}
function route(city,house,n,target,actors,player){
 const seen=new Set([key(n)]),queue=[n],prev=new Map();
 const blocked=new Set(actors.filter(a=>a!==n&&a.indoor).map(key));blocked.add(key(player));
 for(let i=0;i<queue.length;i++){
  const p=queue[i];
  for(const q of options(city,house,p)){
   const id=key(q);
   if(seen.has(id)||blocked.has(id))continue;
   seen.add(id);prev.set(q,p);
   if(same(q,target)){
    const path=[];
    for(let v=q;v!==n;v=prev.get(v))path.push(v);
    return path.reverse();
   }
   queue.push(q);
  }
 }
 return [];
}
export function stepRoom(city,n,actors,player,doors,minute,now,used){
 const sleep=n.home.sleep,leaving=sleep.minutes===480;
 if(!leaving&&!sleep.walk||minute===null)return false;
 const house=layout(city,n.home),target=leaving?house.entry:house.beds.get(n.home.bed);
 if(same(n,target)){
  if(leaving){
   const {x,y}=n.indoor,street=city.manifest.mapId,k=y*city.scenes.get(street).width+x;
   if(n.danger||used.has(k)||!open(house,doors))return false;
   used.add(k);Object.assign(n,{map:street,x,y,started:-1,nextMove:now+440});
   n.home.sleep=null;n.home.nights=Math.min(99999,n.home.nights+1);
   delete n.indoor;delete n.roomRoute;
  }else{
   delete sleep.walk;sleep.since=minute-sleep.minutes;
   delete n.roomRoute;
  }
  return true;
 }
 return walkInside(city,house,n,target,actors,player,now);
}
export function walkInside(city,house,n,target,actors,player,now){
 if(!n.roomRoute?.length||!free(n.roomRoute[0],n,actors,player))n.roomRoute=route(city,house,n,target,actors,player);
 const next=n.roomRoute.shift();
 if(!next){n.nextMove=now+880;return false;}
 n.fromX=n.x;n.fromY=n.y;n.started=n.map===next.map?now:-1;
 n.duration=Math.round(380/n.needPace);n.nextMove=now+n.duration+30;
 Object.assign(n,next);
 return true;
}
