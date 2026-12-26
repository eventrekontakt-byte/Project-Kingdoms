// M06/M19: short piecework orders against existing NPC production recipes.
// No synthetic employer, input stock or monetary subsidy is created.
import {roster} from "../engine/brzezina-residents.js?v=1.1.0";
import {CITY_RESIDENTS} from "../engine/city-residents.js?v=1.0.0";
import {onDuty} from "../engine/npc-day.js?v=1.2.0";
import {terms} from "../engine/npc-social.js?v=1.1.0";
import {recipeById} from "./crafting-catalog.js?v=1.0.0";
import {craftQuality,materialScore,practiceCrafting} from "./brzezina-crafting.js?v=1.0.0";
import {professionRows,referenceWage,recordProfessionWork} from "./professions.js?v=1.0.0";
import {combatActive,advanceEncounterClock} from "./party-combat.js?v=1.8.30";
import {normalizeVitals,combatActionBlocked} from "./vitals.js?v=1.3.4";
import {addItems,definition,inventorySummary} from "./inventory.js?v=1.2.0";
import {takeStock,putStock} from "./market-goods.js?v=1.0.0";
import {developedAttributes,awardGeneralXP,perkBonus} from "./progression.js?v=1.0.0";
import {specializationBonus,craftingSpecialization,recordSpecializationPractice} from "./specializations.js?v=1.0.0";
export const EMPLOYMENT_KEY="career:work:v1",DAILY_WORK_MINUTES=180;
const employers=new Map([...roster,...CITY_RESIDENTS].filter(n=>n.shop).map(n=>[n.id,n]));
const townOf=id=>id.startsWith("city_001.")?"city_001":"brzezina_001";
const marketOf=(state,town)=>town==="city_001"?state.cityEconomy?.market:state.brzezina?.market;
const uint=(n,max)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
const clockValid=c=>Number.isSafeInteger(c?.day)&&c.day>0&&Number.isInteger(c.hour)&&c.hour>=0&&c.hour<24&&Number.isInteger(c.minute)&&c.minute>=0&&c.minute<60;
function specs(n){
 const work=n?.shop?.recipes||(n?.shop?.recipe?[n.shop.recipe]:[]);
 return work.filter(v=>v&&typeof v.id==="string").map(v=>({recipe:recipeById(v.id),max:v.max})).filter(v=>v.recipe&&Object.keys(v.recipe.inputs).length&&Number.isInteger(v.max)&&v.max>0&&v.max<=99);
}
export const EMPLOYERS=Object.freeze([...employers.values()].filter(n=>specs(n).length).map(n=>Object.freeze({id:n.id,name:n.name,town:townOf(n.id),recipes:Object.freeze(specs(n).map(v=>v.recipe.id))})));
export function employmentState(state){
 const raw=state?.objects?.[EMPLOYMENT_KEY],day=clockValid(state?.clock)?state.clock.day:0,valid=raw?.version===1;
 return {version:1,day,minutes:valid&&raw.day===day?uint(raw.minutes,DAILY_WORK_MINUTES):0,shifts:valid?uint(raw.shifts,1000000000):0,earnings:valid?uint(raw.earnings,1000000000):0};
}
function access(state,n,town,minutes){
 const p=state?.player,c=state?.clock;
 if(!p||!clockValid(c)||state.paused||state.worldMode||combatActive(state)||p.vitals?.hp<=0||combatActionBlocked(p.vitals,"light"))return "Nie można teraz pracować.";
 if(typeof p.map!=="string"||!(p.map===town||p.map.startsWith(town+"."))||p.map==="brzezina_001.poligon"||p.map!==n.map||(p.floor||0)!==(n.floor||0)||Math.abs(p.x-n.x)+Math.abs(p.y-n.y)!==1)return "Podejdź do pracodawcy w jego warsztacie.";
 if(!n.job||!n.working||n.waiting||n.sleeping||n.vitals?.hp===0||n.escaped||n.surrendered||!onDuty(n,c))return "Pracodawca nie jest teraz w warsztacie.";
 const end=c.hour*60+c.minute+minutes,offset=n.offset||0;
 // Do not skip the employer’s meal or the end of their shift.
 if(end>1050+offset||(c.hour*60+c.minute<720+offset&&end>720+offset))return "Nie zdążysz przed przerwą lub zamknięciem warsztatu.";
 if(!terms(n,c).rate)return "Pracodawca nie chce z tobą współpracować.";
 return "";
}
const token=(state,n,r,shop,wage,used,profession)=>JSON.stringify([n.id,r.id,state.clock.day,state.clock.hour,state.clock.minute,used,profession.competence,profession.certificate?.rank||0,wage,shop?.cash,shop?.stock?.[r.output],...Object.keys(r.inputs).map(k=>shop?.stock?.[k])]);
export function employmentOffers(state,n){
 const employer=employers.get(n?.id);if(!employer||!state?.player||!clockValid(state.clock))return [];
 const town=townOf(n.id),shop=marketOf(state,town)?.shops?.[n.id],ledger=employmentState(state),professions=professionRows(state),v=normalizeVitals(state.player.vitals,state.player);
 return specs(employer).map(({recipe:r,max})=>{
  const profession=professions.find(p=>p.group==="craft"&&p.skills[0].id===r.skill);if(!profession)return null;
  const min=r.minLevel,certificate=profession.formal&&min>=5?20:0;
  const needsStock=shop?.stock?.[r.output],missing=Object.entries(r.inputs).find(([k,q])=>!Number.isSafeInteger(shop?.stock?.[k])||shop.stock[k]<q);
  const factor=certificate?profession.recognizedFactor:profession.factor;
  const market=1+.5*Math.max(0,Math.min(1,1-(needsStock??max)/max)),conditions=r.fire?1.15:1,base=Math.max(1,r.minutes/30),wage=Math.max(1,Math.round(referenceWage(base,factor,market,conditions)));
  const reason=access(state,n,town,r.minutes)||(!shop||!Number.isSafeInteger(shop.cash)||shop.cash<0||!Number.isSafeInteger(needsStock)?"Brak aktywnego magazynu pracodawcy.":profession.competence<min?"Wymagane "+min+" kompetencji.":certificate&&(profession.certificate?.rank||0)<certificate?"Wymagane formalne kwalifikacje (Uczeń lub wyższe).":needsStock+r.quantity>max?"Magazyn ma już wystarczający zapas.":missing?"Brakuje materiału: "+definition(missing[0]).name+".":shop.cash<wage?"Pracodawca nie ma środków na wypłatę.":ledger.minutes+r.minutes>DAILY_WORK_MINUTES?"Wykorzystano limit pracy dorywczej (3 godziny dziennie).":v.energy<r.energy||v.satiety<5||v.hydration<5||v.rest<5?"Odpocznij i uzupełnij potrzeby.":"");
  return {id:r.id,label:definition(r.output).name,quantity:r.quantity,profession:profession.id,professionLabel:profession.label,minutes:r.minutes,energy:r.energy,wage,base,factor,market,conditions,inputs:r.inputs,available:!reason,reason,token:token(state,n,r,shop,wage,ledger.minutes,profession)};
 }).filter(Boolean);
}
export function completeEmployment(state,n,id,quoted){
 const fail=message=>({ok:false,message});
 const offer=employmentOffers(state,n).find(v=>v.id===id);
 if(!offer?.available)return fail(offer?.reason||"Brak takiego zlecenia.");
 if(typeof quoted!=="string"||offer.token!==quoted)return fail("Oferta zmieniła się. Sprawdź aktualne warunki.");
 const r=recipeById(id),town=townOf(n.id),market=marketOf(state,town),shop=market.shops[n.id],copy=structuredClone(shop);
 // Prepare the whole transaction on copies; no fee or ingredients are taken from the player.
 const sim={player:structuredClone(state.player),inventory:structuredClone(state.inventory||[]),equipment:structuredClone(state.equipment||{}),encounter:structuredClone(state.encounter),clock:structuredClone(state.clock),paused:state.paused};
 let mat=0,score=0;
 try{
  for(const [k,q] of Object.entries(r.inputs)){const goods=takeStock(copy,k,q);mat+=q;score+=goods.bulk*30+goods.lots.reduce((sum,row)=>sum+materialScore(row)*row.quantity,0);}
  const profession=professionRows(state).find(p=>p.id===offer.profession);
  const quality=craftQuality(profession.competence,score/mat,100,100,50,perkBonus(state.player,"craftQuality"),specializationBonus(state.player,craftingSpecialization(id))).quality;
  const origin=town+".employment."+n.id,owner=town+".market."+n.id,lots=[];
  const item={itemId:r.output,quantity:1,quality,condition:100,creator:"gracz",origin,owner,legal:"legal"};
  addItems(lots,definition(r.output).stackable?[{...item,quantity:r.quantity}]:Array.from({length:r.quantity},()=>({...item})));
  putStock(copy,r.output,{lots},owner);
  copy.cash-=offer.wage;addItems(sim.inventory,[{itemId:"coins",quantity:offer.wage}],{owner:"gracz",origin,legal:"legal"});
  if(!advanceEncounterClock(sim,r.minutes,"normal",r.minutes*60))return fail("Nie można przesunąć zegara.");
  const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
  after.energy=Math.max(0,Math.round((after.energy-r.energy)*100)/100);sim.player.vitals=after;
  const str=developedAttributes(sim.player).STR;if(!inventorySummary(sim.inventory,str).movable&&inventorySummary(sim.inventory,str).mass>inventorySummary(state.inventory,str).mass)return fail("Zwolnij miejsce na wypłatę.");
  practiceCrafting(sim.player,r.skill,1);recordSpecializationPractice(sim.player,craftingSpecialization(id),1);
 }catch{return fail("Nie można rozliczyć pracy. Sprawdź dostępne zapasy.");}
 const work=employmentState(state);work.minutes+=r.minutes;work.shifts=Math.min(1000000000,work.shifts+1);work.earnings=Math.min(1000000000,work.earnings+offer.wage);
 Object.assign(shop,copy);state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;state.player.craftingSkills=sim.player.craftingSkills;state.player.specializations=sim.player.specializations;if(state.encounter)state.encounter=sim.encounter;
 state.objects||={};state.objects[EMPLOYMENT_KEY]=work;const gained=recordProfessionWork(state,town,offer.profession);
 awardGeneralXP(state,"craft:"+id,5);
 market.log??=[];market.log.unshift("Dzień "+state.clock.day+" · Gracz pracował u "+n.name+" · "+offer.label+" ×"+r.quantity+" · wypłata "+offer.wage);market.log.length=Math.min(8,market.log.length);
 return {ok:true,wage:offer.wage,quantity:r.quantity,message:"Wykonano: "+offer.label+" ×"+r.quantity+". Pracodawca wypłacił "+offer.wage+" monet. Czas: "+r.minutes+" min."+(gained?" Reputacja zawodowa +1.":"")};
}
