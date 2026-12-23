import {paintOrganicRegion} from "./ages-organic.js?v=1.5.0";
import {paintBrzezinaDressingTile} from "./brzezina-dressing.js?v=1.8.0";
// MAP-START-001 R3D. Visual-only landscape. All material textures resolve through ATL.
import {groundWear} from "./prologue-composition.js?v=1.1.0";
export const LANDSCAPE_MATERIALS=Object.freeze({meadow:"atl.terrain.meadow","forest-floor":"atl.terrain.forest",road:"atl.terrain.trail",wall:"atl.terrain.rock","cliff-face":"atl.terrain.cliff",water:"atl.terrain.stream","bridge-deck":"atl.terrain.bridge_deck","bridge-edge":"atl.terrain.bridge_edge",bank:"atl.terrain.bank","cliff-rim":"atl.terrain.cliff_rim"});
const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(n+1,83492791))>>>0);
function noise(x,y,step=9){const X=Math.floor(x/step),Y=Math.floor(y/step),u=x/step-X,v=y/step-Y,t=u*u*(3-2*u),s=v*v*(3-2*v),h=(a,b)=>hash(a,b)%1000/999;return (h(X,Y)*(1-t)+h(X+1,Y)*t)*(1-s)+(h(X,Y+1)*(1-t)+h(X+1,Y+1)*t)*s;}
const colors={wall:[80,88,77],water:[47,83,94],road:[151,128,92],"forest-floor":[58,73,45],meadow:[84,101,61],grass:[84,101,61],wood:[135,103,71]};
const bridge=(x,y)=>x>=43&&x<58&&y>=55&&y<61;
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function groundColor(tile,x,y){const c=colors[tile]||colors.meadow,v=(noise(x,y)-.5)*29+(noise(x+25,y-16,3)-.5)*9;return "rgb("+c.map(a=>Math.round(a+v)).join(",")+")";}
function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);for(const [at,color] of stops)g.addColorStop(at,color);return g;}
function edge(c,a,z,size,dir,color){const x=dir===0?a+size:dir===1?a:a+size/2,y=dir===2?z+size:dir===3?z:z+size/2;c.fillStyle=gradient(c,x,y,x+(dir===0?-1:dir===1?1:0)*size*.75,y+(dir===2?-1:dir===3?1:0)*size*.75,[[0,color],[1,"#00000000"]]);c.fillRect(a,z,size,size);}
const elevation=(s,x,y)=>x>=0&&y>=0&&x<s.width&&y<s.height?s.elevation[y*s.width+x]:null;
export function cliffFaces(s,x,y){if(s.tile(x,y)!=="wall")return [];const z=elevation(s,x,y);return dirs.map(([dx,dy],dir)=>({dir,drop:z-(elevation(s,x+dx,y+dy)??z)})).filter(e=>e.drop>1);}
function imageFor(art,tile,x,y){const variants=art?.props?.materials?.get(tile==="grass"?"meadow":tile);const v=variants?.[hash(x,y,2)%3];return v&&art.images.get(v.path);}
function edgeMaterial(c,im,a,z,size,dir){if(!im)return;c.save();c.translate(a+size/2,z+size/2);c.rotate([Math.PI/2,-Math.PI/2,Math.PI,0][dir]);c.drawImage(im,-size/2,-size/2,size,size);c.restore();}
function drawTile(c,s,x,y,a,z,size,art){
 const tile=s.tile(x,y),isBridge=bridge(x,y);
 c.fillStyle=isBridge?"#98734d":groundColor(tile,x,y);c.fillRect(a,z,size,size);
 if(isBridge){const im=imageFor(art,"bridge-deck",x,y)|| (art?.props?.bridge&&art.images.get(art.props.bridge.path));if(im)c.drawImage(im,a,z,size,size);if((y===55||y===60)&&x>=47&&x<=54)edgeMaterial(c,imageFor(art,"bridge-edge",x,y),a,z,size,y===55?3:2);return;}
 const tex=imageFor(art,tile,x,y);if(tex)c.drawImage(tex,a,z,size,size);
 if(["meadow","grass","forest-floor"].includes(tile)){const worn=groundWear(x,y);if(worn>.06){c.save();c.globalAlpha=worn*.76;c.fillStyle=groundColor("road",x,y);c.fillRect(a,z,size,size);const trail=imageFor(art,"road",x,y);if(trail)c.drawImage(trail,a,z,size,size);c.restore();}}
 if(tile==="wall"){
  for(const {dir,drop} of cliffFaces(s,x,y)){
   const h=Math.min(.92,.34+drop*.065)*size;
   if(dir===2){const im=imageFor(art,"cliff-face",x,y);if(im)c.drawImage(im,a,z+size-h,size,h);else{c.fillStyle="#3b493d";c.fillRect(a,z+size-h,size,h);}c.fillStyle="#c2bea04d";c.fillRect(a,z+size-h,size,size*.07);}
   else edge(c,a,z,size,dir,dir===3?"#c3c0a04a":"#263629a0");
   if(dir!==2)edgeMaterial(c,imageFor(art,"cliff-rim",x,y),a,z,size,dir);
  }
  return;
 }
 if(tile==="water"){
  for(let i=0;i<4;i++){const [dx,dy]=dirs[i];if(s.tile(x+dx,y+dy)!=="water"&&!bridge(x+dx,y+dy))edge(c,a,z,size,i,"#8bab9166");}
  return;
 }
 for(let i=0;i<4;i++){const [dx,dy]=dirs[i],next=s.tile(x+dx,y+dy);if(next==="wall")edge(c,a,z,size,i,"#223024ae");else if(next==="water"){edge(c,a,z,size,i,"#554d35b0");edgeMaterial(c,imageFor(art,"bank",x,y),a,z,size,i);}else if(tile==="road"&&next!=="road")edge(c,a,z,size,i,"#60764c75");else if(tile==="meadow"&&next==="forest-floor")edge(c,a,z,size,i,"#344b2e70");}
}
// AGES uses the same chunk/overview cache and culling as the legacy prologue.
function drawAgesRegion(c,s,x,y,w,h,px,art){
 const a=art.ages;paintOrganicRegion(c,a.art,x,y,w,h,px);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const X=x+i,Y=y+j,t=s.tile(X,Y),dx=i*px,dy=j*px;
  // Retain the authored cliff-face artwork, not a smoothed collision boundary.
  if(t==="wall"){drawTile(c,s,X,Y,dx,dy,px,art);continue;}
  if(["meadow","grass","forest-floor"].includes(t)){const worn=groundWear(X,Y);if(worn>.06){c.save();c.globalAlpha=worn*.55;c.fillStyle=groundColor("road",X,Y);c.fillRect(dx,dy,px,px);const trail=imageFor(art,"road",X,Y);if(trail)c.drawImage(trail,dx,dy,px,px);c.restore();}}
  paintBrzezinaDressingTile(c,a.dressing,a.art.images,s.width,X,Y,dx,dy,px);
 }
}
// Bounded 16x16-tile cache, 24 pixels per tile, 12 chunks (~6.75 MiB of RGBA).
const CHUNK=16,PIXELS=24,LIMIT=12,caches=new WeakMap(),fallbacks=new WeakMap();
export const OVERVIEW_PIXELS=12;
export function landscapeLOD(size,l,r,t,b,cull=null){
 if(size<16)return "overview";let chunks=0;
 for(let y=Math.floor(t/CHUNK)*CHUNK;y<=b&&t<=b;y+=CHUNK)for(let x=Math.floor(l/CHUNK)*CHUNK;x<=r&&l<=r;x+=CHUNK){
  if(cull&&!cull.seenRect(Math.max(l,x),Math.max(t,y),Math.min(r+1,x+CHUNK)-Math.max(l,x),Math.min(b+1,y+CHUNK)-Math.max(t,y)))continue;
  if(++chunks>LIMIT)return "overview";
 }
 return "detail";
}
const newCanvas=()=>globalThis.document?.createElement("canvas")||null;
// Bake the terrain in short slices. Yield between slices to keep input responsive.
export async function bakeLandscape(s,art,{createCanvas=newCanvas,yieldWork=()=>new Promise(r=>setTimeout(r,0)),budgetMs=7}={}){const c=createCanvas();if(!c)return null;c.width=s.width*OVERVIEW_PIXELS;c.height=s.height*OVERVIEW_PIXELS;const ctx=c.getContext("2d");if(!ctx)return null;let start=performance.now();if(art?.ages){for(let y=0;y<s.height;y+=CHUNK)for(let x=0;x<s.width;x+=CHUNK){const tw=Math.min(CHUNK,s.width-x),th=Math.min(CHUNK,s.height-y),tile=createCanvas();tile.width=tw*OVERVIEW_PIXELS;tile.height=th*OVERVIEW_PIXELS;drawAgesRegion(tile.getContext("2d"),s,x,y,tw,th,OVERVIEW_PIXELS,art);ctx.drawImage(tile,x*OVERVIEW_PIXELS,y*OVERVIEW_PIXELS);if(performance.now()-start>=budgetMs){await yieldWork();start=performance.now();}}}else for(let y=0;y<s.height;y++){for(let x=0;x<s.width;x++)drawTile(ctx,s,x,y,x*OVERVIEW_PIXELS,y*OVERVIEW_PIXELS,OVERVIEW_PIXELS,art);if(performance.now()-start>=budgetMs){await yieldWork();start=performance.now();}}return c;}
export function drawFallbackLandscape(c,s,cx,cy,w,h,size,l,r,t,b){const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;c.fillStyle="#17231f";c.fillRect(0,0,w,h);let im=fallbacks.get(s);if(!im){im=newCanvas();if(im){im.width=s.width;im.height=s.height;const p=im.getContext("2d");if(p){for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){p.fillStyle=bridge(x,y)?"#98734d":groundColor(s.tile(x,y),x,y);p.fillRect(x,y,1,1);}fallbacks.set(s,im);}else im=null;}}if(im){c.drawImage(im,sx(0),sy(0),s.width*size,s.height*size);return;}for(let y=t;y<=b;y++){let x=l;while(x<=r){const tile=s.tile(x,y),end=x;let next=end+1;while(next<=r&&s.tile(next,y)===tile)next++;c.fillStyle=groundColor(tile,x,y);c.fillRect(sx(x),sy(y),(next-x)*size,size);x=next;}}}
function chunkFor(s,art,x,y){if(!art||!globalThis.document?.createElement)return null;let cache=caches.get(art);if(!cache){cache=new Map();caches.set(art,cache);}const key=x+":"+y;let c=cache.get(key);if(c){cache.delete(key);cache.set(key,c);return c;}c=document.createElement("canvas");c.width=Math.min(CHUNK,s.width-x)*PIXELS;c.height=Math.min(CHUNK,s.height-y)*PIXELS;const ctx=c.getContext("2d");if(!ctx)return null;
 if(art.ages)drawAgesRegion(ctx,s,x,y,c.width/PIXELS,c.height/PIXELS,PIXELS,art);else for(let j=0;j<c.height/PIXELS;j++)for(let i=0;i<c.width/PIXELS;i++)drawTile(ctx,s,x+i,y+j,i*PIXELS,j*PIXELS,PIXELS,art);
 cache.set(key,c);while(cache.size>LIMIT)cache.delete(cache.keys().next().value);return c;}
