import {planPartyPortal} from "./campaign-polish.js?v=1.0.2";
import {ensureFauna,FAUNA_SPECIES} from "../systems/fauna.js?v=1.2.0";

export const SIDE_ROUTE_ID="side_route_dev";
export const SIDE_ROUTE_MAPS=Object.freeze(["forest_west_001","watchtower_001","underground_catacomb_001"]);
export const SIDE_ROUTE_KEYS=Object.freeze({save:"kingdoms-side-route-v1",seed:"kingdoms-side-route-seed-v1",profile:"kingdoms-side-route-profile-v1"});
export const isSideRouteMap=id=>SIDE_ROUTE_MAPS.includes(id);
export const CAVE_ROUTE_ID="cave_route_dev";
export const CAVE_ROUTE_MAPS=Object.freeze(["spring_cave_approach_001","underground_cave_001"]);
export const CAVE_ROUTE_KEYS=Object.freeze({save:"kingdoms-side-cave-route-v1",seed:"kingdoms-side-cave-route-seed-v1",profile:"kingdoms-side-cave-route-profile-v1"});
export const isCaveRouteMap=id=>CAVE_ROUTE_MAPS.includes(id);
export const MINE_ROUTE_ID="mine_route_dev";
export const MINE_ROUTE_MAPS=Object.freeze(["iron_ridge_approach_001","underground_mine_001"]);
export const MINE_ROUTE_KEYS=Object.freeze({save:"kingdoms-mine-route-v1",profile:"kingdoms-mine-route-profile-v1",seed:"kingdoms-mine-route-seed-v1"});
export const HIDE_ROUTE_ID="hideout_route_dev";
export const HIDE_ROUTE_MAPS=Object.freeze(["hideout_approach_001","underground_hideout_001"]);
export const HIDE_ROUTE_KEYS=Object.freeze({save:"kingdoms-hideout-route-v1",profile:"kingdoms-hideout-route-profile-v1",seed:"kingdoms-hideout-route-seed-v1"});
export function buildCaveRouteLinks(surface,cave){
 const mine=surface?.id===MINE_ROUTE_MAPS[0],hide=surface?.id===HIDE_ROUTE_MAPS[0],maps=hide?HIDE_ROUTE_MAPS:mine?MINE_ROUTE_MAPS:CAVE_ROUTE_MAPS,x=hide?30:mine?18:24,y=hide?19:mine?26:23;
 const opening=surface?.records.get(maps[0]+".entrance");
 if(surface?.id!==maps[0]||cave?.id!==maps[1]||opening?.type!=="outdoor_rock_recess"||opening.geometry.x!==x-1||opening.geometry.y!==6||opening.geometry.w!==2||opening.geometry.h!==2)throw Error("Nieprawidłowe wejście do jaskini DEV.");
 const gate=(s,x,y,landX,landY,arrivalFacing)=>{
  if(s.blocked(x,y)||s.blocked(landX,landY)||Math.abs(x-landX)+Math.abs(y-landY)!==1||s.objects.has(landY*s.width+landX))throw Error("Niedostępny próg jaskini DEV.");
  return {map:s.id,x,y,landing:{map:s.id,floor:0,x:landX,y:landY},arrivalFacing};
 };
 const a=gate(surface,x,8,x,9,"south"),b=gate(cave,4,y,5,y,"east");
 return new Map([[a.map,Object.freeze({...a,dest:Object.freeze(b.landing),facing:b.arrivalFacing})],[b.map,Object.freeze({...b,dest:Object.freeze(a.landing),facing:a.arrivalFacing})]]);
}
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
// Expand the existing route without changing its save key or original two gates.
export function buildWesternRouteLinks(forest,tower,crypt){
 const links=buildSideRouteLinks(forest,tower);
 if(crypt?.id!==SIDE_ROUTE_MAPS[2])throw Error("Nieprawidłowa mapa katakumb DEV.");
 const exits=tower.worldExits.filter(e=>e.siteId==="forgotten-ruins"&&e.direction==="south");
 if(exits.length!==1)throw Error("Brak jednoznacznego wyjścia do katakumb DEV.");
 const {x,y}=exits[0],a={map:tower.id,x,y,dx:0,dy:1,landing:{map:tower.id,floor:0,x,y:y-1}},
 b={map:crypt.id,x:4,y:26,landing:{map:crypt.id,floor:0,x:5,y:26}};
 for(const [scene,gate,tile] of [[tower,a,"road"],[crypt,b,"stone"]]){
  const l=gate.landing;
  if(scene.blocked(gate.x,gate.y)||scene.blocked(l.x,l.y)||scene.tile(gate.x,gate.y)!==tile||scene.tile(l.x,l.y)!==tile||scene.objects.has(l.y*scene.width+l.x)||Math.abs(gate.x-l.x)+Math.abs(gate.y-l.y)!==1)throw Error("Niedostępny próg katakumb DEV.");
 }
 if(y!==tower.height-1)throw Error("Wyjście do katakumb poza południową krawędzią.");
 links.set(tower.id+":catacomb",Object.freeze({...a,dest:Object.freeze(b.landing),facing:"east"}));
 links.set(crypt.id,Object.freeze({...b,dest:Object.freeze(a.landing),facing:"north"}));
 return links;
}
export function sideRouteGate(links,p){
 if(p?.floor!==0||!links)return null;
 for(const link of links.values())if(p.map===link.map&&p.x===link.x&&p.y===link.y)return link;
 return null;
}
export function sideRouteExit(links,p,dx,dy){
 const link=sideRouteGate(links,p);return link&&Number.isInteger(link.dx)&&Number.isInteger(link.dy)&&dx===link.dx&&dy===link.dy?link:null;
}
export function planSideRouteTravel(state,link,scene,actors=[]){
 const p=state.player;
 const paired=(a,b)=>Math.abs(SIDE_ROUTE_MAPS.indexOf(a)-SIDE_ROUTE_MAPS.indexOf(b))===1&&isSideRouteMap(a)&&isSideRouteMap(b)||isCaveRouteMap(a)&&isCaveRouteMap(b)||MINE_ROUTE_MAPS.includes(a)&&MINE_ROUTE_MAPS.includes(b)||HIDE_ROUTE_MAPS.includes(a)&&HIDE_ROUTE_MAPS.includes(b);
 if(!link||!link.dest||!paired(p.map,link.dest.map)||p.map===link.dest.map||p.map!==link.map||p.floor!==0||p.x!==link.x||p.y!==link.y||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp<=0||scene?.id!==link.dest.map||scene.blocked(link.dest.x,link.dest.y))return null;
 const dest={...link.dest},shadow={...state,objects:{...state.objects},player:{...p,...dest}};
 const record=ensureFauna(shadow,scene);
 const fauna=(record?.actors||[]).filter(a=>a.hp>0&&FAUNA_SPECIES[a.species]?.damage).map(a=>({...a,map:dest.map,floor:0}));
 const arrivals=planPartyPortal(state,p,dest,scene,[...actors,...fauna],true);
 return arrivals?{dest,arrivals,objects:shadow.objects}:null;
}
