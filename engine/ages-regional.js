// AGES-007D: authored regional biome fields. Visual-only, stable across seeds.
import {BIOMES} from "./ages-biomes.js?v=1.2.0";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const own=id=>typeof id==="string"&&Object.hasOwn(BIOMES,id);
export function planRegionalBiomes(manifest,config){
 const {width:w,height:h}=manifest||{},r=config?.regional;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||!r||!own(r.base)||!Array.isArray(r.zones)||!r.zones.length||r.zones.length>6)throw Error("AGES: invalid regional profile");
 const ids=[r.base],seen=new Set();
 for(const z of r.zones){
  if(!z||typeof z.id!=="string"||!z.id||seen.has(z.id)||!own(z.profileId)||![z.cx,z.cy,z.rx,z.ry,z.feather].every(Number.isFinite)||z.cx<0||z.cx>=w||z.cy<0||z.cy>=h||z.rx<2||z.rx>w||z.ry<2||z.ry>h||z.feather<1||z.feather>Math.min(z.rx,z.ry))throw Error("AGES: invalid regional zone "+(z?.id||""));
  seen.add(z.id);if(!ids.includes(z.profileId))ids.push(z.profileId);
 }
 const n=w*h,fields=ids.map(()=>new Float32Array(n)),dominant=new Uint8Array(n),counts=ids.map(()=>0);let transitions=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x;fields[0][k]=1;
  // Later zones have explicit priority, but all transitions preserve a partition of unity.
  for(const z of r.zones){
   const signed=(1-Math.hypot((x+.5-z.cx)/z.rx,(y+.5-z.cy)/z.ry))*Math.min(z.rx,z.ry);
   const a=smooth((signed+z.feather)/(2*z.feather));
   if(a<=0)continue;
   for(const f of fields)f[k]*=1-a;fields[ids.indexOf(z.profileId)][k]+=a;
  }
  let best=0,mixed=0;for(let i=0;i<fields.length;i++){if(fields[i][k]>fields[best][k])best=i;if(fields[i][k]>.05)mixed++;}
  dominant[k]=best;counts[best]++;if(mixed>1)transitions++;
 }
 return {width:w,height:h,ids,fields,dominant,stats:{counts:Object.fromEntries(ids.map((id,i)=>[id,counts[i]])),transitions}};
}
export function regionalWeight(p,i,x,y){
 const ix=Math.floor(x-.5),iy=Math.floor(y-.5),u=x-.5-ix,v=y-.5-iy;
 const a=clamp(ix,0,p.width-1),b=clamp(ix+1,0,p.width-1),c=clamp(iy,0,p.height-1)*p.width,d=clamp(iy+1,0,p.height-1)*p.width,f=p.fields[i];
 return (f[c+a]*(1-u)+f[c+b]*u)*(1-v)+(f[d+a]*(1-u)+f[d+b]*u)*v;
}
export function regionalScalar(p,k,read){
 let value=0;for(let i=0;i<p.ids.length;i++)value+=p.fields[i][k]*read(BIOMES[p.ids[i]]);return value;
}
export function regionalChoice(p,k,r){
 for(let i=0;i<p.ids.length;i++){if(r<p.fields[i][k])return BIOMES[p.ids[i]];r-=p.fields[i][k];if(r<0)return BIOMES[p.ids[i]];}return BIOMES[p.ids.at(-1)];
}
