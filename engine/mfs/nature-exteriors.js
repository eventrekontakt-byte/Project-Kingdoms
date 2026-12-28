// NTL visual-only binding for authored exterior records. MFS remains authoritative.
const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;};
const variants=(entry,state)=>entry?.variants?.filter(v=>v.state===state&&v.sprite)||[];
const find=(catalog,id)=>catalog?.entries?.find(e=>e.id===id);
export function resolveNatureObject(o,catalog){
 const g=o?.geometry;
 if(o?.type!=="tree"||g?.type!=="point")return null;
 const names={"Brzoza":"tree_birch","Dąb":"tree_oak","Klon":"tree_maple","Sosna":"tree_pine","Świerk":"tree_spruce","Jodła":"tree_fir","Wierzba":"tree_willow","Topola":"tree_poplar"};
 const e=Object.hasOwn(names,o.name)?find(catalog,names[o.name]):null,vs=variants(e,"default");
 if(!vs.length||!e.footprint?.w||!e.footprint?.h)return null;
 const v=vs[hash(o.id)%vs.length],{w,h}=e.footprint;
 return {assetId:e.id,variantId:v.id,sprite:v.sprite,x:g.x+.5-w/2,y:g.y+.9-h,w,h};
}
export function resolveCropRegion(region,catalog){
 const r=region?.rural,g=region?.geometry;
 if(r?.kind!=="crop"||g?.type!=="rect")return null;
 const e=find(catalog,"crop_"+r.crop),vs=variants(e,r.state==="plowed"?"fallow":r.state);
 if(!vs.length||e.footprint?.w!==1||e.footprint?.h!==1)return null;
 const step=Number.isInteger(r.rowSpacing)&&r.rowSpacing>0?r.rowSpacing:2;
 return {id:region.id,assetId:e.id,state:vs[0].state,variants:vs.map(v=>({id:v.id,sprite:v.sprite})),x:g.x,y:g.y,w:g.w,h:g.h,step};
}
export function cropTiles(binding,bounds){
 if(!binding)return [];
 const {x,y,w,h,step,variants:vs,id}=binding,out=[];
 const minX=Math.max(x+1,bounds.l),maxX=Math.min(x+w-2,bounds.r);
 const minY=Math.max(y+1,bounds.t),maxY=Math.min(y+h-2,bounds.b);
 const first=y+1+Math.ceil((minY-y-1)/step)*step;
 for(let yy=first;yy<=maxY;yy+=step)for(let xx=minX;xx<=maxX;xx++){
  const v=vs[hash(id+":"+xx+":"+yy)%vs.length];out.push({x:xx,y:yy,sprite:v.sprite});
 }
 return out;
}
export function drawNatureObject(ctx,binding,image){
 if(!binding||!image)return false;
 ctx.drawImage(image,binding.x,binding.y,binding.w,binding.h);return true;
}
export function drawCropRegion(ctx,binding,images,bounds){
 if(!binding||!binding.variants.every(v=>images.get(v.sprite)))return 0;
 let count=0;for(const t of cropTiles(binding,bounds)){ctx.drawImage(images.get(t.sprite),t.x,t.y,1,1);count++;}
 return count;
}
