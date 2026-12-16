// ATL exterior binding; geometry, portals and collisions remain MFS-authoritative.
export function resolveBuildingExterior(building,catalog){
 const g=building?.geometry,ref=building?.templateRef,rotation=building?.rotation;
 if(g?.type!=="rect"||!ref||![0,90,180,270].includes(rotation))return null;
 const e=catalog?.entries?.find(e=>e.category==="building"&&e.sourceRef?.id===ref.id&&e.sourceRef.version===ref.version);
 if(!e||!e.orientations?.includes(rotation))return null;
 const {w,h}=e.footprint,swap=rotation%180!==0;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<=0||h<=0||g.w!==(swap?h:w)||g.h!==(swap?w:h))return null;
 const variant=e.variants?.find(v=>v.id==="v1");
 if(!variant?.sprite)return null;
 return {assetId:e.id,variantId:variant.id,sprite:variant.sprite,w,h,rotation,x:g.x,y:g.y,worldW:g.w,worldH:g.h};
}
export function drawBuildingExterior(ctx,binding,image){
 if(!binding||!image)return false;
 const {w,h,rotation,x,y,worldW,worldH}=binding;
 ctx.save();
 try{
  ctx.translate(x+worldW/2,y+worldH/2);
  ctx.rotate(rotation*Math.PI/180);
  ctx.drawImage(image,-w/2,-h/2,w,h);
 }finally{ctx.restore();}
 return true;
}
