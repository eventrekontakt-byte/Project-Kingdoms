// R3B pilot: a paid, one-crop cultivation agreement, not a transfer of property.
// Existing crop belongs to the farm; the first agreement includes its remaining work.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {normalizeInventory,addItems} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute,grantGathering} from "./world-items.js?v=1.6.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const FARM=Object.freeze({field:"brzezina_001.p011",marker:"brzezina_001.out114",farm:"brzezina_001.farm5",fee:12,seed:4,yield:12,growth:10080,workMinutes:30,energy:5,minEnergy:15});
const registry=new WeakMap();
export function registerFarming(bundle,data){
 const scene=bundle.scenes.get("brzezina_001");if(!scene)return 0;
 const fields=new Map(data.terrain.regions.filter(r=>r.rural?.kind==="crop").map(r=>[r.id,r]));
 const markers=new Map();
 for(const o of scene.records.values())if(o.type==="rural_work_marker"&&fields.has(o.areaId)&&fields.get(o.areaId).rural.farmId===o.farmId)markers.set(o.id,fields.get(o.areaId));
 registry.set(scene,markers);return markers.size;
}
export const isFarmMarker=o=>o?.type==="rural_work_marker"&&typeof o.id==="string"&&o.id.startsWith("brzezina_001.");
const fail=message=>({ok:false,message});
function access(state,object){
 const p=state?.player;if(!p||p.map!=="brzezina_001"||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz pracować na polu.");
 const sc=mfsScene(p.map),o=sc?.records.get(object?.id),field=registry.get(sc)?.get(o?.id);
 if(!isFarmMarker(o)||!field||sc.blocked(p.x,p.y)||!o.stations?.some(s=>s.action==="cultivate"&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y))return fail("Podejdź do stanowiska pracy na polu.");
 return {ok:true,field,pilot:o.id===FARM.marker&&field.id===FARM.field&&!o.owner&&!o.ownerId&&!field.owner&&!field.ownerId};
}
const key="farm-cycle:"+FARM.field;
export function farmStage(objects,now){
 const rec=objects?.[key];if(!rec)return "growing";
 if(rec.phase==="harvested"||rec.phase==="fallow")return rec.phase;
 if(rec.phase!=="planted"||!Number.isSafeInteger(rec.sownAt)||!Number.isSafeInteger(rec.readyAt)||!Number.isSafeInteger(now))return "growing";
 if(now>=rec.readyAt&&rec.tended===true)return "ripe";
 return now<rec.sownAt+1440?"sown":"growing";
}
export function farmNotice(state,o){
 if(!isFarmMarker(o))return "";
 const a=access(state,o);if(!a.ok)return a.message;
 if(!a.pilot)return "Pole gospodarstwa · "+({wheat:"pszenica",barley:"jęczmień",oats:"owies",flax:"len",vegetables:"warzywa",herbs:"zioła"}[a.field.rural.crop]||"uprawa")+" · Możesz pomóc przy pracach polowych za zapłatę, bez przejmowania plonu.";
 const rec=state.objects?.[key],stage=farmStage(state.objects,campaignMinute(state.clock));
 return "Pszenica · "+({growing:"wzrost",sown:"zasiane",ripe:"dojrzałe",fallow:"gotowe do siewu",harvested:"po zbiorze"}[stage]||stage)+". "+(rec?.agreement?"Umowa aktywna. "+(rec.phase==="planted"?(rec.tended?"Pielęgnacja wykonana.":"Wymagana pielęgnacja. ")+(Number.isSafeInteger(rec.readyAt)?" Dojrzewanie: "+Math.max(0,rec.readyAt-campaignMinute(state.clock))+" min.":""):""):"Umowa na jeden cykl: 12 monet. Pierwsza obejmuje istniejącą uprawę.");
}
export function farmActions(state,o){
 const a=access(state,o);if(!a.ok)return [];
 if(!a.pilot){const day=state.clock.day,done=state.objects?.["field-work:"+a.field.id];return [{id:"farm_inspect",label:"Obejrzyj uprawę"},...(done?.day===day?[]:[{id:"farm_weed",label:"Usuń chwasty — praca za 2 monety (30 min)"},{id:"farm_water",label:"Podlej uprawę — praca za 2 monety (30 min)"}])];}
 const rec=state.objects?.[key],now=campaignMinute(state.clock);
 if(now===null)return [];
 if(!rec?.agreement)return [{id:"farm_contract",label:"Zawrzyj umowę uprawową — 12 monet"}];
 if(rec.phase==="fallow")return [{id:"farm_sow",label:"Zasiej pszenicę — 4 ziarna (30 min)"}];
 if(rec.phase==="planted"){
  if(!rec.tended)return [{id:"farm_tend",label:"Pielęgnuj uprawę (30 min)"}];
  if(farmStage(state.objects,now)==="ripe")return [{id:"farm_harvest",label:"Zbierz plon (30 min)"}];
 }
 return [];
}
const usable=(state,row,id)=>row.itemId===id&&row.condition>0&&row.legal==="legal"&&row.quantity>0&&!Object.values(state.equipment||{}).includes(row.uid);
function deduct(rows,eligible,count,receipts=null){
 let remaining=count;for(const row of eligible){if(!remaining)break;const n=Math.min(remaining,row.quantity);if(receipts)addItems(receipts,[{...row,quantity:n,owner:"brzezina.farm5.service",origin:FARM.marker,legal:"legal"}]);row.quantity-=n;remaining-=n;}return rows.filter(r=>r.quantity>0);
}
export function useFarm(state,o,action){
 const a=access(state,o);if(!a.ok)return a.message;
 const now=campaignMinute(state.clock);
 if(now===null||!Number.isSafeInteger(now+FARM.growth+FARM.workMinutes))return "Nieprawidłowy zegar kampanii.";
 if(!farmActions(state,o).some(v=>v.id===action))return "Ta czynność nie jest teraz dostępna.";
 if(!a.pilot){
  if(action==="farm_inspect")return farmNotice(state,o);
  const v=normalizeVitals(state.player.vitals,state.player);if(v.energy<FARM.minEnergy)return "Za mało energii do pracy.";
  if(!advanceEncounterClock(state,FARM.workMinutes,"high",FARM.workMinutes*60))return "Nie można przesunąć zegara.";
  const after=normalizeVitals(state.player.vitals,state.player);if(after.hp<=0)return "Praca przerwana: stan krytyczny.";
  after.energy=Math.max(0,after.energy-FARM.energy);state.player.vitals=after;state.objects||={};state.objects["field-work:"+a.field.id]={day:state.clock.day,action};
  addItems(state.inventory,[{itemId:"coins",quantity:2}],{owner:"gracz",origin:a.field.id,legal:"legal"});grantGathering(state.player,"farming");
  return action==="farm_weed"?"Usunięto chwasty. Zarobiono 2 monety.":"Podlano uprawę. Zarobiono 2 monety.";
 }
 if(action==="farm_contract"){
  const inv=normalizeInventory(state.inventory),coins=inv.filter(r=>usable(state,r,"coins"));if(coins.reduce((n,r)=>n+r.quantity,0)<FARM.fee)return "Brakuje 12 monet na umowę.";
  state.objects||={};const old=state.objects[key],rec=old||{receipts:[]};rec.receipts||=[];
  state.inventory=deduct(inv,coins,FARM.fee,rec.receipts);rec.agreement=true;
  if(!old){rec.phase="planted";rec.sownAt=now-1440;rec.readyAt=now+FARM.growth;rec.tended=false;}
  else{rec.phase="fallow";rec.tended=false;delete rec.sownAt;delete rec.readyAt;}
  state.objects[key]=rec;return "Zawarto umowę uprawową. Prawo do jednego plonu.";
 }
 const rec=state.objects[key],v=normalizeVitals(state.player.vitals,state.player);
 if(v.energy<FARM.minEnergy)return "Za mało energii do pracy.";
 let seeds=[];
 if(action==="farm_sow"){seeds=state.inventory.filter(r=>usable(state,r,"grain"));if(seeds.reduce((n,r)=>n+r.quantity,0)<FARM.seed)return "Potrzebujesz 4 ziaren do siewu.";}
 if(!advanceEncounterClock(state,FARM.workMinutes,"high",FARM.workMinutes*60))return "Nie można przesunąć zegara.";
 const after=normalizeVitals(state.player.vitals,state.player);if(after.hp<=0)return "Praca przerwana: stan krytyczny.";
 after.energy=Math.max(0,after.energy-FARM.energy);state.player.vitals=after;
 if(action==="farm_sow"){state.inventory=deduct(state.inventory,seeds,FARM.seed);rec.phase="planted";rec.sownAt=campaignMinute(state.clock);rec.readyAt=rec.sownAt+FARM.growth;rec.tended=false;}
 if(action==="farm_tend")rec.tended=true;
 if(action==="farm_harvest"){addItems(state.inventory,[{itemId:"grain",quantity:FARM.yield}],{owner:"gracz",origin:FARM.field,legal:"legal"});rec.phase="harvested";rec.agreement=false;rec.harvestedAt=campaignMinute(state.clock);}
 grantGathering(state.player,"farming");
 return {farm_sow:"Zasiano pszenicę: zużyto 4 ziarna.",farm_tend:"Wykonano pielęgnację uprawy.",farm_harvest:"Zebrano plon: ziarno ×12. Umowa zakończona."}[action];
}
