// AGES-003: deterministic ecological dressing; only decorative, non-blocking sprites.
// All distances, masks and environmental values are derived from authored map data.
import {regionalScalar,regionalChoice} from "./ages-regional.js?v=1.0.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const hash=(x,y,s)=>{let h=(Math.imul(x+19,0x9e3779b1)^Math.imul(y+71,0x85ebca77)^s)>>>0;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;};
function noise(x,y,size,seed){
 const a=Math.floor(x/size),b=Math.floor(y/size),u=smooth(x/size-a),v=smooth(y/size-b);
 return lerp(lerp(hash(a,b,seed),hash(a+1,b,seed),u),lerp(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v);
}
const green=new Set(["meadow","grass","forest-floor","hill","pasture"]),dirt=new Set(["road","yard","field_path","stone"]);
export const TALL_VEGETATION=new Set(["shrub_generic","shrub_dense","shrub_thorn","shrub_dry","fern_common","undergrowth_low","undergrowth_dense","reed_clump"]);
export const FLOWERS=new Set(["wildflowers_white","wildflowers_yellow","wildflowers_red","ground_flower_mix"]);
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function distances(w,h,sources){
 const dist=new Uint16Array(w*h);dist.fill(65535);const q=new Int32Array(w*h);let head=0,tail=0;
 for(const k of sources){if(k<0||k>=dist.length||dist[k]===0)continue;dist[k]=0;q[tail++]=k;}
 while(head<tail){const k=q[head++],x=k%w,y=Math.floor(k/w),d=dist[k]+1;
  for(const [dx,dy] of dirs){const a=x+dx,b=y+dy;if(a<0||a>=w||b<0||b>=h)continue;const n=b*w+a;if(dist[n]<=d)continue;dist[n]=d;q[tail++]=n;}
 }
 return dist;
}
export function planVegetationFields(data,terrain,settlement,reserved,seed,biome=null){
 const {width:w,height:h,surface,elevation}=terrain,n=w*h,water=[],roads=[],trees=[],buildings=[],fields=[];
 for(let k=0;k<n;k++){const t=surface[k];if(t==="water")water.push(k);if(dirt.has(t)||t==="wood")roads.push(k);if(t==="soil"||t==="pasture")fields.push(k);}
 for(const o of data.infrastructure)if(o.type==="tree")for(const k of rasterize(o.geometry,w,h))trees.push(k);
 for(const o of data.buildings)for(const k of rasterize(o.geometry,w,h))buildings.push(k);
 const dw=distances(w,h,water),dr=distances(w,h,roads),dt=distances(w,h,trees),db=distances(w,h,buildings),df=distances(w,h,fields);
 const clear=distances(w,h,[...reserved,...(settlement?.finishes.keys()||[])]),wet=new Float32Array(n),shade=new Float32Array(n),patch=new Float32Array(n),slope=new Float32Array(n),density=new Float32Array(n),habitat=new Uint8Array(n),flower=new Float32Array(n);
 let lo=Infinity,hi=-Infinity;for(const z of elevation||[0]){lo=Math.min(lo,z);hi=Math.max(hi,z);}
 const z=(x,y)=>elevation?.[clamp(y,0,h-1)*w+clamp(x,0,w-1)]||0;
 for(let k=0;k<n;k++){
  const x=k%w,y=Math.floor(k/w),t=surface[k],forest=t==="forest-floor",height=(z(x,y)-lo)/Math.max(1,hi-lo);
  slope[k]=clamp((Math.abs(z(x+1,y)-z(x-1,y))+Math.abs(z(x,y+1)-z(x,y-1)))/4);
  wet[k]=clamp(.17+.62*Math.exp(-dw[k]/5.5)+.19*(1-height)+.16*(noise(x,y,11,seed^0x7e95)-.5)-.12*slope[k]+(terrain.regional?regionalScalar(terrain.regional,k,b=>b.wet):biome?.wet||0));
  shade[k]=clamp((forest?.37:0)+.64*Math.exp(-dt[k]/3.2));
  patch[k]=.65*noise(x,y,7,seed^0x4488)+.35*noise(x,y,3,seed^0x1765);
  flower[k]=noise(x,y,9,seed^0x5ca7);
  if(!green.has(t)||reserved.has(k))continue;
  // 1 meadow, 2 forest, 3 wet bank, 4 dry slope, 5 pasture, 6 verge/yard edge.
  const bank=dw[k]<=3&&wet[k]>.52,edge=dr[k]<=2||db[k]<=2||df[k]<=1;
  const type=t==="pasture"?5:bank?3:edge?6:forest||shade[k]>.56?2:height>.65&&wet[k]<.43?4:1;
  habitat[k]=type;
  const cluster=smooth(clamp((patch[k]-.27)/.54));
  const baseline=[0,.035,.075,.09,.04,.018,.025][type],amplitude=[0,.20,.43,.48,.23,.09,.18][type];
  density[k]=clamp((baseline+amplitude*cluster)*(terrain.regional?regionalScalar(terrain.regional,k,b=>b.density[type]):biome?.density[type]??1));
  if(clear[k]<=1)density[k]*=.60;
 }
 return {width:w,height:h,seed:seed>>>0,waterDistance:dw,roadDistance:dr,treeDistance:dt,buildingDistance:db,fieldDistance:df,clearDistance:clear,wet,shade,patch,slope,density,habitat,flower};
}
const pools={
 meadow:[["grass_tuft_small",5],["grass_tuft_large",3],["weed_patch",1]],
 forest:[["fern_common",4],["undergrowth_low",4],["undergrowth_dense",2],["shrub_dense",2],["shrub_generic",2],["moss_patch",5],["fallen_leaves",3],["twigs_scattered",2],["rock_mossy",2],["roots_exposed",1]],
 bank:[["reed_clump",7],["fern_common",3],["grass_tuft_large",4],["rock_mossy",2],["moss_patch",1]],
 dry:[["dry_grass",6],["shrub_dry",3],["grass_tuft_small",2],["weed_patch",1]],
 pasture:[["grass_tuft_small",5],["dry_grass",2]],
 edge:[["dry_grass",3],["grass_tuft_small",5],["weed_patch",3],["grass_tuft_large",1]]
};
function choose(pool,r){let total=0;for(const [,w] of pool)total+=w;let v=r*total;for(const [id,w] of pool){v-=w;if(v<0)return id;}return pool.at(-1)[0];}
export function populateVegetation(fields,terrain,add,canUse,biome=null){
 const {width:w,height:h,seed,habitat,density,patch,flower,clearDistance,waterDistance,roadDistance,buildingDistance,fieldDistance,shade}=fields;
 const stats={meadow:0,forest:0,bank:0,dry:0,pasture:0,edge:0,tall:0,flowers:0};
 const names=["","meadow","forest","bank","dry","pasture","edge"],candidates=[];
 // Per-cell probabilities instead of one mandatory decoration per square. Quiet gaps
 // and continuous patches remain even when the map seed changes.
 for(let k=0;k<w*h;k++){if(!habitat[k])continue;const x=k%w,y=Math.floor(k/w);if(hash(x,y,seed^0x51c4)>=density[k])continue;candidates.push({k,x,y,priority:hash(x,y,seed^0xa16f)});}
 candidates.sort((a,b)=>a.priority-b.priority||a.k-b.k);
 const tall=new Set();
 for(const {k,x,y} of candidates){
  const type=names[habitat[k]],t=terrain.surface[k],r=hash(x,y,seed^0x3da1),allowedTall=clearDistance[k]>=2&&roadDistance[k]>=2&&buildingDistance[k]>=3&&fieldDistance[k]>=2&&type!=="pasture"&&type!=="edge";
  const adjacentTall=[...dirs,[1,1],[1,-1],[-1,1],[-1,-1]].some(([dx,dy])=>x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h&&tall.has((y+dy)*w+x+dx));
  const local=terrain.regional?regionalChoice(terrain.regional,k,hash(x,y,seed^0x73be)):biome;
  let pool=(local?.pools[type]||pools[type]).filter(([id])=>canUse(id)&&(!TALL_VEGETATION.has(id)||allowedTall&&(!adjacentTall||patch[k]>.65))&&(id!=="reed_clump"||waterDistance[k]<=2));
  if((!local||local.flowers)&&type==="meadow"&&flower[k]>.58&&shade[k]<.32&&fieldDistance[k]>1){
   // A patch uses one predominant flower species instead of independent rainbow specks.
   const species=hash(Math.floor(x/9),Math.floor(y/9),seed^0x9aba);
   const id=species<.42?"wildflowers_white":species<.80?"wildflowers_yellow":species<.94?"wildflowers_red":"ground_flower_mix";
   if(canUse(id))pool=[...pool,[id,11]];
  }
  if(!pool.length)continue;
  const id=choose(pool,r),isTall=TALL_VEGETATION.has(id);
  const scale=isTall?.78+hash(x,y,seed^0x9571)*.20:.48+hash(x,y,seed^0x2244)*.43;
  // Bounded offset retains the entire sprite inside its reserved cell.
  const max=(1-scale)*.46,ox=(hash(x,y,seed^0x5511)*2-1)*max,oy=(hash(x,y,seed^0x6511)*2-1)*max;
  if(add(id,x,y,v=>v===t,0,{scale,ox,oy})){
   stats[type]++;if(isTall){tall.add(k);stats.tall++;}if(FLOWERS.has(id))stats.flowers++;
  }
 }
 return stats;
}
