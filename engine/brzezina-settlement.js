// P2F3: visual-only entrances, yards and static directional shadows.
import {rasterize} from "./mfs/core.js?v=0.3.29";
const green=new Set(["meadow","grass"]),road=new Set(["road","yard","field_path","stone"]),service=new Set(["inn","mill","bakery","sawmill","smithy","workshop","hall","guardhouse","shop","granary","stable","shed"]);
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function planBrzezinaSettlement(data,terrain,mapId="brzezina_001"){
 const {width:w,height:h,surface}=terrain,finishes=new Map(),entries=new Map(),shadowCells=new Map(),shadows=[],solid=new Set(),stations=new Set(),owner=new Map(),roadCells=new Set();
 const key=(x,y)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
 for(const p of data.parcels||[])for(const k of rasterize(p.geometry,w,h))owner.set(k,p.id);
 for(const r of data.roads||[])for(const k of rasterize(r.geometry,w,h))roadCells.add(k);
 for(const o of [...data.buildings,...data.infrastructure]){
  for(const k of rasterize(o.geometry,w,h))solid.add(k);
  for(const s of o.stations||[])if(s.approach)stations.add(key(s.approach.x,s.approach.y));
 }
 const addFinish=(k,b,kind)=>{
  if(k<0||!green.has(surface[k])||solid.has(k)||stations.has(k)||roadCells.has(k)||finishes.has(k))return false;
  const parcel=owner.get(k);if(parcel&&parcel!==b.parcelId)return false;
  finishes.set(k,{buildingId:b.id,kind,surface:service.has(b.type)?"yard":"field_path"});return true;
 };
 const routes=[];
 for(const p of data.portals||[]){
  const exterior=[p.a,p.b].find(e=>e.sceneId===mapId);if(!exterior)continue;
  const interior=exterior===p.a?p.b:p.a;
  const b=data.buildings.find(b=>b.floorIds.includes(interior.sceneId));if(!b)continue;
  for(const lane of exterior.lanes||[exterior]){
   const t=lane.trigger,a=lane.arrival;if(!t||!a)continue;
   const dx=a.x-t.x,dy=a.y-t.y;if(Math.abs(dx)+Math.abs(dy)!==1)continue;
   const list=entries.get(b.id)||[];list.push({portalId:p.id,trigger:t,arrival:a,dx,dy});entries.set(b.id,list);
   const start=key(a.x,a.y);if(start<0||solid.has(start))continue;
   // Follow a short existing walkable strip to an authored road, not across neighboring plots.
   const seen=new Map([[start,{prev:-1,d:0}]]),queue=[start];let target=-1;
   for(let i=0;i<queue.length;i++){
    const k=queue[i],node=seen.get(k),x=k%w,y=Math.floor(k/w);
    if(roadCells.has(k)&&road.has(surface[k])){target=k;break;}
    if(node.d>=8)continue;
    for(const [ox,oy] of dirs){const n=key(x+ox,y+oy);if(n<0||seen.has(n)||solid.has(n)||stations.has(n))continue;
     if(!green.has(surface[n])&&!road.has(surface[n]))continue;
     if(owner.has(n)&&owner.get(n)!==b.parcelId&&!roadCells.has(n))continue;
     seen.set(n,{prev:k,d:node.d+1});queue.push(n);
    }
   }
   if(target>=0){
    const cells=[];for(let k=target;k>=0;k=seen.get(k).prev)cells.push(k);cells.reverse();
    routes.push({buildingId:b.id,portalId:p.id,cells});for(const k of cells)addFinish(k,b,"approach");
   }
   addFinish(start,b,"threshold");
   // Work yards get a restrained apron directly in front of the actual entrance.
   if(service.has(b.type))for(const side of [-1,0,1])for(const forward of [0,1]){
    const k=key(a.x+dx*forward-dy*side,a.y+dy*forward+dx*side);
    if(owner.get(k)===b.parcelId)addFinish(k,b,"apron");
   }
  }
 }
 const addShadow=s=>{
  shadows.push(s);
  for(let y=Math.max(0,Math.floor(s.y));y<Math.min(h,Math.ceil(s.y+s.h));y++)for(let x=Math.max(0,Math.floor(s.x));x<Math.min(w,Math.ceil(s.x+s.w));x++){
   const k=y*w+x,list=shadowCells.get(k)||[];list.push(s);shadowCells.set(k,list);
  }
 };
 for(const b of data.buildings){const g=b.geometry;if(g.type!=="rect")continue;
  addShadow({id:b.id,kind:"building",x:g.x+.4,y:g.y+.45,w:g.w+.85,h:g.h+.7});
 }
 for(const o of data.infrastructure){const g=o.geometry;if(o.type==="tree"&&g.type==="point")addShadow({id:o.id,kind:"tree",x:g.x-.2,y:g.y+.35,w:1.75,h:1.05});}
 return {finishes,entries,routes,shadows,shadowCells,solid,stations,owner,roadCells};
}
export function paintSettlementFinish(ctx,finish,image,a,b,size){
 if(!finish)return false;
 ctx.save();try{
  // Soft corners preserve the visible underlying grass rather than imposing square patches.
  ctx.beginPath();ctx.roundRect(a+.04*size,b+.04*size,.92*size,.92*size,.24*size);ctx.clip();
  ctx.globalAlpha=.88;ctx.fillStyle=finish.surface==="yard"?"#a58c64":"#99805c";ctx.fillRect(a,b,size,size);
  if(image)ctx.drawImage(image,a,b,size,size);
 }finally{ctx.restore();}return true;
}
export function paintSettlementShadows(ctx,settlement,width,x,y,a,b,size){
 const list=settlement?.shadowCells.get(y*width+x);if(!list?.length)return;
 ctx.save();try{ctx.beginPath();ctx.rect(a,b,size,size);ctx.clip();
  for(const s of list){
   const sx=a+(s.x-x)*size,sy=b+(s.y-y)*size,sw=s.w*size,sh=s.h*size;
   if(s.kind==="tree"){
    ctx.save();ctx.translate(sx+sw/2,sy+sh/2);ctx.scale(sw/2,sh/2);
    const g=ctx.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,"#17291b65");g.addColorStop(1,"#17291b00");ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
   }else{
    const g=ctx.createLinearGradient(sx,sy,sx+sw,sy+sh);g.addColorStop(0,"#26302555");g.addColorStop(1,"#26302526");ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(sx,sy,sw,sh,.22*size);ctx.fill();
   }
  }
 }finally{ctx.restore();}
}
export function drawSettlementThreshold(ctx,e,door,state){
 const {trigger:t,dx,dy}=e,open=!door||(state[door.id]||door.initial)==="open";
 ctx.save();try{
  ctx.translate(t.x+.5,t.y+.5);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);
  ctx.fillStyle="#3f352b";ctx.fillRect(-.43,.04,.86,.46);
  ctx.fillStyle=open?"#b69a70":"#795234";ctx.fillRect(-.35,.10,.7,.33);
  ctx.strokeStyle="#ddc39a";ctx.lineWidth=.045;ctx.beginPath();ctx.moveTo(-.34,.4);ctx.lineTo(.34,.4);ctx.stroke();
  if(!open){ctx.fillStyle="#433223";ctx.fillRect(-.07,.2,.14,.12);}
 }finally{ctx.restore();}
}
