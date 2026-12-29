import {bookStudy} from "../systems/book-study.js?v=1.0.0";
import {createItemDrag} from "./item-drag.js?v=1.0.0";
import {reconcileItemSlots,itemSlotCount,moveItemSlot} from "./item-layout.js?v=1.0.0";
import {itemIcon} from "./item-art.js?v=1.0.0";
import {WEAPON_PROFILES} from "../systems/combat-rules.js?v=1.0.4";
import {RANGED_PROFILES} from "../systems/ranged-combat.js?v=1.0.1";
import {JASON,companionInventoryView,transferCompanionItem,equipCompanionItem,unequipCompanionItem,consumeForCompanion} from "../systems/party-combat.js?v=1.8.26";
import {CATEGORIES,SLOTS,QUALITY_LABELS,RARITY_LABELS,QUALITY,DEV_KIT} from "../assets/catalogs/items/item-catalog.js?v=1.3.7";
import {definition,itemName,inventorySummary,conditionMultiplier,equipItem,unequip,addItems,itemUnitMass,waterPortions,equipmentArmor} from "../systems/inventory.js?v=1.2.0";
import {VITAL_LABELS,vitalLimits,normalizeVitals,consumableEffects,consumeItem,nearFreshWater,fillFlask,drinkAtStream,conditionEffects,conditionSummary} from "../systems/vitals.js?v=1.3.3";
export function setupInventory({getState,attributes,canOpen,isDev,onOpen,onClose,onChange,onConsume=()=>{},onStudy=()=>({ok:false,message:"Niedostępne."}),onDrop=()=>({ok:false,message:"Niedostępne."}),drawHero=async()=>false,drawCompanion=async()=>false}){
 const $=id=>document.getElementById(id),panel=$("inventoryPanel"),list=$("inventoryList"),detail=$("inventoryDetail"),slots=$("inventorySlots"),filter=$("inventoryCategory"),sort=$("inventorySort"),search=$("inventorySearch");
 let memberId=JASON;
 const layoutKey=()=>source==="companion"&&memberId!==JASON?memberId:source;
 let selected=null,previewRevision=0,mode="player",source="player",expanded=false;
 const companion=()=>mode==="companion"?companionInventoryView(getState(),memberId):null;
 function view(){const root=getState(),v=companion();return source==="companion"&&v?{player:v.player,inventory:v.inventory,equipment:v.equipment}:root;}
 const viewAttrs=()=>source==="companion"?(companion()?.attributes||{}):attributes();
 function equip(s,uid,slot,a){if(source!=="companion")return equipItem(s.inventory,s.equipment,uid,slot,a);const r=equipCompanionItem(getState(),memberId,uid,slot);return {...r,uid:s.equipment[slot],reason:r.message};}
 function remove(s,slot){return source==="companion"?unequipCompanionItem(getState(),memberId,slot):unequip(s.equipment,slot);}
 function changed(){const updated=onChange();if(updated||mode==="companion")preview();}
 const left=["head","body","hands","legs","feet","mainHand"],right=["neck","back","belt","ring1","ring2","offHand"];
 const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=fn;return b;};
 const glyphs={head:"GŁ",neck:"SZ",body:"TU",hands:"DŁ",legs:"NO",feet:"ST",back:"PL",belt:"PA",mainHand:"I",offHand:"II",ring1:"P1",ring2:"P2"};
 function icon(row){const def=definition(row?.itemId);const src=itemIcon(def);if(src){const img=make("img");img.src=src;img.alt="";img.loading="lazy";img.draggable=false;return img;}return make("span",row?itemName(row).split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase():"—");}
 async function preview(){const rev=++previewRevision,c=$("inventoryHero");c.dataset.ready="false";$("inventoryHeroStatus").textContent="Podgląd postaci…";try{const ok=await (source==="companion"?drawCompanion:drawHero)(c,()=>rev===previewRevision&&panel.open,memberId);if(rev===previewRevision&&panel.open){c.dataset.ready=String(Boolean(ok));$("inventoryHeroStatus").textContent=ok?"Sylwetka CTL":"Podgląd niedostępny";}}catch{if(rev===previewRevision&&panel.open)$("inventoryHeroStatus").textContent="Podgląd niedostępny";}}
 filter.replaceChildren(new Option("Wszystkie kategorie","all"),...Object.entries(CATEGORIES).map(([id,label])=>new Option(label,id)));
 function render(){
  const s=view(),a=viewAttrs(),summary=inventorySummary(s.inventory,a.STR),eq=s.equipment;
  $("inventoryHeroName").textContent=source==="companion"?companion()?.name:s.player.hero?.name||"Bohater";$("inventoryTitle").textContent=mode==="companion"?"Ekwipunek drużyny — "+companion()?.name:"Ekwipunek";$("inventoryOwnerTabs").hidden=mode!=="companion";$("inventoryOwnerPlayer").setAttribute("aria-pressed",String(source==="player"));$("inventoryOwnerJason").textContent=companion()?.name||"Towarzysz";$("inventoryOwnerJason").setAttribute("aria-pressed",String(source==="companion"));
  $("inventoryAttributes").replaceChildren(...["STR","DEX","END","INT","WIL","CHA"].filter(k=>Number.isFinite(a[k])).map(k=>{const el=make("div");el.append(make("span",k),make("strong",String(a[k])));return el;}));
  const limits=vitalLimits(s.player),vitals=normalizeVitals(s.player.vitals,s.player),condition=conditionEffects(s.player);
  $("inventoryVitals").replaceChildren(...Object.entries(VITAL_LABELS).map(([k,label])=>{const el=make("div");el.dataset.stat=k;el.dataset.level=k==="hp"?condition.health:condition.needs[k]||"normal";el.append(make("span",label),document.createTextNode(" "),make("strong",Math.ceil(vitals[k])+" / "+limits[k]));return el;}));
  const effect=$("inventoryCondition");effect.dataset.health=condition.health;effect.dataset.needs=condition.level;effect.dataset.physical=String(Math.round(condition.physical*100));effect.dataset.regeneration=String(Math.round(condition.energy*100));
  const summaryText=conditionSummary(s.player);effect.textContent=(summaryText||"Brak kar zdrowia i potrzeb")+" · Sprawność "+effect.dataset.physical+"% · Regeneracja "+effect.dataset.regeneration+"% · Pancerz "+equipmentArmor(s.inventory,eq).toFixed(1);
  if(source==="player"&&nearFreshWater(s.player))$("inventoryVitals").append(button(s.player.map==="prologue_001"?"Napij się z potoku":"Napij się z rzeki",()=>{const r=drinkAtStream(s);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));
  $("inventoryCount").textContent=s.inventory.length+" pozycji";
  $("inventoryLoad").textContent=summary.mass.toFixed(2)+" / "+Number(summary.capacity.toFixed(2))+" kg · "+Math.round(summary.ratio*100)+"%"+(summary.unknown?" · "+summary.unknown+" bez danych masy":"");
  $("inventoryBurden").textContent=(summary.speed===0?"Przeciążenie — brak ruchu":summary.speed===1?"Brak kar obciążenia":"Próg M07: prędkość "+Math.round(summary.speed*100)+"%")+"";
  $("inventoryMeter").value=Math.min(125,summary.ratio*100);$("inventoryMeter").max=125;
  $("inventoryDevKit").hidden=mode!=="player"||!isDev();$("inventoryDevKit").disabled=s.inventory.some(r=>r.origin==="dev.test-kit");$("inventoryDevBow").hidden=mode!=="player"||!isDev();$("inventoryDevBow").disabled=!!s.objects?.["dev.ranged-kit"]?.taken;
  const slotButton=id=>{const label=SLOTS[id],r=s.inventory.find(x=>x.uid===eq[id]),b=button("",()=>{if(r){selected=r.uid;expanded=false;render();return;}const choice=s.inventory.find(x=>x.uid===selected);if(choice){const result=equip(s,choice.uid,id,a);if(result.ok){selected=result.uid;changed();render();}else $("inventoryMessage").textContent=result.reason;}});b.dataset.slot=id;b.dataset.filled=String(Boolean(r));if(r){b.dataset.itemDrag="gear";b.dataset.uid=r.uid;}b.title=label+" · "+(r?itemName(r):"puste");b.setAttribute("aria-label",b.title);b.setAttribute("aria-disabled",String(!r&&!definition(s.inventory.find(x=>x.uid===selected)?.itemId)?.slots.includes(id)));const art=make("span");art.className="inventory-slot-art";art.append(r?icon(r):make("span",glyphs[id]));b.append(art,make("span",label),make("small",r?itemName(r):"—"));return b;};
  $("inventorySlotsLeft").replaceChildren(...left.map(slotButton));$("inventorySlotsRight").replaceChildren(...right.map(slotButton));
  const term=search.value.toLocaleLowerCase("pl").trim(),matches=r=>(filter.value==="all"||((definition(r.itemId)?.category||"special")===filter.value))&&(!term||itemName(r).toLocaleLowerCase("pl").includes(term));
  const root=getState();root.inventoryLayout??={};const layout=reconcileItemSlots(root.inventoryLayout[layoutKey()],s.inventory);root.inventoryLayout[layoutKey()]=layout;
  const byUid=new Map(s.inventory.map(r=>[r.uid,r])),position=new Map(layout.flatMap((e,i)=>e?[[e.uid,i]]:[]));
  const matching=s.inventory.filter(matches),manual=sort.value==="manual",unfiltered=filter.value==="all"&&!term;
  const shown=manual?layout.flatMap((e,i)=>e&&matches(byUid.get(e.uid))?[{row:byUid.get(e.uid),index:i}]:[]):matching.sort((a,b)=>sort.value==="mass"?(itemUnitMass(b)*b.quantity-itemUnitMass(a)*a.quantity):sort.value==="quantity"?b.quantity-a.quantity:itemName(a).localeCompare(itemName(b),"pl")).map(row=>({row,index:position.get(row.uid)}));
  const cell=(row,index)=>{const b=button("",()=>{selected=row.uid;expanded=false;render();});b.className="inventory-item";b.dataset.uid=row.uid;b.dataset.itemDrag="pack";b.dataset.inventoryPosition=String(index);b.setAttribute("aria-pressed",String(selected===row.uid));b.dataset.equipped=String(Object.values(eq).includes(row.uid));b.title=itemName(row)+" ×"+row.quantity+(Number.isFinite(row.condition)&&row.condition<100?" · stan "+Math.round(row.condition)+"%":"");b.setAttribute("aria-label",b.title);const art=make("span");art.className="inventory-item-art";art.append(icon(row));const name=make("span",itemName(row)+" ×"+row.quantity);name.className="inventory-item-name";const qty=make("span",String(row.quantity));qty.className="inventory-item-qty";qty.setAttribute("aria-hidden","true");b.append(art,name,qty);return b;};
  const blank=index=>{const el=make("span");el.className="inventory-empty-cell";el.setAttribute("aria-hidden","true");if(Number.isInteger(index))el.dataset.inventoryPosition=String(index);return el;};
  const scroll=list.scrollTop;
  if(manual&&unfiltered)list.replaceChildren(...Array.from({length:itemSlotCount(layout)},(_,i)=>layout[i]?cell(byUid.get(layout[i].uid),i):blank(i)));
  else list.replaceChildren(...shown.map(({row,index})=>cell(row,index)),...Array.from({length:Math.max(0,Math.max(18,Math.ceil(shown.length/6)*6)-shown.length)},()=>blank()));
  list.scrollTop=scroll;
  $("inventoryEmpty").textContent=matching.length?"":s.inventory.length?"Brak wyników.":"Ekwipunek jest pusty.";
  detail.replaceChildren();const row=s.inventory.find(r=>r.uid===selected);
  if(!row){detail.append(make("p","Wybierz przedmiot, aby zobaczyć szczegóły."));return;}
  const def=definition(row.itemId);detail.append(make("h3",itemName(row)));
  if(!def){detail.append(make("p","Zachowany przedmiot ze starszego zapisu. Brak definicji katalogowej i masy."));}
  if(def){
  if(!def.stackable&&Number.isFinite(row.condition)&&row.condition<100){const stateLine=make("p","Stan: "+Math.round(row.condition)+"%"+(row.condition===0?" · zniszczony":""));detail.append(stateLine);}
  const data=make("dl"),description=make("details");description.className="inventory-description";description.open=expanded;description.append(make("summary","Szczegóły przedmiotu"));description.addEventListener("toggle",()=>{if(description.isConnected)expanded=description.open;});description.append(data);for(const [k,v] of [["Kategoria",CATEGORIES[def.category]],["Materiał",def.material],["Jakość",QUALITY_LABELS[row.quality]],["Stan",row.condition+"%"],["Rzadkość",RARITY_LABELS[row.rarity]],["Masa sztuki",itemUnitMass(row).toFixed(2)+" kg"],["Wartość bazowa",def.baseValue+" monet"],...(def.armor?[["Ochrona", (def.armor*QUALITY[row.quality]*conditionMultiplier(row.condition)).toFixed(1)]]:[]),["Mnożnik jakości i stanu",(QUALITY[row.quality]*conditionMultiplier(row.condition)).toFixed(2)],["Właściciel",row.owner||"—"],["Twórca",row.creator||"—"],["Pochodzenie",row.origin==="nature.gathered"?"Zebrano w naturze":row.origin||"—"],["Legalność",row.legal],["Wymagania",Object.entries(def.requirements).map(([k,v])=>k+" "+v).join(", ")||"—"]])data.append(make("dt",k),make("dd",String(v)));const weapon=RANGED_PROFILES[row.itemId]||WEAPON_PROFILES[row.itemId];if(weapon)for(const [k,v] of [["Bazowe obrażenia",weapon.base],["Typ obrażeń",({slash:"cięte",blunt:"obuchowe",pierce:"kłute"})[weapon.type]],["Zasięg",(weapon.range||weapon.reach)+" pól"],["Czas odnowienia (lekki / ciężki)",(weapon.lightTicks*.25).toFixed(2)+" / "+(weapon.heavyTicks*.25).toFixed(2)+" s"],["Koszt energii (bazowy)",weapon.ammo?"5 / 5":"5 / 12"],["Chwyt",def.twoHanded?"Dwuręczny":"Jednoręczny"],...(weapon.ammo?[["Amunicja",weapon.ammo==="bolt"?"Bełty":"Strzały"]]:[])])data.append(make("dt",k),make("dd",String(v)));detail.append(description);
  if(row.engraving)detail.append(make("p","Napis: „"+row.engraving+"”"));
  if(row.workHistory?.length){const history=make("details");history.className="inventory-description";history.append(make("summary","Historia rzemieślnicza"));for(const event of row.workHistory){const day=Math.floor(event.minute/1440)+1;history.append(make("p","Dzień "+day+" · "+(event.kind==="upgrade"?(QUALITY_LABELS[event.from]||"—")+" → "+(QUALITY_LABELS[event.to]||"—"):"Personalizacja: "+(event.name||"nazwa bazowa")+(event.engraving?" · "+event.engraving:""))));}detail.append(history);}
  if(def.description)detail.append(make("p",def.description));
  if(def.readText){const book=make("details");book.className="inventory-description";book.append(make("summary","Przeczytaj"));for(const paragraph of def.readText.split("\n\n"))book.append(make("p",paragraph));detail.append(book);}
  if(source==="player"){const study=bookStudy(getState(),row.uid);if(study){const status=make("p",study.reason||study.description+" · "+study.minutes+" min, "+study.energy+" E");detail.append(status);
   const b=button(study.learned?"Przestudiowano":"Studiuj księgę",()=>{const r=onStudy(row.uid);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;});b.disabled=!study.available;detail.append(b);
  }}
  const actions=make("div");actions.className="row wrap";
  const equipped=Object.keys(eq).find(k=>eq[k]===row.uid);
  if(equipped)actions.append(button("Zdejmij",()=>{remove(s,equipped);changed();render();}));
  else for(const slot of def.slots)actions.append(button("Załóż · "+SLOTS[slot],()=>{const result=equip(s,row.uid,slot,a);if(result.ok){selected=result.uid;changed();render();}else $("inventoryMessage").textContent=result.reason;}));
  const effects=consumableEffects(row);
  if(def.waterCapacity){data.append(make("dt","Woda"),make("dd",waterPortions(row)+" / "+def.waterCapacity+" porcji"));if(source==="player"&&nearFreshWater(s.player))actions.append(button("Napełnij bukłak",()=>{const r=fillFlask(s,row.uid);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));}
  if(effects.length){data.append(make("dt","Efekt (wartość robocza)"),make("dd",effects.map(e=>VITAL_LABELS[e.stat]+" +"+e.amount).join(", ")));actions.append(button(def.waterCapacity||def.category==="drink"?"Wypij":def.category==="medicine"?"Użyj":"Zjedz",()=>{const result=source==="companion"?consumeForCompanion(getState(),memberId,"companion",row.uid):consumeItem(s,row.uid);if(result.ok){onConsume(row);changed();render();}$("inventoryMessage").textContent=result.message;}));}
  if(mode==="companion"&&source==="player"&&def.category==="medicine")actions.append(button("Lecz towarzysza",()=>{const r=consumeForCompanion(getState(),memberId,"player",row.uid);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));detail.append(actions);}
  if(mode==="companion"&&!Object.values(eq).includes(row.uid)){const amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.value="1";amount.setAttribute("aria-label","Ilość do przekazania");const label=source==="player"?"Przekaż towarzyszowi":"Odbierz od towarzysza",line=make("div");line.className="object-transfer";line.append(make("span",label),amount,button(label,()=>{const r=transferCompanionItem(getState(),memberId,source==="player"?"give":"take",row.uid,Number(amount.value));if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));detail.append(line);}
  if(mode==="player"&&!Object.values(eq).includes(row.uid)){const amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.value="1";amount.setAttribute("aria-label","Ilość do odłożenia");const drop=button("Odłóż na ziemię",()=>{const result=onDrop(row.uid,Number(amount.value));if(result.ok){changed();render();}$("inventoryMessage").textContent=result.message;});const line=make("div");line.className="object-transfer";line.append(make("span","Na ziemię"),amount,drop);detail.append(line);}
 }
 // The same drag controller is used by trade. Moving deck positions never mutates
 // quantities or item UIDs; gear transfers continue to use existing rule checks.
 const drag=createItemDrag(panel,{
  readSource(el){const s=view(),row=s.inventory.find(r=>r.uid===el.dataset.uid);if(!row||source==="companion"&&!companion())return null;
   return {kind:el.dataset.itemDrag,uid:row.uid,itemId:row.itemId,owner:source,slot:el.dataset.slot};},
  readTarget(payload,el){
   if(payload.owner!==source)return null;
   const gear=el.closest("[data-slot]");
   if(gear&&slots.contains(gear))return payload.slot!==gear.dataset.slot&&definition(payload.itemId)?.slots.includes(gear.dataset.slot)?{el:gear,kind:"gear",slot:gear.dataset.slot}:null;
   const cell=el.closest("[data-inventory-position]");
   if(cell&&list.contains(cell))return {el:cell,kind:"pack",index:Number(cell.dataset.inventoryPosition)};
   if(payload.kind==="gear"&&list.contains(el))return {el:list,kind:"pack"};
   return null;
  },
  onDrop(payload,target){
   if(!panel.open||payload.owner!==source||source==="companion"&&!companion())return;
   const s=view(),row=s.inventory.find(r=>r.uid===payload.uid&&r.itemId===payload.itemId);if(!row||payload.kind==="gear"&&s.equipment[payload.slot]!==row.uid)return;
   if(target.kind==="gear"){const result=equip(s,row.uid,target.slot,viewAttrs());if(!result.ok){$("inventoryMessage").textContent=result.reason;return;}
    selected=result.uid;expanded=false;changed();render();$("inventoryMessage").textContent="Założono: "+itemName(row);return;}
   const root=getState();root.inventoryLayout??={};const next=Number.isInteger(target.index)?moveItemSlot(root.inventoryLayout[layoutKey()],s.inventory,row.uid,target.index):null;
   if(Number.isInteger(target.index)&&!next)return;
   if(payload.kind==="gear"){const result=remove(s,payload.slot);if(result===false||result?.ok===false){$("inventoryMessage").textContent=result?.message||"Nie można zdjąć przedmiotu.";return;}changed();}
   if(next){root.inventoryLayout[layoutKey()]=next;sort.value="manual";}
   selected=row.uid;expanded=false;render();$("inventoryMessage").textContent=payload.kind==="gear"?"Zdjęto: "+itemName(row):"Przeniesiono: "+itemName(row);
  },
  onInvalid(){if(panel.open)$("inventoryMessage").textContent="Upuść przedmiot na pole plecaka lub pasujący slot wyposażenia.";}
 });
 function close(){drag.cancel();if(panel.open)panel.close();}
 function open(which="player",id=JASON){if(panel.open||!canOpen())return;memberId=id;mode=which==="companion"?"companion":"player";source=mode;if(mode==="companion"&&!companion())return;selected=null;expanded=false;filter.value="all";search.value="";$("inventoryMessage").textContent="";onOpen();render();panel.showModal();preview();}
 $("openInventory").onclick=()=>open();$("inventoryOwnerPlayer").onclick=()=>{drag.cancel();source="player";selected=null;expanded=false;search.value="";filter.value="all";render();preview();};$("inventoryOwnerJason").onclick=()=>{drag.cancel();source="companion";selected=null;expanded=false;search.value="";filter.value="all";render();preview();};$("inventoryClose").onclick=close;
 for(const input of [filter,sort,search])input.addEventListener(input===search?"input":"change",render);
 panel.addEventListener("close",()=>{drag.cancel();previewRevision++;mode=source="player";onClose();});
 $("inventoryDevBow").onclick=()=>{const s=getState();if(!isDev()||s.objects?.["dev.ranged-kit"]?.taken)return;addItems(s.inventory,[{itemId:"shortbow"},{itemId:"arrow",quantity:20}],{owner:"gracz",origin:"dev.ranged-kit",legal:"legal"});s.objects||={};s.objects["dev.ranged-kit"]={taken:true};changed();render();};
 $("inventoryDevKit").onclick=()=>{const s=getState();if(!isDev()||s.inventory.some(r=>r.origin==="dev.test-kit"))return;addItems(s.inventory,DEV_KIT,{owner:"gracz",origin:"dev.test-kit"});changed();render();};
 return {open,close,active:()=>panel.open,render};
}
