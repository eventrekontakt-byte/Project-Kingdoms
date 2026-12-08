import {readOverrides,mergeCatalog,chooseVariant,validSprite,visualRect} from "../asset-overrides.js?v=0.3.50";
// Runtime FTL/ATL/OTL: visual-only, exact version/footprint matching and safe legacy fallback.
import {drawInteriorTile,drawInteriorFurniture,drawDecoration,drawSurfaceProp,drawMfsInterior} from "./interior-renderer.js?v=0.3.39";
const slots=[[.27,.27],[.73,.27],[.27,.73],[.73,.73]];
const paths={ftl:"assets/catalogs/furniture/FTL_1.0.json",atl:"assets/catalogs/architecture/ATL_1.0.json",otl:"assets/catalogs/objects/OTL_1.0.json"};
const key=o=>o?.id+"@"+o?.version;
const refIndex=lib=>new Map((lib?.entries||[]).filter(e=>e.sourceRef).map(e=>[key(e.sourceRef),e]));
const uniqueObjects=scene=>[...new Map([...scene.objects.values()].map(o=>[o.id,o])).values()];
export function interiorProfile(type){
 if(["inn"].includes(type))return {style:"artisan",wall:"atl.wall.plaster",door:"atl.door.plank",stairs:"atl.stairs.timber"};
 if(["shop","merchant_house","market_hall","apothecary","guildhall","school","clinic","bathhouse"].includes(type))return {style:"artisan",wall:"atl.wall.ashlar",door:"atl.door.ironbound",stairs:"atl.stairs.stone"};
 if(["keep","temple","hall"].includes(type))return {style:"ornate",wall:"atl.wall.ashlar",door:"atl.door.carved",stairs:"atl.stairs.marble"};
 if(["house","large_house","tenement","hut"].includes(type))return {style:"plain",wall:"atl.wall.timber",door:"atl.door.plank",stairs:"atl.stairs.timber"};
 return {style:"plain",wall:"atl.wall.fieldstone",door:"atl.door.ironbound",stairs:"atl.stairs.stone"};
}
function rotatedRect(o,e){
 const g=o.geometry,r=o.rotation||0,w=e?.footprint?.w,h=e?.footprint?.h;
 return g?.type==="rect"&&[0,90,180,270].includes(r)&&w>0&&h>0&&g.w===(r%180?h:w)&&g.h===(r%180?w:h);
}
export function planInterior(scene,libs,type){
 const profile=interiorProfile(type),furniture=new Map(),decorations=new Map(),materials=new Map(),needed=new Set(),layouts=new Map();
 const pick=(lib,e,id)=>chooseVariant(lib,e,id)?.sprite;
 const ftl=refIndex(libs.ftl),otl=refIndex(libs.otl),atl=new Map((libs.atl?.entries||[]).map(e=>[e.id,e]));
 const add=(map,id,path)=>{if(validSprite(path)){map.set(id,path);needed.add(path);}};
 for(const o of uniqueObjects(scene)){const e=ftl.get(key(o.templateRef));if(rotatedRect(o,e)){add(furniture,o.id,pick("FTL",e,profile.style));if(e.visualLayout)layouts.set(o.id,e.visualLayout);}}
 for(const o of scene.decorations||[]){const e=otl.get(key(o.templateRef));if(!e||e.mount!==o.mount)continue;
  const valid=o.mount==="surface"?o.geometry?.type==="rect"&&!!slots[o.slot]&&o.size>0&&o.size<=.4:rotatedRect(o,e);
  if(valid){add(decorations,o.id,pick("OTL",e,profile.style));if(e.visualLayout)layouts.set(o.id,e.visualLayout);}
 }
 const ids={floor:libs.atl?.defaultsByTile?.[scene.floorTile],wall:profile.wall,door:profile.door,stairs:profile.stairs};
 for(const [category,id] of Object.entries(ids)){const e=atl.get(id);if(!e||e.category!==category||category==="floor"&&e.logicalTile!==scene.floorTile)continue;for(const id of category==="door"?["open","closed","locked"]:category==="stairs"?["up","down"]:["v1","v2","v3"]){const v=chooseVariant("ATL",e,id,category==="door"||category==="stairs"?id:"default");if(v)add(materials,category+":"+id,v.sprite);}}
 // Portal direction is inferred from the existing approach cell, never changes collision.
 const doorDirections=new Map();
 for(const [k,d] of scene.doors||[]){const x=k%scene.width,y=Math.floor(k/scene.width),p=scene.places?.find(p=>(p.id===d.id||p.id.startsWith(d.id+".lane"))&&Math.abs(p.x-x)+Math.abs(p.y-y)===1);doorDirections.set(k,!!p&&p.x!==x);}
 return {furniture,decorations,materials,needed,doorDirections,profile,layouts};
}
const overlaps=(g,{l,r,t,b},layout)=>{if(!g)return false;const m=layout?Math.max(g.w,g.h)*layout.scale:0;return g.x-m<=r&&g.y-m<=b&&g.x+g.w+m>l&&g.y+g.h+m>t;};
export function drawInteriorArtwork(c,scene,range,prepared,doors={},defer=null){
 if(!prepared){drawMfsInterior(c,scene,range);return {tiles:0,furniture:0,decorations:0};}
 const {plan,images}=prepared,{l,r,t,b}=range,counts={tiles:0,furniture:0,decorations:0},objects=prepared.objects||uniqueObjects(scene),decor=scene.decorations||[],hosts=new Map();
 const img=(map,id)=>images.get(map.get(id));
 const material=(category,id)=>img(plan.materials,category+":"+id);
 const ground=(x,y)=>material("floor","v"+(1+((x*37+y*19+x*y*7)>>>0)%3));
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const tile=scene.tile(x,y),k=y*scene.width+x;
  let image=null,door=false;
  if(tile==="object"||tile===scene.floorTile)image=ground(x,y);
  else if(tile==="wall")image=material("wall","v"+(1+((x*37+y*19+x*y*7)>>>0)%3));
  else if(tile==="door"){const d=scene.doors?.get(k),state=d?(doors[d.id]||d.initial):"open";image=material("door",["open","closed","locked"].includes(state)?state:"open");door=true;}
  else if(tile==="stairs-up"||tile==="stairs-down")image=material("stairs",tile.slice(7));
  if(!image){drawInteriorTile(c,tile,x,y,scene.floorTile);continue;}
  if(door){const floor=ground(x,y);if(floor)c.drawImage(floor,x,y,1,1);else drawInteriorTile(c,scene.floorTile,x,y,scene.floorTile);c.save();c.translate(x+.5,y+.5);if(plan.doorDirections.get(k))c.rotate(Math.PI/2);c.drawImage(image,-.5,-.5,1,1);c.restore();}
  else c.drawImage(image,x,y,1,1);
  counts.tiles++;
 }
 function rect(o,image){const g=o.geometry,r=o.rotation||0,w=r%180?g.h:g.w,h=r%180?g.w:g.h;c.save();c.translate(g.x+g.w/2,g.y+g.h/2);c.rotate(r*Math.PI/180);const [dx,dy,W,H]=visualRect(w,h,plan.layouts?.get(o.id));c.drawImage(image,dx-w/2,dy-h/2,W,H);c.restore();}
 function deco(o){if(!overlaps(o.geometry,range,plan.layouts?.get(o.id)))return;const image=img(plan.decorations,o.id);
  if(!image){if(o.mount==="surface")drawSurfaceProp(c,o);else drawDecoration(c,o);return;}
  if(o.mount==="surface"){const g=o.geometry,s=slots[o.slot],z=o.size;c.save();c.translate(g.x+s[0],g.y+s[1]);c.rotate((o.rotation||0)*Math.PI/180);const [dx,dy,W,H]=visualRect(z,z,plan.layouts?.get(o.id));c.drawImage(image,dx-z/2,dy-z/2,W,H);c.restore();}else rect(o,image);counts.decorations++;
 }

 for(const o of decor)if(o.mount==="floor"||o.mount==="wall")deco(o);
 const objectIds=new Set(objects.map(o=>o.id));
 for(const o of decor)if(o.mount==="surface"){if(!objectIds.has(o.hostId)){deco(o);continue;}if(!hosts.has(o.hostId))hosts.set(o.hostId,[]);hosts.get(o.hostId).push(o);}
 for(const o of objects){if(!overlaps(o.geometry,range,plan.layouts?.get(o.id)))continue;
  const image=img(plan.furniture,o.id),props=hosts.get(o.id)||[];
  // Count visible resources before drawing deferred layers.
  if(image)counts.furniture++;
  const paint=()=>{if(image)rect(o,image);else drawInteriorFurniture(c,o);for(const d of props)deco(d);};
  if(defer){const before=counts.decorations;for(const d of props)if(overlaps(d.geometry,range,plan.layouts?.get(d.id))&&img(plan.decorations,d.id))counts.decorations++;
   defer({id:o.id,depth:o.geometry.y+o.geometry.h,priority:1,draw:()=>{const n=counts.decorations;paint();counts.decorations=n;}});
  }else paint();
 }
 return counts;
}
function browserImage(url){return new Promise(resolve=>{const im=new Image();let timer;const finish=value=>{clearTimeout(timer);im.onload=im.onerror=null;resolve(value);};im.onload=()=>finish(im);im.onerror=()=>finish(null);timer=setTimeout(()=>finish(null),12000);im.src=url;});}
export function createInteriorArtwork({base,fetcher=fetch,loadImage=browserImage,onReady=()=>{},limit=192}){
 let catalogs=null,resolved=null,active=null,revision=0,warming=null;
 const cache=new Map(),pending=new Map(),plans=new WeakMap();
 function getCatalogs(){if(!catalogs){const overrides=readOverrides(base,fetcher);catalogs=Promise.all(Object.entries(paths).map(async ([id,path])=>{try{const r=await fetcher(new URL(path,base));if(!r.ok)throw Error(path);const lib=await r.json();return [id,Array.isArray(lib.entries)?mergeCatalog(id.toUpperCase(),lib,await overrides):null];}catch{return [id,null];}})).then(entries=>resolved=Object.fromEntries(entries));}return catalogs;}
 function planFor(scene,libs,type){let record=plans.get(scene);if(record?.type!==type||!record){record={type,plan:planInterior(scene,libs,type),objects:uniqueObjects(scene)};plans.set(scene,record);}return record;}
 function cached(path){const im=cache.get(path);if(im){cache.delete(path);cache.set(path,im);}return im;}
 function image(path){
  const found=cached(path);if(found)return Promise.resolve(found);
  if(pending.has(path))return pending.get(path);
  const task=Promise.resolve().then(()=>loadImage(new URL(path,base).href)).catch(()=>null).then(im=>{
   if(im){cache.set(path,im);while(cache.size>limit)cache.delete(cache.keys().next().value);}
   return im;
  }).finally(()=>pending.delete(path));pending.set(path,task);return task;
 }
 function finish(entry,record,images){
  const {plan,objects}=record;entry.prepared={plan,images,objects};entry.loadedFurniture=[...plan.furniture.values()].filter(p=>images.get(p)).length;entry.loadedDecorations=[...plan.decorations.values()].filter(p=>images.get(p)).length;
  entry.status=[...images.values()].some(Boolean)?"ready":"fallback";entry.completed=images.size;entry.total=plan.needed.size;
 }
 function release(){if(active){active=null;revision++;}}
 function get(scene,type){
  if(active?.scene===scene)return active;
  const serial=++revision,entry={scene,status:"loading",prepared:null,loadedFurniture:0,loadedDecorations:0,completed:0,total:0};active=entry;
  // A revisit with a complete decoded cache is immediately ready, no loading frame.
  if(resolved){const record=planFor(scene,resolved,type);if([...record.plan.needed].every(p=>cache.has(p))){finish(entry,record,new Map([...record.plan.needed].map(p=>[p,cached(p)])));entry.done=Promise.resolve();return entry;}}
  entry.done=(async()=>{try{const libs=await getCatalogs();if(serial!==revision)return;
   const record=planFor(scene,libs,type),images=new Map(),needed=[...record.plan.needed];entry.total=needed.length;
   for(let i=0;i<needed.length;i+=8){if(serial!==revision)return;await Promise.all(needed.slice(i,i+8).map(async path=>{images.set(path,await image(path));entry.completed=images.size;}));}
   if(serial!==revision)return;finish(entry,record,images);
  }catch{if(serial!==revision)return;entry.status="fallback";}
  if(serial===revision)onReady(scene);
  })();return entry;
 }
 // Only one speculative destination, in small batches; the actual entered scene
 // takes precedence. Share in-flight requests so approaching a door never doubles work.
 function warm(scene,type){if(!scene||warming||active?.status==="loading")return null;
  const task=(async()=>{const libs=await getCatalogs();const record=planFor(scene,libs,type),needed=[...record.plan.needed];
   for(let i=0;i<needed.length;i+=4){if(active?.status==="loading")break;await Promise.all(needed.slice(i,i+4).map(image));}
  })().catch(()=>{}).finally(()=>{if(warming===task)warming=null;});warming=task;return task;
 }
 return {get,release,warm,prime:getCatalogs};
}
