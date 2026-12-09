// Active game shell only. Historical maps/tools are available online and cached on demand.
const CACHE_VERSION="kingdoms-alpha-0361-v1";
const ASSETS=[
 "./",
 "./index.html",
 "./manifest.json",
 "./styles/main.css?v=0.3.28.1",
 "./engine/npcs.js?v=0.3.27",
 "./engine/dns-population.js?v=0.3.28.4",
 "./engine/npc-doors.js?v=0.3.27",
 "./engine/world.js",
 "./engine/city-one.js",
 "./engine/city-one.js?v=0.3.28.4",
 "./engine/city-interiors.js?v=0.3.13",
 "./engine/bis.js",
 "./engine/elevation.js?v=0.3.13",
 "./engine/plots.js?v=0.3.13",
 "./engine/interiors/templates.js?v=0.3.13",
 "./engine/interiors/tbi.js?v=0.3.13",
 "./engine/buildings.js",
 "./engine/pathfinding.js?v=0.3.28.1",
 "./engine/world-map.js",
 "./engine/regions.js",
 "./engine/sites.js",
 "./ui/world-map.js",
 "./ui/minimap.js?v=0.3.28.1",
 "./ui/minimap-controls.js?v=0.3.28.1",
 "./systems/interactions.js",
 "./ui/controls.js",
 "./save/storage.js?v=0.3.28.4",
 "./engine/world.js?v=0.3.29",
 "./save/storage.js?v=0.3.29",
 "./ui/minimap.js?v=0.3.29",
 "./engine/pathfinding.js?v=0.3.29",
 "./systems/interactions.js?v=0.3.29",
 "./ui/minimap-controls.js?v=0.3.29",
 "./engine/npcs.js?v=0.3.29",
 "./engine/dns-population.js?v=0.3.29",
 "./engine/npc-doors.js?v=0.3.29",
 "./engine/elevation.js?v=0.3.29",
 "./maps/world.json",
 "./maps/mfs_test_001/manifest.json",
 "./maps/mfs_test_001/terrain.json",
 "./maps/mfs_test_001/parcels.json",
 "./maps/mfs_test_001/roads.json",
 "./maps/mfs_test_001/fortifications.json",
 "./maps/mfs_test_001/buildings.json",
 "./maps/mfs_test_001/infrastructure.json",
 "./maps/mfs_test_001/npc_zones.json",
 "./maps/mfs_test_001/portals.json",
 "./maps/mfs_test_001/interiors/b001/f0.json",
 "./maps/mfs_test_001/interiors/b001/f1.json",
 "./maps/mfs_test_001/interiors/b001/f2.json",
 "./engine/mfs/core.js?v=0.3.29",
 "./engine/interiors/templates.js?v=0.3.12",
 "./engine/plots.js?v=0.3.14",
 "./engine/interiors/templates.js?v=0.3.3",
 "./engine/mfs/validator.js?v=0.3.30",
 "./engine/mfs/template-library.js",
 "./engine/mfs/furniture-placement.js?v=0.3.32.2",
 "./engine/mfs/validator.js?v=0.3.32.2",
 "./engine/mfs/room-topology.js?v=0.3.33.2",
 "./engine/mfs/interior-renderer.js?v=0.3.33.2",
 "./engine/mfs/validator.js?v=0.3.33.2",
 "./engine/mfs/decorations.js?v=0.3.34",
 "./engine/mfs/interior-renderer.js?v=0.3.34",
 "./engine/mfs/validator.js?v=0.3.34",
 "./engine/mfs/interior-renderer.js?v=0.3.35",
 "./engine/mfs/decorations.js?v=0.3.35",
 "./engine/mfs/validator.js?v=0.3.35",
 "./engine/mfs/interior-renderer.js?v=0.3.38",
 "./engine/mfs/interior-renderer.js?v=0.3.39",
 "./engine/mfs/interior-renderer.js?v=0.3.41",
 "./engine/mfs/interior-renderer.js?v=0.3.42",
 "./engine/mfs/rural-areas.js?v=0.3.42",
 "./engine/mfs/interior-renderer.js?v=0.3.43",
 "./engine/mfs/underground-renderer.js?v=0.3.43",
 "./engine/city-runtime.js?v=0.3.45",
 "./maps/city_001_r2/manifest.json",
 "./maps/city_001_r2/terrain.json",
 "./maps/city_001_r2/parcels.json",
 "./maps/city_001_r2/roads.json",
 "./maps/city_001_r2/fortifications.json",
 "./maps/city_001_r2/buildings.json",
 "./maps/city_001_r2/infrastructure.json",
 "./maps/city_001_r2/npc_zones.json",
 "./maps/city_001_r2/portals.json",
 "./maps/city_001_r2/interiors/b001/f0.json",
 "./maps/city_001_r2/interiors/b001/f1.json",
 "./maps/city_001_r2/interiors/b002/f0.json",
 "./maps/city_001_r2/interiors/b002/f1.json",
 "./maps/city_001_r2/interiors/b002/f2.json",
 "./maps/city_001_r2/interiors/b003/f0.json",
 "./maps/city_001_r2/interiors/b003/f1.json",
 "./maps/city_001_r2/interiors/b003/f2.json",
 "./maps/city_001_r2/interiors/b004/f0.json",
 "./maps/city_001_r2/interiors/b004/f1.json",
 "./maps/city_001_r2/interiors/b004/f2.json",
 "./maps/city_001_r2/interiors/b005/f0.json",
 "./maps/city_001_r2/interiors/b005/f1.json",
 "./maps/city_001_r2/interiors/b005/f2.json",
 "./maps/city_001_r2/interiors/b006/f0.json",
 "./maps/city_001_r2/interiors/b006/f1.json",
 "./maps/city_001_r2/interiors/b006/f2.json",
 "./maps/city_001_r2/interiors/b007/f0.json",
 "./maps/city_001_r2/interiors/b007/f1.json",
 "./maps/city_001_r2/interiors/b007/f2.json",
 "./maps/city_001_r2/interiors/b008/f0.json",
 "./maps/city_001_r2/interiors/b009/f0.json",
 "./maps/city_001_r2/interiors/b009/f1.json",
 "./maps/city_001_r2/interiors/b010/f0.json",
 "./maps/city_001_r2/interiors/b010/f1.json",
 "./maps/city_001_r2/interiors/b011/f0.json",
 "./maps/city_001_r2/interiors/b011/f1.json",
 "./maps/city_001_r2/interiors/b012/f0.json",
 "./maps/city_001_r2/interiors/b012/f1.json",
 "./maps/city_001_r2/interiors/b012/f2.json",
 "./maps/city_001_r2/interiors/b013/f0.json",
 "./maps/city_001_r2/interiors/b013/f1.json",
 "./maps/city_001_r2/interiors/b013/f2.json",
 "./maps/city_001_r2/interiors/b014/f0.json",
 "./maps/city_001_r2/interiors/b014/f1.json",
 "./maps/city_001_r2/interiors/b014/f2.json",
 "./maps/city_001_r2/interiors/b015/f0.json",
 "./maps/city_001_r2/interiors/b015/f1.json",
 "./maps/city_001_r2/interiors/b015/f2.json",
 "./maps/city_001_r2/interiors/b016/f0.json",
 "./maps/city_001_r2/interiors/b016/f1.json",
 "./maps/city_001_r2/interiors/b016/f2.json",
 "./maps/city_001_r2/interiors/b017/f0.json",
 "./maps/city_001_r2/interiors/b018/f0.json",
 "./maps/city_001_r2/interiors/b018/f1.json",
 "./maps/city_001_r2/interiors/b018/f2.json",
 "./maps/city_001_r2/interiors/b019/f0.json",
 "./maps/city_001_r2/interiors/b019/f1.json",
 "./maps/city_001_r2/interiors/b020/f0.json",
 "./maps/city_001_r2/interiors/b020/f1.json",
 "./maps/city_001_r2/interiors/b021/f0.json",
 "./maps/city_001_r2/interiors/b021/f1.json",
 "./maps/city_001_r2/interiors/b022/f0.json",
 "./maps/city_001_r2/interiors/b023/f0.json",
 "./maps/city_001_r2/interiors/b024/f0.json",
 "./maps/city_001_r2/interiors/b025/f0.json",
 "./maps/city_001_r2/interiors/b026/f0.json",
 "./maps/city_001_r2/interiors/b026/f1.json",
 "./maps/city_001_r2/interiors/b026/f2.json",
 "./maps/city_001_r2/interiors/b027/f0.json",
 "./maps/city_001_r2/interiors/b028/f0.json",
 "./maps/city_001_r2/interiors/b029/f0.json",
 "./maps/city_001_r2/interiors/b030/f0.json",
 "./maps/city_001_r2/interiors/b031/f0.json",
 "./maps/city_001_r2/interiors/b032/f0.json",
 "./maps/city_001_r2/interiors/b033/f0.json",
 "./maps/city_001_r2/interiors/b034/f0.json",
 "./maps/city_001_r2/interiors/b035/f0.json",
 "./maps/city_001_r2/interiors/b036/f0.json",
 "./maps/city_001_r2/interiors/b036/f1.json",
 "./maps/city_001_r2/interiors/b037/f0.json",
 "./maps/city_001_r2/interiors/b038/f0.json",
 "./maps/city_001_r2/interiors/b039/f0.json",
 "./maps/city_001_r2/interiors/b040/f0.json",
 "./maps/city_001_r2/interiors/b041/f0.json",
 "./maps/city_001_r2/interiors/b042/f0.json",
 "./maps/city_001_r2/interiors/b043/f0.json",
 "./maps/city_001_r2/interiors/b044/f0.json",
 "./maps/city_001_r2/interiors/b044/f1.json",
 "./maps/city_001_r2/interiors/b045/f0.json",
 "./maps/city_001_r2/interiors/b045/f1.json",
 "./maps/city_001_r2/interiors/b046/f0.json",
 "./maps/city_001_r2/interiors/b046/f1.json",
 "./maps/city_001_r2/interiors/b047/f0.json",
 "./maps/city_001_r2/interiors/b047/f1.json",
 "./maps/city_001_r2/interiors/b048/f0.json",
 "./maps/city_001_r2/interiors/b049/f0.json",
 "./maps/city_001_r2/interiors/b050/f0.json",
 "./maps/city_001_r2/interiors/b051/f0.json",
 "./maps/city_001_r2/interiors/b052/f0.json",
 "./maps/city_001_r2/interiors/b053/f0.json",
 "./maps/city_001_r2/interiors/b054/f0.json",
 "./maps/city_001_r2/interiors/b055/f0.json",
 "./maps/city_001_r2/interiors/b056/f0.json",
 "./maps/city_001_r2/interiors/b057/f0.json",
 "./maps/city_001_r2/interiors/b058/f0.json",
 "./maps/city_001_r2/interiors/b059/f0.json",
 "./maps/city_001_r2/interiors/b060/f0.json",
 "./maps/city_001_r2/interiors/b061/f0.json",
 "./maps/city_001_r2/interiors/b061/f1.json",
 "./maps/city_001_r2/interiors/b061/f2.json",
 "./maps/city_001_r2/interiors/b062/f0.json",
 "./maps/city_001_r2/interiors/b062/f1.json",
 "./maps/city_001_r2/interiors/b062/f2.json",
 "./maps/city_001_r2/interiors/b063/f0.json",
 "./maps/city_001_r2/interiors/b063/f1.json",
 "./maps/city_001_r2/interiors/b063/f2.json",
 "./maps/city_001_r2/interiors/b064/f0.json",
 "./maps/city_001_r2/interiors/b064/f1.json",
 "./maps/city_001_r2/interiors/b064/f2.json",
 "./maps/city_001_r2/interiors/b065/f0.json",
 "./maps/city_001_r2/interiors/b066/f0.json",
 "./maps/city_001_r2/interiors/b067/f0.json",
 "./maps/city_001_r2/interiors/b068/f0.json",
 "./maps/city_001_r2/interiors/b069/f0.json",
 "./maps/city_001_r2/interiors/b070/f0.json",
 "./maps/city_001_r2/interiors/b071/f0.json",
 "./maps/city_001_r2/interiors/b072/f0.json",
 "./maps/city_001_r2/interiors/b073/f0.json",
 "./maps/city_001_r2/interiors/b074/f0.json",
 "./maps/city_001_r2/interiors/b075/f0.json",
 "./maps/city_001_r2/interiors/b075/f1.json",
 "./maps/city_001_r2/interiors/b075/f2.json",
 "./maps/city_001_r2/interiors/b076/f0.json",
 "./maps/city_001_r2/interiors/b077/f0.json",
 "./maps/city_001_r2/interiors/b078/f0.json",
 "./maps/city_001_r2/interiors/b079/f0.json",
 "./engine/city-artwork.js?v=0.3.46",
 "./engine/mfs/interior-assets.js?v=0.3.47",
 "./assets/catalogs/furniture/FTL_1.0.json",
 "./assets/catalogs/architecture/ATL_1.0.json",
 "./assets/catalogs/objects/OTL_1.0.json",
 "./engine/city-artwork.js?v=0.3.48",
 "./engine/nature-artwork.js?v=0.3.48",
 "./assets/catalogs/nature/NTL_1.0.json",
 "./engine/city-artwork.js?v=0.3.49",
 "./engine/nature-artwork.js?v=0.3.49",
 "./engine/city-artwork.js?v=0.3.50",
 "./engine/nature-artwork.js?v=0.3.50",
 "./engine/mfs/interior-assets.js?v=0.3.50",
 "./engine/asset-overrides.js?v=0.3.50",
 "./assets/catalogs/asset-overrides-v1.json",
 "./engine/city-artwork.js?v=0.3.51",
 "./engine/character-artwork.js?v=0.3.51",
 "./assets/catalogs/characters/CTL_1.0.json",
 "./assets/catalogs/characters/animation-art.mjs",
 "./assets/catalogs/characters/layer-art.mjs",
 "./engine/character-artwork.js?v=0.3.52",
 "./assets/catalogs/characters/ctl-managed.mjs?v=1.0.0",
 "./assets/catalogs/characters/animation-art.mjs?v=1.1.0",
 "./assets/catalogs/characters/layer-art.mjs?v=1.1.0",
 "./assets/sprites/characters/body/human/slender/south.svg",
 "./assets/sprites/characters/body/human/slender/north.svg",
 "./assets/sprites/characters/body/human/slender/east.svg",
 "./assets/sprites/characters/body/human/slender/west.svg",
 "./assets/sprites/characters/body/human/balanced/south.svg",
 "./assets/sprites/characters/body/human/balanced/north.svg",
 "./assets/sprites/characters/body/human/balanced/east.svg",
 "./assets/sprites/characters/body/human/balanced/west.svg",
 "./assets/sprites/characters/body/human/broad/south.svg",
 "./assets/sprites/characters/body/human/broad/north.svg",
 "./assets/sprites/characters/body/human/broad/east.svg",
 "./assets/sprites/characters/body/human/broad/west.svg",
 "./engine/game.js?v=0.3.61",
 "./save/storage.js?v=0.3.61",
 "./save/campaigns.js?v=1.0.0",
 "./ui/campaign-menu.js?v=1.5.0",
 "./ui/narrative.js?v=1.0.0",
 "./story/prologue.js?v=1.0.0",
 "./ui/hero-creator.js?v=1.0.0",
 "./systems/hero.js?v=1.0.0",
 "./systems/hero-profile.js?v=1.2.0",
 "./ui/hero-profile.js?v=1.2.1",
 "./engine/character-artwork.js?v=0.3.57",
 "./styles/interface.css?v=1.0.7",
 "./ui/interface.js?v=1.0.0",
 "./engine/city-artwork.js?v=0.3.53",
 "./engine/mfs/interior-assets.js?v=0.3.55",
 "./engine/character-artwork.js?v=0.3.53",
 "./ui/offline-pack.js?v=1.0.0"
];

