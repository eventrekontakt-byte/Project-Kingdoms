// City 1 r2 ground-level runtime; legacy remains the failure fallback.
import {loadMfsWorld} from "./mfs/core.js?v=0.3.29";
export const CITY_ID="city_001";
export const isNewCity=map=>map===CITY_ID||map.startsWith(CITY_ID+".");
export async function registryFetcher(base,city,fetcher=fetch){
 const response=await fetcher(base+"world.json",{cache:"no-cache"});if(!response.ok)throw Error("Brak world.json");
 const registry=await response.json(),locations=registry.locations.filter(e=>(e.mapId===CITY_ID)===city);
 return (url,opts)=>url===base+"world.json"?Promise.resolve({ok:true,json:async()=>({...registry,locations})}):fetcher(url,opts);
}
export async function loadCityR2(base,fetcher=fetch){
 const proxy=await registryFetcher(base,true,fetcher),bundles=await loadMfsWorld(base,proxy);
 const b=bundles.find(b=>b.manifest.mapId===CITY_ID);
 if(!b||b.manifest.mapRevision!==2||b.scenes.size!==128||b.buildings.size!==79||[...b.parcels.values()].filter(p=>p.ownershipMode==="standard").length!==96)throw Error("Niekompletna rewizja Miasta 1");
 const exterior=b.scenes.get(CITY_ID);b.buildingCells=new Map();for(const v of b.buildings.values())for(const k of v.cells)b.buildingCells.set(k,v);
 b.plots=[...b.parcels.values()].filter(p=>p.ownershipMode==="standard").map(p=>{const g=p.geometry,v=[...b.buildings.values()].find(v=>v.parcelId===p.id);return {id:p.id,city:CITY_ID,name:p.name,bounds:[g.x,g.y,g.x+g.w-1,g.y+g.h-1],buildingId:v?.id||null,status:v?"occupied":"vacant",buildable:true,legacy:false};});
 const tavern=[...b.buildings.values()].find(v=>v.type==="inn"&&v.district==="D01");
 b.tavern=[...exterior.portals.values()].find(p=>p.map===tavern?.floorIds[0])||null;
 if(!b.tavern)throw Error("Brak wejścia do karczmy");
 return b;
}
export {createCityBackground,stepCityBackground,cityPublicNavigation,cityBackgroundAt,cityBackgroundSummary,exportCityBackground,advanceCityBackgroundRoutines,advanceCityAway,createCityBackgroundClock,cityBackgroundRestoreClock,CITY_NPC_RULES} from "./city-npc.js?v=1.22.0";
