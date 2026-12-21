// M17 resource extraction. Location adapters register authored, finite deposits.
// State is campaign-local; a renderer, click or reload never recreates ore.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {definition,addItems,inventorySummary,unequip} from "./inventory.js?v=1.2.0";
import {normalizeVitals,conditionAttributes} from "./vitals.js?v=1.3.4";
import {effectiveAttributes} from "./hero-profile.js?v=1.2.0";
import {campaignMinute,grantGathering,gatheringRows} from "./world-items.js?v=1.6.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const MINING=Object.freeze({minutes:25,energy:8,minEnergy:15,wear:4,tool:"pickaxe"});
const registry=new WeakMap(),int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const gradeNames=["poor","normal","good","excellent"];
const fail=message=>({ok:false,message});
export function registerMining(bundle,defs,reservedByMap=new Map()){
 const groups=new Map();
 for(const d of defs){
  const s=bundle.scenes.get(d.map),k=d.y*s?.width+d.x;
  if(!s||s.level!==0||!int(d.x,0,s.width-1)||!int(d.y,0,s.height-1)||typeof d.id!=="string"||!d.id.startsWith(d.map+".deposit.")||!int(d.capacity,1,10000)||!int(d.richness,0,3)||!definition(d.itemId)||definition(d.itemId).category!=="raw"||s.blocked(d.x,d.y)||s.objects.has(k)||s.portals.has(k)||s.doors.has(k)||reservedByMap.get(d.map)?.has(k))throw Error("Nieprawidłowe złoże: "+d.id);
  const rows=groups.get(s)||[];
  if(rows.some(r=>r.id===d.id||r.geometry.x===d.x&&r.geometry.y===d.y))throw Error("Powtórzone złoże: "+d.id);
  rows.push(Object.freeze({...d,kind:"mining",type:"mineral_deposit",name:d.name||"Złoże · "+definition(d.itemId).name,geometry:Object.freeze({type:"point",x:d.x,y:d.y}),description:"Naturalne, nieodnawialne złoże. Ilość rudy jest ograniczona.",blocking:false}));
  groups.set(s,rows);
 }
 for(const [scene,rows] of groups)registry.set(scene,Object.freeze(rows));
 return defs.length;
}
export function miningNodes(scene){return registry.get(scene)||[];}
export function nearbyDeposits(p){return p?.floor===0?miningNodes(mfsScene(p.map)).filter(n=>Math.abs(p.x-n.x)+Math.abs(p.y-n.y)<=1):[];}
export function remainingOre(state,node){
 const r=state.objects?.[node.id];if(!r||!Object.hasOwn(r,"miningRemaining"))return node.capacity;
 return int(r.miningRemaining,0,node.capacity)?r.miningRemaining:0;
}
const isMining=o=>o?.kind==="mining";
function access(state,object){
 const p=state?.player;
 if(!p||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||!(p.vitals?.hp>0)||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown||p.vitals?.statusEffects?.disarm)return fail("Nie można teraz wydobywać rudy.");
 const scene=mfsScene(p.map),node=nearbyDeposits(p).find(n=>n.id===object?.id);
 if(!node||scene.blocked(p.x,p.y))return fail("Podejdź do złoża.");
 if(!remainingOre(state,node))return fail("Złoże zostało wyczerpane.");
 return {ok:true,node};
}
function toolFor(state){return state.inventory?.find(r=>r.uid===state.equipment?.mainHand&&r.itemId===MINING.tool&&r.legal==="legal"&&r.quantity===1&&Number.isFinite(r.condition)&&r.condition>0&&r.condition<=100);}
export function miningNotice(state,o){
 if(!isMining(o))return "";
 const left=remainingOre(state,o),tool=toolFor(state);
 return "Pozostało rudy: "+left+"/"+o.capacity+" · "+(["ubogie","zwykłe","bogate","bardzo bogate"][o.richness])+" złoże. "+(!left?"Wyczerpane.":tool?"Kilof: "+Math.round(tool.condition)+"%.":"Wyposaż sprawny, legalny kilof.");
}
export function miningActions(state,o){return isMining(o)&&access(state,o).ok?[{id:"mine_ore",label:"Wydobywaj rudę ("+MINING.minutes+" min)"}]:[];}
export function mineOre(state,object){
 const a=access(state,object);if(!a.ok)return a;
 const tool=toolFor(state);if(!tool)return fail("Wyposaż sprawny, legalny kilof.");
 const p=state.player,v=normalizeVitals(p.vitals,p),now=campaignMinute(state.clock);
 if(v.energy<MINING.minEnergy)return fail("Za mało energii do wydobycia.");
 if(now===null||!Number.isSafeInteger(now+MINING.minutes))return fail("Nieprawidłowy zegar kampanii.");
 const skill=gatheringRows(p).find(s=>s.id==="mining").level,quantity=Math.min(remainingOre(state,a.node),skill>=50?4:skill>=20?3:2);
 const grade=Math.min(3,Math.max(0,a.node.richness+(skill>=35?1:0)+(skill>=75?1:0)-(tool.condition<35?1:0)));
 const quality=gradeNames[grade];
 const sim={player:structuredClone(p),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),clock:structuredClone(state.clock),encounter:structuredClone(state.encounter),paused:state.paused};
 const cp=sim.inventory.find(r=>r.uid===tool.uid);
 cp.condition=Math.max(0,cp.condition-MINING.wear);if(!cp.condition)unequip(sim.equipment,"mainHand");
 addItems(sim.inventory,[{itemId:a.node.itemId,quantity,quality}],{owner:"gracz",origin:a.node.id,legal:"legal"});
 const profile=p.heroProfile,attrs=conditionAttributes(profile?effectiveAttributes(profile.attributes,profile.modifiers):{STR:10,DEX:10,END:10},p);
 if(!inventorySummary(sim.inventory,attrs.STR).movable)return fail("Za duży ciężar rudy. Zwolnij miejsce w plecaku.");
 if(!advanceEncounterClock(sim,MINING.minutes,"high",MINING.minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
 after.energy=Math.max(0,after.energy-MINING.energy);const practice=grantGathering(sim.player,"mining");
 state.inventory.splice(0,state.inventory.length,...sim.inventory);state.equipment=sim.equipment;Object.assign(state.clock,sim.clock);p.vitals=after;p.gatheringSkills=sim.player.gatheringSkills;if(state.encounter)state.encounter=sim.encounter;
 const left=remainingOre(state,a.node)-quantity;
 state.objects||={};const rec=state.objects[a.node.id]||={};rec.miningRemaining=left;rec.minedAt=campaignMinute(state.clock);
 return {ok:true,quantity,quality,remaining:left,message:"Wydobyto: "+definition(a.node.itemId).name+" ×"+quantity+" · "+(practice?.earned?"Górnictwo +1 XP":"Górnictwo MAX")+" · kilof −"+Math.min(tool.condition,MINING.wear)+"%"+(cp.condition?"":" (zniszczony)")+(left?" · pozostało "+left:" · złoże wyczerpane") + "."};
}
