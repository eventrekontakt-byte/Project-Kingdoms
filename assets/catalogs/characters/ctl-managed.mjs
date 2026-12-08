// Rig-aware visual edits; all shapes are derived from approved base generators.
export const CTL_KEY="CTL:rig-style";
export const emptyCtl=()=>({options:[],presets:{}});
const color=v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v);
const id=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,48}$/.test(v);
const num=(v,min,max,d)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max?v:d;
export function sanitizeCtl(lib,raw){
 const cat=lib.overlayCatalog,options=[],seen=new Set(),base=new Map(cat.options.map(o=>[o.layer+":"+o.id,o]));
 for(const v of (Array.isArray(raw?.options)?raw.options:[]).slice(0,128)){
  if(!v||!id(v.id)||!cat.layers.includes(v.layer)||!id(v.shapeId))continue;
  const key=v.layer+":"+v.id,src=base.get(v.layer+":"+v.shapeId),existing=base.get(key);
  if(!src||seen.has(key)||existing&&existing.id!==src.id)continue;seen.add(key);
  options.push({id:v.id,layer:v.layer,shapeId:src.id,name:typeof v.name==="string"&&v.name.trim()?v.name.trim().slice(0,64):src.name,managedColor:color(v.managedColor)?v.managedColor:null,fit:{scale:num(v.fit?.scale,.5,1.5,1),x:num(v.fit?.x,-4,4,0),y:num(v.fit?.y,-4,4,0)}});
 }
 const valid=new Set([...base.keys(),...options.map(o=>o.layer+":"+o.id)]),presets={};
 for(const p of cat.presets){const selection=raw?.presets?.[p.id];if(!selection||typeof selection!=="object")continue;presets[p.id]={};for(const l of cat.layers){const v=selection[l];if(typeof v==="string"&&(v===""||valid.has(l+":"+v)))presets[p.id][l]=v;}}
 return {options,presets};
}
export function mergeCtl(lib,manifest){
 const raw=manifest?.assets?.[CTL_KEY];if(!raw)return lib;
 const cfg=sanitizeCtl(lib,raw),cat=lib.overlayCatalog,options=[...cat.options];
 for(const v of cfg.options){const src=cat.options.find(o=>o.layer===v.layer&&o.id===v.shapeId),i=options.findIndex(o=>o.layer===v.layer&&o.id===v.id),next={...src,...v,status:"review",managed:true};if(i<0)options.push(next);else options[i]=next;}
 const presets=cat.presets.map(p=>{const override=cfg.presets[p.id];if(!override)return p;const selection={...p.selection};for(const [l,v] of Object.entries(override)){if(v)selection[l]=v;else delete selection[l];}return {...p,selection};});
 return {...lib,overlayCatalog:{...cat,options,presets}};
}
