// AGES adapter for the approved prologue. Visual projection only; authored scene remains authoritative.
import {rasterize} from "./mfs/core.js?v=0.3.29";
import {planBrzezinaTerrain} from "./brzezina-terrain.js?v=2.1.0";
import {planBrzezinaDressing} from "./brzezina-dressing.js?v=1.8.0";
import {planOrganicTerrain,prepareOrganicTerrain} from "./ages-organic.js?v=1.5.0";
import {planHydrology} from "./ages-hydrology.js?v=1.0.0";
import {planHydroAssets} from "./ages-hydro-assets.js?v=1.0.0";
import {planTopography} from "./ages-topography.js?v=1.0.0";
import {BIOMES} from "./ages-biomes.js?v=1.2.0";
import {readManagedCatalog} from "./asset-overrides.js?v=0.3.50";
import {planSetDressing} from "./prologue-composition.js?v=1.1.0";
export const PROLOGUE_AGES_PROFILE=Object.freeze({profileId:"forest-deciduous",profileVersion:8,seed:0x50524f32});
export function planPrologueAges(bundle,catalogs,roads=[],authoredTerrain){
 const m=bundle.manifest,s=bundle.scenes.get(m.mapId);
 if(m.mapId!=="prologue_001"||m.mapRevision!==2||m.kind!=="story"||!s)throw Error("AGES prologue: unsupported map");
 const {width:w,height:h}=s,regions=new Map();
 if(!authoredTerrain?.defaultTile||!Array.isArray(authoredTerrain.regions))throw Error("AGES prologue: missing authored terrain");
 const underlay=Array(w*h).fill(authoredTerrain.defaultTile),bridgeCells=new Set();
 for(const r of authoredTerrain.regions)for(const k of rasterize(r.geometry,w,h)){underlay[k]=r.tile;if(r.tile==="wood")bridgeCells.add(k);else bridgeCells.delete(k);}
 for(const r of roads)for(const k of rasterize(r.geometry,w,h))if(!bridgeCells.has(k))underlay[k]="road";
 const visualAt=(x,y)=>{const logical=s.tile(x,y),k=y*w+x,tile=bridgeCells.has(k)&&["road","wood","object"].includes(logical)?"wood":logical==="object"?underlay[k]:logical;return tile==="wall"?"rock":tile;};
 // Preserve the compiled geometry exactly; wall is a visual rock material, not a collision conversion.
 for(let y=0;y<h;y++)for(let x=0;x<w;){
  const visual=visualAt(x,y);let end=x+1;
  while(end<w&&visualAt(end,y)===visual)end++;
  if(!regions.has(visual))regions.set(visual,[]);
  regions.get(visual).push({y,spans:[[x,end]]});x=end;
 }
 // Combine same-row spans to match the MFS mask contract.
 const terrainRegions=[...regions].map(([tile,rows])=>{const grouped=new Map();for(const row of rows){if(!grouped.has(row.y))grouped.set(row.y,[]);grouped.get(row.y).push(...row.spans);}return {id:"visual."+tile,tile,geometry:{type:"mask",rows:[...grouped].map(([y,spans])=>({y,spans}))}};});
 const objects=[...new Map([...s.objects.values()].map(o=>[o.id,o])).values()];
 const reservations=planSetDressing(s).map(d=>({id:d.id,type:"visual-reservation",geometry:{type:"rect",x:d.x,y:d.y,w:d.w,h:d.h}}));
 const blocked=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(s.blocked(x,y)&&["meadow","grass","forest-floor"].includes(s.tile(x,y)))blocked.push({id:"blocked."+x+"."+y,type:"visual-reservation",geometry:{type:"point",x,y}});}
 const spawn=bundle.spawn;reservations.push({id:"spawn-clear",type:"visual-reservation",geometry:{type:"rect",x:Math.max(0,spawn.x-2),y:Math.max(0,spawn.y-2),w:Math.min(5,w-Math.max(0,spawn.x-2)),h:Math.min(5,h-Math.max(0,spawn.y-2))}});
 const data={terrain:{defaultTile:"meadow",regions:terrainRegions,elevations:[]},roads:[],buildings:[],infrastructure:[...objects,...reservations,...blocked],portals:[]};
 const cfg=PROLOGUE_AGES_PROFILE,options={mapId:m.mapId,seed:cfg.seed,relief:true,organic:true,vegetation:true,biome:BIOMES[cfg.profileId]};
 const terrain=planBrzezinaTerrain(data,w,h,catalogs.atl,options);terrain.elevation=Int16Array.from(s.elevation);
 const settlement={finishes:new Map(),solid:new Set(),stations:new Set()};
 const dressing=planBrzezinaDressing(data,terrain,catalogs.ntl,settlement,options);
 terrain.organic=planOrganicTerrain({...data,roads},terrain,settlement);
 terrain.hydrology=planHydrology(terrain);terrain.hydroAssets=planHydroAssets(terrain.hydrology,catalogs.otl);terrain.topography=planTopography(terrain,settlement);
 const paths=[...new Set([...terrain.paths,...dressing.paths,...terrain.hydroAssets.paths])];
 return {terrain,dressing,paths,profile:cfg};
}
export async function preparePrologueAges(bundle,base){
 const read=path=>fetch(new URL("maps/prologue_001/"+path,base)).then(r=>{if(!r.ok)throw Error("AGES prologue: "+path);return r.json();});
 const [atl,ntl,otl,roads,authoredTerrain]=await Promise.all([...["ATL","NTL","OTL"].map(lib=>readManagedCatalog(base,lib)),read("roads.json"),read("terrain.json")]);
 const plan=planPrologueAges(bundle,{atl,ntl,otl},roads,authoredTerrain),images=new Map();
 await Promise.all(plan.paths.map(path=>new Promise(resolve=>{const image=new Image();image.onload=()=>{images.set(path,image);resolve();};image.onerror=resolve;image.src=new URL(path,base);})));
 if(!plan.terrain.complete||!plan.terrain.hydroAssets.complete||images.size!==plan.paths.length)throw Error("AGES prologue: incomplete managed assets");
 const art={plan:plan.terrain,images};art.organic=prepareOrganicTerrain(art);
 return {...plan,art,status:"ready"};
}
