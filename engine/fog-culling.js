// PERF-001 R1: world-space knowledge index, rebuilt only when the observation changes.
// Integral image: test a rectangular footprint in constant time.
const cache=new WeakMap();
export function fogCull(fog){
 if(!fog)return null;if(cache.has(fog))return cache.get(fog);
 const w=fog.w,h=fog.h,stride=w+1,sum=new Uint32Array(stride*(h+1));
 for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){row+=fog.seen[y*w+x]?1:0;sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+row;}}
 const seenRect=(x,y,width,height)=>{
  if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return false;
  const l=Math.max(0,Math.floor(x)),t=Math.max(0,Math.floor(y)),r=Math.min(w,Math.ceil(x+width)),b=Math.min(h,Math.ceil(y+height));
  return r>l&&b>t&&sum[b*stride+r]-sum[t*stride+r]-sum[b*stride+l]+sum[t*stride+l]>0;
 };
 const index={seenRect,observed:(x,y)=>fog.status(Math.round(x),Math.round(y))===2};cache.set(fog,index);return index;
}
