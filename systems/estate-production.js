// M17/M19: local production stations, paid order escrow and campaign-time shifts.
// No offline production and no access to the owner's inventory after dispatch.
import {RECIPES,recipeById,batchSpec,METHODS} from "./crafting-catalog.js?v=1.0.0";
import {craftMaterials,craftQuality,practiceCrafting,craftingRows,addCraftOutput} from "./brzezina-crafting.js?v=1.0.0";
import {definition,addItems,inventorySummary} from "./inventory.js?v=1.2.0";
import {normalizeVitals,conditionAttributes} from "./vitals.js?v=1.3.4";
import {effectiveAttributes} from "./hero-profile.js?v=1.2.0";
import {campaignMinute} from "./world-items.js?v=1.6.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const FACILITIES=Object.freeze({
 saw:{name:"Piła tartaczna",recipes:["saw"],cost:{plank:2,"iron-bar":1},minutes:45},
 mill:{name:"Żarna",recipes:["mill"],cost:{wood:2,plank:1},minutes:30},
 oven:{name:"Piec kuchenny",recipes:["inn","bakery"],cost:{wood:3,plank:2,"iron-bar":1},minutes:60,heated:true},
 carpenter:{name:"Stół stolarski",recipes:["carpenter"],cost:{plank:2,"iron-bar":1},minutes:45},
 smelter:{name:"Piec hutniczy",recipes:["smelter"],cost:{wood:4,plank:3,"iron-bar":2},minutes:90},
 smith:{name:"Kuźnia",recipes:["smith"],cost:{plank:3,"iron-bar":3},minutes:90,heated:true},
 herbs:{name:"Stół zielarski",recipes:["herbs"],cost:{plank:2,bowl:1},minutes:30},
 sewing:{name:"Stół krawiecki",recipes:["sewing"],cost:{plank:2,"iron-bar":1},minutes:30},
});
export const WORKERS=Object.freeze({apprentice:{name:"Czeladnik",level:15,rate:2},artisan:{name:"Rzemieślnik",level:45,rate:4},master:{name:"Mistrz",level:80,rate:8}});
export const WORKSHOP_LIMIT=4,ORDER_LIMIT=6,STOCK_LIMIT=240;
const own=(o,k)=>Object.hasOwn(o,k),int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const check=(ok,msg="Nieprawidłowe dane warsztatu.")=>{if(!ok)throw Error(msg);};
const sum=rows=>rows.reduce((n,r)=>n+r.quantity,0);
export const recipesFor=kind=>own(FACILITIES,kind)?RECIPES.filter(r=>FACILITIES[kind].recipes.includes(r.facility)):[];
const stockUsed=w=>sum(w.stock)+w.queue.reduce((n,o)=>n+Math.max(sum(o.escrow),recipeById(o.recipe).quantity*o.batches),0);
export const workshopStockUsed=stockUsed;
const nowOf=state=>campaignMinute(state.clock);
function reserve(state,inputs){
 const plan=craftMaterials(state,inputs);check(plan.complete,"Brakuje surowców lub monet.");
 return plan.rows;
}
function pull(inv,rows){
 const moved=[];for(const {row,qty} of rows){const a=inv.find(r=>r.uid===row.uid);check(a&&a.quantity>=qty,"Zmieniono ekwipunek.");a.quantity-=qty;moved.push({...a,quantity:qty});}
 return moved;
}
function makeSim(state){return {player:structuredClone(state.player),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),clock:structuredClone(state.clock),encounter:structuredClone(state.encounter),paused:state.paused};}
function commit(state,sim){state.inventory=sim.inventory.filter(r=>r.quantity>0);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;state.player.craftingSkills=sim.player.craftingSkills;if(state.encounter)state.encounter=sim.encounter;}
function elapse(sim,minutes){check(advanceEncounterClock(sim,minutes,"normal",minutes*60),"Zegar jest zatrzymany.");check(sim.player.vitals.hp>0,"Praca byłaby przerwana przez krytyczny stan zdrowia.");}
function workClock(n){return Math.floor(n/1440)*480+Math.max(0,Math.min(480,n%1440-480));}
const validRow=r=>r&&definition(r.itemId)&&int(r.quantity,1,STOCK_LIMIT)&&r.legal==="legal"&&typeof r.uid==="string"&&Number.isFinite(r.condition)&&r.condition>=0&&r.condition<=100;
export function validWorkshop(w){
 if(!w||!own(FACILITIES,w.kind)||!int(w.tool,0,100)||!int(w.condition,0,100)||!int(w.lastMinute,0,Number.MAX_SAFE_INTEGER)||typeof w.paused!=="boolean"||!int(w.serial,0,Number.MAX_SAFE_INTEGER)||!int(w.wages,0,Number.MAX_SAFE_INTEGER)||!int(w.completed,0,Number.MAX_SAFE_INTEGER)||!(w.worker===null||own(WORKERS,w.worker))||!Array.isArray(w.stock)||w.stock.length>STOCK_LIMIT||!w.stock.every(validRow)||new Set(w.stock.map(r=>r.uid)).size!==w.stock.length||!Array.isArray(w.queue)||w.queue.length>ORDER_LIMIT)return false;
 let reservedTool=0,reservedCondition=0;const ids=new Set();
 for(const o of w.queue){
  const r=recipeById(o?.recipe);if(!r||!recipesFor(w.kind).includes(r)||!own(METHODS,o.method)||!int(o.batches,1,20)||!int(o.id,1,w.serial)||ids.has(o.id)||!w.worker||!int(o.minutes,1,4000)||!int(o.remaining,1,o.minutes)||!int(o.wage,1,1000)||!Array.isArray(o.escrow)||!o.escrow.every(validRow)||!Number.isFinite(o.score)||o.score<0||o.score>100||!["poor","normal","good","excellent","masterwork"].includes(o.quality)||o.minutes!==Math.ceil(r.minutes*o.batches*METHODS[o.method].time)||o.wage!==Math.ceil(o.minutes*WORKERS[w.worker].rate/60))return false;
  const grade=WORKERS[w.worker];if(grade.level<r.minLevel||grade.level<METHODS[o.method].level)return false;
  const spec=batchSpec(r,o.batches),required={...spec.inputs,coins:o.wage};if(FACILITIES[w.kind].heated)required.wood=(required.wood||0)+Math.ceil(o.minutes/120);
  const actual={};for(const row of o.escrow)actual[row.itemId]=(actual[row.itemId]||0)+row.quantity;
  if(Object.keys(required).length!==Object.keys(actual).length||Object.entries(required).some(([k,n])=>actual[k]!==n))return false;
  if(o.toolWear!==2*o.batches||o.stationWear!==o.batches)return false;reservedTool+=o.toolWear;reservedCondition+=o.stationWear;ids.add(o.id);
 }
 return stockUsed(w)<=STOCK_LIMIT&&reservedTool<=w.tool&&reservedCondition<=w.condition;
}
export function syncWorkshop(w,now,origin){
 if(now===null||now<=w.lastMinute)return 0;
 const delta=workClock(now)-workClock(w.lastMinute);w.lastMinute=now;
 if(w.paused||!w.worker||!w.queue.length||delta<=0)return 0;
 let remaining=delta,finished=0;
 while(remaining>0&&w.queue.length){
  const o=w.queue[0],worked=Math.min(remaining,o.remaining);o.remaining-=worked;remaining-=worked;
  if(o.remaining>0)break;
  const r=recipeById(o.recipe);
  addCraftOutput(w.stock,r,r.quantity*o.batches,o.quality,origin,origin+":pracownik:"+w.worker);
  w.tool-=o.toolWear;w.condition-=o.stationWear;w.wages+=o.wage;w.completed+=r.quantity*o.batches;w.queue.shift();finished++;
 }
 return finished;
}
export function syncEstateProduction(state){
 const now=nowOf(state);if(now===null)return 0;let done=0;
 for(const [id,r] of Object.entries(state.buildingEdits?.estatesV1||{}))if(r.owner==="gracz"&&r.building?.stage===3)
  for(const [pos,w] of Object.entries(r.building.workshops||{}))if(validWorkshop(w))done+=syncWorkshop(w,now,id+".warsztat."+pos);
 return done;
}
export function workshopPreview(state,w,id,batches,method,mode){
 const r=recipeById(id),spec=batchSpec(r,batches),m=METHODS[method];
 if(!spec||!recipesFor(w.kind).includes(r)||!own(METHODS,method)||!["personal","order"].includes(mode))return {ok:false,message:"Wybierz prawidłową recepturę, metodę i liczbę partii."};
 const worker=mode==="order"?WORKERS[w.worker]:null;if(mode==="order"&&!worker)return {ok:false,message:"Zatrudnij pracownika."};
 const skill=worker?worker.level:craftingRows(state.player).find(s=>s.id===r.skill).level;
 const minutes=Math.ceil(r.minutes*batches*m.time),wage=worker?Math.ceil(minutes*worker.rate/60):0,energy=r.energy*batches;
 const inputs={...spec.inputs},fuel=FACILITIES[w.kind].heated?Math.ceil(minutes/120):0;
 if(fuel)inputs.wood=(inputs.wood||0)+fuel;
 if(wage)inputs.coins=wage;
 const selected=craftMaterials(state,inputs),material=craftMaterials(state,spec.inputs);
 const toolWear=2*batches,stationWear=batches,tool=w.tool-w.queue.reduce((n,o)=>n+o.toolWear,0),condition=w.condition-w.queue.reduce((n,o)=>n+o.stationWear,0);
 const q=material.complete?craftQuality(skill,material.score,tool,condition,50,m.bonus):null;
 const space=mode==="order"?Math.max(Object.values(inputs).reduce((n,v)=>n+v,0),spec.quantity):spec.quantity;
 const msg=mode==="order"&&!worker?"Zatrudnij pracownika.":mode==="personal"&&w.queue.length?"Najpierw opróżnij kolejkę.":mode==="order"&&w.queue.length>=ORDER_LIMIT?"Kolejka jest pełna.":skill<r.minLevel?"Wymagany poziom profesji: "+r.minLevel+".":skill<m.level?"Metoda wymaga poziomu "+m.level+".":tool<toolWear||condition<stationWear?"Narzędzia lub stanowisko wymagają naprawy.":!selected.complete?"Brakuje surowców, opału lub monet.":stockUsed(w)+space>STOCK_LIMIT?"Za mało miejsca w magazynie warsztatu.":mode==="personal"&&normalizeVitals(state.player.vitals,state.player).energy<Math.max(10,energy)?"Za mało energii do pracy.":"";
 return {ok:!msg,message:msg,recipe:r,batches,method,minutes,wage,fuel,energy,skill,quantity:spec.quantity,toolWear,stationWear,quality:q,materials:selected.materials,rows:selected.rows};
}
export function workshopChange(state,b,id,op,args={}){
 const pos=args.pos,w=b.workshops?.[pos],now=nowOf(state),origin=id+".warsztat."+pos;
 check(now!==null,"Nieprawidłowy zegar.");check(int(pos,0,143),"Wybierz pole warsztatu.");
 if(op==="workshop_install"){
  check(!w&&own(FACILITIES,args.kind)&&Object.keys(b.workshops||{}).length<WORKSHOP_LIMIT,"Brak wolnego miejsca na stanowisko.");
  const facility=FACILITIES[args.kind],sim=makeSim(state);pull(sim.inventory,reserve(state,facility.cost));elapse(sim,facility.minutes);
  commit(state,sim);(b.workshops??={})[pos]={kind:args.kind,tool:100,condition:100,lastMinute:nowOf(state),paused:false,serial:0,wages:0,completed:0,worker:null,stock:[],queue:[]};return;
 }
 check(w&&validWorkshop(w),"Brak poprawnego stanowiska.");syncWorkshop(w,now,origin);
 if(op==="workshop_hire"){check(!w.worker&&own(WORKERS,args.grade),"Najpierw zakończ poprzednią umowę.");w.worker=args.grade;w.lastMinute=now;}
 else if(op==="workshop_dismiss"){check(w.worker&&!w.queue.length,"Zakończ zlecenia przed rozwiązaniem umowy.");w.worker=null;w.paused=false;}
 else if(op==="workshop_pause"){check(w.worker&&typeof args.paused==="boolean","Brak umowy.");w.paused=args.paused;}
 else if(op==="workshop_remove"){check(!w.worker&&!w.queue.length&&!w.stock.length&&args.confirm===true,"Opróżnij warsztat i zakończ umowę.");delete b.workshops[pos];}
 else if(op==="workshop_repair"){
  check(!w.queue.length&&(w.tool<100||w.condition<100),"Zakończ zlecenia; naprawa potrzebna tylko przy zużyciu.");
  const sim=makeSim(state);pull(sim.inventory,reserve(state,{plank:1,"iron-bar":1}));elapse(sim,30);commit(state,sim);w.tool=100;w.condition=100;w.lastMinute=nowOf(state);
 }else if(op==="workshop_personal"||op==="workshop_order"){
  const mode=op==="workshop_personal"?"personal":"order",p=workshopPreview(state,w,args.recipe,args.batches,args.method,mode);check(p.ok,p.message);
  const sim=makeSim(state),escrow=pull(sim.inventory,p.rows);
  if(mode==="personal"){
   elapse(sim,p.minutes);sim.player.vitals.energy=Math.max(0,sim.player.vitals.energy-p.energy);practiceCrafting(sim.player,p.recipe.skill,p.batches);
   addCraftOutput(w.stock,p.recipe,p.quantity,p.quality.quality,origin);w.tool-=p.toolWear;w.condition-=p.stationWear;w.completed+=p.quantity;w.lastMinute=nowOf(sim);commit(state,sim);
  }else{
   w.queue.push({id:++w.serial,recipe:p.recipe.id,batches:p.batches,method:p.method,minutes:p.minutes,remaining:p.minutes,wage:p.wage,toolWear:p.toolWear,stationWear:p.stationWear,score:p.quality.score,quality:p.quality.quality,escrow});
   commit(state,sim);
  }
 }else if(op==="workshop_cancel"){
  const i=w.queue.findIndex(o=>o.id===args.order),o=w.queue[i];check(o&&o.remaining===o.minutes,"Rozpoczęte zlecenie można wstrzymać, ale nie anulować.");
  addItems(w.stock,o.escrow);w.queue.splice(i,1);
 }else if(op==="workshop_take"){
  const row=w.stock.find(r=>r.uid===args.uid),n=args.quantity;check(row&&int(n,1,row.quantity),"Nieprawidłowa ilość towaru.");
  const inv=structuredClone(state.inventory);addItems(inv,Array.from({length:definition(row.itemId).stackable?1:n},()=>({...row,quantity:definition(row.itemId).stackable?n:1})));
  const p=state.player.heroProfile,str=conditionAttributes(p?effectiveAttributes(p.attributes,p.modifiers):{STR:10},state.player).STR;check(inventorySummary(inv,str).movable,"Za duży ciężar ekwipunku.");
  row.quantity-=n;w.stock=w.stock.filter(r=>r.quantity>0);state.inventory=inv;
 }else throw Error("Nieznana czynność warsztatu.");
 check(validWorkshop(w),"Nieprawidłowy wynik operacji warsztatu.");
}
