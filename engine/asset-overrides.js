// Shared visual overrides. Base map/catalog identities and logical geometry never change.
export const OVERRIDE_PATH="assets/catalogs/asset-overrides-v1.json";
export const emptyOverrides=()=>({schemaVersion:1,assets:{}});
export const assetKey=(lib,id)=>lib+":"+id;
export const validSprite=p=>typeof p==="string"&&/^assets\/sprites\/[a-zA-Z0-9_./-]+\.(svg|png)$/.test(p)&&!p.includes("..");
const customPath=(p,lib,id)=>validSprite(p)&&p.startsWith("assets/sprites/custom/"+lib+"/"+id+"/")&&p.endsWith(".png");
export const variantGroup=(lib,e,v)=>lib==="NTL"?(v.state||"default"):lib==="ATL"&&["door","stairs"].includes(e.category)?(v.state||v.id):"default";
export const variantKey=(lib,e,v)=>variantGroup(lib,e,v)+":"+v.id;
export function defaultLayout(lib,e){
 return {scale:1,anchorX:.5,anchorY:lib==="NTL"?1:.5};
}
export function normalizeLayout(lib,e,l){
 const d=defaultLayout(lib,e);
 if(lib==="ATL"||lib==="CTL")return d;
 const n=(v,min,max,f)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max?v:f;
 return {scale:n(l?.scale,.25,3,1),anchorX:n(l?.anchorX,0,1,d.anchorX),anchorY:n(l?.anchorY,0,1,d.anchorY)};
}
export function mergeEntry(lib,e,manifest){
 const raw=manifest?.assets?.[assetKey(lib,e.id)];
 if(!raw||lib==="CTL")return e;
 const variants=[...(e.variants||[])],groups=new Set(variants.map(v=>variantGroup(lib,e,v)));
 if(lib==="NTL")for(const state of e.states||[])groups.add(state);
 if(!groups.size)groups.add("default");
 for(const v of Array.isArray(raw.variants)?raw.variants:[]){
  if(!v||typeof v.id!=="string"||!/^[a-zA-Z0-9_-]{1,48}$/.test(v.id)||!customPath(v.sprite,lib,e.id))continue;
  const group=variantGroup(lib,e,v);if(!groups.has(group))continue;
  const k=variantKey(lib,e,v),index=variants.findIndex(b=>variantKey(lib,e,b)===k);
  // Fixed nominal canvas; uploaded artwork is letterboxed to it.
  const canvas=lib==="NTL"?(index>=0?variants[index].canvas:e.variants?.[0]?.canvas)||{w:(e.footprint?.w||1)*32,h:(e.footprint?.h||1)*32}:undefined;
  const next={...(index>=0?variants[index]:{}),id:v.id,sprite:v.sprite,status:"review",...(lib==="FTL"||lib==="OTL"?{style:v.id}:{}),...(lib==="NTL"||group!=="default"?{state:group}:{}),...(canvas?{canvas}:{}),managed:true};
  if(index>=0)variants[index]=next;else variants.push(next);
 }
 const defaults={};for(const group of groups){const id=raw.defaults?.[group];if(variants.some(v=>variantGroup(lib,e,v)===group&&v.id===id))defaults[group]=id;}
 return {...e,variants,visualLayout:normalizeLayout(lib,e,raw.layout),visualDefaults:defaults};
}
export function mergeCatalog(lib,catalog,manifest){return catalog?{...catalog,entries:catalog.entries.map(e=>mergeEntry(lib,e,manifest))}:catalog;}
export function chooseVariant(lib,e,requested,group="default"){
 if(!e)return null;const options=(e.variants||[]).filter(v=>variantGroup(lib,e,v)===group),preferred=e.visualDefaults?.[group];
 return options.find(v=>v.id===preferred)||options.find(v=>v.id===requested)||null;
}
export async function readOverrides(base,fetcher=fetch){try{const r=await fetcher(new URL(OVERRIDE_PATH,base));if(!r.ok)return emptyOverrides();const m=await r.json();return m?.schemaVersion===1&&m.assets&&typeof m.assets==="object"&&!Array.isArray(m.assets)?m:emptyOverrides();}catch{return emptyOverrides();}}
const catalogs={FTL:"furniture/FTL_1.0.json",ATL:"architecture/ATL_1.0.json",OTL:"objects/OTL_1.0.json",NTL:"nature/NTL_1.0.json",CTL:"characters/CTL_1.0.json"};
const shared=new Map();
export async function readManagedCatalog(base,lib){const key=String(base);if(!shared.has(key))shared.set(key,readOverrides(base));const r=await fetch(new URL("assets/catalogs/"+catalogs[lib],base));if(!r.ok)throw Error(lib+" unavailable");return mergeCatalog(lib,await r.json(),await shared.get(key));}
// The anchor describes which point of the sprite lies at the reference point of its logical footprint.
export function visualRect(w,h,layout,referenceX=.5,referenceY=.5){
 const scale=layout?.scale??1,W=w*scale,H=h*scale;
 return [w*referenceX-W*(layout?.anchorX??referenceX),h*referenceY-H*(layout?.anchorY??referenceY),W,H];
}