// Snap shared chunk edges in backing-store pixels, not CSS pixels. Fractional DPR otherwise leaves antialiased seams.
export function deviceEdge(value,scale=1,offset=0){return (Math.round(value*scale+offset)-offset)/scale;}
export function landscapeCacheSize(art){return art?caches.get(art)?.size||0:0;}
export function drawLandscape(c,s,cx,cy,w,h,size,l,r,t,b,art,time=0,cull=null){
 const sx=x=>(x-cx)*size+w/2,sy=y=>(y-cy)*size+h/2;
 c.fillStyle="#17231f";c.fillRect(0,0,w,h);let chunks=0,skippedChunks=0;
 const needed=(x,y)=>!cull||cull.seenRect(Math.max(l,x),Math.max(t,y),Math.min(r+1,x+CHUNK)-Math.max(l,x),Math.min(b+1,y+CHUNK)-Math.max(t,y));
 if(landscapeLOD(size,l,r,t,b,cull)==="overview"){drawFallbackLandscape(c,s,cx,cy,w,h,size,l,r,t,b);return {chunks:0,cacheSize:landscapeCacheSize(art),water:0,overview:true};}
 // Protect overlapping visible chunks before allocating any new ones, independent of pan direction.
 const cache=art&&caches.get(art);if(cache)for(let y=Math.floor(t/CHUNK)*CHUNK;y<=b;y+=CHUNK)for(let x=Math.floor(l/CHUNK)*CHUNK;x<=r;x+=CHUNK){if(!needed(x,y))continue;const key=x+":"+y,hit=cache.get(key);if(hit){cache.delete(key);cache.set(key,hit);}}
 for(let y=Math.floor(t/CHUNK)*CHUNK;y<=b;y+=CHUNK)for(let x=Math.floor(l/CHUNK)*CHUNK;x<=r;x+=CHUNK){if(!needed(x,y)){skippedChunks++;continue;}const chunk=chunkFor(s,art,x,y);if(chunk){const m=c.getTransform?.(),ax=m?.a||1,ay=m?.d||1,tx=m?.e||0,ty=m?.f||0;const x0=deviceEdge(sx(x),ax,tx),y0=deviceEdge(sy(y),ay,ty),x1=deviceEdge(sx(x+chunk.width/PIXELS),ax,tx),y1=deviceEdge(sy(y+chunk.height/PIXELS),ay,ty);c.drawImage(chunk,x0,y0,x1-x0,y1-y0);chunks++;}
 else for(let j=Math.max(t,y);j<=Math.min(b,y+CHUNK-1);j++)for(let i=Math.max(l,x);i<=Math.min(r,x+CHUNK-1);i++)if(!cull||cull.seenRect(i,j,1,1))drawTile(c,s,i,j,Math.floor(sx(i)),Math.floor(sy(j)),Math.ceil(size)+1,art);}
 let water=0;
 if(size>=8)for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if((!cull||cull.observed(x,y))&&s.tile(x,y)==="water"&&!bridge(x,y)&&hash(x,y,8)%3!==0){water++;const a=sx(x),z=sy(y),phase=(time/2400+(hash(x,y,9)%1000)/1000)%1,alpha=.12+.21*Math.sin(Math.PI*phase);c.strokeStyle="rgba(178,212,198,"+alpha+")";c.lineWidth=Math.max(.65,size*.04);c.beginPath();c.moveTo(a+size*.12,z+size*(.15+.65*phase));c.quadraticCurveTo(a+size*.5,z+size*(.06+.65*phase),a+size*.87,z+size*(.15+.65*phase));c.stroke();}
 return {chunks,skippedChunks,cacheSize:landscapeCacheSize(art),water};
}
export function castShadow(c,x,y,w,h,tree=false){c.save();c.fillStyle=tree?"#1b2b2052":"#1c2a2049";c.beginPath();c.ellipse(x+w*.72,y+h*.91,w*(tree?1.04:.56),h*(tree?.43:.22),-.30,0,Math.PI*2);c.fill();c.restore();}
export function drawCampAtmosphere(c,x,y,size,time,id){const phase=time/1000+(id.endsWith(".fire")?0:1.6),pulse=.5+.5*Math.sin(phase*4.2);c.save();if(typeof c.createRadialGradient==="function"){const g=c.createRadialGradient(x,y,0,x,y,size*(1.9+pulse*.22));g.addColorStop(0,"rgba(255,166,64,"+(.13+pulse*.08)+")");g.addColorStop(.4,"rgba(234,137,48,.08)");g.addColorStop(1,"rgba(234,137,48,0)");c.fillStyle=g;c.fillRect(x-size*2.2,y-size*2.2,size*4.4,size*4.4);}
 for(let i=0;i<4;i++){const p=(time/2900+i*.25)%1,dx=Math.sin(phase*.8+i)*size*.17+p*size*.34;c.fillStyle="rgba(192,190,166,"+(.12*(1-p))+")";c.beginPath();c.ellipse(x+dx,y-size*(.35+p*1.5),size*(.08+p*.16),size*(.07+p*.10),0,0,Math.PI*2);c.fill();}
 for(let i=0;i<3;i++){const p=(time/1100+i*.33)%1;c.fillStyle="rgba(255,202,103,"+(.7*(1-p))+")";c.fillRect(x+Math.sin(phase+i*3)*size*.15,y-size*(.15+p*.65),Math.max(1,size*.035),Math.max(1,size*.035));}c.restore();}
