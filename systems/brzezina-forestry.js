// R3A — authored trees only; no renderer-generated decorations or private parcels.
import {mfsScene,rasterize} from "../engine/mfs/core.js?v=0.3.29";
import {addItems} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute,grantGathering} from "./world-items.js?v=1.6.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const FORESTRY=Object.freeze({minutes:30,wood:3,wear:5,minEnergy:15,energy:10});
const allowed=new WeakMap(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export const isBrzezinaTree=o=>o?.type==="tree"&&o.geometry?.type==="point"&&typeof o.id==="string"&&o.id.startsWith("brzezina_001.obj.tree");
export function registerForestry(bundle,data){
 const s=bundle.scenes.get("brzezina_001"),ids=new Set();if(!s)return ids;
 const reserved=new Set([...bundle.parcels.values()].flatMap(p=>[...p.cells]));
 for(const r of data.terrain.regions)if(r.rural)for(const k of rasterize(r.geometry,s.width,s.height))reserved.add(k);
 const inside=(x,y)=>x>=0&&y>=0&&x<s.width&&y<s.height,k=(x,y)=>y*s.width+x;
 const start=k(bundle.spawn.x,bundle.spawn.y),queue=[start],seen=new Set(queue);
 for(let i=0;i<queue.length;i++){const p=queue[i];for(const [dx,dy] of dirs){const x=p%s.width+dx,y=Math.floor(p/s.width)+dy,n=k(x,y);if(!inside(x,y)||seen.has(n)||s.blocked(x,y)||s.portals.has(n)||s.doors.has(n))continue;seen.add(n);queue.push(n);}}
 for(const o of s.records.values())if(isBrzezinaTree(o)){
  const {x,y}=o.geometry,owner=o.owner??o.ownerId;
  if((owner&&owner!=="publiczny")||reserved.has(k(x,y)))continue;
  if(dirs.some(([dx,dy])=>inside(x+dx,y+dy)&&seen.has(k(x+dx,y+dy))&&!reserved.has(k(x+dx,y+dy))))ids.add(o.id);
 }
 allowed.set(s,{ids,reserved});return new Set(ids);
}
export const treeFelled=(state,id)=>state.objects?.[id]?.felled===true;
const fail=message=>({ok:false,message});
function access(state,object){
 const p=state?.player;if(!p||p.map!=="brzezina_001"||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz ścinać drzew.");
 const s=mfsScene(p.map),o=s?.records.get(object?.id);
 if(!isBrzezinaTree(o)||s.blocked(p.x,p.y)||Math.abs(o.geometry.x-p.x)+Math.abs(o.geometry.y-p.y)!==1)return fail("Podejdź do drzewa.");
 if(!allowed.get(s)?.ids.has(o.id)||allowed.get(s).reserved.has(p.y*s.width+p.x))return fail("Drzewo nie jest przeznaczone do publicznej wycinki.");
 if(treeFelled(state,o.id))return fail("Pozostał pień. Drzewo zostało już ścięte.");
 return {ok:true,o};
}
function axeFor(state){return state.inventory?.find(r=>r.uid===state.equipment?.mainHand&&r.itemId==="axe"&&r.quantity===1&&r.condition>0);}
export function forestryNotice(state,o){
 if(!isBrzezinaTree(o))return "";
 if(treeFelled(state,o.id))return "Pień po wycince.";
 const a=access(state,o);return a.ok?"Drzewo do wycinki · wymagany wyposażony topór jednoręczny.":a.message;
}
export function forestryActions(state,o){return isBrzezinaTree(o)&&access(state,o).ok?[{id:"forestry_fell",label:"Ścinaj drzewo (30 min)"}]:[];}
export function fellTree(state,object){
 const a=access(state,object);if(!a.ok)return a.message;
 const axe=axeFor(state);if(!axe)return "Wyposaż sprawny topór jednoręczny.";
 const v=normalizeVitals(state.player.vitals,state.player);if(v.energy<FORESTRY.minEnergy)return "Za mało energii do wycinki.";
 const now=campaignMinute(state.clock);if(now===null||!Number.isSafeInteger(now+FORESTRY.minutes))return "Nieprawidłowy zegar kampanii.";
 if(!advanceEncounterClock(state,FORESTRY.minutes,"high",FORESTRY.minutes*60))return "Nie można przesunąć zegara.";
 const after=normalizeVitals(state.player.vitals,state.player);
 if(after.hp<=0)return "Wycinka przerwana: stan krytyczny.";
 after.energy=Math.max(0,after.energy-FORESTRY.energy);state.player.vitals=after;
 axe.condition=Math.max(0,axe.condition-FORESTRY.wear);
 if(!axe.condition)delete state.equipment.mainHand;
 addItems(state.inventory,[{itemId:"wood",quantity:FORESTRY.wood}],{owner:"gracz",origin:"brzezina.forestry",legal:"legal"});
 state.objects||={};const rec=state.objects[a.o.id]||={};rec.felled=true;rec.felledAt=campaignMinute(state.clock);
 const practice=grantGathering(state.player,"forestry");
 return "Ścięto drzewo: drewno ×3 · "+(practice?.earned?"Drwalstwo +"+practice.xpEarned+" XP":"Drwalstwo MAX")+" · trwałość topora -5.";
}
