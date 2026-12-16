// AGES-002: continuous, visual-only materials in world coordinates.
// The MFS raster is read-only. Logical shorelines, portals and movement are unchanged.
import {regionalWeight} from "./ages-regional.js?v=1.0.0";
import {topographyLight,topographyExposure} from "./ages-topography.js?v=1.0.0";
import {paintManagedHydro} from "./ages-hydro-assets.js?v=1.0.0";
import {hydroDepthAt,paintHydroDetails} from "./ages-hydrology.js?v=1.0.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const hash=(x,y,s=0)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(s+1,83492791))>>>0);
const base={meadow:[84,101,61],grass:[84,101,61],hill:[84,101,61],"forest-floor":[58,73,45],road:[151,128,92],water:[47,83,94],wood:[135,103,71],stone:[143,137,118],yard:[165,140,100],field_path:[151,128,92],soil:[120,88,61],pasture:[116,137,76],rock:[80,88,77]};
const material=t=>t==="grass"||t==="hill"?"meadow":t;
const rutSurface=t=>t==="road"||t==="yard";
function at(p,x,y){return clamp(y,0,p.height-1)*p.width+clamp(x,0,p.width-1);}
function sampleGrid(p,values,x,y){
 const ix=Math.floor(x-.5),iy=Math.floor(y-.5),u=x-.5-ix,v=y-.5-iy;
 return mix(mix(values[at(p,ix,iy)],values[at(p,ix+1,iy)],u),mix(values[at(p,ix,iy+1)],values[at(p,ix+1,iy+1)],u),v);
}
// Average authored height steps over a local 5x5 window, then derive continuous light.
function relief(p){
 const n=p.width*p.height,out=new Float32Array(n);if(!p.elevation)return out;
 const tmp=new Float32Array(n),weights=[1,4,6,4,1];
 for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
  let z=0;for(let j=-2;j<=2;j++)z+=p.elevation[at(p,x+j,y)]*weights[j+2];tmp[y*p.width+x]=z/16;
 }
 const z=new Float32Array(n);
 for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
  let a=0;for(let j=-2;j<=2;j++)a+=tmp[at(p,x,y+j)]*weights[j+2];z[y*p.width+x]=a/16;
 }
 for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
  const dx=(z[at(p,x+1,y)]-z[at(p,x-1,y)])/2,dy=(z[at(p,x,y+1)]-z[at(p,x,y-1)])/2;
  out[y*p.width+x]=clamp((dx+dy)*.09,-.13,.13);
 }
 return out;
}
// Recover a road's medial line from its authored mask. Each connected scan interval
// is followed along the dominant axis; disconnected intervals start separate tracks.
function roadTracks(data,p){
 const tracks=[];
 for(const r of data.roads||[]){
  if(r.width<3)continue;
  const cells=[...rasterize(r.geometry,p.width,p.height)],xs=cells.map(k=>k%p.width),ys=cells.map(k=>Math.floor(k/p.width));
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;for(let i=0;i<cells.length;i++){xmin=Math.min(xmin,xs[i]);xmax=Math.max(xmax,xs[i]);ymin=Math.min(ymin,ys[i]);ymax=Math.max(ymax,ys[i]);}
  const horizontal=xmax-xmin>=ymax-ymin;
  const slices=new Map();
  for(let i=0;i<cells.length;i++){const a=horizontal?xs[i]:ys[i],b=horizontal?ys[i]:xs[i];if(!slices.has(a))slices.set(a,[]);slices.get(a).push(b);}
  let active=[];
  const finish=run=>{
   if(run.length<3)return;
   const points=run.map((q,i)=>{
    let sum=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(run.length-1,i+2);j++){const w=3-Math.abs(j-i);sum+=run[j].b*w;n+=w;}
    return horizontal?{x:q.a+.5,y:sum/n+.5}:{x:sum/n+.5,y:q.a+.5};
   });
   const offset=Math.min(.95,r.width*.23);
   for(const side of [-1,1]){
    const path=points.map((q,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;return {x:q.x-side*dy/len*offset,y:q.y+side*dx/len*offset};});
    tracks.push({roadId:r.id,side,points:path});
   }
  };
  let previous=-Infinity;
  for(const a of [...slices.keys()].sort((a,b)=>a-b)){
   if(a!==previous+1){for(const run of active)finish(run);active=[];}
   const sorted=[...new Set(slices.get(a))].sort((a,b)=>a-b),intervals=[];
   for(const b of sorted){const last=intervals.at(-1);if(last&&b===last.hi+1)last.hi=b;else intervals.push({lo:b,hi:b});}
   const next=[],used=new Set();
   for(const q of intervals){
    const b=(q.lo+q.hi)/2;let best=-1,dist=Infinity;
    for(let i=0;i<active.length;i++){const prev=active[i].at(-1);if(!used.has(i)&&q.lo<=prev.hi+1&&q.hi>=prev.lo-1&&Math.abs(prev.b-b)<dist){dist=Math.abs(prev.b-b);best=i;}}
    const run=best<0?[]:active[best];if(best>=0)used.add(best);run.push({a,b,...q});next.push(run);
   }
   for(let i=0;i<active.length;i++)if(!used.has(i))finish(active[i]);
   active=next;previous=a;
  }
  for(const run of active)finish(run);
 }
 return tracks;
}
export function planOrganicTerrain(data,p,settlement){
 // Finish cells form one continuous material mask rather than isolated rounded tiles.
 const visualSurface=p.surface.map(material);
 for(const [k,f] of settlement.finishes)visualSurface[k]=material(f.surface);
 for(const [k,f] of settlement.occupational?.finishes||[])visualSurface[k]=material(f.surface);
 const names=[...new Set(visualSurface)],ids=new Map(names.map((n,i)=>[n,i]));
 return {width:p.width,height:p.height,seed:p.seed>>>0,visualSurface,names,ids,grid:Uint8Array.from(visualSurface,t=>ids.get(t)),light:relief(p),tracks:roadTracks(data,p)};
}
function weights(p,x,y){
 // Bounded continuous displacement of the rendered contour only (<=0.13 m per axis).
 const phase=(p.seed%997)*.017,xx=x+.085*Math.sin(y*2.7+x*.73+phase)+.045*Math.sin(x*5.2-y*3.1+phase),yy=y+.085*Math.sin(x*2.3-y*.81+phase)+.045*Math.sin(y*4.9+x*3.7-phase);
 const i=Math.floor(xx-.5),j=Math.floor(yy-.5),u=smooth(xx-.5-i),v=smooth(yy-.5-j);
 return [at(p,i,j),at(p,i+1,j),at(p,i,j+1),at(p,i+1,j+1), (1-u)*(1-v),u*(1-v),(1-u)*v,u*v];
}
export function organicSample(p,x,y){
 const current=p.grid[at(p,Math.floor(x),Math.floor(y))],wood=p.ids.get("wood"),water=p.ids.get("water");
 if(current===wood)return {weights:[[p.names[current],1]],water:0,light:sampleGrid(p,p.light,x,y)};
 const q=weights(p,x,y),sum=new Map();
 for(let i=0;i<4;i++){let id=p.grid[q[i]];if(id===wood)id=current;sum.set(id,(sum.get(id)||0)+q[i+4]);}
 const raw=water===undefined?0:sum.get(water)||0;
 // Narrow, continuous shoreline. Keep the centre of every logical water/land tile recognizable.
 const wet=smooth((raw-.35)/.30);
 if(water!==undefined&&raw>0&&raw<1){for(const [id,w] of sum)sum.set(id,id===water?wet:w*(1-wet)/(1-raw));}
 return {weights:[...sum].filter(([,w])=>w>0).map(([id,w])=>[p.names[id],w]),water:raw,light:sampleGrid(p,p.light,x,y)};
}
const TEX=128; // 4 metre periodic texture patch with mirrored subtiles and smooth variant mixing.
function textureAtlas(art,p){
 const c=document.createElement("canvas");c.width=c.height=32;const ctx=c.getContext("2d",{willReadFrequently:true}),out=new Map();
 for(const name of p.names){
  const rgb=base[name]||base.meadow,paths=art.plan.materials.get(name)||(name==="meadow"&&(art.plan.materials.get("grass")||art.plan.materials.get("hill")))||[];
  const pixels=Array.from({length:3},(_,i)=>{
   ctx.fillStyle="rgb("+rgb.join(",")+")";ctx.fillRect(0,0,32,32);const im=art.images.get(paths[i]);if(im)ctx.drawImage(im,0,0,32,32);return ctx.getImageData(0,0,32,32).data;
  });
  const a=new Uint8ClampedArray(TEX*TEX*3);
  for(let y=0;y<TEX;y++)for(let x=0;x<TEX;x++){
   const k=(y*TEX+x)*3,angle=2*Math.PI/TEX,phase=(hash(name.length,11,p.seed)%628)/100;
   const v1=.5+.5*Math.sin(x*angle+y*angle+phase),v2=.5+.5*Math.cos(x*angle-y*angle+phase);
   const sx=x%64<32?x%32:31-x%32,sy=y%64<32?y%32:31-y%32;
   const i=(sy*32+sx)*4,j=(((sy+11)%32)*32+(sx+17)%32)*4;
   for(let b=0;b<3;b++)a[k+b]=mix(mix(pixels[0][i+b],pixels[1][i+b],v1),pixels[2][j+b],v2*.58);
  }
  out.set(name,a);
 }
 return out;
}
export function prepareOrganicTerrain(art){
 const p=art.plan.organic,regional=art.plan.regionalMaterials?.map(materials=>textureAtlas({...art,plan:{...art.plan,materials}},{...p,names:["meadow","forest-floor"]}));
 return {plan:p,atlas:textureAtlas(art,p),regional};
}
function texIndex(x,y){const xx=((Math.floor(x*32)%TEX)+TEX)%TEX,yy=((Math.floor(y*32)%TEX)+TEX)%TEX;return (yy*TEX+xx)*3;}
export function paintOrganicRegion(ctx,art,x,y,w,h,px){
 const p=art.organic.plan,atlas=art.organic.atlas,W=w*px,H=h*px,image=ctx.createImageData(W,H),dst=image.data;
 const textures=p.names.map(n=>atlas.get(n)),natural=p.names.map(n=>n==="meadow"||n==="forest-floor"||n==="rock"?1:0),wood=p.ids.get("wood"),water=p.ids.get("water"),phase=(p.seed%997)*.017,grid=p.grid;
 const region=art.plan.regional,regionAtlases=art.organic.regional,meadow=p.ids.get("meadow"),forest=p.ids.get("forest-floor"),baseMeadow=atlas.get("meadow"),baseForest=atlas.get("forest-floor"),layers=regionAtlases?.map(a=>[a.get("meadow"),a.get("forest-floor")]);
 const coordX=Array.from({length:W},(_,i)=>x+(i+.5)/px),coordY=Array.from({length:H},(_,j)=>y+(j+.5)/px);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const X=coordX[i],Y=coordY[j],k=(j*W+i)*4,t=texIndex(X,Y),current=grid[at(p,Math.floor(X),Math.floor(Y))];
  let r=0,g=0,b=0,raw=0,naturalWeight=natural[current],mw=0,fw=0;
  if(current===wood){const a=textures[current];r=a[t];g=a[t+1];b=a[t+2];}
  else{
   const xx=X+.085*Math.sin(Y*2.7+X*.73+phase)+.045*Math.sin(X*5.2-Y*3.1+phase),yy=Y+.085*Math.sin(X*2.3-Y*.81+phase)+.045*Math.sin(Y*4.9+X*3.7-phase);
   const ix=Math.floor(xx-.5),iy=Math.floor(yy-.5),u=smooth(xx-.5-ix),v=smooth(yy-.5-iy);
   let a=grid[at(p,ix,iy)],d=grid[at(p,ix+1,iy)],e=grid[at(p,ix,iy+1)],f=grid[at(p,ix+1,iy+1)];
   if(a===wood)a=current;if(d===wood)d=current;if(e===wood)e=current;if(f===wood)f=current;
   let A=(1-u)*(1-v),D=u*(1-v),E=(1-u)*v,F=u*v;
   if(a===d&&a===e&&a===f){const q=textures[a];r=q[t];g=q[t+1];b=q[t+2];raw=a===water?1:0;naturalWeight=natural[a];if(region){mw=Number(a===meadow);fw=Number(a===forest);}}
   else{
    raw=(a===water?A:0)+(d===water?D:0)+(e===water?E:0)+(f===water?F:0);
    if(raw>0&&raw<1){const wet=smooth((raw-.35)/.30),wa=wet/raw,la=(1-wet)/(1-raw);A*=a===water?wa:la;D*=d===water?wa:la;E*=e===water?wa:la;F*=f===water?wa:la;}
    naturalWeight=natural[a]*A+natural[d]*D+natural[e]*E+natural[f]*F;
    if(region){mw=(a===meadow?A:0)+(d===meadow?D:0)+(e===meadow?E:0)+(f===meadow?F:0);fw=(a===forest?A:0)+(d===forest?D:0)+(e===forest?E:0)+(f===forest?F:0);}
    const aa=textures[a],dd=textures[d],ee=textures[e],ff=textures[f];
    r=aa[t]*A+dd[t]*D+ee[t]*E+ff[t]*F;g=aa[t+1]*A+dd[t+1]*D+ee[t+1]*E+ff[t+1]*F;b=aa[t+2]*A+dd[t+2]*D+ee[t+2]*E+ff[t+2]*F;
   }
  }
  if(region&&mw+fw>0)for(let l=0;l<layers.length;l++){const weight=regionalWeight(region,l+1,X,Y);if(weight<=0)continue;const [m,f]=layers[l],M=weight*mw,F=weight*fw;if(M>0){r+=M*(m[t]-baseMeadow[t]);g+=M*(m[t+1]-baseMeadow[t+1]);b+=M*(m[t+2]-baseMeadow[t+2]);}if(F>0){r+=F*(f[t]-baseForest[t]);g+=F*(f[t+1]-baseForest[t+1]);b+=F*(f[t+2]-baseForest[t+2]);}}
  if(art.plan.hydrology&&raw>0){const depth=hydroDepthAt(art.plan.hydrology,X,Y),wet=smooth((raw-.35)/.30),shallow=1-depth,variation=.5+.5*Math.sin(X*.73+Y*.29+phase);const blend=wet*.56;r=mix(r,mix(32,112,shallow)+variation*5,blend);g=mix(g,mix(74,135,shallow)+variation*4,blend);b=mix(b,mix(94,117,shallow),blend);}
  const shore=raw>0&&raw<1?Math.max(0,1-Math.abs(raw-.43)/.23)*.32:0;
  r=mix(r,137,shore);g=mix(g,135,shore);b=mix(b,104,shore);
  const row=art.plan.furrow?.[at(p,Math.floor(X),Math.floor(Y))]&&art.plan.surface[at(p,Math.floor(X),Math.floor(Y))]==="soil"?-.08*Math.sin(Math.PI*(Y-Math.floor(Y))):0;
  const topo=art.plan.topography;
  if(topo&&current!==wood&&naturalWeight>0){const exposure=topographyExposure(topo,X,Y)*(1-smooth((raw-.35)/.30));const strength=exposure*naturalWeight*.65;if(strength>0){const rock=atlas.get("rock"),strata=.5+.5*Math.sin(X*3.4+Y*1.1+Math.sin(Y*2.7)*.8);r=mix(r,(rock?rock[t]:100)+strata*13,strength);g=mix(g,(rock?rock[t+1]:100)+strata*10,strength);b=mix(b,(rock?rock[t+2]:86)+strata*7,strength);}}
  const hillshade=topo?topographyLight(topo,X,Y)*(current===wood?0:1-smooth((raw-.35)/.30)):sampleGrid(p,p.light,X,Y);
  const tint=hillshade+Math.sin(X*.46+Math.sin(Y*.31))*Math.sin(Y*.41)*.045+row;
  dst[k]=r*(1+tint);dst[k+1]=g*(1+tint);dst[k+2]=b*(1+tint);dst[k+3]=255;
 }
 ctx.putImageData(image,0,0);
 if(art.plan.hydrology&&!paintManagedHydro(ctx,art.plan.hydrology,art.plan.hydroAssets,art.images,x,y,w,h,px))paintHydroDetails(ctx,art.plan.hydrology,x,y,w,h,px);
 // Continuous parallel wheel tracks, clipped strictly to actual road cells; no bridge/field paths.
 ctx.save();try{
  ctx.scale(px,px);ctx.translate(-x,-y);ctx.beginPath();
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(rutSurface(art.plan.surface[j*p.width+i]))ctx.rect(i,j,1,1);
  ctx.clip();ctx.lineCap="round";ctx.lineJoin="round";
  for(const track of p.tracks){
   const pts=track.points;if(!pts.some(q=>q.x>=x-2&&q.x<=x+w+2&&q.y>=y-2&&q.y<=y+h+2))continue;
   ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let n=1;n<pts.length;n++)ctx.lineTo(pts[n].x,pts[n].y);
   ctx.strokeStyle="#59452d36";ctx.lineWidth=.19;ctx.stroke();
   ctx.strokeStyle="#c9ab7c35";ctx.lineWidth=.065;ctx.stroke();
  }
 }finally{ctx.restore();}
}
