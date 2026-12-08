// City r2 exterior artwork: cached, deterministic, no collision changes.
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {paintNatureDetails,paintNatureReplacement} from "./nature-artwork.js?v=0.3.50";
const P=16,cache=new WeakMap();
const hash=(x,y,n=0)=>((Math.imul(x+31,374761393)^Math.imul(y+71,668265263)^Math.imul(n+13,1274126177))>>>0);
const pick=(a,x,y,n=0)=>a[hash(x,y,n)%a.length];
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
function line(c,color,width,x,y,X,Y){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
function oval(c,color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
export function clampCityZoom(v){return Number.isFinite(v)?Math.max(.01,Math.min(3,v)):1;}
export function cityFitZoom(w,h,mw,mh){return clampCityZoom(Math.min(w/mw,h/mh)*.94/32);}
export function stepCityZoom(v,d){return clampCityZoom(v>=1?(d<0&&v===1?.75:v+d*.25):d>0?Math.min(1,v*1.35):v/1.35);}
function ground(c,t,x,y,paved){
 const X=x*P,Y=y*P;
 if(t==="stone"||t==="wall"||t==="road"&&paved){
  const wall=t==="wall";rect(c,wall?"#605d52":"#82786b",X,Y,P,P);
  for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const a=i*6+(j%2)*3,l=Math.max(0,a),r=Math.min(P,a+5.4);if(r>l)rect(c,pick(wall?["#a49d88","#928c7b","#b1aa94","#817e72"]:["#b2a28c","#9f9380","#b9aa95","#a79a87"],x*4+i,y*4+j),X+l,Y+j*4+.35,r-l,3.3);}
  return;
 }
 if(t==="wood"){rect(c,"#69513a",X,Y,P,P);for(let i=0;i<4;i++)rect(c,pick(["#a88659","#b1946b","#96764e"],x,y,i),X,Y+i*4,P,3.5);return;}
 const colors=t==="road"?["#ac9672","#b09b78","#b49e79"]:t==="water"?["#366776","#396e7b","#3c7280"]:t==="meadow"?["#82945a","#87985d","#7c9057"]:t==="hill"?["#747f4b","#79834f","#707c49"]:["#657f4a","#69824d","#637c48"];
 rect(c,pick(colors,x,y),X,Y,P,P);
 for(let i=0;i<4;i++){const n=hash(x,y,i);rect(c,t==="water"?"#81b5b54d":t==="road"?(i%2?"#958364":"#c3af8b"):(i%2?"#a4b77870":"#344d3060"),X+n%12,Y+(n>>>8)%14,t==="water"?4:1,t==="water"||t==="road"?1:2);}
}
function roof(c,b){
 const g=b.geometry;if(g.type!=="rect")return;
 const x=g.x*P,y=g.y*P,w=g.w*P,h=g.h*P,edge=2.4,facade=Math.min(8,3+1.5*b.floorIds.length);
 const rural=/^(hut|coop|shed|stable|granary)$/.test(b.type),slate=/^(keep|temple|hall|guildhall|armory|barracks)$/.test(b.type);
 const base=pick(slate?["#69737b","#586774","#7d8184"]:rural?["#b19b62","#a68c55","#8e7650"]:["#a75b43","#95513d","#b16a4e","#8f4938","#91634e"],g.x,g.y);
 rect(c,"#38362d",x,y,w,h);rect(c,"#94826a",x+edge,y+edge,w-2*edge,h-2*edge);rect(c,"#675846",x+edge,y+h-facade,w-2*edge,facade-edge);
 const X=x+edge,Y=y+edge,W=w-2*edge,H=h-facade-edge,vertical=h>w;
 c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();rect(c,base,X,Y,W,H);
 const gradient=vertical?c.createLinearGradient(X,Y,X+W,Y):c.createLinearGradient(X,Y,X,Y+H);
 gradient.addColorStop(0,"#00000028");gradient.addColorStop(.49,"#ffffff38");gradient.addColorStop(.51,"#00000038");gradient.addColorStop(1,"#00000060");
 c.fillStyle=gradient;c.fillRect(X,Y,W,H);
 const pitch=rural?3.5:5,span=rural?7:9;
 if(vertical){for(let i=0;i<W;i+=pitch){line(c,"#30241d55",.8,X+i,Y,X+i,Y+H);for(let j=(Math.floor(i/pitch)%2)*span/2;j<H;j+=span)line(c,"#30241d66",.7,X+i,Y+j,X+i+pitch,Y+j);}line(c,"#dac6a386",2,X+W/2,Y,X+W/2,Y+H);}
 else{for(let j=0;j<H;j+=pitch){line(c,"#30241d55",.8,X,Y+j,X+W,Y+j);for(let i=(Math.floor(j/pitch)%2)*span/2;i<W;i+=span)line(c,"#30241d66",.7,X+i,Y+j,X+i,Y+j+pitch);}line(c,"#dac6a386",2,X,Y+H/2,X+W,Y+H/2);}
 if(!rural&&b.type!=="temple"){const a=X+W*.23,d=Y+H*.28;rect(c,"#342e2c70",a+2,d+2,8,10);rect(c,"#817368",a,d,7,9);rect(c,"#342e2c",a+1,d+1,5,4);}
 if(b.type==="temple"){const r=Math.min(W,H)*.17;oval(c,"#354850",X+W/2,Y+H/2,r);oval(c,"#829c9c",X+W/2-2,Y+H/2-2,r*.75);}
 c.restore();
 if(b.floorIds.length>1)for(let a=x+P*.6;a<x+w-P*.6;a+=P*1.6)rect(c,"#312c29",a,y+h-facade*.65,P*.24,Math.max(1,facade*.35));
}
function build(bundle,nature,image=document.createElement("canvas")){
 const s=bundle.scenes.get("city_001");image.width=s.width*P;image.height=s.height*P;const c=image.getContext("2d");
 if(!c)throw Error("City artwork canvas unavailable");
 const paved=new Set(),towers=[];
 for(const r of s.records.values()){if(/^R[1-5]$/.test(r.class)&&r.surface==="stone")for(const k of rasterize(r.geometry,s.width,s.height))paved.add(k);if(r.kind==="tower")towers.push(r);}
 for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){
  const k=y*s.width+x,t=s.tile(x,y),door=s.doors.get(k);
  ground(c,t==="door"?(door?.gate?"road":"wall"):t,x,y,paved.has(k));
  if(t==="road"||t==="water")for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])if(["grass","meadow","hill"].includes(s.tile(x+dx,y+dy)))rect(c,t==="water"?"#a3af7a":"#7f7052",x*P+(dx>0?P-1:0),y*P+(dy>0?P-1:0),dx?1:P,dy?1:P);
  if(t==="wall"&&!bundle.buildingCells.has(k))for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])if(s.tile(x+dx,y+dy)!=="wall"){const X=x*P+(dx>0?P-4:0),Y=y*P+(dy>0?P-4:0);rect(c,"#58574e",X,Y,dx?4:P,dy?4:P);rect(c,"#c1bba4",X,Y,dx?3:P*.58,dy?3:P*.58);}
 }
 paintNatureDetails(c,nature,P);
 for(const b of bundle.buildings.values())roof(c,b);
 for(const tower of towers){const g=tower.geometry;if(g.type!=="rect")continue;const X=g.x*P,Y=g.y*P,W=g.w*P,H=g.h*P;
  c.save();c.beginPath();for(const k of rasterize(g,s.width,s.height))if(s.tiles[k]==="wall")c.rect(k%s.width*P,Math.floor(k/s.width)*P,P,P);c.clip();
  rect(c,"#514f47",X,Y,W,H);rect(c,"#a39b85",X+5,Y+5,W-10,H-10);rect(c,"#777367",X+12,Y+12,W-24,H-24);
  for(let i=0;i<W;i+=P){rect(c,"#c9c0a7",X+i,Y,8,6);rect(c,"#c9c0a7",X+i,Y+H-6,8,6);}
  for(let i=0;i<H;i+=P){rect(c,"#c9c0a7",X,Y+i,6,8);rect(c,"#c9c0a7",X+W-6,Y+i,6,8);}c.restore();
 }

 // Infrastructure is drawn in the same depth pass as actors; the static city image contains terrain and buildings only.
 return image;
}
export function drawCityArtwork(c,bundle,cx,cy,w,h,size,doors,left,right,top,bottom,nature=null){
 let entry=cache.get(bundle);if(!entry||entry.nature!==nature){entry={image:build(bundle,nature,entry?.image),nature};cache.set(bundle,entry);}const image=entry.image;
 const s=bundle.scenes.get("city_001");c.save();c.imageSmoothingEnabled=true;const a=cityBlitRect(s.width,s.height,cx,cy,w,h,size);if(a)c.drawImage(image,...a);
 for(const [k,d] of s.doors){const x=k%s.width,y=Math.floor(k/s.width);if(x<left||x>right||y<top||y>bottom)continue;const X=(x-cx)*size+w/2,Y=(y-cy)*size+h/2,status=doors[d.id]||d.initial;
  if(d.gate){if(status!=="open")rect(c,"#634832",X,Y,size,size);}
  else{rect(c,"#3d332a",X,Y,size,size);rect(c,status==="locked"?"#a34e43":status==="closed"?"#a77844":"#d0ba86",X+size*.22,Y+size*.17,size*.56,size*.66);}
 }
 c.restore();
}

