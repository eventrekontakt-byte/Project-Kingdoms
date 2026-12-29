// R3C: reachable public river banks; one finite renewable stock per 20-row reach.
import {mfsScene,rasterize} from "../engine/mfs/core.js?v=0.3.29";
import {addItems} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute,grantGathering} from "./world-items.js?v=1.6.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const FISHING=Object.freeze({minutes:30,capacity:3,renew:1440,wear:2,minEnergy:10,energy:5,bait:"grain",rod:"fishing-rod",catch:"river-fish"});
const registered=new WeakMap(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function registerFishing(bundle,data){
 const id=bundle.manifest?.mapId||bundle.spawn?.map;
 if(!["brzezina_001","river_nyra_east_001","crossing_001","river_nyra_west_001"].includes(id))return [];
 const s=bundle.scenes.get(id);if(!s||bundle.spawn?.map!==id)return [];
 const river=data.terrain.regions.find(r=>r.id===id+".terrain.river"&&r.tile==="water");
 if(!river)return [];
 const water=new Set(rasterize(river.geometry,s.width,s.height)),reserved=new Set([...bundle.parcels.values()].flatMap(p=>[...p.cells]));
 for(const r of data.terrain.regions)if(r.rural)for(const k of rasterize(r.geometry,s.width,s.height))reserved.add(k);
 const inside=(x,y)=>x>=0&&y>=0&&x<s.width&&y<s.height,k=(x,y)=>y*s.width+x;
 const start=k(bundle.spawn.x,bundle.spawn.y),q=[start],seen=new Set(q),spots=new Map();
 for(let i=0;i<q.length;i++){const n=q[i],x=n%s.width,y=Math.floor(n/s.width);
  if(!reserved.has(n)&&!s.objects.has(n)&&["grass","meadow","forest-floor"].includes(s.tile(x,y))){
   const adjacent=dirs.map(([dx,dy])=>({x:x+dx,y:y+dy})).filter(p=>inside(p.x,p.y)&&water.has(k(p.x,p.y))&&s.tile(p.x,p.y)==="water"&&!reserved.has(k(p.x,p.y)));
   if(adjacent.length){const p=adjacent[0],reach=Math.floor(p.y/20);spots.set(n,{x,y,waterX:p.x,waterY:p.y,id:"fish:"+id+":reach:"+reach});}
  }
  for(const [dx,dy] of dirs){const xx=x+dx,yy=y+dy,nn=k(xx,yy);if(!inside(xx,yy)||seen.has(nn)||s.blocked(xx,yy)||s.portals.has(nn)||s.doors.has(nn))continue;seen.add(nn);q.push(nn);}
 }
 registered.set(s,spots);return [...spots.values()];
}
export function fishingSpot(state){
 const p=state?.player;if(!p||p.floor!==0||!Number.isInteger(p.x)||!Number.isInteger(p.y))return null;
 const s=mfsScene(p.map);if(!s||p.x<0||p.y<0||p.x>=s.width||p.y>=s.height||s.blocked(p.x,p.y))return null;
 const spot=registered.get(s)?.get(p.y*s.width+p.x);return spot&&s.tile(spot.waterX,spot.waterY)==="water"?spot:null;
}
function readyList(state,id,now){
 const list=state.objects?.[id]?.renewAt;return Array.isArray(list)?list.filter(n=>Number.isSafeInteger(n)&&n>now).slice(0,FISHING.capacity):[];
}
export function fishStock(state,id){const now=campaignMinute(state.clock);return now===null?0:FISHING.capacity-readyList(state,id,now).length;}
const fail=message=>({ok:false,message});
const usable=(state,row,id)=>row.itemId===id&&row.condition>0&&row.legal==="legal"&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state.equipment||{}).includes(row.uid);
export function fishAt(state,id){
 const p=state?.player,spot=fishingSpot(state);if(!spot||spot.id!==id)return fail("Podejdź do właściwego brzegu rzeki.");
 if(state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz łowić.");
 const now=campaignMinute(state.clock);if(now===null||!Number.isSafeInteger(now+FISHING.minutes+FISHING.renew))return fail("Nieprawidłowy zegar kampanii.");
 if(!fishStock(state,id))return fail("Łowisko wyczerpane. Ryby muszą się odnowić.");
 const rod=state.inventory.find(r=>r.uid===state.equipment?.mainHand&&r.itemId===FISHING.rod&&r.legal==="legal"&&r.condition>0&&r.quantity===1);if(!rod)return fail("Wyposaż sprawną wędkę w głównej ręce.");
 const bait=state.inventory.find(r=>usable(state,r,FISHING.bait));if(!bait)return fail("Potrzebujesz 1 ziarna jako przynęty.");
 if(normalizeVitals(p.vitals,p).energy<FISHING.minEnergy)return fail("Za mało energii do połowu.");
 if(!advanceEncounterClock(state,FISHING.minutes,"normal",FISHING.minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(p.vitals,p);if(after.hp<=0)return fail("Połów przerwany: stan krytyczny.");
 after.energy=Math.max(0,after.energy-FISHING.energy);p.vitals=after;rod.condition=Math.max(0,rod.condition-FISHING.wear);bait.quantity--;if(!bait.quantity)state.inventory.splice(state.inventory.indexOf(bait),1);
 const end=campaignMinute(state.clock);state.objects||={};const rec=state.objects[id]||={};rec.renewAt=[...readyList(state,id,end),end+FISHING.renew];
 addItems(state.inventory,[{itemId:FISHING.catch}],{owner:"gracz",origin:p.map==="brzezina_001"?"brzezina.fishing":p.map+".fishing",legal:"legal"});
 grantGathering(p,"fishing");return {ok:true,message:"Złowiono rybę ×1. Zużyto ziarno i 2 pkt trwałości wędki."};
}
