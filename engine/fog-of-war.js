// ENVIRONMENT-001 R2A: a small world-space mask, independent of the camera.
export const FOG_COLOR=[14,20,24],FOG_MEMORY_ALPHA=180,FOG_SCALE=4;
export function isObserved(fog,p){return !fog||Boolean(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&fog.status(Math.round(p.x),Math.round(p.y))===2);}
export function createFogRenderer(makeCanvas=()=>document.createElement("canvas")){
 let pixels=null,source=null,mask=null,builds=0,updatedPixels=0,counts={visible:0,explored:0};
 function rebuild(fog){
  const n=fog.w*fog.h>65536?1:FOG_SCALE,w=fog.w*n,h=fog.h*n;
  if(!mask)mask=makeCanvas();if(mask.width!==w)mask.width=w;if(mask.height!==h)mask.height=h;
  const g=mask.getContext("2d"),im=pixels?.width===w&&pixels?.height===h?pixels:g.createImageData(w,h),a=im.data;pixels=im;
  const incremental=source&&fog.previousToken&&source.token===fog.previousToken&&source.w===fog.w&&source.h===fog.h&&source.bounds&&fog.bounds&&Number.isInteger(fog.visibleCount)&&Number.isInteger(fog.exploredCount);
  let l=0,t=0,r=fog.w-1,b=fog.h-1;
  if(incremental){l=Math.max(0,Math.min(source.bounds.l,fog.bounds.l)-1);t=Math.max(0,Math.min(source.bounds.t,fog.bounds.t)-1);r=Math.min(fog.w-1,Math.max(source.bounds.r,fog.bounds.r)+1);b=Math.min(fog.h-1,Math.max(source.bounds.b,fog.bounds.b)+1);}
  let visible=0,explored=0;
  // All unknown pixels are opaque. Feathering only darkens the interior of
  // visible tiles, never exposing the unknown side of an edge.
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
   const i=y*fog.w+x,s=fog.visible[i]?2:fog.seen[i]?1:0;
   if(s)explored++;if(s===2)visible++;
   const left=s===2&&x>0&&fog.status(x-1,y)<2,right=s===2&&x<fog.w-1&&fog.status(x+1,y)<2;
   const top=s===2&&y>0&&fog.status(x,y-1)<2,bottom=s===2&&y<fog.h-1&&fog.status(x,y+1)<2;
   for(let v=0;v<n;v++)for(let u=0;u<n;u++){
    const at=((y*n+v)*w+x*n+u)*4;
    a[at]=FOG_COLOR[0];a[at+1]=FOG_COLOR[1];a[at+2]=FOG_COLOR[2];
    a[at+3]=s===0?255:s===1?(fog.settled?68:FOG_MEMORY_ALPHA):Math.max(left?Math.max(0,84-u*42):0,right?Math.max(0,84-(n-1-u)*42):0,top?Math.max(0,84-v*42):0,bottom?Math.max(0,84-(n-1-v)*42):0);
   }
  }
  if(incremental)g.putImageData(im,0,0,l*n,t*n,(r-l+1)*n,(b-t+1)*n);else g.putImageData(im,0,0);
  updatedPixels+=(r-l+1)*(b-t+1)*n*n;source=fog;builds++;
  counts=incremental?{visible:fog.visibleCount,explored:fog.exploredCount}:{visible,explored};
 }
 return {draw(ctx,fog,{cx,cy,w,h,size}){
  if(!fog)return null;if(source!==fog)rebuild(fog);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(mask,w/2-cx*size,h/2-cy*size,fog.w*size,fog.h*size);ctx.restore();
  return {...counts,builds,updatedPixels};
 }};
}
