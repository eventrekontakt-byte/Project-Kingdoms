// P2F2: non-interactive landscape dressing, never a new MFS object/resource.
import {drawHydroWater} from "./ages-hydrology.js?v=1.0.0";
import {planVegetationFields,populateVegetation} from "./ages-vegetation.js?v=1.2.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(n+1,83492791))>>>0);
const green=new Set(["meadow","grass","forest-floor","pasture"]),dirt=new Set(["road","yard","field_path"]),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const pools={meadow:["grass_tuft_small","grass_tuft_large","wildflowers_white","wildflowers_yellow","ground_flower_mix"],forest:["moss_patch","fallen_leaves","twigs_scattered","rock_mossy"],bank:["reed_clump","grass_tuft_large","rock_mossy"],edge:["dry_grass","weed_patch","grass_tuft_small"],yard:["ground_straw","ground_mud"],pasture:["grass_tuft_small","dry_grass"]};
export function planBrzezinaDressing(data,terrain,ntl,settlement=null,{mapId="brzezina_001",seed=0,organic=false,vegetation=false,biome=null,resourceCells=null}={}){
 const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(n+1,83492791)^(seed?Math.imul(seed,n+19):0))>>>0);
 const {width:w,height:h,surface}=terrain,occupied=new Set(),details=[],byCell=new Map(),paths=new Set(),reserved=new Set();
 const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h?surface[y*w+x]:null;
 const reserve=(x,y)=>{if(at(x,y)!==null)reserved.add(y*w+x);};
 for(const o of [...data.buildings,...data.infrastructure]){for(const k of rasterize(o.geometry,w,h))reserved.add(k);for(const s of o.stations||[])if(s.approach)reserve(s.approach.x,s.approach.y);}
 for(const p of data.portals||[])for(const e of [p.a,p.b])if(e.sceneId===mapId)for(const q of e.lanes||[e])for(const point of [q.trigger,q.arrival])if(point)reserve(point.x,point.y);
 for(const k of resourceCells||[])reserved.add(k);
 for(const k of settlement?.finishes.keys()||[])reserved.add(k);
 for(const k of settlement?.occupational?.finishes.keys()||[])reserved.add(k);
 for(const k of settlement?.occupational?.byCell.keys()||[])reserved.add(k);
 const add=(id,x,y,allowed,rotation=0,style=null)=>{
  const e=ntl?.entries?.find(e=>e.id===id);
  if(!e||e.interactionType!=="decorative"||e.blockingHint!==false)return false;
  const fw=e.footprint?.w,fh=e.footprint?.h;if(!Number.isInteger(fw)||!Number.isInteger(fh)||fw<1||fh<1)return false;
  const v=chooseVariant("NTL",e,["a","b","c"][hash(x,y,17)%3]);
  if(!v||!validSprite(v.sprite))return false;
  const cells=[];for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){
   const k=(y+j)*w+x+i;if(!allowed(at(x+i,y+j))||reserved.has(k)||occupied.has(k))return false;cells.push(k);
  }
  const d={id, x,y,w:fw,h:fh,rotation,path:v.sprite,scale:fw===1&&fh===1?.68+(hash(x,y,23)%29)/100:1,...(style||{})};
  details.push(d);paths.add(d.path);for(const k of cells){occupied.add(k);byCell.set(k,d);}return true;
 };
 let ecology=null,vegetationStats=null;
 if(vegetation){ecology=planVegetationFields(data,terrain,settlement,reserved,seed,biome);const canUse=id=>ntl?.entries?.some(e=>e.id===id&&e.interactionType==="decorative"&&e.blockingHint===false&&e.footprint?.w===1&&e.footprint?.h===1);vegetationStats=populateVegetation(ecology,terrain,add,canUse,biome);}
 // Legacy placement retained for profiles v1/v2 and Brzezina.
 else for(let gy=0;gy<h;gy+=3)for(let gx=0;gx<w;gx+=3){
  for(let n=0;n<9;n++){
   const i=(hash(gx,gy,5)+n)%9,x=gx+i%3,y=gy+Math.floor(i/3),t=at(x,y);
   if(!green.has(t))continue;
   const near=dirs.map(([dx,dy])=>at(x+dx,y+dy)),bank=near.includes("water"),edge=near.some(v=>dirt.has(v)||v==="soil");
   const pool=bank?pools.bank:t==="forest-floor"?pools.forest:edge?pools.edge:t==="pasture"?pools.pasture:pools.meadow;
   // Higher density on riverbanks and in woods; open fields retain negative space.
   if(hash(x,y,7)%100>=(bank?85:t==="forest-floor"?63:edge?62:42))continue;
   const id=pool[hash(x,y,8)%pool.length];if(add(id,x,y,v=>v===t))break;
  }
 }
 // Sparse cart traces aligned to the local road direction; 2x2 must fit on road.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const t=at(x,y);if(!dirt.has(t))continue;
  if(t==="yard"&&hash(x,y,31)%100<18){add(pools.yard[hash(x,y,32)%2],x,y,v=>v==="yard");continue;}
  if(organic||hash(x,y,29)%100>=24)continue;
  const horizontal=Number(dirt.has(at(x-1,y)))+Number(dirt.has(at(x+2,y)));
  const vertical=Number(dirt.has(at(x,y-1)))+Number(dirt.has(at(x,y+2)));
  add("ground_cart_ruts",x,y,v=>v===t,horizontal>=vertical?90:0);
 }
 return {details,byCell,paths:[...paths],reserved,...(ecology?{ecology,vegetationStats}:{})};
}
export function paintBrzezinaDressingTile(ctx,dressing,images,width,x,y,a,b,size){
 const d=dressing?.byCell.get(y*width+x),im=d&&images.get(d.path);if(!im)return false;
 const dw=d.w*size*d.scale,dh=d.h*size*d.scale,dx=a+(d.x-x)*size+(d.w*size-dw)/2+(d.ox||0)*size,dy=b+(d.y-y)*size+(d.h*size-dh)/2+(d.oy||0)*size;
 ctx.save();try{ctx.beginPath();ctx.rect(a,b,size,size);ctx.clip();ctx.translate(dx+dw/2,dy+dh/2);ctx.rotate(d.rotation*Math.PI/180);ctx.drawImage(im,-dw/2,-dh/2,dw,dh);}finally{ctx.restore();}return true;
}
export function drawBrzezinaWater(ctx,terrain,{cx,cy,w,h,size,left,right,top,bottom},time=0){
 if(terrain.hydrology)return drawHydroWater(ctx,terrain.hydrology,{cx,cy,w,h,size,left,right,top,bottom},time);
 if(size<16||left>right||top>bottom)return 0;
 let count=0;ctx.save();try{
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   if(terrain.surface[y*terrain.width+x]!=="water"||hash(x,y,41)%3===0)continue;
   if(terrain.organic&&dirs.some(([dx,dy])=>x+dx<0||x+dx>=terrain.width||y+dy<0||y+dy>=terrain.height||terrain.surface[(y+dy)*terrain.width+x+dx]!=="water"))continue;
   const a=(x-cx)*size+w/2,b=(y-cy)*size+h/2;
   if(a+size<0||b+size<0||a>w||b>h)continue;
   const phase=(time/2600+(hash(x,y,42)%1000)/1000)%1,alpha=.09+.19*Math.sin(Math.PI*phase);
   ctx.strokeStyle="rgba(182,217,208,"+alpha+")";ctx.lineWidth=Math.max(.65,size*.032);
   ctx.beginPath();ctx.moveTo(a+size*.12,b+size*(.15+.65*phase));ctx.quadraticCurveTo(a+size*.47,b+size*(.09+.65*phase),a+size*.83,b+size*(.15+.65*phase));ctx.stroke();count++;
  }
 }finally{ctx.restore();}return count;
}
