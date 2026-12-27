import {awardCompanionXP} from "./party-progression.js?v=1.0.0";
import {partyCraftBonus} from "./party-support.js?v=1.0.0";
import {specializationBonus,recordSpecializationPractice,craftingSpecialization} from "./specializations.js?v=1.0.0";
import {awardGeneralXP,perkBonus} from "./progression.js?v=1.0.0";
// Universal player workshop. One recipe catalog and one validated batch transaction.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {definition,itemName,addItems,inventorySummary,itemText,normalizeWorkHistory} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {campaignMinute} from "./world-items.js?v=1.6.0";
import {skillThreshold} from "./combat-skills.js?v=1.0.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
import {fireAccess,fireMinutes} from "./brzezina-fire.js?v=1.0.0";
import {GUEST_ROOM} from "./brzezina-equipment.js?v=1.0.1";
import {RECIPES,CRAFT_SKILLS,METHODS,batchSpec,missingMaterial,recipeById} from "./crafting-catalog.js?v=1.0.0";
export {RECIPES,METHODS,CRAFT_SKILLS};
export function craftingRows(player){return Object.entries(CRAFT_SKILLS).map(([id,label])=>{const r=player?.craftingSkills?.[id],level=Number.isSafeInteger(r?.level)?Math.max(0,Math.min(100,r.level)):0,next=skillThreshold(level),xp=next&&Number.isSafeInteger(r?.xp)?Math.max(0,Math.min(next-1,r.xp)):0;return {id,label,level,xp,next};});}
export function normalizeCraftingSkills(player){return Object.fromEntries(craftingRows(player).map(({id,level,xp})=>[id,{level,xp}]));}
export function practiceCrafting(player,id,batches){const all=normalizeCraftingSkills(player),s=all[id];for(let i=0;i<batches&&s.level<100;i++){s.xp++;if(s.xp>=skillThreshold(s.level)){s.level++;s.xp=0;}}player.craftingSkills=all;}
const fail=message=>({ok:false,message});
export function craftingRecipes(o){
 if(typeof o?.id!=="string")return [];
 const owned=["gracz","publiczny"].includes(o.owner??o.ownerId);
 return RECIPES.filter(r=>r.type===o.type&&o.stations?.some(s=>s.action===r.station&&s.capacity>0)&&(o.id===r.pilot||owned));
}
export function craftAccess(state,o,r,minutes=r?.minutes){
 const p=state?.player;if(!p||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.stun||p.vitals?.statusEffects?.knockdown)return fail("Nie można teraz pracować.");
 const sc=mfsScene(p.map),actual=sc?.records.get(o?.id);
 if(!craftingRecipes(actual).includes(r)||sc.blocked(p.x,p.y)||!actual.stations.some(s=>s.action===r.station&&s.capacity>0&&s.approach?.x===p.x&&s.approach?.y===p.y))return fail("Podejdź do właściwego stanowiska.");
 if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&y>=0&&x<sc.width&&y<sc.height&&sc.objects.get(y*sc.width+x)?.id===actual.id;}))return fail("Stanowisko jest poza zasięgiem.");
 const owner=actual.owner??actual.ownerId,owned=["gracz","publiczny"].includes(owner),pilot=actual.id===r.pilot&&!owner;
 if(!owned&&!pilot)return fail("Brak prawa korzystania ze stanowiska.");
 if(r.fire){
  const fire=fireAccess(state,actual);if(!fire.ok)return fire;
  if(fire.guest&&state.objects?.[GUEST_ROOM.bed]?.lodgingUntil<campaignMinute(state.clock)+minutes)return fail("Nocleg wygaśnie przed zakończeniem pracy.");
  if(fireMinutes(state,actual.id)<minutes)return fail("Za mało żaru, rozpal piec lub dołóż opał.");
 }
 return {ok:true,fee:owned?0:r.fee,station:actual};
}
const usable=(state,row,id)=>row.itemId===id&&row.condition>0&&row.legal==="legal"&&Number.isSafeInteger(row.quantity)&&row.quantity>0&&!Object.values(state.equipment||{}).includes(row.uid);
const available=(state,id)=>(state.inventory||[]).filter(row=>usable(state,row,id)).reduce((n,r)=>n+r.quantity,0);
function plan(rows,count){let left=count;const result=[];for(const row of rows){if(!left)break;const qty=Math.min(left,row.quantity);result.push({row,qty});left-=qty;}return left?null:result;}
const qualityScores={poor:10,normal:30,good:50,excellent:70,masterwork:87.5,legendary:97.5};
export const materialScore=row=>(qualityScores[row.quality]??30)*Math.max(0,Math.min(100,row.condition??100))/100;
export function craftMaterials(state,inputs){
 const materials=Object.entries(inputs).map(([itemId,need])=>({itemId,need,have:available(state,itemId)}));
 const rows=materials.flatMap(v=>plan((state.inventory||[]).filter(row=>usable(state,row,v.itemId)),v.need)||[]);
 const count=Object.values(inputs).reduce((n,q)=>n+q,0);
 const score=count?rows.reduce((n,v)=>n+materialScore(v.row)*v.qty,0)/count:0;
 return {materials,rows,score,complete:materials.every(v=>v.have>=v.need)};
}
export function craftQuality(level,materials,tool=100,station=100,accuracy=50,bonus=0,specialization=0){const q=Math.min(100,Math.max(0,(.4*level+.25*materials+.15*tool+.1*station+.1*accuracy+bonus)*(1+Math.min(.25,Math.max(0,specialization)))));return {score:q,quality:q<20?"poor":q<40?"normal":q<60?"good":q<80?"excellent":"masterwork"};}
export function craftPreview(state,o,id,batches=1,method="standard"){
 const r=recipeById(id),spec=batchSpec(r,batches),m=METHODS[method];
 if(!spec||!Object.hasOwn(METHODS,method)||!craftingRecipes(o).includes(r))return fail("Nieznana receptura lub nieprawidłowa partia.");
 const minutes=Math.ceil(r.minutes*batches*m.time),energy=r.energy*batches,skill=craftingRows(state.player).find(s=>s.id===r.skill);
 const a=craftAccess(state,o,r,minutes),fee=(a.ok?a.fee:r.fee)*batches;
 const selected=craftMaterials(state,spec.inputs),{materials,rows:inputs,complete,score:materialQuality}=selected;
 const payment=plan((state.inventory||[]).filter(row=>usable(state,row,"coins")),fee);
 const support=a.ok?partyCraftBonus(state,r.skill):null;
 const quality=complete?craftQuality(skill.level,materialQuality,100,100,50,m.bonus+perkBonus(state.player,"craftQuality")+(support?.bonus||0),specializationBonus(state.player,craftingSpecialization(id))):null;
 const missing=missingMaterial(spec.inputs,k=>available(state,k)),now=campaignMinute(state.clock);
 let message=!a.ok?a.message:skill.level<r.minLevel?"Wymagany poziom "+r.minLevel+": "+skill.label+".":skill.level<m.level?"Metoda wymaga poziomu "+m.level+".":missing?"Brakuje surowca: "+definition(missing[0]).name+".":!payment?"Brakuje monet na użycie stanowiska.":normalizeVitals(state.player.vitals,state.player).energy<Math.max(10,energy)?"Za mało energii do pracy.":now===null||!Number.isSafeInteger(now+minutes)?"Nieprawidłowy zegar kampanii.":"";
 return {ok:!message,message,recipe:r,batches,method,minutes,energy,fee,skill,materials,quantity:spec.quantity,quality,support,inputs,payment,availableCoins:available(state,"coins")};
}
export function craftingNotice(state,o){return craftingRecipes(o).length?"Stanowisko rzemieślnicze · "+craftingRecipes(o).length+" receptur.":"";}
export function craftActions(state,o){return craftingRecipes(o).map(r=>({id:"craft_"+r.id,label:r.label}));}
export function addCraftOutput(inv,r,quantity,quality,origin,creator="gracz"){
 const item={itemId:r.output,quantity:1,quality,creator},meta={owner:"gracz",origin,legal:"legal"};
 if(definition(r.output).stackable)addItems(inv,[{...item,quantity}],meta);
 else addItems(inv,Array.from({length:quantity},()=>({...item})),meta);
}
// Plan on copies, including elapsed needs/status effects. Invalid/critical
// requests never consume materials, money or time. Fees go to the local market.
export function craftBatch(state,o,id,batches=1,method="standard",str=10){
 const preview=craftPreview(state,o,id,batches,method);if(!preview.ok)return fail(preview.message);
 const {recipe:r,minutes,energy,fee,quantity,quality}=preview;
 const sim={player:structuredClone(state.player),clock:structuredClone(state.clock),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),encounter:structuredClone(state.encounter),paused:state.paused};
 const consume=(rows)=>{for(const {row,qty} of rows){const copy=sim.inventory.find(v=>v.uid===row.uid);copy.quantity-=qty;}};
 consume(preview.inputs);consume(preview.payment);
 const paid=preview.payment.map(({row,qty})=>({...row,quantity:qty,owner:"brzezina.workshop.service",origin:o.id,legal:"legal"}));
 sim.inventory=sim.inventory.filter(row=>row.quantity>0);
 addCraftOutput(sim.inventory,r,quantity,quality.quality,o.id);
 if(!advanceEncounterClock(sim,minutes,"normal",minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
 after.energy=Math.max(0,after.energy-energy);sim.player.vitals=after;
 const burden=inventorySummary(sim.inventory,str),before=inventorySummary(state.inventory,str);
 if(!burden.movable&&burden.mass>=before.mass)return fail("Za duży ciężar produktów. Zwolnij miejsce w plecaku.");
 practiceCrafting(sim.player,r.skill,batches);recordSpecializationPractice(sim.player,craftingSpecialization(id),batches);
 state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;state.player.craftingSkills=sim.player.craftingSkills;state.player.specializations=sim.player.specializations;
 if(state.encounter)state.encounter=sim.encounter;
 if(preview.support)awardCompanionXP(state,state.encounter?.actors?.[preview.support.actorId],"craft-support",Math.min(40,8*batches));
 if(fee){
  const market=o.id===r.pilot?state.brzezina?.market:null,account=market?.shops?.[r.vendor]||market?.people?.[r.vendor];
  if(account&&Number.isSafeInteger(account.cash)&&account.cash>=0)account.cash+=fee;
  else{state.objects||={};const rec=state.objects[o.id]||={};rec.craftReceipts||=[];addItems(rec.craftReceipts,paid);}
 }
 awardGeneralXP(state,"craft:"+id,5,{count:batches});
 return {ok:true,message:"Wytworzono: "+definition(r.output).name+" ×"+quantity+". Czas: "+minutes+" min.",quantity,quality:quality.quality};
}
export function useCraft(state,o,action){return craftBatch(state,o,action.slice(6)).message;}

// M07: restoration of the very same physical item, not crafting a replacement.
// The station/permission/approach checks are shared with regular production.
const repairProfiles=Object.freeze({
 ...Object.fromEntries(["sword","greatsword","mace","warhammer","dagger","axe","greataxe","spear","halberd","crossbow","pickaxe","builder_kit","iron-helmet","chainmail","iron-bracers","iron-greaves","iron-ring","amber-ring","garnet-medallion"].map(id=>[id,{recipe:"dagger",material:"iron-bar"}])),
 ...Object.fromEntries(["shield","shortbow","longbow","fishing-rod","wood-pendant"].map(id=>[id,{recipe:"bowl",material:"plank"}])),
 clothes:{recipe:"clothes",material:"nature.gather_wild_flax"},
 gambeson:{recipe:"clothes",material:"nature.gather_wild_flax"},
 "linen-trousers":{recipe:"clothes",material:"nature.gather_wild_flax"},
 "leather-vest":{recipe:"clothes",material:"fauna.roe-hide"},
 "leather-boots":{recipe:"clothes",material:"fauna.roe-hide"},
 "leather-gloves":{recipe:"clothes",material:"fauna.rabbit-hide"},
 ...Object.fromEntries(["linen-hood","travel-cloak","linen-tunic"].map(id=>[id,{recipe:"clothes",material:"linen-cloth"}])),
 ...Object.fromEntries(["leather-cap","leather-belt"].map(id=>[id,{recipe:"clothes",material:"tanned-leather"}]))
});
export function repairCandidates(state,o){
 const recipes=craftingRecipes(o);
 return (state.inventory||[]).filter(row=>Object.hasOwn(repairProfiles,row.itemId)&&row.quantity===1&&Number.isFinite(row.condition)&&row.condition>=0&&row.condition<100&&recipes.includes(recipeById(repairProfiles[row.itemId].recipe)));
}
export function repairPreview(state,o,uid){
 const row=repairCandidates(state,o).find(v=>v.uid===uid);
 if(!row)return fail("Brak uszkodzonego przedmiotu dla tego stanowiska.");
 const profile=repairProfiles[row.itemId],r=recipeById(profile.recipe),units=Math.ceil((100-row.condition)/25),minutes=units*10,energy=units*2;
 const a=craftAccess(state,o,r,minutes),fee=a.ok?a.fee*units:r.fee*units;
 const materials=craftMaterials(state,{[profile.material]:units}),payment=plan((state.inventory||[]).filter(v=>usable(state,v,"coins")),fee),now=campaignMinute(state.clock);
 const message=!a.ok?a.message:row.legal!=="legal"?"Nie można naprawić nielegalnego przedmiotu.":!materials.complete?"Brakuje materiałów.":!payment?"Brakuje monet.":normalizeVitals(state.player.vitals,state.player).energy<Math.max(10,energy)?"Za mało energii do pracy.":now===null||!Number.isSafeInteger(now+minutes)?"Nieprawidłowy zegar kampanii.":"";
 return {ok:!message,message,row,recipe:r,materials:materials.materials,inputs:materials.rows,payment,minutes,energy,fee};
}
export function repairItem(state,o,uid){
 const p=repairPreview(state,o,uid);if(!p.ok)return fail(p.message);
 const sim={player:structuredClone(state.player),clock:structuredClone(state.clock),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),encounter:structuredClone(state.encounter),paused:state.paused};
 for(const {row,qty} of [...p.inputs,...p.payment])sim.inventory.find(v=>v.uid===row.uid).quantity-=qty;
 sim.inventory=sim.inventory.filter(v=>v.quantity>0);
 const target=sim.inventory.find(v=>v.uid===uid);target.condition=100;
 if(!advanceEncounterClock(sim,p.minutes,"normal",p.minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
 after.energy=Math.max(0,after.energy-p.energy);sim.player.vitals=after;
 practiceCrafting(sim.player,p.recipe.skill,1);
 state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;state.player.craftingSkills=sim.player.craftingSkills;
 if(state.encounter)state.encounter=sim.encounter;
 if(p.fee){
  const market=o.id===p.recipe.pilot?state.brzezina?.market:null,account=market?.shops?.[p.recipe.vendor]||market?.people?.[p.recipe.vendor];
  if(account&&Number.isSafeInteger(account.cash)&&account.cash>=0)account.cash+=p.fee;
  else{state.objects||={};const rec=state.objects[o.id]||={};rec.craftReceipts||=[];addItems(rec.craftReceipts,p.payment.map(({row,qty})=>({...row,quantity:qty,owner:"brzezina.workshop.service",origin:o.id,legal:"legal"})));}
 }
 return {ok:true,message:"Naprawiono: "+itemName(target)+" · 100% · "+p.minutes+" min.",uid,recipe:p.recipe.id};
}

// M07/M17: recover a conservative subset of a real recipe's inputs.
// Never clone the original object, refund all ingredients or award repeatable XP.
const salvageRecipe=id=>RECIPES.find(r=>r.output===id&&r.quantity===1&&Object.keys(r.inputs).length&&["weapon","armor","clothing","tools","jewelry"].includes(definition(id)?.category)&&!definition(id)?.stackable);
export function salvageCandidates(state,o){
 const recipes=craftingRecipes(o);
 return (state.inventory||[]).filter(row=>row.quantity===1&&Number.isFinite(row.condition)&&row.condition>=0&&row.condition<=100&&row.rarity!=="unique"&&!Object.values(state.equipment||{}).includes(row.uid)&&recipes.includes(salvageRecipe(row.itemId)));
}
export function salvageYield(recipe,condition){
 if(!recipe||!Number.isFinite(condition)||condition<0||condition>100)return [];
 const inputs=Object.entries(recipe.inputs).sort((a,b)=>b[1]-a[1]||definition(b[0]).baseValue-definition(a[0]).baseValue||a[0].localeCompare(b[0]));
 let left=Math.floor(inputs.reduce((n,[,qty])=>n+qty,0)*(.25+.25*condition/100)),mass=definition(recipe.output)?.weightKg??0;const result=[];
 // Recover the highest-quantity component first; never return a full recipe.
 for(const [itemId,qty] of inputs){const unit=definition(itemId)?.weightKg;if(!Number.isFinite(unit)||unit<=0)continue;const quantity=Math.min(qty,left,Math.max(0,Math.floor((mass+1e-9)/unit)));if(quantity>0)result.push({itemId,quantity});left-=quantity;mass-=quantity*unit;if(!left)break;}
 return result;
}
export function salvagePreview(state,o,uid){
 const row=salvageCandidates(state,o).find(v=>v.uid===uid);
 if(!row)return fail("Zdejmij przedmiot albo wybierz sprzęt z recepturą na tym stanowisku. Unikaty są chronione.");
 const r=salvageRecipe(row.itemId),recover=salvageYield(r,row.condition),minutes=15,energy=4,a=craftAccess(state,o,r,minutes),fee=Math.ceil((a.ok?a.fee:r.fee)/2);
 const payment=plan((state.inventory||[]).filter(v=>usable(state,v,"coins")),fee),now=campaignMinute(state.clock);
 const message=!a.ok?a.message:row.legal!=="legal"?"Nie można rozmontować nielegalnego przedmiotu.":!recover.length?"Stan i receptura nie pozwalają odzyskać pełnej jednostki surowca.":!payment?"Brakuje monet.":normalizeVitals(state.player.vitals,state.player).energy<Math.max(10,energy)?"Za mało energii do pracy.":now===null||!Number.isSafeInteger(now+minutes)?"Nieprawidłowy zegar kampanii.":"";
 return {ok:!message,message,row,recipe:r,recover,minutes,energy,fee,payment,quality:row.quality==="poor"||row.condition<40?"poor":"normal"};
}
export function salvageItem(state,o,uid){
 const p=salvagePreview(state,o,uid);if(!p.ok)return fail(p.message);
 const sim={player:structuredClone(state.player),clock:structuredClone(state.clock),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),encounter:structuredClone(state.encounter),paused:state.paused};
 for(const {row,qty} of p.payment)sim.inventory.find(v=>v.uid===row.uid).quantity-=qty;
 sim.inventory=sim.inventory.filter(v=>v.uid!==uid&&v.quantity>0);
 addItems(sim.inventory,p.recover.map(row=>({...row,quality:p.quality})),{owner:"gracz",origin:"salvage:"+o.id+":"+p.row.itemId,legal:"legal"});
 if(!advanceEncounterClock(sim,p.minutes,"normal",p.minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
 after.energy=Math.max(0,after.energy-p.energy);sim.player.vitals=after;
 state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;
 if(state.encounter)state.encounter=sim.encounter;
 if(p.fee){
  const market=o.id===p.recipe.pilot?state.brzezina?.market:null,account=market?.shops?.[p.recipe.vendor]||market?.people?.[p.recipe.vendor];
  if(account&&Number.isSafeInteger(account.cash)&&account.cash>=0)account.cash+=p.fee;
  else{state.objects||={};const rec=state.objects[o.id]||={};rec.craftReceipts||=[];addItems(rec.craftReceipts,p.payment.map(({row,qty})=>({...row,quantity:qty,owner:"brzezina.workshop.service",origin:o.id,legal:"legal"})));}
 }
 return {ok:true,message:"Rozmontowano: "+itemName(p.row)+" · odzysk: "+p.recover.map(r=>definition(r.itemId).name+" ×"+r.quantity).join(", ")+".",recipe:p.recipe.id,recover:p.recover};
}

// Improve the existing physical item, never replace it. Legendary quality is not a workshop upgrade.
const improvementGrades=["poor","normal","good","excellent","masterwork"];
export function improvementCandidates(state,o){
 const recipes=craftingRecipes(o);
 return (state.inventory||[]).filter(row=>Object.hasOwn(repairProfiles,row.itemId)&&row.quantity===1&&!Object.values(state.equipment||{}).includes(row.uid)&&row.rarity!=="unique"&&recipes.includes(recipeById(repairProfiles[row.itemId].recipe))&&["weapon","armor","clothing","tools","jewelry"].includes(definition(row.itemId)?.category));
}
export function improvementPreview(state,o,uid,kind="upgrade",name="",engraving=""){
 const row=improvementCandidates(state,o).find(v=>v.uid===uid);
 if(!row||!["upgrade","personalize"].includes(kind))return fail("Wybierz zdjęty przedmiot odpowiedni dla stanowiska. Unikaty są chronione.");
 const profile=repairProfiles[row.itemId],r=recipeById(profile.recipe),idx=improvementGrades.indexOf(row.quality),upgrade=kind==="upgrade",next=upgrade?(idx>=0?improvementGrades[idx+1]:undefined):row.quality;
 const level=upgrade?[0,20,45,75][idx]:0,units=upgrade?idx+2:1,minutes=upgrade?20+idx*10:10,energy=upgrade?4+idx*2:2;
 const cleanName=itemText(name),cleanEngraving=itemText(engraving,64),a=craftAccess(state,o,r,minutes),fee=(a.ok?a.fee:r.fee)*(upgrade?units:1);
 const mats=craftMaterials(state,{[profile.material]:Math.max(1,units)}),payment=plan((state.inventory||[]).filter(v=>usable(state,v,"coins")),fee),now=campaignMinute(state.clock),skill=craftingRows(state.player).find(s=>s.id===r.skill);
 const textOK=typeof name==="string"&&typeof engraving==="string"&&cleanName===name.trim()&&cleanEngraving===engraving.trim();
 const message=row.legal!=="legal"?"Nielegalny przedmiot.":!Number.isFinite(row.condition)||row.condition<90?"Najpierw napraw przedmiot do co najmniej 90%.":upgrade&&(idx<0||!next)?"Osiągnięto najwyższą jakość dostępną w warsztacie.":!upgrade&&!textOK?"Nazwa maks. 40 znaków, napis maks. 64; bez znaków sterujących.":!upgrade&&cleanName===(row.customName||"")&&cleanEngraving===(row.engraving||"")?"Wprowadź zmianę nazwy lub napisu.":!a.ok?a.message:skill.level<level?"Wymagany poziom "+level+": "+skill.label+".":!mats.complete?"Brakuje materiałów.":!payment?"Brakuje monet.":normalizeVitals(state.player.vitals,state.player).energy<Math.max(10,energy)?"Za mało energii do pracy.":now===null||!Number.isSafeInteger(now+minutes)?"Nieprawidłowy zegar kampanii.":"";
 return {ok:!message,message,row,recipe:r,kind,next,level,skill,materials:mats.materials,inputs:mats.rows,payment,minutes,energy,fee,name:cleanName,engraving:cleanEngraving,now};
}
export function improveItem(state,o,uid,kind="upgrade",name="",engraving=""){
 const p=improvementPreview(state,o,uid,kind,name,engraving);if(!p.ok)return fail(p.message);
 const sim={player:structuredClone(state.player),clock:structuredClone(state.clock),inventory:structuredClone(state.inventory),equipment:structuredClone(state.equipment||{}),encounter:structuredClone(state.encounter),paused:state.paused};
 for(const {row,qty} of [...p.inputs,...p.payment])sim.inventory.find(v=>v.uid===row.uid).quantity-=qty;
 sim.inventory=sim.inventory.filter(v=>v.quantity>0);
 const target=sim.inventory.find(v=>v.uid===uid),event={kind,minute:p.now,station:o.id};
 if(kind==="upgrade"){event.from=target.quality;event.to=p.next;target.quality=p.next;}
 else{if(p.name)target.customName=p.name;else delete target.customName;if(p.engraving)target.engraving=p.engraving;else delete target.engraving;event.name=p.name;event.engraving=p.engraving;}
 target.workHistory=normalizeWorkHistory([...(target.workHistory||[]),event]);
 if(!advanceEncounterClock(sim,p.minutes,"normal",p.minutes*60))return fail("Nie można przesunąć zegara.");
 const after=normalizeVitals(sim.player.vitals,sim.player);if(after.hp<=0)return fail("Praca byłaby przerwana przez krytyczny stan zdrowia.");
 after.energy=Math.max(0,after.energy-p.energy);sim.player.vitals=after;
 if(kind==="upgrade")practiceCrafting(sim.player,p.recipe.skill,1);
 state.inventory.splice(0,state.inventory.length,...sim.inventory);Object.assign(state.clock,sim.clock);state.player.vitals=sim.player.vitals;if(kind==="upgrade")state.player.craftingSkills=sim.player.craftingSkills;
 if(state.encounter)state.encounter=sim.encounter;
 if(p.fee){
  const market=o.id===p.recipe.pilot?state.brzezina?.market:null,account=market?.shops?.[p.recipe.vendor]||market?.people?.[p.recipe.vendor];
  if(account&&Number.isSafeInteger(account.cash)&&account.cash>=0)account.cash+=p.fee;
  else{state.objects||={};const rec=state.objects[o.id]||={};rec.craftReceipts||=[];addItems(rec.craftReceipts,p.payment.map(({row,qty})=>({...row,quantity:qty,owner:"brzezina.workshop.service",origin:o.id,legal:"legal"})));}
 }
 return {ok:true,message:(kind==="upgrade"?"Ulepszono: ":"Spersonalizowano: ")+itemName(target)+".",recipe:p.recipe.id,uid};
}
