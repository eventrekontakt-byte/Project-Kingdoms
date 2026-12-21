// BRZEZINA-INTERACTION R1A: renderer-independent, public-land harvest nodes.
import {BRZEZINA_DEPOSITS} from "./brzezina-mining.js?v=1.0.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {readManagedCatalog,chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
import {definition} from "../systems/inventory.js?v=1.2.0";
export const BRZEZINA_RESOURCE_PROFILE=Object.freeze({version:1,seed:0x42525a37});
const dirs=[[1,0],[-1,0],[0,1],[0,-1]],green=new Set(["meadow","grass","forest-floor"]);
const pools={
 meadow:["herb_chamomile","herb_yarrow","herb_plantain","herb_thyme","herb_st_john","herb_nettle"],
 forest:["gather_mushrooms","gather_mushrooms","berry_bush_blueberry","berry_bush_raspberry","herb_nettle"],
 bank:["herb_mint","herb_horsetail","herb_comfrey","herb_valerian"]
};
function hash(x,y,n=0){let a=(Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(n+1,83492791)^BRZEZINA_RESOURCE_PROFILE.seed)>>>0;a=Math.imul(a^(a>>>16),0x7feb352d);return (a^(a>>>15))>>>0;}
export function planBrzezinaResources(bundle,data,ntl){
 const s=bundle?.scenes?.get("brzezina_001"),spawn=bundle?.spawn;
 if(!s||bundle.manifest?.mapRevision!==7||spawn?.map!==s.id)throw Error("Brzezina resources: expected r7");
 const w=s.width,h=s.height,inside=(x,y)=>x>=0&&y>=0&&x<w&&y<h,at=(x,y)=>y*w+x;
 const reserved=new Set(),reachable=new Set(),instances=[],needed=new Set(),cells=new Set();
 const reserve=(x,y,r=0)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(inside(x+dx,y+dy))reserved.add(at(x+dx,y+dy));};
 for(const p of bundle.parcels.values())for(const k of p.cells)reserved.add(k);
 for(const r of data.terrain.regions)if(r.rural)for(const k of rasterize(r.geometry,w,h))reserved.add(k);
 for(const [k,o] of s.objects){reserve(k%w,Math.floor(k/w),1);for(const st of o.stations||[])reserve(st.approach.x,st.approach.y,1);}
 for(const k of [...s.portals.keys(),...s.doors.keys()])reserve(k%w,Math.floor(k/w),1);
 for(const p of [...s.places,...(s.worldExits||[])])reserve(p.x,p.y,1);
 reserve(spawn.x,spawn.y,2);
 for(const n of BRZEZINA_DEPOSITS)reserve(n.x,n.y,1);
 const start=at(spawn.x,spawn.y),queue=[start];reachable.add(start);
 for(let i=0;i<queue.length;i++){const k=queue[i],x=k%w,y=Math.floor(k/w);for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,n=at(nx,ny);if(!inside(nx,ny)||reachable.has(n)||s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n))continue;reachable.add(n);queue.push(n);}}
 const byId=new Map((ntl?.entries||[]).map(e=>[e.id,e]));
 const nearWater=(x,y)=>dirs.some(([dx,dy])=>s.tile(x+dx,y+dy)==="water"||s.tile(x+2*dx,y+2*dy)==="water");
 for(let gy=0;gy<h;gy+=5)for(let gx=0;gx<w;gx+=5){
  const first=hash(gx,gy,1)%25;
  for(let i=0;i<25;i++){
   const j=(first+i)%25,x=gx+j%5,y=gy+Math.floor(j/5),k=at(x,y);
   if(!inside(x,y)||reserved.has(k)||!reachable.has(k)||s.blocked(x,y)||!green.has(s.tile(x,y)))continue;
   const habitat=s.tile(x,y)==="forest-floor"?"forest":nearWater(x,y)?"bank":"meadow";
   if(hash(gx,gy,2)%100>=(habitat==="forest"?90:habitat==="bank"?75:48))break;
   const pool=pools[habitat],id=pool[hash(x,y,3)%pool.length],e=byId.get(id);
   if(!definition("nature."+id)||e?.interactionType!=="harvestable"||e.blockingHint!==false||e.footprint?.w!==1||e.footprint?.h!==1)break;
   const variants=e.variants.filter(v=>v.state==="ready"&&validSprite(v.sprite));
   if(!variants.length)break;
   const v=chooseVariant("NTL",e,variants[hash(x,y,4)%variants.length].id,"ready");
   if(!v||!validSprite(v.sprite))break;
   const scale=e.visualLayout?.scale??1;
   instances.push({id:"brzezina.resource.v1:"+x+":"+y,assetId:id,path:v.sprite,kind:"detail",resource:true,x,y,w:1,h:1,drawTilesW:scale,drawTilesH:scale,anchorX:e.visualLayout?.anchorX??.5,anchorY:e.visualLayout?.anchorY??1,habitat});
   cells.add(k);needed.add(v.sprite);break;
  }
 }
 return {instances,needed,cells};
}
export async function prepareBrzezinaResources(input,base){
 try{
  const lib=await readManagedCatalog(base,"NTL"),plan=planBrzezinaResources(input.bundle,input.data,lib),images=new Map();
  await Promise.all([...plan.needed].map(path=>new Promise(resolve=>{const im=new Image();im.onload=()=>{images.set(path,im);resolve();};im.onerror=resolve;im.src=new URL(path,base);})));
  return {plan,images,status:plan.instances.length&&images.size===plan.needed.size?"ready":"partial"};
 }catch{return {plan:{instances:[],needed:new Set(),cells:new Set()},images:new Map(),status:"fallback"};}
}
