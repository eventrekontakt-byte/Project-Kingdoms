import {developedAttributes,perkBonus} from "./progression.js?v=1.0.0";
// GMS 1.0 M03/M08/M10 — needs, basic consumables and temporary wound effects.
import {definition,itemName,waterPortions} from "./inventory.js?v=1.2.0";
import {tileAt} from "../engine/world.js?v=0.3.29";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
export const VITAL_LABELS=Object.freeze({hp:"Zdrowie",energy:"Energia",satiety:"Sytość",hydration:"Nawodnienie",rest:"Wypoczęcie",morale:"Morale",comfort:"Komfort"});
const bound=(n,max)=>Math.min(max,Math.max(0,n));
const finite=(n,d)=>Number.isFinite(n)?n:d;
export function vitalLimits(player){
 const end=developedAttributes(player).END,maximum=60+4*end;
 return {hp:maximum+perkBonus(player,"hp"),energy:maximum+perkBonus(player,"energy"),satiety:100,hydration:100,rest:100,morale:100,comfort:100};
}
// COMBAT-002A: provisional durations in action seconds; refresh, never stack.
export const STATUS_RULES=Object.freeze({bleeding:Object.freeze({label:"Krwawienie",seconds:6,hpPerSecond:1}),slow:Object.freeze({label:"Spowolnienie",seconds:4,movement:.8}),stun:Object.freeze({label:"Ogłuszenie",seconds:2}),stagger:Object.freeze({label:"Zachwianie",seconds:1}),weakness:Object.freeze({label:"Osłabienie",seconds:5,physical:.9,energy:.75}),disarm:Object.freeze({label:"Rozbrojenie",seconds:4}),panic:Object.freeze({label:"Panika",seconds:5}),knockdown:Object.freeze({label:"Przewrócenie",seconds:3})});
export function normalizeStatuses(raw){
 const out={};for(const [id,rule] of Object.entries(STATUS_RULES)){const n=raw?.[id];if(Number.isSafeInteger(n)&&n>0)out[id]=Math.min(n,rule.seconds);}return out;
}
export function normalizeVitals(raw,player){
 const limits=vitalLimits(player),out=Object.fromEntries(Object.entries(limits).map(([k,max])=>[k,bound(finite(raw?.[k],max),max)]));
 const effects=normalizeStatuses(raw?.statusEffects);if(out.hp>0&&Object.keys(effects).length)out.statusEffects=effects;return out;
}
export function statusSummary(vitals){return Object.entries(normalizeStatuses(vitals?.statusEffects)).map(([id,left])=>STATUS_RULES[id].label+" ("+left+" s)").join(" · ");}
export function applyCombatStatus(vitals,{type,heavy=false,critical=false,counter=false,damage=0,healthRatio=1}={}){
 if(!vitals||vitals.hp<=0||!Number.isFinite(damage)||damage<=0)return null;
 const ids=[];
 if(type==="slash"&&(heavy||critical)||type==="pierce"&&critical)ids.push("bleeding");
 if(type==="blunt"&&heavy)ids.push("slow");
 if(type==="blunt"&&critical)ids.push("stun");
 if(type==="slash"&&heavy&&critical)ids.push("stagger");
 if(type==="pierce"&&critical)ids.push("weakness");
 if(counter&&critical&&(type==="slash"||type==="blunt"))ids.push("disarm");
 if(heavy&&healthRatio<=.25||critical&&vitals.morale<=25)ids.push("panic");
 if(type==="blunt"&&heavy&&damage>=12)ids.push("knockdown");
 if(!ids.length)return null;const effects=normalizeStatuses(vitals.statusEffects);for(const id of ids)effects[id]=STATUS_RULES[id].seconds;vitals.statusEffects=effects;return ids[0];
}
// Shared gate for runtime, HUD and AI. Stagger stops committed actions, not footwork.
export function combatActionBlocked(vitals,action){
 const e=normalizeStatuses(vitals?.statusEffects);
 if(e.knockdown)return "Przewrócenie — akcja niedostępna.";
 if(e.stun)return "Ogłuszenie — akcja niedostępna.";
 if(e.panic&&["light","heavy","counter","parry"].includes(action))return "Panika — akcja niedostępna.";
 if(e.disarm&&["counter","parry"].includes(action))return "Rozbrojenie — potrzebujesz broni.";
 if(e.stagger&&["heavy","parry","counter"].includes(action))return "Zachwianie — akcja niedostępna.";
 return "";
}
export function advanceStatuses(player,seconds){
 if(!Number.isSafeInteger(seconds)||seconds<=0)return 0;
 const v=normalizeVitals(player.vitals,player),effects=normalizeStatuses(v.statusEffects),before=v.hp;
 if(!Object.keys(effects).length)return 0;
 if(effects.bleeding)v.hp=Math.max(0,Math.round((v.hp-Math.min(seconds,effects.bleeding)*STATUS_RULES.bleeding.hpPerSecond)*100)/100);
 for(const id of Object.keys(effects)){effects[id]-=seconds;if(effects[id]<=0)delete effects[id];}
 delete v.statusEffects;if(v.hp>0&&Object.keys(effects).length)v.statusEffects=effects;
 player.vitals=v;return Math.round((before-v.hp)*100)/100;
}
// M10: HP bands are normative. Need effect magnitudes are provisional alpha balance.
// The worst unmet physiological need drives one penalty instead of stacking three.
// Morale and comfort have separate future mechanics.
export const NEED_EFFECTS=Object.freeze({
 normal:Object.freeze({physical:1,energy:1,label:"zaspokojona"}),
 mild:Object.freeze({physical:.95,energy:.8,label:"łagodne skutki"}),
 severe:Object.freeze({physical:.85,energy:.5,label:"poważne skutki"}),
 critical:Object.freeze({physical:.6,energy:.25,label:"stan krytyczny"})
});
export function needLevel(value){return value<=0?"critical":value<=25?"severe":value<=50?"mild":"normal";}
export function lowNeeds(player){
 const limits=vitalLimits(player),v=normalizeVitals(player?.vitals,player);
 return Object.keys(limits).filter(k=>v[k]/limits[k]<=.5).map(k=>({id:k,label:VITAL_LABELS[k],level:v[k]/limits[k]<=.25?"critical":"low",percent:Math.round(v[k]/limits[k]*100)}));
}
export function conditionEffects(player){
 const limits=vitalLimits(player),v=normalizeVitals(player?.vitals,player),ratio=v.hp/limits.hp;
 const health=ratio<=0?"critical":ratio<=.25?"severe":ratio<=.5?"moderate":ratio<=.75?"light":"normal";
 const hpPhysical=health==="critical"?0:health==="severe"?.75:health==="moderate"?.9:1;
 const needs=Object.fromEntries(["satiety","hydration","rest"].map(k=>[k,needLevel(v[k])]));
 const level=needLevel(Math.min(v.satiety,v.hydration,v.rest)),effect=NEED_EFFECTS[level];
 return {health,hpPhysical,needs,level,physical:hpPhysical*effect.physical*(v.statusEffects?.weakness?STATUS_RULES.weakness.physical:1),movement:v.statusEffects?.slow?STATUS_RULES.slow.movement:1,energy:health==="critical"?0:effect.energy*(v.statusEffects?.weakness?STATUS_RULES.weakness.energy:1),movable:health!=="critical"&&!v.statusEffects?.stun&&!v.statusEffects?.knockdown};
}
export function conditionAttributes(attributes,player){
 const factor=conditionEffects(player).physical,out={...attributes};
 // Keep HP/energy maxima based on pre-condition END to avoid a self-reinforcing HP
 // ratio and accidental death. Current physical checks use these transient values.
 for(const k of ["STR","DEX","END"])if(Number.isFinite(out[k]))out[k]=Math.max(1,Math.min(30,Math.round(out[k]*factor*100)/100));
 return out;
}
export function conditionSummary(player){
 const c=conditionEffects(player),parts=[];
 if(c.health!=="normal")parts.push(({light:"Lekki uraz",moderate:"Uraz −10%",severe:"Ciężki uraz −25%",critical:"Stan krytyczny"})[c.health]);
 const names={satiety:"Głód",hydration:"Pragnienie",rest:"Zmęczenie"};
 for(const [k,level] of Object.entries(c.needs))if(level!=="normal")parts.push(names[k]+": "+NEED_EFFECTS[level].label);
 const statuses=statusSummary(player?.vitals);if(statuses)parts.push(statuses);return parts.join(" · ");
}
export function advanceNeeds(player,minutes,activity="normal"){
 if(!Number.isFinite(minutes)||minutes<=0)return;
 const v=normalizeVitals(player.vitals,player),factor=({low:.75,normal:1,high:1.5})[activity]??1,hours=minutes/60*factor;
 for(const [k,rate] of Object.entries({satiety:3,hydration:5,rest:4}))v[k]=Math.max(0,v[k]-rate*hours*(k==="rest"?1-perkBonus(player,"fatigue")/100:1));
 player.vitals=v;
}
export function advanceWorldClock(state,minutes,activity="normal"){
 if(!Number.isSafeInteger(minutes)||minutes<=0)return false;
 const c=state.clock,total=c.minute+c.hour*60+(c.day-1)*1440+minutes;
 if(!Number.isSafeInteger(total)||total<0)return false;
 advanceNeeds(state.player,minutes,activity);c.day=Math.floor(total/1440)+1;c.hour=Math.floor(total%1440/60);c.minute=total%60;return true;
}
export function regenerateEnergy(player,seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 const v=normalizeVitals(player.vitals,player),max=vitalLimits(player).energy;
 const factor=conditionEffects(player).energy;v.energy=Math.min(max,v.energy+max*.05*seconds*factor);player.vitals=v;
}
const fail=message=>({ok:false,message});
const WATER_GAIN=25;
export function nearFreshWater(player){
 // Only the authored freshwater stream in the prologue is approved for alpha.
 if(!["prologue_001","brzezina_001","brzezina_001.poligon","brzezina_001.lowy"].includes(player?.map)||player.floor!==0||!Number.isInteger(player.x)||!Number.isInteger(player.y))return false;
 const {x,y,map,floor}=player;
 if(["void","wall","tree","water","object"].includes(tileAt(map,floor,x,y)))return false;
 return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>tileAt(map,floor,x+dx,y+dy)==="water");
}
// R2B: only explicitly commissioned potable water sources; private farm wells require permission.
export const PUBLIC_WELL_ID="brzezina_001.out062";
export const isBrzezinaWell=o=>typeof o?.id==="string"&&o.id.startsWith("brzezina_001.")&&["well","farm_well"].includes(o.type)&&o.stations?.some(s=>s.action==="draw_water"&&s.capacity>0);
export function wellAccess(state,id,{drinkOnly=false}={}){
 const p=state?.player;
 if(!p||!["brzezina_001","brzezina_001.poligon"].includes(p.map)||p.floor!==0||state.worldMode||state.paused||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz pobrać wody.");
 const scene=mfsScene(p.map),o=scene?.records.get(id);
 if(!isBrzezinaWell(o)||scene.blocked(p.x,p.y))return fail("Podejdź do stanowiska czerpania wody.");
 const adjacent=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<scene.width&&y<scene.height&&scene.objects.get(y*scene.width+x)?.id===id;});
 if(!adjacent)return fail("Podejdź do studni.");
 const owner=o.owner??o.ownerId;
 if(!drinkOnly&&!["gracz","publiczny"].includes(owner)&&!(id===PUBLIC_WELL_ID&&o.type==="well"&&!owner))return fail("Studnia gospodarska — potrzebujesz prawa dostępu.");
 return {ok:true,message:"Studnia z wodą pitną."};
}
export function fillFlask(state,uid,wellId=null){
 if(wellId!==null){const access=wellAccess(state,wellId);if(!access.ok)return access;}
 else if(!nearFreshWater(state.player))return fail("Podejdź do brzegu potoku.");
 const row=state.inventory.find(r=>r.uid===uid),def=definition(row?.itemId);
 if(!def?.waterCapacity||row.quantity!==1||row.condition<=0)return fail("Potrzebujesz sprawnego bukłaka.");
 if(normalizeVitals(state.player.vitals,state.player).hp<=0)return fail("Postać znajduje się w stanie krytycznym.");
 if(waterPortions(row)>=def.waterCapacity)return fail("Bukłak jest pełny.");
 row.waterPortions=def.waterCapacity;return {ok:true,message:"Napełniono bukłak: "+def.waterCapacity+" porcje."};
}
export function drinkAtStream(state,wellId=null){
 if(wellId!==null){const access=wellAccess(state,wellId,{drinkOnly:true});if(!access.ok)return access;}
 else if(!nearFreshWater(state.player))return fail("Podejdź do brzegu potoku.");
 const v=normalizeVitals(state.player.vitals,state.player);if(v.hp<=0)return fail("Postać znajduje się w stanie krytycznym.");
 if(v.hydration>=100)return fail("Nie potrzebujesz teraz wody.");
 v.hydration=Math.min(100,v.hydration+WATER_GAIN);state.player.vitals=v;return {ok:true,message:wellId===null?"Napito się z potoku.":"Napito się ze studni."};
}
export function consumableEffects(row){
 const def=definition(row?.itemId);
 if(def?.waterCapacity)return [{stat:"hydration",amount:WATER_GAIN}];
 const stat=def?.category==="food"?"satiety":def?.category==="drink"?"hydration":def?.category==="medicine"?"hp":null;
 return stat&&Array.isArray(def.effects)?def.effects.filter(e=>e?.stat===stat&&Number.isFinite(e.amount)&&e.amount>0):[];
}
export function consumeItem(state,uid){
 const i=state.inventory.findIndex(r=>r.uid===uid),row=state.inventory[i],def=definition(row?.itemId),effects=consumableEffects(row),flask=Boolean(def?.waterCapacity);
 if(!row||!effects.length||!Number.isSafeInteger(row.quantity)||row.quantity<1||row.condition<=0||(!flask&&Object.values(state.equipment||{}).includes(uid)))return fail("Tego przedmiotu nie można teraz użyć.");
 if(flask&&(row.quantity!==1||waterPortions(row)<1))return fail("Bukłak jest pusty lub nieprawidłowy.");
 const v=normalizeVitals(state.player.vitals,state.player),limits=vitalLimits(state.player),before={...v};
 if(v.hp<=0)return fail("Postać znajduje się w stanie krytycznym.");
 for(const e of effects)v[e.stat]=bound(v[e.stat]+e.amount,limits[e.stat]);
 const stoppedBleeding=row.itemId==="bandage"&&Boolean(v.statusEffects?.bleeding);if(stoppedBleeding){delete v.statusEffects.bleeding;if(!Object.keys(v.statusEffects).length)delete v.statusEffects;}
 if(!stoppedBleeding&&effects.every(e=>v[e.stat]===before[e.stat]))return fail("Nie potrzebujesz teraz tego przedmiotu.");
 const name=itemName(row);state.player.vitals=v;
 if(flask)row.waterPortions=waterPortions(row)-1;
 else if(row.quantity===1)state.inventory.splice(i,1);else row.quantity--;
 const verb=flask?"Wypito z bukłaka":def.category==="medicine"?"Użyto: "+name:def.category==="drink"?"Wypito: "+name:"Zjedzono: "+name;
 return {ok:true,message:verb+" · "+effects.map(e=>VITAL_LABELS[e.stat]+" +"+Math.round((v[e.stat]-before[e.stat])*10)/10).join(", ")+(stoppedBleeding?" · Zatamowano krwawienie.":"")};
}
// Rest/sleep use the same campaign clock. Balancing is provisional; wounds remain separate.
export function restPlayer(state,minutes){
 if(![60,480].includes(minutes))return fail("Nieprawidłowy czas odpoczynku.");
 if(state.paused)return fail("Wznów grę przed odpoczynkiem.");
 const v=normalizeVitals(state.player.vitals,state.player);
 if(v.hp<=0)return fail("Postać znajduje się w stanie krytycznym.");
 if(!advanceWorldClock(state,minutes,"low"))return fail("Nie można przesunąć zegara.");
 const after=state.player.vitals,limits=vitalLimits(state.player);
 after.rest=bound(after.rest+12*minutes/60,limits.rest);after.energy=limits.energy;
 return {ok:true,message:minutes===480?"Przespano 8 godzin.":"Odpoczęto 1 godzinę."};
}