const root=self.registration.scope,url=p=>new URL(p,root).href;
const PACK_MARKER=url("assets/catalogs/.offline-pack-status");
const CATALOGS=["furniture/FTL_1.0.json","architecture/ATL_1.0.json","objects/OTL_1.0.json","nature/NTL_1.0.json","characters/CTL_1.0.json","asset-overrides-v1.json"].map(p=>"assets/catalogs/"+p);
const sprite=p=>typeof p==="string"&&/^assets\/sprites\/[a-zA-Z0-9_./-]+\.(svg|png)$/.test(p)&&!p.includes("..");
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE_VERSION);
  for(let i=0;i<ASSETS.length;i+=12)await cache.addAll(ASSETS.slice(i,i+12).map(p=>new Request(url(p),{cache:"reload"})));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith("kingdoms-")&&k!==CACHE_VERSION).map(k=>caches.delete(k)));await self.clients.claim();})());
});
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin||!u.href.startsWith(root))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_VERSION);
  const immutable=u.pathname.includes("/assets/sprites/custom/")||(u.searchParams.has("v")&&/\.(?:m?js|css)$/.test(u.pathname));
  if(immutable){const old=await cache.match(req);if(old)return old;}
  try{const response=await fetch(req,{cache:"no-cache"});if(response.ok)try{await cache.put(req,response.clone());}catch{}return response;}
  catch(error){const cached=await cache.match(req);if(cached)return cached;throw error;}
 })());
});
async function loadCatalogs(cache,online){
 const data=[];
 for(const p of CATALOGS){
  const u=url(p);let response;
  if(online){response=await fetch(u,{cache:"no-cache"});if(!response.ok)throw Error("Brak katalogu "+p);await cache.put(u,response.clone());}
  else response=await cache.match(u);
  if(!response)throw Error("Brak katalogu "+p);
  data.push(await response.json());
 }return data;
}
function packPaths(data){
 const set=new Set();for(const lib of data.slice(0,5))for(const e of lib.entries||[]){for(const v of e.variants||[])if(sprite(v.sprite))set.add(v.sprite);for(const p of Object.values(e.directions||{}))if(sprite(p))set.add(p);}
 for(const e of Object.values(data[5]?.assets||{}))for(const v of e.variants||[])if(sprite(v.sprite))set.add(v.sprite);
 return [...set].sort();
}
let packBusy=false;
self.addEventListener("message",event=>{
 const port=event.ports?.[0],type=event.data?.type;if(!port||!["PACK_STATUS","PREPARE_PACK"].includes(type))return;
 const post=data=>port.postMessage(data);
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_VERSION);
  if(type==="PACK_STATUS"){
   try{const paths=packPaths(await loadCatalogs(cache,false)),marker=await cache.match(PACK_MARKER),saved=marker?await marker.json():null;const keys=new Set((await cache.keys()).map(r=>r.url)),done=paths.filter(p=>keys.has(url(p))).length;post({type:"status",done,total:paths.length,ready:!!saved&&done===paths.length&&paths.length>0});}catch{post({type:"status",done:0,total:0,ready:false});}return;
  }
  if(packBusy){post({type:"error",message:"Pobieranie już trwa."});return;}packBusy=true;
  try{
   await cache.delete(PACK_MARKER);const data=await loadCatalogs(cache,true),paths=packPaths(data);let done=0,failed=0;
   post({type:"progress",done,total:paths.length,failed});
   for(let i=0;i<paths.length;i+=8){
    await Promise.all(paths.slice(i,i+8).map(async p=>{try{const u=url(p);if(!await cache.match(u)){const r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw Error(p);await cache.put(u,r);}done++;}catch{failed++;}}));
    post({type:"progress",done,total:paths.length,failed});
   }
   if(!failed)await cache.put(PACK_MARKER,new Response(JSON.stringify({version:CACHE_VERSION,total:paths.length}),{headers:{"Content-Type":"application/json"}}));
   post({type:"complete",done,total:paths.length,failed,ready:failed===0&&paths.length>0});
  }catch(e){post({type:"error",message:e.message});}finally{packBusy=false;}
 })());
});
