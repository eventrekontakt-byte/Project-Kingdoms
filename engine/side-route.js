import {planPartyPortal} from "./campaign-polish.js?v=1.0.2";
import {ensureFauna,FAUNA_SPECIES} from "../systems/fauna.js?v=1.2.0";

export const SIDE_ROUTE_ID="side_route_dev";
export const SIDE_ROUTE_MAPS=Object.freeze(["forest_west_001","watchtower_001"]);
export const SIDE_ROUTE_KEYS=Object.freeze({save:"kingdoms-side-route-v1",seed:"kingdoms-side-route-seed-v1",profile:"kingdoms-side-route-profile-v1"});
export const isSideRouteMap=id=>SIDE_ROUTE_MAPS.includes(id);
export function buildSideRouteLinks(forest,tower){
 const gate=(scene,id,site,direction,dx)=>{
  if(scene?.id!==id)throw Error("Nieprawidłowa mapa szlaku DEV.");
  const exits=scene.worldExits.filter(e=>e.siteId===site&&e.direction===direction);
  if(exits.length!==1)throw Error("Brak jednoznacznego wyjścia szlaku DEV.");
  const {x,y}=exits[0],landing={map:id,floor:0,x:x-dx,y};
  if(x!==(dx>0?scene.width-1:0)||y<0||y>=scene.height||scene.blocked(x,y)||scene.blocked(landing.x,y)||scene.tile(x,y)!=="road"||scene.tile(landing.x,y)!=="road")throw Error("Nieprzejezdna brama szlaku DEV.");
  return {map:id,x,y,dx,dy:0,landing};
 };
 const a=gate(forest,SIDE_ROUTE_MAPS[0],"watchtower","east",1),b=gate(tower,SIDE_ROUTE_MAPS[1],"western-forest","west",-1);
 return new Map([[a.map,Object.freeze({...a,dest:Object.freeze(b.landing)})],[b.map,Object.freeze({...b,dest:Object.freeze(a.landing)})]]);
}
export function sideRouteGate(links,p){
 const link=links?.get(p?.map);
 return link&&p.floor===0&&p.x===link.x&&p.y===link.y?link:null;
}
export function sideRouteExit(links,p,dx,dy){
 const link=sideRouteGate(links,p);return link&&dx===link.dx&&dy===link.dy?link:null;
}
export function planSideRouteTravel(state,link,scene,actors=[]){
 const p=state.player;
 if(!link||!isSideRouteMap(p.map)||!isSideRouteMap(link.dest.map)||p.map===link.dest.map||p.map!==link.map||p.floor!==0||p.x!==link.x||p.y!==link.y||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp<=0||scene?.id!==link.dest.map||scene.blocked(link.dest.x,link.dest.y))return null;
 const dest={...link.dest},shadow={...state,objects:{...state.objects},player:{...p,...dest}};
 const record=ensureFauna(shadow,scene);
 const fauna=(record?.actors||[]).filter(a=>a.hp>0&&FAUNA_SPECIES[a.species]?.damage).map(a=>({...a,map:dest.map,floor:0}));
 const arrivals=planPartyPortal(state,p,dest,scene,[...actors,...fauna],true);
 return arrivals?{dest,arrivals,objects:shadow.objects}:null;
}
