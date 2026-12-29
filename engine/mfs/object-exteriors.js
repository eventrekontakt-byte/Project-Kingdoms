// OTL visual binding. Authored MFS geometry, blocking and stations are not changed.
const allowed=new Set(["farm_well","well","market_stall","bench","outdoor_trough","outdoor_hay","farm_fence","rural_work_marker","wood_crates_outdoor","outdoor_campfire","outdoor_rock_recess","mine_cart","mine_support"]);
export function resolveOutdoorObject(o,catalog){
 const g=o?.geometry;
 if(!allowed.has(o?.type)||g?.type!=="rect"||![g.x,g.y,g.w,g.h].every(Number.isInteger)||g.w<1||g.h<1)return null;
 const e=catalog?.entries?.find(e=>e.sourceKind==="outdoor-map"&&e.mount==="world"&&e.sourceRef?.id===o.type&&e.sourceRef.version===1);
 const v=e?.variants?.find(v=>v.id==="plain");
 if(!v?.sprite||e.blocking!==o.blocking)return null;
 const {w,h}=e.footprint;
 if(o.type==="farm_fence"){
  if(w!==3||h!==1||(g.w!==1&&g.h!==1))return null;
  const vertical=g.h>g.w,length=vertical?g.h:g.w,segments=Math.ceil(length/w);
  return {assetId:e.id,variantId:v.id,sprite:v.sprite,x:g.x,y:g.y,w:g.w,h:g.h,rotation:vertical?90:0,segments};
 }
 if(g.w!==w||g.h!==h)return null;
 return {assetId:e.id,variantId:v.id,sprite:v.sprite,x:g.x,y:g.y,w:g.w,h:g.h,rotation:0,segments:1};
}
export function outdoorSegments(b){
 if(!b)return [];
 const vertical=b.rotation===90,length=vertical?b.h:b.w,step=length/b.segments,out=[];
 for(let i=0;i<b.segments;i++)out.push({x:b.x+(vertical?0:i*step),y:b.y+(vertical?i*step:0),w:vertical?b.w:step,h:vertical?step:b.h,rotation:b.rotation});
 return out;
}
export function drawOutdoorObject(ctx,b,image){
 if(!b||!image)return false;
 for(const s of outdoorSegments(b)){
  if(s.rotation===0)ctx.drawImage(image,s.x,s.y,s.w,s.h);
  else{
   ctx.save();
   try{ctx.translate(s.x+s.w/2,s.y+s.h/2);ctx.rotate(Math.PI/2);ctx.drawImage(image,-s.h/2,-s.w/2,s.h,s.w);}
   finally{ctx.restore();}
  }
 }
 return true;
}
