// Fixed subterranean review map; all mechanics are shared with exterior pilots.
import {registerMining} from "../systems/mining.js?v=1.0.0";
export const CAVE_ID="underground_cave_001";
export const MINE_ID="underground_mine_001";
export const MINE_KEYS=Object.freeze({save:"kingdoms-side-iron-ridge-v1",seed:"kingdoms-side-iron-ridge-seed-v1",profile:"kingdoms-side-iron-ridge-profile-v1"});
export const CAVE_KEYS=Object.freeze({save:"kingdoms-side-spring-cave-v1",seed:"kingdoms-side-spring-cave-seed-v1",profile:"kingdoms-side-spring-cave-profile-v1"});
export function caveAgesOptions(options){
 // Same terrain composer, managed ATL rock and alpine gravel, no outdoor flora or settlement.
 return {...options,underground:true,vegetation:false,settlement:false,topography:false,biome:{...options.biome,materials:{...options.biome?.materials,stone:"alpine_scree"}}};
}
export function registerCaveMining(input){
 const {bundle,deposits,resources}=input,id=bundle.manifest.mapId,s=bundle.scenes.get(id),start=bundle.spawn;
 if(!s||!Array.isArray(deposits)||!Array.isArray(resources)||start?.map!==id||![CAVE_ID,MINE_ID,"cave_grotto_001"].includes(id))throw Error("Nieprawidłowa jaskinia DEV.");
 const available=new Set(),q=[start.y*s.width+start.x],reserved=new Set(resources.map(r=>r.y*s.width+r.x));
 available.add(q[0]);for(let i=0;i<q.length;i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,n=Y*s.width+X;if(X<0||Y<0||X>=s.width||Y>=s.height||available.has(n)||s.blocked(X,Y))continue;available.add(n);q.push(n);}}
 for(const d of deposits)if(d.map!==id||s.tile(d.x,d.y)!=="stone"||!available.has(d.y*s.width+d.x)||Math.abs(d.x-start.x)+Math.abs(d.y-start.y)<3)throw Error("Niedostępne złoże jaskini: "+d.id);
 return registerMining(bundle,deposits,new Map([[id,reserved]]));
}
export const caveDepositCells=input=>new Set(input.deposits.map(d=>d.y*input.bundle.manifest.width+d.x));
