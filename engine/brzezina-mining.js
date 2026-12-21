// Brzezina r7 only supplies authored coordinates to the universal extraction system.
import {registerMining} from "../systems/mining.js?v=1.0.0";
import {rasterize} from "./mfs/core.js?v=0.3.29";
const map="brzezina_001";
const rows=[[16,51,18,1],[15,66,16,0],[85,20,24,1],[96,26,30,2],[49,110,24,1],[60,114,30,2],[109,100,26,1],[114,109,32,2]];
export const BRZEZINA_DEPOSITS=Object.freeze(rows.map(([x,y,capacity,richness],i)=>Object.freeze({id:map+".deposit.iron"+(i+1),map,x,y,capacity,richness,itemId:"iron-ore",name:"Złoże rudy żelaza"})));
export const depositCells=scene=>new Set(BRZEZINA_DEPOSITS.map(n=>n.y*scene.width+n.x));
export function registerBrzezinaMining(bundle,data){
 const scene=bundle.scenes.get(map),reserved=new Set([...bundle.parcels.values()].flatMap(p=>[...p.cells]));
 for(const r of data.terrain.regions)if(r.rural)for(const k of rasterize(r.geometry,scene.width,scene.height))reserved.add(k);
 for(const [k,o] of scene.objects){reserved.add(k);for(const t of o.stations||[])reserved.add(t.approach.y*scene.width+t.approach.x);}
 const w=scene.width;const start=bundle.spawn.y*w+bundle.spawn.x,seen=new Set([start]),queue=[start],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let i=0;i<queue.length;i++)for(const [dx,dy] of dirs){
  const x=queue[i]%w+dx,y=Math.floor(queue[i]/w)+dy,k=y*w+x;
  if(x<0||x>=w||y<0||y>=scene.height||seen.has(k)||scene.blocked(x,y)||scene.portals.has(k)||scene.doors.has(k))continue;seen.add(k);queue.push(k);
 }
 for(const n of BRZEZINA_DEPOSITS)if(!seen.has(n.y*w+n.x)||!dirs.some(([dx,dy])=>seen.has((n.y+dy)*w+n.x+dx)&&!reserved.has((n.y+dy)*w+n.x+dx)))throw Error("Złoże jest niedostępne: "+n.id);
 return registerMining(bundle,BRZEZINA_DEPOSITS,new Map([[map,reserved]]));
}
