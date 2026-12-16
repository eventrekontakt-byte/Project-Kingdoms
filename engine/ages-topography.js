// AGES-005: continuous relief derived from authored elevation, never collision.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const natural=new Set(["meadow","grass","hill","forest-floor","rock"]);
function index(p,x,y){return clamp(y,0,p.height-1)*p.width+clamp(x,0,p.width-1);}
function sample(p,a,x,y){
 const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
 return mix(mix(a[index(p,i,j)],a[index(p,i+1,j)],u),mix(a[index(p,i,j+1)],a[index(p,i+1,j+1)],u),v);
}
// Separable binomial blur with bounded memory. Global fields remain camera independent.
function blur(p,src,passes){
 const n=src.length;let a=Float32Array.from(src);const tmp=new Float32Array(n),out=new Float32Array(n),weights=[1,4,6,4,1];
 for(let pass=0;pass<passes;pass++){
  for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
   let z=0;for(let i=-2;i<=2;i++)z+=a[index(p,x+i,y)]*weights[i+2];tmp[y*p.width+x]=z/16;
  }
  for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
   let z=0;for(let i=-2;i<=2;i++)z+=tmp[index(p,x,y+i)]*weights[i+2];out[y*p.width+x]=z/16;
  }
  a=out.slice();
 }return a;
}
export function planTopography(terrain,settlement=null){
 const {width:w,height:h,surface}=terrain,n=w*h,z=Float32Array.from(terrain.elevation||new Int16Array(n));
 const p={width:w,height:h},fine=blur(p,z,1),broad=blur(p,z,5),light=new Float32Array(n),slope=new Float32Array(n),curvature=new Float32Array(n),exposure=new Float32Array(n),land=new Uint8Array(n),scarp=new Uint8Array(n),stats={flat:0,slopes:0,steep:0,scarps:0,exposed:0,ridges:0,hollows:0};
 const reserved=new Set([...(settlement?.solid||[]),...(settlement?.stations||[]),...(settlement?.finishes.keys()||[])]);
 const sx=-.55,sy=-.60,sz=.78,sunLen=Math.hypot(sx,sy,sz),flat=sz/sunLen;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,t=surface[k];if(t==="water"||t==="wood")continue;
  land[k]=1;
  const gradient=a=>[(a[index(p,x+1,y)]-a[index(p,x-1,y)])/2,(a[index(p,x,y+1)]-a[index(p,x,y-1)])/2];
  const [fx,fy]=gradient(fine),[bx,by]=gradient(broad),dx=mix(bx,fx,.68),dy=mix(by,fy,.68),g=Math.hypot(fx,fy);
  slope[k]=g;
  const normal=(a,b,scale)=>{const X=-a*scale,Y=-b*scale;return (X*sx+Y*sy+sz)/(Math.hypot(X,Y,1)*sunLen)-flat;};
  const curve=fine[k]-broad[k];curvature[k]=curve;
  // Broad hillshade establishes the shape; fine relief preserves the steep face.
  light[k]=clamp(normal(dx,dy,2.4)*.68+normal(bx,by,2.1)*.42+clamp(curve*.11,-.10,.10),-.40,.30);
  const step=Math.max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>Math.abs(z[k]-z[index(p,x+a,y+b)])));
  if(g<.10)stats.flat++;else if(g<.5)stats.slopes++;else stats.steep++;
  if(curve>.12)stats.ridges++;if(curve<-.12)stats.hollows++;
  // Only natural, unobstructed ground gains rocky exposure. A steep transition
  // is a visual scarp candidate, not an assertion that the player cannot cross it.
  if(!natural.has(t)||reserved.has(k))continue;
  const cliff=step>=2&&g>=.45;scarp[k]=cliff?1:0;if(cliff)stats.scarps++;
  exposure[k]=clamp((t==="rock"?.65:0)+smooth(.38,.95,g)*.65+(cliff?.22:0));if(exposure[k]>.2)stats.exposed++;
 }
 // Interpolate exposure and shading across the continuous material mask.
 return {...p,fine,broad,light,slope,curvature,exposure,land,scarp,stats};
}
export function topographySample(p,x,y){
 return {height:sample(p,p.fine,x,y),light:sample(p,p.light,x,y),slope:sample(p,p.slope,x,y),curvature:sample(p,p.curvature,x,y),exposure:sample(p,p.exposure,x,y)};
}
// Pixel renderer calls a single continuous sample per field, without canvas objects.
export function topographyLight(p,x,y){return sample(p,p.light,x,y);}
export function topographyExposure(p,x,y){return sample(p,p.exposure,x,y);}
