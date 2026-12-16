// AGES-004: visual hydrology, independent of movement, water physics and MFS.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,y,s)=>{let h=(Math.imul(x+19,0x9e3779b1)^Math.imul(y+71,0x85ebca77)^s)>>>0;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;};
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function components(w,h,mask){
 const seen=new Uint8Array(mask.length),out=[];
 for(let k=0;k<mask.length;k++){if(!mask[k]||seen[k])continue;const q=[k];seen[k]=1;
  for(let i=0;i<q.length;i++){const a=q[i],x=a%w,y=Math.floor(a/w);for(const [dx,dy] of dirs){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const n=Y*w+X;if(mask[n]&&!seen[n]){seen[n]=1;q.push(n);}}}
  out.push(q);
 }return out;
}
function distance(w,h,mask){
 const d=new Uint16Array(mask.length);d.fill(65535);const q=new Int32Array(mask.length);let head=0,tail=0;
 for(let k=0;k<mask.length;k++)if(!mask[k]){d[k]=0;q[tail++]=k;}
 while(head<tail){const k=q[head++],x=k%w,y=Math.floor(k/w);for(const [dx,dy] of dirs){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const n=Y*w+X;if(d[n]===65535){d[n]=d[k]+1;q[tail++]=n;}}}return d;
}
function bounds(cells,w){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const k of cells){const x=k%w,y=Math.floor(k/w);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);}
 return {x0,y0,x1,y1};
}
// Infer visual water beneath wood only where a connected deck actually meets water.
// Wood elsewhere (e.g. a floor) is not reclassified.
export function planHydrology(terrain){
 const {width:w,height:h,surface}=terrain,n=w*h,seed=terrain.seed>>>0;
 const water=Uint8Array.from(surface,t=>t==="water"?1:0),wood=Uint8Array.from(surface,t=>t==="wood"?1:0),wet=water.slice(),bridges=[];
 for(const cells of components(w,h,wood)){
  const b=bounds(cells,w);let horizontalWater=0,verticalWater=0;
  for(const k of cells){const x=k%w,y=Math.floor(k/w);for(const [dx,dy] of dirs){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h||!water[Y*w+X])continue;if(dx)horizontalWater++;else verticalWater++;}}
  if(!horizontalWater&&!verticalWater)continue;
  // Axis of travel is perpendicular to the dominant wet edge.
  const horizontal=verticalWater>horizontalWater||(verticalWater===horizontalWater&&b.x1-b.x0>=b.y1-b.y0);
  const set=new Set(cells),rails=[],posts=[];
  for(const k of cells){wet[k]=1;const x=k%w,y=Math.floor(k/w);
   for(const side of [-1,1]){
    const X=x+(horizontal?0:side),Y=y+(horizontal?side:0);
    if(X>=0&&X<w&&Y>=0&&Y<h&&set.has(Y*w+X))continue;
    const edge=horizontal?{x1:x,y1:y+(side>0?1:0),x2:x+1,y2:y+(side>0?1:0)}:{x1:x+(side>0?1:0),y1:y,x2:x+(side>0?1:0),y2:y+1};
    rails.push(edge);
    if((horizontal?x:y)%2===0)posts.push({x:(edge.x1+edge.x2)/2,y:(edge.y1+edge.y2)/2});
   }
  }
  bridges.push({cells,bounds:b,horizontal,rails,posts});
 }
 const shoreDistance=distance(w,h,wet),depth=new Float32Array(n),flowX=new Float32Array(n),flowY=new Float32Array(n),bodies=[],stones=[];
 for(const cells of components(w,h,wet)){
  const b=bounds(cells,w),spanX=b.x1-b.x0+1,spanY=b.y1-b.y0+1,vertical=spanY>=spanX;
  const touches=(b.x0===0?1:0)+(b.x1===w-1?1:0)+(b.y0===0?1:0)+(b.y1===h-1?1:0);
  const flowing=touches>=2&&Math.max(spanX,spanY)>=2*Math.min(spanX,spanY);
  let max=1;for(const k of cells)max=Math.max(max,Math.min(shoreDistance[k],8));
  const slices=new Map();for(const k of cells){const x=k%w,y=Math.floor(k/w),a=vertical?y:x,b=vertical?x:y,s=slices.get(a)||{sum:0,count:0};s.sum+=b;s.count++;slices.set(a,s);}
  const center=a=>{const s=slices.get(a);return s?s.sum/s.count:null;};
  for(const k of cells){const x=k%w,y=Math.floor(k/w),a=vertical?y:x,c=center(a),lo=center(a-2)??center(a-1)??c,hi=center(a+2)??center(a+1)??c,t=(hi-lo)/4,len=Math.hypot(t,1);
   depth[k]=clamp((Math.min(shoreDistance[k],8)-.5)/Math.max(1,max-.5),.12,1);
   if(flowing){flowX[k]=(vertical?t:1)/len;flowY[k]=(vertical?1:t)/len;}
   if(water[k]&&shoreDistance[k]===1&&hash(x,y,seed^0x48a3)<.12){const radius=.07+hash(x,y,seed^0x32aa)*.08;stones.push({x:x+.25+hash(x,y,seed^0x7a11)*.5,y:y+.25+hash(x,y,seed^0x7a12)*.5,radius});}
  }
  bodies.push({cells:cells.length,flowing,vertical,maxDistance:max,bounds:b});
 }
 const bridgeByCell=new Int32Array(n);bridgeByCell.fill(-1);for(let i=0;i<bridges.length;i++)for(const k of bridges[i].cells)bridgeByCell[k]=i;
 return {width:w,height:h,seed,water,wet,shoreDistance,depth,flowX,flowY,bodies,bridges,bridgeByCell,stones};
}
export function hydroDepthAt(p,x,y){
 const ix=Math.floor(x-.5),iy=Math.floor(y-.5),u=x-.5-ix,v=y-.5-iy;
 const at=(a,b)=>p.depth[clamp(b,0,p.height-1)*p.width+clamp(a,0,p.width-1)];
 return mix(mix(at(ix,iy),at(ix+1,iy),u),mix(at(ix,iy+1),at(ix+1,iy+1),u),v);
}
// Static deck, rails and river stones. Clip precisely to authored bridge/water cells.
// Rails remain painted decoration, not a new collision boundary.
export function paintHydroDetails(ctx,p,x,y,w,h,px){
 ctx.save();try{
  ctx.scale(px,px);ctx.translate(-x,-y);
  for(const s of p.stones){
   if(s.x<x||s.x>=x+w||s.y<y||s.y>=y+h)continue;
   ctx.fillStyle="#52645d99";ctx.beginPath();ctx.ellipse(s.x,s.y,s.radius,s.radius*.72,.3,0,Math.PI*2);ctx.fill();
   ctx.fillStyle="#b6ba9b88";ctx.beginPath();ctx.ellipse(s.x-.025,s.y-.02,s.radius*.65,s.radius*.36,.3,0,Math.PI*2);ctx.fill();
  }
  for(const bridge of p.bridges){
   const b=bridge.bounds;if(b.x1<x||b.x0>=x+w||b.y1<y||b.y0>=y+h)continue;
   ctx.save();try{
    ctx.beginPath();for(const k of bridge.cells)ctx.rect(k%p.width,Math.floor(k/p.width),1,1);ctx.clip();
    // Global plank spacing: continuous across chunk seams and along the full deck.
    ctx.fillStyle="#7d583c55";ctx.fillRect(b.x0,b.y0,b.x1-b.x0+1,b.y1-b.y0+1);
    const start=bridge.horizontal?b.x0:b.y0,end=(bridge.horizontal?b.x1:b.y1)+1;
    for(let i=Math.floor(start*4);i<end*4;i++){
     const a=i/4;ctx.fillStyle=i%3===0?"#d1a87835":"#c39c6830";
     if(bridge.horizontal)ctx.fillRect(a+.025,b.y0,.215,b.y1-b.y0+1);else ctx.fillRect(b.x0,a+.025,b.x1-b.x0+1,.215);
     ctx.strokeStyle="#4a332675";ctx.lineWidth=.035;ctx.beginPath();
     if(bridge.horizontal){ctx.moveTo(a,b.y0);ctx.lineTo(a,b.y1+1);}else{ctx.moveTo(b.x0,a);ctx.lineTo(b.x1+1,a);}ctx.stroke();
    }
    ctx.lineCap="round";ctx.lineJoin="round";
    for(const edge of bridge.rails){const dx=bridge.horizontal?0:(edge.x1===b.x0?.075:-.075),dy=bridge.horizontal?(edge.y1===b.y0?.075:-.075):0;ctx.beginPath();ctx.moveTo(edge.x1+dx,edge.y1+dy);ctx.lineTo(edge.x2+dx,edge.y2+dy);ctx.strokeStyle="#503624";ctx.lineWidth=.15;ctx.stroke();ctx.strokeStyle="#c59b67";ctx.lineWidth=.065;ctx.stroke();}
    for(const q of bridge.posts){ctx.fillStyle="#583b28";ctx.fillRect(q.x-.095,q.y-.095,.19,.19);ctx.fillStyle="#d0a675";ctx.fillRect(q.x-.055,q.y-.055,.11,.11);}
   }finally{ctx.restore();}
  }
 }finally{ctx.restore();}
}
// Animated short reflections follow the inferred current axis. Lakes use slow local ripples.
// Direction is a visual heuristic, not simulated hydrology.
export function drawHydroWater(ctx,p,{cx,cy,w,h,size,left,right,top,bottom},time){
 if(size<16||left>right||top>bottom)return 0;let count=0;
 ctx.save();try{ctx.lineCap="round";
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   if(x<0||y<0||x>=p.width||y>=p.height)continue;
   const k=y*p.width+x;if(!p.water[k]||p.shoreDistance[k]<2||hash(x,y,p.seed^0x15a1)>.55)continue;
   const a=(x-cx)*size+w/2,b=(y-cy)*size+h/2;if(a+size<0||b+size<0||a>w||b>h)continue;
   const fx=p.flowX[k],fy=p.flowY[k],moving=Math.hypot(fx,fy)>.5,phase=(time/(moving?2300:4200)+hash(x,y,p.seed^0x2488))%1;
   const X=a+size*(.5+(moving?fx:0)*(phase-.5)*.62),Y=b+size*(.5+(moving?fy:0)*(phase-.5)*.62);
   const dx=moving?fx:1,dy=moving?fy:0,L=size*(.17+.13*p.depth[k]);
   ctx.strokeStyle="rgba(193,229,219,"+(.06+.21*Math.sin(Math.PI*phase))+")";ctx.lineWidth=Math.max(.65,size*.028);
   ctx.beginPath();ctx.moveTo(X-dx*L,Y-dy*L);ctx.quadraticCurveTo(X-dy*size*.05,Y+dx*size*.05,X+dx*L,Y+dy*L);ctx.stroke();count++;
  }
 }finally{ctx.restore();}return count;
}
