import {groundWear,planSetDressing} from "./prologue-composition.js?v=1.1.0";
import {readOverrides,mergeCatalog,validSprite} from "./asset-overrides.js?v=0.3.50";
// NTL artwork: resource details are rendered separately from static caches.
const hash=(x,y,n=0)=>((Math.imul(x+31,374761393)^Math.imul(y+71,668265263)^Math.imul(n+13,1274126177))>>>0);
const select=(a,x,y,n=0)=>a[hash(x,y,n)%a.length];
const naturalTiles=new Set(["grass","meadow","hill"]);
const palettes={
 meadow:["grass_tuft_small","grass_tuft_large","wildflowers_white","wildflowers_yellow","wildflowers_red","herb_chamomile","herb_yarrow","herb_plantain","herb_st_john","gather_wild_flax","rock_small"],
 grass:["grass_tuft_small","grass_tuft_large","weed_patch","fern_common","moss_patch","herb_nettle","herb_lemonbalm","gather_mushrooms","twigs_scattered","rock_small"],
 hill:["dry_grass","rock_small","rock_medium","rock_mossy","herb_thyme","herb_wormwood","herb_sage","grass_tuft_small"],
 bank:["reed_clump","gather_reed","herb_mint","herb_horsetail","herb_comfrey","herb_valerian","grass_tuft_large","moss_patch","rock_small"]
};
export function planNature(bundle,lib){
 const s=bundle.scenes.get(bundle.manifest.mapId),prologue=s.id==="prologue_001",byId=new Map((lib?.entries||[]).map(e=>[e.id,e])),instances=[],needed=new Set(),replacements=new Map(),reserved=new Set();
 const at=(x,y)=>y*s.width+x;
 const inside=(x,y)=>x>=0&&y>=0&&x<s.width&&y<s.height;
 const reserve=(x,y)=>{if(inside(x,y))reserved.add(at(x,y));};
 for(const p of bundle.parcels.values())for(const k of p.cells)reserved.add(k);
 for(const [k,o] of s.objects){reserved.add(k);for(const st of o.stations||[])reserve(st.approach.x,st.approach.y);}
 for(const p of s.places||[])reserve(p.x,p.y);
 for(const k of s.portals.keys())reserved.add(k);
 for(const k of s.doors.keys())reserved.add(k);
 for(const p of s.worldExits||[])reserve(p.x,p.y);
 if(bundle.spawn)for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)reserve(bundle.spawn.x+dx,bundle.spawn.y+dy);
 function make(id,x,y,kind,sourceId=null,footprint=null){
  const e=byId.get(id);if(!e)return null;
  const state=e.states.includes("ready")?"ready":"default",variants=e.variants.filter(v=>v.state===state&&validSprite(v.sprite));
  if(!variants.length)return null;
  const v=variants.find(v=>v.id===e.visualDefaults?.[state])||select(variants,x,y,9);
  // Visual scale is independent of the authoritative 1x1 collision cell.
  // Trees use the original SVG proportions, enlarged to a three-tile height.
  const tree=kind==="existing"&&e.category==="trees"&&id!=="tree_log_fallen";
  const canvasW=v.canvas?.w||e.footprint?.w*32||32,canvasH=v.canvas?.h||e.footprint?.h*32||32;
  const localScale=prologue?(tree?.85+(hash(x,y,62)%41)/100:kind==="detail"&&e.category==="shrubs"?1.1+(hash(x,y,63)%36)/100:kind==="detail"?.78+(hash(x,y,64)%45)/100:1):1;
  const scale=(e.visualLayout?.scale??1)*localScale,drawTilesH=(tree?(prologue?3.5:3):(footprint?.h||1))*scale,drawTilesW=tree?drawTilesH*canvasW/canvasH:(footprint?.w||1)*scale;
  const entry={id:sourceId||"visual-nature:"+x+":"+y,assetId:id,path:v.sprite,state,kind,resource:kind==="detail"&&(e.interactionType==="harvestable"||id==="rock_small"),x,y,w:footprint?.w||1,h:footprint?.h||1,drawTilesW,drawTilesH,anchorX:e.visualLayout?.anchorX??.5,anchorY:e.visualLayout?.anchorY??1};
  instances.push(entry);needed.add(entry.path);return entry;
 }
 function nearWater(x,y){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)+Math.abs(dy)<=2&&s.tile(x+dx,y+dy)==="water")return true;return false;}
 // Existing 1x1 vegetation retains its collision footprint; tree canopies extend outside it.
 const seen=new Set();
 for(const [k,o] of s.objects){
  if(seen.has(o.id))continue;const g=o.geometry;if(!g||!(g.type==="rect"||prologue&&g.type==="point"))continue;
  if(!["tree","bush",...(prologue?["log"]:[])].includes(o.type)||(!prologue&&(g.w!==1||g.h!==1)))continue;seen.add(o.id);
  const x=k%s.width,y=Math.floor(k/s.width),pool=o.type==="log"?["tree_log_fallen"]:o.type==="tree"?(nearWater(x,y)?["tree_willow","tree_poplar","tree_birch"]:prologue?["tree_pine","tree_spruce","tree_fir","tree_birch","tree_oak","tree_maple"]:["tree_oak","tree_birch","tree_maple","tree_pine","tree_spruce"]):["shrub_generic","shrub_dense","bush_hazel","fern_common"];
  const entry=make(select(pool,x,y,1),x,y,"existing",o.id,prologue?{w:g.w||1,h:g.h||1}:null);if(entry)replacements.set(o.id,entry);
 }
 // Story wilderness has its own denser, deterministic visual-only composition.
 if(prologue){
  for(const d of planSetDressing(s))for(let dy=0;dy<d.h;dy++)for(let dx=0;dx<d.w;dx++)reserve(d.x+dx,d.y+dy);
  const forestPool=["fern_common","shrub_generic","shrub_dense","bush_hazel","undergrowth_low","undergrowth_dense","moss_patch","fallen_leaves","roots_exposed","twigs_scattered","gather_mushrooms","grass_tuft_small","grass_tuft_large"];
  const meadowPool=["grass_tuft_small","grass_tuft_small","grass_tuft_large","grass_tuft_large","wildflowers_white","wildflowers_yellow","weed_patch","rock_small","herb_yarrow","fern_common"];
  const bankPool=["reed_clump","reed_clump","grass_tuft_large","moss_patch","rock_mossy","herb_mint","gather_reed"];
  for(let gy=0;gy<s.height;gy+=2)for(let gx=0;gx<s.width;gx+=2){
   for(let i=0;i<4;i++){const h=hash(gx,gy,53+i),x=gx+h%2,y=gy+(h>>>8)%2;if(!inside(x,y)||reserved.has(at(x,y))||s.blocked(x,y))continue;
    const tile=s.tile(x,y),bank=nearWater(x,y),forest=tile==="forest-floor";if(!forest&&!naturalTiles.has(tile))continue;
    if(groundWear(x,y)>.28&&hash(x,y,97)%100<groundWear(x,y)*100)continue;
    const patch=hash(Math.floor(gx/9),Math.floor(gy/9),79)%100;if(hash(gx,gy,77)%100>=(forest?76+patch*.22:bank?88:38+patch*.48))break;
    const pool=bank?bankPool:forest?forestPool:meadowPool;if(make(select(pool,x,y,61),x,y,"detail")){reserve(x,y);break;}
   }
  }
  // Rock sprites are terrain decoration only, on already-blocked cliff cells.
  for(let y=1;y<s.height-1;y+=2)for(let x=1;x<s.width-1;x+=2){if(s.tile(x,y)!=="wall"||reserved.has(at(x,y))||hash(x,y,91)%100>=68)continue;
   if(s.tile(x+1,y)!=="wall"||s.tile(x,y+1)!=="wall"||s.tile(x+1,y+1)!=="wall")continue;
   const rim=[[0,2],[2,0],[-1,0],[0,-1]].some(([dx,dy])=>s.tile(x+dx,y+dy)!=="wall");if(!rim&&hash(Math.floor(x/7),Math.floor(y/7),98)%100>43)continue;
   make(select(["boulder_round","boulder_cracked","rock_outcrop"],x,y,93),x,y,"cliff",null,{w:2,h:2});
  }
  return {instances,needed,replacements};
 }
 // At most one visual detail per 4x4 cell group; no parcel, road, portal, object or work station.
 for(let gy=0;gy<s.height;gy+=4)for(let gx=0;gx<s.width;gx+=4){
  const seed=hash(gx,gy,17);
  if(seed%100>=38)continue;
  for(let i=0;i<5;i++){
   const h=hash(gx,gy,i+23),x=gx+h%4,y=gy+(h>>>8)%4;
   if(!inside(x,y)||reserved.has(at(x,y))||s.blocked(x,y)||!naturalTiles.has(s.tile(x,y)))continue;
   const tile=s.tile(x,y),pool=nearWater(x,y)?palettes.bank:palettes[tile],id=select(pool,x,y,41);
   const entry=make(id,x,y,"detail");if(entry){reserve(x,y);break;}
  }
 }
 return {instances,needed,replacements};
}
function loadBrowserImage(url){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url;});}
export async function prepareNature(bundle,{base,fetcher=fetch,loadImage=loadBrowserImage}){
 try{
  const r=await fetcher(new URL("assets/catalogs/nature/NTL_1.0.json",base));if(!r.ok)throw Error("NTL unavailable");
  const lib=await r.json();if(!Array.isArray(lib.entries))throw Error("invalid NTL");
  const plan=planNature(bundle,mergeCatalog("NTL",lib,await readOverrides(base,fetcher))),images=new Map(),paths=[...plan.needed];
  for(let i=0;i<paths.length;i+=8)await Promise.all(paths.slice(i,i+8).map(async p=>{try{const image=await loadImage(new URL(p,base).href);if(image)images.set(p,image);}catch{}}));
  const existing=plan.instances.filter(e=>e.kind==="existing"&&images.has(e.path)).length,details=plan.instances.filter(e=>e.kind==="detail"&&images.has(e.path)).length;
  return {plan,images,status:images.size?"ready":"fallback",existing,details,missing:paths.length-images.size,cliffs:plan.instances.filter(e=>e.kind==="cliff"&&images.has(e.path)).length};
 }catch{return {plan:null,images:new Map(),status:"fallback",existing:0,details:0};}
}
export function paintNatureDetails(c,art,pixels){
 if(!art?.plan)return;for(const e of art.plan.instances)if(e.kind==="detail"&&!e.resource){const im=art.images.get(e.path);if(im){const w=e.drawTilesW*pixels,h=e.drawTilesH*pixels;c.drawImage(im,(e.x+.5)*pixels-w*e.anchorX,(e.y+1)*pixels-h*e.anchorY,w,h);}}
}
export function paintNatureReplacement(c,art,o,x,y,pixels){
 const e=art?.plan?.replacements.get(o.id),im=e&&art.images.get(e.path);if(!im)return false;
 const w=(e.drawTilesW||1)*pixels,h=(e.drawTilesH||1)*pixels;
 // Bottom-center anchor keeps the trunk on the original cell at every zoom.
 c.drawImage(im,x+(e.w||1)*pixels*.5-w*(e.anchorX??.5),y+(e.h||1)*pixels-h*(e.anchorY??1),w,h);return true;
}