export function cityBlitRect(mw,mh,cx,cy,w,h,size){
 if(!(size>0&&w>0&&h>0))return null;
 const x=Math.max(0,cx-w/(2*size)),y=Math.max(0,cy-h/(2*size)),r=Math.min(mw,cx+w/(2*size)),b=Math.min(mh,cy+h/(2*size));
 if(r<=x||b<=y)return null;
 return [x*P,y*P,(r-x)*P,(b-y)*P,(x-cx)*size+w/2,(y-cy)*size+h/2,(r-x)*size,(b-y)*size];
}
const infrastructureCache=new WeakMap();
export function cityDepthItems(c,bundle,nature,cx,cy,w,h,size){
 const s=bundle.scenes.get("city_001"),items=[];
 if(!infrastructureCache.has(bundle))infrastructureCache.set(bundle,[...s.objects].map(([k,o])=>({k,o,x:k%s.width,y:Math.floor(k/s.width)})));
 for(const {k,o,x,y} of infrastructureCache.get(bundle)){
  const X=(x-cx)*size+w/2,Y=(y-cy)*size+h/2,e=nature?.plan?.replacements.get(o.id),im=e&&nature.images.get(e.path);
  const W=im?e.drawTilesW*size:size,H=im?e.drawTilesH*size:size,dx=im?X+size*.5-W*(e.anchorX??.5):X,dy=im?Y+size-H*(e.anchorY??1):Y;
  if(dx+W<0||dy+H<0||dx>w||dy>h)continue;
  if(!["tree","bush","market_stall","bench"].includes(o.type)&&!/well/.test(o.type)&&o.blocking===false)continue;
  items.push({id:o.id+":"+k,depth:y+1,priority:1,kind:o.type,draw:()=>{
   if(im){paintNatureReplacement(c,nature,o,X,Y,size);return;}
   c.save();c.translate(X,Y);c.scale(size/P,size/P);
   if(o.type==="tree"||o.type==="bush"){const r=o.type==="tree"?7:5;oval(c,"#253b2d70",9,9,r);oval(c,"#345837",7,7,r);oval(c,"#6b8c48",5,5,r*.65);oval(c,"#9ba75a",3,3,r*.28);}
   else if(/well/.test(o.type)){oval(c,"#b6ad98",8,8,7);oval(c,"#344b50",8,8,4);}
   else if(o.type==="market_stall"){rect(c,"#654b37",1,1,14,14);for(let i=0;i<4;i++)rect(c,i%2?"#e1cf9f":"#aa6553",1+i*3.5,2,3.5,10);}
   else if(o.type==="bench")rect(c,"#a57d4a",1,5,14,5);
   else rect(c,"#91734f",3,3,10,10);
   c.restore();
  }});
 }return items;
}
