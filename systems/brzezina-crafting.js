// R3D pilot: standard atomic batches at authored integrated tools, M17.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {definition,addItems} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute} from "./world-items.js?v=1.6.0";
import {skillThreshold} from "./combat-skills.js?v=1.0.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
import {fireAccess,fireMinutes,INN_FIRE} from "./brzezina-fire.js?v=1.0.0";
import {GUEST_ROOM} from "./brzezina-equipment.js?v=1.0.1";
const skills=Object.freeze({carpentry:"Stolarstwo",milling:"Młynarstwo",cooking:"Gotowanie"});
export function craftingRows(player){return Object.entries(skills).map(([id,label])=>{const r=player?.craftingSkills?.[id],level=Number.isSafeInteger(r?.level)?Math.max(0,Math.min(100,r.level)):0,next=skillThreshold(level),xp=next&&Number.isSafeInteger(r?.xp)?Math.max(0,Math.min(next-1,r.xp)):0;return {id,label,level,xp,next};});}
export function normalizeCraftingSkills(player){return Object.fromEntries(craftingRows(player).map(({id,level,xp})=>[id,{level,xp}]));}
function practice(player,id){const all=normalizeCraftingSkills(player),s=all[id];if(s.level<100){s.xp++;if(s.xp>=skillThreshold(s.level)){s.level++;s.xp=0;}}player.craftingSkills=all;}
export const RECIPES=Object.freeze([
 Object.freeze({id:"plank",type:"saw_bench",station:"saw",pilot:"brzezina_001.b004.f0.o1",input:"wood",count:2,output:"plank",minutes:30,fee:1,energy:5,skill:"carpentry",label:"Przetnij 2 drewna → 1 deska (30 min)"}),
 Object.freeze({id:"flour",type:"hand_quern",station:"mill",pilot:"brzezina_001.b002.f0.o3",input:"grain",count:1,output:"flour",minutes:20,fee:1,energy:3,skill:"milling",label:"Zmiel 1 ziarno → 1 mąka (20 min)"}),
 Object.freeze({id:"fish",type:"stove",station:"cook",pilot:INN_FIRE.id,input:"river-fish",count:1,output:"cooked-fish",minutes:15,fee:0,energy:2,skill:"cooking",label:"Przygotuj 1 rybę (15 min)"})
]);
const fail=message=>({ok:false,message});
const recipesFor=o=>typeof o?.id==="string"&&o.id.startsWith("brzezina_001.")?RECIPES.filter(r=>r.type===o.type&&o.stations?.some(s=>s.action===r.station&&s.capacity>0)):[];
export function craftAccess(state,o,r){
 const p=state?.player;if(!p||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz pracować.");
 const sc=mfsScene(p.map),actual=sc?.records.get(o?.id);
 if(!recipesFor(actual).includes(r)||sc.blocked(p.x,p.y)||!actual.stations.some(s=>s.action===r.station&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y))return fail("Podejdź do właściwego stanowiska.");
 if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<sc.width&&y<sc.height&&sc.objects.get(y*sc.width+x)?.id===actual.id;}))return fail("Stanowisko jest poza zasięgiem.");
 const owner=actual.owner??actual.ownerId,owned=["gracz","publiczny"].includes(owner),pilot=actual.id===r.pilot&&!owner;
 if(!owned&&!pilot)return fail("Brak prawa korzystania ze stanowiska.");
 if(r.id==="fish"){
  const fire=fireAccess(state,actual);if(!fire.ok)return fire;
  if(fire.guest&&state.objects?.[GUEST_ROOM.bed]?.lodgingUntil<campaignMinute(state.clock)+r.minutes)return fail("Nocleg wygaśnie przed zakończeniem pracy.");
 }
 return {ok:true,fee:owned?0:r.fee};
}
export function craftingNotice(state,o){const rr=recipesFor(o);if(!rr.length)return "";return rr.map(r=>{const a=craftAccess(state,o,r);return a.ok?"Receptura: "+r.label+(a.fee?" · opłata "+a.fee+" moneta":"")+(r.id==="fish"?" · wymagany ogień":"")+".":a.message;}).join(" ");}
export function craftActions(state,o){return recipesFor(o).flatMap(r=>{const a=craftAccess(state,o,r);return a.ok?[{id:"craft_"+r.id,label:r.label+(a.fee?" — "+a.fee+" moneta":"")}]:[];});}
const usable=(state,row,id)=>row.itemId===id&&row.condition>0&&row.legal==="legal"&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state.equipment||{}).includes(row.uid);
function plan(rows,count){let left=count;const result=[];for(const row of rows){if(!left)break;const qty=Math.min(left,row.quantity);result.push({row,qty});left-=qty;}return left?null:result;}
const qualityScores={poor:10,normal:30,good:50,excellent:70,masterwork:87.5,legendary:97.5};
export function craftQuality(level,materials,tool=100,station=100,accuracy=50){const q=Math.min(100,Math.max(0,.4*level+.25*materials+.15*tool+.1*station+.1*accuracy));return {score:q,quality:q<20?"poor":q<40?"normal":q<60?"good":q<80?"excellent":"masterwork"};}
export function useCraft(state,o,action){
 const r=recipesFor(o).find(v=>"craft_"+v.id===action);if(!r)return "Nieznana receptura.";
 const a=craftAccess(state,o,r);if(!a.ok)return a.message;
 const now=campaignMinute(state.clock);if(now===null||!Number.isSafeInteger(now+r.minutes))return "Nieprawidłowy zegar kampanii.";
 if(r.id==="fish"&&fireMinutes(state,o.id)<r.minutes)return "Za mało żaru, rozpal piec lub dołóż opał.";
 const input=plan(state.inventory.filter(row=>usable(state,row,r.input)),r.count);if(!input)return "Potrzebujesz "+r.count+" × "+definition(r.input).name+".";
 const payment=plan(state.inventory.filter(row=>usable(state,row,"coins")),a.fee);if(!payment)return "Brakuje "+a.fee+" monety na użycie stanowiska.";
 if(normalizeVitals(state.player.vitals,state.player).energy<10)return "Za mało energii do pracy.";
 const materialQuality=input.reduce((n,v)=>n+(qualityScores[v.row.quality]??30)*v.qty,0)/r.count;
 const level=normalizeCraftingSkills(state.player)[r.skill].level,quality=craftQuality(level,materialQuality).quality;
 if(!advanceEncounterClock(state,r.minutes,"normal",r.minutes*60))return "Nie można przesunąć zegara.";
 const after=normalizeVitals(state.player.vitals,state.player);if(after.hp<=0)return "Praca przerwana: stan krytyczny.";
 after.energy=Math.max(0,after.energy-r.energy);state.player.vitals=after;
 for(const {row,qty} of input)row.quantity-=qty;
 if(payment.length){state.objects||={};const rec=state.objects[o.id]||={};rec.craftReceipts||=[];for(const {row,qty} of payment){addItems(rec.craftReceipts,[{...row,quantity:qty,owner:"brzezina.workshop.service",origin:o.id,legal:"legal"}]);row.quantity-=qty;}}
 state.inventory=state.inventory.filter(row=>row.quantity>0);
 addItems(state.inventory,[{itemId:r.output,quantity:1,quality,creator:"gracz"}],{owner:"gracz",origin:o.id,legal:"legal"});
 practice(state.player,r.skill);
 return "Wytworzono: "+definition(r.output).name+" ×1. Czas: "+r.minutes+" min.";
}
