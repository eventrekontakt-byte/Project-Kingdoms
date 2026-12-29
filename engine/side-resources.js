// Fixed, authored gather nodes: use the same resource/loot runtime as Brzezina.
import {readManagedCatalog,chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
import {definition} from "../systems/inventory.js?v=1.2.0";
export function planSideResources(input,ntl){
 const s=input.bundle.scenes.get(input.bundle.manifest.mapId),spawn=input.bundle.spawn,rows=input.resources;
 if(!s||!Array.isArray(rows)||spawn?.map!==s.id)throw Error("Side resources: missing scene/data");
 const cells=new Set(),ids=new Set(),needed=new Set(),instances=[],reachable=new Set(),q=[spawn.y*s.width+spawn.x],catalog=new Map(ntl.entries.map(e=>[e.id,e]));
 reachable.add(q[0]);for(let i=0;i<q.length;i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||reachable.has(n)||s.blocked(nx,ny))continue;reachable.add(n);q.push(n);}}
 for(const r of rows){
  const k=r.y*s.width+r.x,e=catalog.get(r.assetId);
  if(typeof r.id!=="string"||!r.id.startsWith(s.id+".resource.")||ids.has(r.id)||!Number.isInteger(r.x)||!Number.isInteger(r.y)||r.x<0||r.y<0||r.x>=s.width||r.y>=s.height||cells.has(k)||!reachable.has(k)||s.objects.has(k)||s.portals.has(k)||s.doors.has(k)||!(["grass","meadow","forest-floor","hill"].includes(s.tile(r.x,r.y))||["cave","catacomb","mine"].includes(input.bundle.manifest.underground?.kind)&&s.tile(r.x,r.y)==="stone")||Math.abs(r.x-spawn.x)+Math.abs(r.y-spawn.y)<3||!definition("nature."+r.assetId)||(e?.interactionType!=="harvestable"&&!(r.assetId==="rock_small"&&e?.interactionType==="resource"))||e.blockingHint!==false||e.footprint?.w!==1||e.footprint?.h!==1)throw Error("Side resources: invalid node "+r.id);
  const group=r.assetId==="rock_small"?"default":"ready",variants=e.variants.filter(v=>v.state===group&&validSprite(v.sprite)),v=chooseVariant("NTL",e,variants[0]?.id,group);if(!v||!validSprite(v.sprite))throw Error("Side resources: missing sprite "+r.id);
  const scale=e.visualLayout?.scale??1;
  instances.push({...r,path:v.sprite,kind:"detail",resource:true,w:1,h:1,drawTilesW:scale,drawTilesH:scale,anchorX:e.visualLayout?.anchorX??.5,anchorY:e.visualLayout?.anchorY??1});
  cells.add(k);ids.add(r.id);needed.add(v.sprite);
 }
 return {instances,cells,needed,reachable};
}
export async function prepareSideResources(input,base){
 const plan=planSideResources(input,await readManagedCatalog(base,"NTL")),images=new Map();
 await Promise.all([...plan.needed].map(path=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images.set(path,im);resolve();};im.onerror=()=>reject(Error("Brak grafiki zasobu: "+path));im.src=new URL(path,base);})));
 return {plan,images,status:"ready"};
}
