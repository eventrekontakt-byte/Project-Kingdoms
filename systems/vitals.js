// GMS 1.0 M03/M10 — first playable needs foundation. No injury/death or fictional healing.
import {definition,itemName} from "./inventory.js?v=1.0.0";
export const VITAL_LABELS=Object.freeze({hp:"Zdrowie",energy:"Energia",satiety:"Sytość",hydration:"Nawodnienie",rest:"Wypoczęcie",morale:"Morale",comfort:"Komfort"});
const bound=(n,max)=>Math.min(max,Math.max(0,n));
const finite=(n,d)=>Number.isFinite(n)?n:d;
export function vitalLimits(player){
 const profile=player?.heroProfile,end=Math.min(30,Math.max(1,finite(profile?.attributes?.END,10)+finite(profile?.modifiers?.END,0))),maximum=60+4*end;
 return {hp:maximum,energy:maximum,satiety:100,hydration:100,rest:100,morale:100,comfort:100};
}
export function normalizeVitals(raw,player){
 const limits=vitalLimits(player);return Object.fromEntries(Object.entries(limits).map(([k,max])=>[k,bound(finite(raw?.[k],max),max)]));
}
export function advanceNeeds(player,minutes,activity="normal"){
 if(!Number.isFinite(minutes)||minutes<=0)return;
 const v=normalizeVitals(player.vitals,player),factor=({low:.75,normal:1,high:1.5})[activity]??1,hours=minutes/60*factor;
 for(const [k,rate] of Object.entries({satiety:3,hydration:5,rest:4}))v[k]=Math.max(0,v[k]-rate*hours);
 player.vitals=v;
}
export function regenerateEnergy(player,seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 const v=normalizeVitals(player.vitals,player),max=vitalLimits(player).energy;
 v.energy=Math.min(max,v.energy+max*.05*seconds);player.vitals=v;
}
// An empty effect list is not a consumable. Never consume a container, equipped
// item, legacy unknown or destroyed item. Injury treatment is deliberately separate.
export function consumableEffects(row){
 const def=definition(row?.itemId);
 return def?.category==="food"&&Array.isArray(def.effects)?def.effects.filter(e=>e?.stat==="satiety"&&Number.isFinite(e.amount)&&e.amount>0):[];
}
export function consumeItem(state,uid){
 const fail=message=>({ok:false,message});
 const i=state.inventory.findIndex(r=>r.uid===uid),row=state.inventory[i],effects=consumableEffects(row);
 if(!row||!effects.length||!Number.isSafeInteger(row.quantity)||row.quantity<1||row.condition<=0||Object.values(state.equipment||{}).includes(uid))return fail("Tego przedmiotu nie można teraz użyć.");
 const v=normalizeVitals(state.player.vitals,state.player),limits=vitalLimits(state.player),before={...v};
 for(const e of effects)v[e.stat]=bound(v[e.stat]+e.amount,limits[e.stat]);
 if(effects.every(e=>v[e.stat]===before[e.stat]))return fail("Nie potrzebujesz teraz tego przedmiotu.");
 const name=itemName(row);state.player.vitals=v;if(row.quantity===1)state.inventory.splice(i,1);else row.quantity--;
 return {ok:true,message:"Zjedzono: "+name+" · sytość +"+Math.round((v.satiety-before.satiety)*10)/10};
}
