// AGES-007C / D024: managed reusable water and bridge motifs.
import {chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
export const HYDRO_IDS=Object.freeze({deck:"otl.ages_bridge_deck.v1",rail:"otl.ages_bridge_rail.v1",post:"otl.ages_bridge_post.v1",stone:"otl.ages_river_stone.v1"});
const styles=["plain","artisan","ornate"];
function bind(catalog,key,seed){
 const id=HYDRO_IDS[key],e=catalog?.entries?.find(e=>e.id===id);
 if(!e||e.visualOnly!==true||e.interactionType!=="decorative"||e.blocking!==false||e.mount!=="world"||e.footprint?.w!==1||e.footprint?.h!==1)return null;
 let h=seed>>>0;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const v=chooseVariant("OTL",e,styles[h%styles.length]);
 return v&&validSprite(v.sprite)?{id,variantId:v.id,path:v.sprite}:null;
}
export function planHydroAssets(hydro,catalog){
 const keys=[...(hydro.bridges.length?["deck","rail","post"]:[]),...(hydro.stones.length?["stone"]:[])],bindings=Object.fromEntries(keys.map(k=>[k,bind(catalog,k,hydro.seed)]));
 return {bindings,paths:[...new Set(Object.values(bindings).filter(Boolean).map(b=>b.path))],complete:keys.every(k=>!!bindings[k])};
}
function sprite(ctx,image,x,y,w,h,vertical=false){
 if(!vertical){ctx.drawImage(image,x,y,w,h);return;}
 ctx.save();try{ctx.translate(x+w/2,y+h/2);ctx.rotate(Math.PI/2);ctx.drawImage(image,-h/2,-w/2,h,w);}finally{ctx.restore();}
}
// Geometry, dimensions and clipping are controlled by MFS and the existing hydrology plan.
// The images alone provide texture, silhouette and style. No additional obstacle is created.
export function paintManagedHydro(ctx,p,assets,images,x,y,w,h,px){
 if(!assets?.complete||!assets.paths.every(path=>images?.has(path)))return false;
 const img=key=>images.get(assets.bindings[key]?.path),right=x+w,bottom=y+h;
 ctx.save();try{
  ctx.scale(px,px);ctx.translate(-x,-y);
  const stone=img("stone");
  if(stone)for(const s of p.stones){
   if(s.x+s.radius<x||s.x-s.radius>=right||s.y+s.radius<y||s.y-s.radius>=bottom)continue;
   const cellX=Math.floor(s.x),cellY=Math.floor(s.y);
   ctx.save();try{ctx.beginPath();ctx.rect(cellX,cellY,1,1);ctx.clip();ctx.drawImage(stone,s.x-s.radius,s.y-s.radius*.8,s.radius*2,s.radius*1.6);}finally{ctx.restore();}
  }
  for(const bridge of p.bridges){
   const b=bridge.bounds;if(b.x1<x||b.x0>=right||b.y1<y||b.y0>=bottom)continue;
   const cells=new Set(bridge.cells);
   ctx.save();try{
    ctx.beginPath();for(const k of bridge.cells)ctx.rect(k%p.width,Math.floor(k/p.width),1,1);ctx.clip();
    for(const k of bridge.cells){const X=k%p.width,Y=Math.floor(k/p.width);if(X<x||Y<y||X>=right||Y>=bottom)continue;sprite(ctx,img("deck"),X,Y,1,1,!bridge.horizontal);}
    // The inward normal is inferred from the real mask, not the rectangular bounds.
    for(const e of bridge.rails){
     const horizontal=e.y1===e.y2,mx=(e.x1+e.x2)/2,my=(e.y1+e.y2)/2;
     if(mx+1<x||mx-1>=right||my+1<y||my-1>=bottom)continue;
     const side=horizontal?(cells.has(e.y1*p.width+Math.floor(mx))?1:-1):(cells.has(Math.floor(my)*p.width+e.x1)?1:-1);
     if(horizontal)sprite(ctx,img("rail"),e.x1,e.y1+side*.12-.10,1,.20);
     else sprite(ctx,img("rail"),e.x1+side*.12-.10,e.y1,.20,1,true);
    }
    for(const q of bridge.posts){
     if(q.x+.12<x||q.x-.12>=right||q.y+.12<y||q.y-.12>=bottom)continue;
     const side=bridge.horizontal?(cells.has(Math.floor(q.y)*p.width+Math.floor(q.x))?1:-1):(cells.has(Math.floor(q.y)*p.width+Math.floor(q.x))?1:-1);
     const X=q.x+(bridge.horizontal?0:side*.12),Y=q.y+(bridge.horizontal?side*.12:0);
     sprite(ctx,img("post"),X-.11,Y-.11,.22,.22);
    }
   }finally{ctx.restore();}
  }
 }finally{ctx.restore();}
 return true;
}
