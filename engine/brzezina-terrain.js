// P2F1: Brzezina visual-only surfaces. No prologue-specific coordinates or collision edits.
import {paintBrzezinaDressingTile} from "./brzezina-dressing.js?v=1.8.0";
import {prepareOrganicTerrain,paintOrganicRegion} from "./ages-organic.js?v=1.5.0";
import {paintSettlementFinish,paintSettlementShadows} from "./brzezina-settlement.js?v=1.0.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {BIOMES} from "./ages-biomes.js?v=1.2.0";
import {chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
import {deviceEdge} from "./prologue-landscape.js?v=1.3.3";
export const TERRAIN_IDS=Object.freeze({
 meadow:"meadow",grass:"meadow","forest-floor":"forest",road:"trail",water:"stream",wood:"bridge_deck",
 stone:"cobble_rural",yard:"yard",field_path:"field_path",soil:"tilled_soil",pasture:"pasture",
 bank:"bank",bridge_edge:"bridge_edge",rock:"rock",hill:"meadow"
});
const colors={meadow:[84,101,61],grass:[84,101,61],"forest-floor":[58,73,45],road:[151,128,92],water:[47,83,94],wood:[135,103,71],stone:[143,137,118],yard:[165,140,100],field_path:[151,128,92],soil:[120,88,61],pasture:[116,137,76],rock:[80,88,77]};
const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(n+1,83492791))>>>0);
function noise(x,y,step=9){const X=Math.floor(x/step),Y=Math.floor(y/step),u=x/step-X,v=y/step-Y,t=u*u*(3-2*u),s=v*v*(3-2*v),h=(a,b)=>hash(a,b)%1000/999;return (h(X,Y)*(1-t)+h(X+1,Y)*t)*(1-s)+(h(X,Y+1)*(1-t)+h(X+1,Y+1)*t)*s;}
function color(tile,x,y){const c=colors[tile]||colors.meadow,v=(noise(x,y)-.5)*22+(noise(x+25,y-16,3)-.5)*7;return "rgb("+c.map(a=>Math.round(a+v)).join(",")+")";}
const dirs=[[1,0],[-1,0],[0,1],[0,-1]],green=new Set(["meadow","grass","forest-floor","pasture"]),dirt=new Set(["road","yard","field_path"]);
export function planBrzezinaTerrain(data,width,height,atl,{mapId="brzezina_001",seed=0,relief=false,organic=false,biome=null,regional=null,underground=false,naturalWalls=false,masonry=false}={}){
 const surface=Array(width*height).fill(data.terrain.defaultTile),furrow=new Uint8Array(width*height),bridges=new Set();
 const paint=(o,t)=>{for(const k of rasterize(o.geometry,width,height))surface[k]=t;};
 for(const r of data.terrain.regions){
  const type=r.rural?.kind==="crop"?"soil":r.rural?.kind==="pasture"?"pasture":r.tile;
  paint(r,type);
  if(r.tile==="wood")for(const k of rasterize(r.geometry,width,height))bridges.add(k);
  if(type==="soil"){const g=r.geometry,step=r.rural.rowSpacing||2;for(let y=g.y+1;y<g.y+g.h-1;y+=step)for(let x=g.x+1;x<g.x+g.w-1;x++)furrow[y*width+x]=1;}
 }
 for(const r of data.roads){
  const type=r.surface==="stone"?"stone":r.class==="R4"||mapId==="brzezina_001"&&r.id.endsWith(".north_east")?"field_path":r.class==="R2"?"yard":"road";
  for(const k of rasterize(r.geometry,width,height)){if(!bridges.has(k))surface[k]=type;furrow[k]=0;}
 }
 const materials=new Map(),paths=new Set(),used=new Set([...surface,"bank","bridge_edge",...(organic?["meadow","yard","field_path"]:[])]);
 for(const key of used){
  const id=masonry&&key==="wall"?"atl.wall.ashlar":masonry&&key==="stone"?"atl.stone.flagstone":key==="wall"?(underground||naturalWalls?"atl.terrain.rock":"atl.exterior.rubble"):"atl.terrain."+(biome?.materials[key]||TERRAIN_IDS[key]),e=atl?.entries?.find(e=>e.id===id);
  const variants=["v1","v2","v3"].map(v=>chooseVariant("ATL",e,v)).map(v=>v&&validSprite(v.sprite)?v.sprite:null);
  materials.set(key,variants);for(const path of variants)if(path)paths.add(path);
 }
 const regionalMaterials=regional?regional.ids.slice(1).map(id=>{const map=new Map();for(const key of ["meadow","forest-floor"]){const e=atl?.entries?.find(e=>e.id==="atl.terrain."+BIOMES[id].materials[key]),variants=["v1","v2","v3"].map(v=>chooseVariant("ATL",e,v)).map(v=>v&&validSprite(v.sprite)?v.sprite:null);map.set(key,variants);for(const path of variants)if(path)paths.add(path);}return map;}):null;
 const elevation=relief?new Int16Array(width*height):null;if(elevation)for(const e of data.terrain.elevations||[])for(const k of rasterize(e.geometry,width,height))elevation[k]=e.elevation;
 return {width,height,surface,furrow,materials,seed,elevation,paths:[...paths],complete:[...materials.values(),...(regionalMaterials||[]).flatMap(m=>[...m.values()])].every(v=>v.every(Boolean)),...(regional?{regional,regionalMaterials}:{})};
}
function tileAt(p,x,y){return x>=0&&y>=0&&x<p.width&&y<p.height?p.surface[y*p.width+x]:null;}
function imageFor(art,tile,x,y){return art.images.get(art.plan.materials.get(tile)?.[hash(x,y,2+(art.plan.seed>>>0))%3]);}
function edge(c,a,b,size,dir,tint){
 const x=dir===0?a+size:dir===1?a:a+size/2,y=dir===2?b+size:dir===3?b:b+size/2;
 const g=c.createLinearGradient(x,y,x+(dir===0?-1:dir===1?1:0)*size*.48,y+(dir===2?-1:dir===3?1:0)*size*.48);
 g.addColorStop(0,tint);g.addColorStop(1,"#00000000");c.fillStyle=g;c.fillRect(a,b,size,size);
}
function edgeSprite(c,im,a,b,size,dir){if(!im)return;c.save();c.translate(a+size/2,b+size/2);c.rotate([Math.PI/2,-Math.PI/2,Math.PI,0][dir]);c.drawImage(im,-size/2,-size/2,size,size);c.restore();}
export function drawBrzezinaTerrainTile(c,art,x,y,a,b,size){
 const p=art.plan,tile=tileAt(p,x,y);
 c.fillStyle=color(tile,x,y);c.fillRect(a,b,size,size);
 const im=imageFor(art,tile,x,y);if(im)c.drawImage(im,a,b,size,size);
 if(p.elevation){const k=y*p.width+x,z=p.elevation[k],west=x>0?p.elevation[k-1]:z,north=y>0?p.elevation[k-p.width]:z;const slope=(z-west)+(z-north),alpha=Math.min(.18,Math.abs(slope)*.06);if(alpha){c.fillStyle=slope>0?"rgba(230,216,169,"+alpha+")":"rgba(37,47,32,"+alpha+")";c.fillRect(a,b,size,size);}}
 if(tile==="soil"&&p.furrow[y*p.width+x]){c.fillStyle="#43301f66";c.fillRect(a,b+size*.12,size,size*.46);c.fillStyle="#c09a6644";c.fillRect(a,b+size*.58,size,size*.10);}
 for(let i=0;i<4;i++){const [dx,dy]=dirs[i],n=tileAt(p,x+dx,y+dy);if(!n||n===tile)continue;
  if(tile==="wood"&&n==="water"){edgeSprite(c,imageFor(art,"bridge_edge",x,y),a,b,size,i);continue;}
  if(tile==="water"){if(n!=="wood")edge(c,a,b,size,i,"#8bab9180");continue;}
  if(n==="water"){edge(c,a,b,size,i,"#554d35b0");edgeSprite(c,imageFor(art,"bank",x,y),a,b,size,i);continue;}
  if((dirt.has(tile)||tile==="stone")&&green.has(n))edge(c,a,b,size,i,"#657a4e91");
  else if(green.has(tile)&&n==="forest-floor")edge(c,a,b,size,i,"#344b2e70");
  else if(tile==="stone"&&dirt.has(n))edge(c,a,b,size,i,"#a18c6866");
  else if(tile==="soil"&&green.has(n))edge(c,a,b,size,i,"#657a4e66");
 }
 const finish=art.settlement?.finishes.get(y*p.width+x);
 paintSettlementFinish(c,finish,finish?imageFor(art,finish.surface,x,y):null,a,b,size);
 paintBrzezinaDressingTile(c,art.dressing,art.images,p.width,x,y,a,b,size);
 paintSettlementShadows(c,art.settlement,p.width,x,y,a,b,size);
}
const CHUNK=16,PIXELS=24,LIMIT=12,OVERVIEW=12;
function canvas(w,h){const c=globalThis.document?.createElement("canvas");if(!c)return null;c.width=w;c.height=h;return c;}
export async function prepareBrzezinaTerrain(plan,images,dressing=null,settlement=null){
 const art={plan,images,dressing,settlement,cache:new Map(),overview:null,status:plan.complete&&plan.paths.every(p=>images.has(p))?"ready":"partial"};
 const c=canvas(plan.width*OVERVIEW,plan.height*OVERVIEW),ctx=c?.getContext("2d");if(!ctx)return art;
 if(plan.organic){art.organic=prepareOrganicTerrain(art);let start=performance.now();for(let y=0;y<plan.height;y+=CHUNK)for(let x=0;x<plan.width;x+=CHUNK){const w=Math.min(CHUNK,plan.width-x),h=Math.min(CHUNK,plan.height-y),part=canvas(w*OVERVIEW,h*OVERVIEW);paintRegion(part.getContext("2d"),art,x,y,w,h,OVERVIEW);ctx.drawImage(part,x*OVERVIEW,y*OVERVIEW);if(performance.now()-start>=7){await new Promise(r=>setTimeout(r,0));start=performance.now();}}art.overview=c;return art;}
 let start=performance.now();for(let y=0;y<plan.height;y++){
  for(let x=0;x<plan.width;x++)drawBrzezinaTerrainTile(ctx,art,x,y,x*OVERVIEW,y*OVERVIEW,OVERVIEW);
  if(performance.now()-start>=7){await new Promise(r=>setTimeout(r,0));start=performance.now();}
 }
 art.overview=c;return art;
}
function paintRegion(ctx,art,x,y,w,h,px){
 if(art.organic){paintOrganicRegion(ctx,art,x,y,w,h,px);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i,Y=y+j,a=i*px,b=j*px;paintBrzezinaDressingTile(ctx,art.dressing,art.images,art.plan.width,X,Y,a,b,px);paintBrzezinaDressingTile(ctx,art.settlement?.occupational,art.images,art.plan.width,X,Y,a,b,px);paintSettlementShadows(ctx,art.settlement,art.plan.width,X,Y,a,b,px);}return;}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)drawBrzezinaTerrainTile(ctx,art,x+i,y+j,i*px,j*px,px);
}
function chunk(art,x,y){
 const key=x+":"+y,cache=art.cache;let c=cache.get(key);
 if(c){cache.delete(key);cache.set(key,c);return c;}
 const p=art.plan,w=Math.min(CHUNK,p.width-x),h=Math.min(CHUNK,p.height-y);c=canvas(w*PIXELS,h*PIXELS);const ctx=c?.getContext("2d");if(!ctx)return null;
 paintRegion(ctx,art,x,y,w,h,PIXELS);
 cache.set(key,c);while(cache.size>LIMIT)cache.delete(cache.keys().next().value);return c;
}
export function drawBrzezinaTerrain(ctx,art,{cx,cy,w,h,size,left,right,top,bottom}){
 if(!art)return null;
 const p=art.plan,transform=ctx.getTransform(),sx=x=>deviceEdge((x-cx)*size+w/2,transform.a,transform.e),sy=y=>deviceEdge((y-cy)*size+h/2,transform.d,transform.f);
 ctx.fillStyle="#17231f";ctx.fillRect(0,0,w,h);
 if(left>right||top>bottom)return {lod:"empty",chunks:0,cache:art.cache.size};
 const needed=(Math.floor(right/CHUNK)-Math.floor(left/CHUNK)+1)*(Math.floor(bottom/CHUNK)-Math.floor(top/CHUNK)+1);
 if(art.overview&&(size<16||needed>LIMIT)){ctx.drawImage(art.overview,sx(0),sy(0),sx(p.width)-sx(0),sy(p.height)-sy(0));return {lod:"overview",chunks:0,cache:art.cache.size};}
 let chunks=0;
 for(let y=Math.floor(top/CHUNK)*CHUNK;y<=bottom;y+=CHUNK)for(let x=Math.floor(left/CHUNK)*CHUNK;x<=right;x+=CHUNK){
  const c=chunk(art,x,y);if(!c)continue;const x1=Math.min(p.width,x+CHUNK),y1=Math.min(p.height,y+CHUNK);
  ctx.drawImage(c,sx(x),sy(y),sx(x1)-sx(x),sy(y1)-sy(y));chunks++;
 }
 return {lod:"detail",chunks,cache:art.cache.size};
}
