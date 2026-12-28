// Fixed subterranean review map; all mechanics are shared with exterior pilots.
import {registerMining} from "../systems/mining.js?v=1.0.0";
export const CAVE_ID="underground_cave_001";
export const CAVE_KEYS=Object.freeze({save:"kingdoms-side-spring-cave-v1",seed:"kingdoms-side-spring-cave-seed-v1",profile:"kingdoms-side-spring-cave-profile-v1"});
export function caveAgesOptions(options){
 // Same terrain composer, managed ATL rock and alpine gravel, no outdoor flora or settlement.
 return {...options,underground:true,vegetation:false,settlement:false,topography:false,biome:{...options.biome,materials:{...options.biome?.materials,stone:"alpine_scree"}}};
}
export function registerCaveMining(input){
 const {bundle,deposits,resources}=input,s=bundle.scenes.get(CAVE_ID),start=bundle.spawn;
 if(!s||!Array.isArray(deposits)||!Array.isArray(resources)||start?.map!==CAVE_ID)throw Error("Nieprawidłowa jaskinia DEV.");
 const available=new Set(),q=[start.y*s.width+start.x],reserved=new Set(resources.map(r=>r.y*s.width+r.x));
 available.add(q[0]);for(let i=0;i<q.length;i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,n=Y*s.width+X;if(X<0||Y<0||X>=s.width||Y>=s.height||available.has(n)||s.blocked(X,Y))continue;available.add(n);q.push(n);}}
 for(const d of deposits)if(d.map!==CAVE_ID||s.tile(d.x,d.y)!=="stone"||!available.has(d.y*s.width+d.x)||Math.abs(d.x-start.x)+Math.abs(d.y-start.y)<3)throw Error("Niedostępne złoże jaskini: "+d.id);
 return registerMining(bundle,deposits,new Map([[CAVE_ID,reserved]]));
}
export const caveDepositCells=input=>new Set(input.deposits.map(d=>d.y*input.bundle.manifest.width+d.x));
