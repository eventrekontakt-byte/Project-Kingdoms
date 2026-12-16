// AGES-006: occupational visual dressing, no new MFS entities or collision.
import {chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
const green=new Set(["meadow","grass"]);
const styles=["plain","artisan","ornate"];
const roles=Object.freeze({
 hut:{roofs:["thatch","shingle"],decals:["herbs","straw"],yard:"field_path"},
 house:{roofs:["shingle","thatch","clay"],decals:["herbs","straw"],yard:"field_path"},
 shed:{roofs:["thatch","shingle"],decals:["woodchips","straw"],yard:"yard"},
 bakery:{roofs:["clay"],decals:["flour","chaff"],yard:"yard"},
 smithy:{roofs:["clay"],decals:["soot","woodchips"],yard:"yard"},
 inn:{roofs:["shingle","clay","thatch"],decals:["straw","herbs"],yard:"yard"},
 mill:{roofs:["shingle","thatch","clay"],decals:["chaff","flour"],yard:"yard"},
 granary:{roofs:["thatch","shingle"],decals:["chaff","straw"],yard:"yard"},
 sawmill:{roofs:["shingle","thatch"],decals:["woodchips","straw"],yard:"yard"},
 workshop:{roofs:["shingle","clay"],decals:["woodchips","soot"],yard:"yard"},
 stable:{roofs:["thatch","shingle"],decals:["straw","chaff"],yard:"yard"},
 apothecary:{roofs:["shingle","clay","thatch"],decals:["herbs"],yard:"field_path"},
 shop:{roofs:["shingle","clay","thatch"],decals:["chaff","herbs"],yard:"yard"}
});
export const SETTLEMENT_DECALS=Object.freeze(["flour","chaff","woodchips","soot","herbs","straw"].map(id=>"otl.ages_yard_"+id+".v1"));
const hash=(id,seed)=>{let h=seed>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h;};
export function chooseSettlementExterior(record,atl,seed){
 const b=record.b;if(!b)return b;
 const e=atl?.entries?.find(e=>e.id===b.assetId);if(!e)return b;
 const role=roles[record.o.type],compatible=(e.variants||[]).filter(v=>validSprite(v.sprite));
 if(!compatible.length)return b;
 const preferred=role?compatible.filter(v=>role.roofs.includes(v.roofStyle)):compatible;
 const pool=preferred.length?preferred:compatible;
 const v=chooseVariant("ATL",e,pool[hash(record.o.id,seed)%pool.length].id);
 return v&&validSprite(v.sprite)?{...b,variantId:v.id,sprite:v.sprite}:b;
}
export function planSettlementDressing(data,terrain,settlement,otl,seed){
 const {width:w,height:h,surface}=terrain,details=[],byCell=new Map(),finishes=new Map(),paths=new Set(),rolesByBuilding=new Map();
 const key=(x,y)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
 const reserved=new Set([...settlement.solid,...settlement.stations,...settlement.roadCells,...settlement.finishes.keys()]);
 // Preserve all portal arrivals and the actual route, including road endpoints.
 for(const entries of settlement.entries.values())for(const e of entries){reserved.add(key(e.arrival.x,e.arrival.y));reserved.add(key(e.trigger.x,e.trigger.y));}
 for(const route of settlement.routes)for(const k of route.cells)reserved.add(k);
 const safe=(k,b)=>k>=0&&green.has(surface[k])&&settlement.owner.get(k)===b.parcelId&&!reserved.has(k)&&!byCell.has(k);
 const delta=(x,y,g)=>Math.max(g.x-x,0,x-(g.x+g.w-1))+Math.max(g.y-y,0,y-(g.y+g.h-1));
 for(const b of data.buildings){
  const role=roles[b.type],g=b.geometry;if(!role||g.type!=="rect")continue;
  const entries=settlement.entries.get(b.id)||[];rolesByBuilding.set(b.id,b.type);
  // Add limited compact apron to the existing approach without extending into other plots.
  if(role.yard==="yard")for(const e of entries){
   for(const f of [0,1,2])for(const side of [-2,-1,0,1,2]){
    if(Math.abs(side)+f>3)continue;
    const x=e.arrival.x+e.dx*f-e.dy*side,y=e.arrival.y+e.dy*f+e.dx*side,k=key(x,y);
    if(!safe(k,b)||finishes.has(k))continue;
    finishes.set(k,{buildingId:b.id,kind:"occupational-apron",surface:"yard"});
   }
  }
  const candidates=[];
  for(let y=g.y-2;y<g.y+g.h+2;y++)for(let x=g.x-2;x<g.x+g.w+2;x++){
   const k=key(x,y),d=delta(x,y,g);if(d<1||d>2||!safe(k,b)||finishes.has(k))continue;
   if(entries.some(e=>Math.abs(x-e.arrival.x)+Math.abs(y-e.arrival.y)<=1))continue;
   candidates.push({x,y,k,rank:hash(b.id+":"+x+":"+y,seed)});
  }
  candidates.sort((a,b)=>a.rank-b.rank||a.k-b.k);
  let count=0;for(const name of role.decals){
   const id="otl.ages_yard_"+name+".v1",e=otl?.entries?.find(o=>o.id===id);
   if(!e||e.visualOnly!==true||e.interactionType!=="decorative"||e.blocking!==false||e.mount!=="world"||e.footprint?.w!==1||e.footprint?.h!==1)continue;
   const candidate=candidates.find(c=>safe(c.k,b)&&!finishes.has(c.k)&&!details.some(d=>d.buildingId===b.id&&Math.abs(d.x-c.x)+Math.abs(d.y-c.y)<2));if(!candidate)continue;
   const v=chooseVariant("OTL",e,styles[hash(b.id+name,seed)%styles.length]);
   if(!v||!validSprite(v.sprite))continue;
   const {x,y,k}=candidate,d={id,buildingId:b.id,role:b.type,x,y,w:1,h:1,rotation:0,scale:.82,path:v.sprite,variantId:v.id,library:"OTL"};
   details.push(d);byCell.set(k,d);paths.add(d.path);count++;
  }
  // Missing catalogue entries simply leave the yard unadorned.
 }
 return {details,byCell,finishes,paths:[...paths],roles:rolesByBuilding};
}
