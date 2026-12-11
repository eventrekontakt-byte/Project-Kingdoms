import {CATEGORIES,SLOTS,QUALITY_LABELS,RARITY_LABELS,QUALITY,DEV_KIT} from "../assets/catalogs/items/item-catalog.js?v=1.3.0";
import {definition,itemName,inventorySummary,conditionMultiplier,equipItem,unequip,addItems,itemUnitMass,waterPortions} from "../systems/inventory.js?v=1.1.0";
import {VITAL_LABELS,vitalLimits,normalizeVitals,consumableEffects,consumeItem,nearFreshWater,fillFlask,drinkAtStream,conditionEffects,conditionSummary} from "../systems/vitals.js?v=1.2.0";
export function setupInventory({getState,attributes,canOpen,isDev,onOpen,onClose,onChange,onDrop=()=>({ok:false,message:"Niedostępne."}),drawHero=async()=>false}){
 const $=id=>document.getElementById(id),panel=$("inventoryPanel"),list=$("inventoryList"),detail=$("inventoryDetail"),slots=$("inventorySlots"),filter=$("inventoryCategory"),sort=$("inventorySort"),search=$("inventorySearch");
 let selected=null,previewRevision=0;
 function changed(){if(onChange())preview();}
 const left=["head","body","hands","legs","feet","mainHand"],right=["neck","back","belt","ring1","ring2","offHand"];
 const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=fn;return b;};
 const glyphs={head:"GŁ",neck:"SZ",body:"TU",hands:"DŁ",legs:"NO",feet:"ST",back:"PL",belt:"PA",mainHand:"I",offHand:"II",ring1:"P1",ring2:"P2"};
 function icon(row){const def=definition(row?.itemId);if(def?.sprite){const img=make("img");img.src=new URL("../"+def.sprite,import.meta.url).href;img.alt="";img.loading="lazy";return img;}return make("span",row?itemName(row).split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase():"—");}
 async function preview(){const rev=++previewRevision,c=$("inventoryHero");c.dataset.ready="false";$("inventoryHeroStatus").textContent="Podgląd postaci…";try{const ok=await drawHero(c,()=>rev===previewRevision&&panel.open);if(rev===previewRevision&&panel.open){c.dataset.ready=String(Boolean(ok));$("inventoryHeroStatus").textContent=ok?"Sylwetka CTL":"Podgląd niedostępny";}}catch{if(rev===previewRevision&&panel.open)$("inventoryHeroStatus").textContent="Podgląd niedostępny";}}
 filter.replaceChildren(new Option("Wszystkie kategorie","all"),...Object.entries(CATEGORIES).map(([id,label])=>new Option(label,id)));
 function render(){
  const s=getState(),a=attributes(),summary=inventorySummary(s.inventory,a.STR),eq=s.equipment;
  $("inventoryHeroName").textContent=s.player.hero?.name||"Bohater";
  $("inventoryAttributes").replaceChildren(...["STR","DEX","END","INT","WIL","CHA"].filter(k=>Number.isFinite(a[k])).map(k=>{const el=make("div");el.append(make("span",k),make("strong",String(a[k])));return el;}));
  const limits=vitalLimits(s.player),vitals=normalizeVitals(s.player.vitals,s.player),condition=conditionEffects(s.player);
  $("inventoryVitals").replaceChildren(...Object.entries(VITAL_LABELS).map(([k,label])=>{const el=make("div");el.dataset.stat=k;el.dataset.level=k==="hp"?condition.health:condition.needs[k]||"normal";el.append(make("span",label),make("strong",Math.ceil(vitals[k])+" / "+limits[k]));return el;}));
  const effect=$("inventoryCondition");effect.dataset.health=condition.health;effect.dataset.needs=condition.level;effect.dataset.physical=String(Math.round(condition.physical*100));effect.dataset.regeneration=String(Math.round(condition.energy*100));
  const summaryText=conditionSummary(s.player);effect.textContent=(summaryText||"Brak kar zdrowia i potrzeb")+" · Sprawność "+effect.dataset.physical+"% · Regeneracja "+effect.dataset.regeneration+"%";
  if(nearFreshWater(s.player))$("inventoryVitals").append(button("Napij się z potoku",()=>{const r=drinkAtStream(s);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));
  $("inventoryCount").textContent=s.inventory.length+" pozycji";
  $("inventoryLoad").textContent=summary.mass.toFixed(2)+" / "+Number(summary.capacity.toFixed(2))+" kg · "+Math.round(summary.ratio*100)+"%"+(summary.unknown?" · "+summary.unknown+" bez danych masy":"");
  $("inventoryBurden").textContent=(summary.speed===0?"Przeciążenie — brak ruchu":summary.speed===1?"Brak kar obciążenia":"Próg M07: prędkość "+Math.round(summary.speed*100)+"%")+"";
  $("inventoryMeter").value=Math.min(125,summary.ratio*100);$("inventoryMeter").max=125;
  $("inventoryDevKit").hidden=!isDev();$("inventoryDevKit").disabled=s.inventory.some(r=>r.origin==="dev.test-kit");$("inventoryDevBow").hidden=!isDev();$("inventoryDevBow").disabled=!!s.objects?.["dev.ranged-kit"]?.taken;
  const slotButton=id=>{const label=SLOTS[id],r=s.inventory.find(x=>x.uid===eq[id]),b=button("",()=>{if(r){selected=r.uid;render();return;}const choice=s.inventory.find(x=>x.uid===selected);if(choice){const result=equipItem(s.inventory,eq,choice.uid,id,a);if(result.ok){selected=result.uid;changed();render();}else $("inventoryMessage").textContent=result.reason;}});b.dataset.slot=id;b.dataset.filled=String(Boolean(r));b.title=label+" · "+(r?itemName(r):"puste");b.setAttribute("aria-label",b.title);b.disabled=!r&&!definition(s.inventory.find(x=>x.uid===selected)?.itemId)?.slots.includes(id);const art=make("span");art.className="inventory-slot-art";art.append(r?icon(r):make("span",glyphs[id]));b.append(art,make("span",label),make("small",r?itemName(r):"—"));return b;};
  $("inventorySlotsLeft").replaceChildren(...left.map(slotButton));$("inventorySlotsRight").replaceChildren(...right.map(slotButton));
  const term=search.value.toLocaleLowerCase("pl").trim();
  const shown=s.inventory.filter(r=>(filter.value==="all"||((definition(r.itemId)?.category||"special")===filter.value))&&(!term||itemName(r).toLocaleLowerCase("pl").includes(term))).sort((a,b)=>sort.value==="mass"?(itemUnitMass(b)*b.quantity-itemUnitMass(a)*a.quantity):sort.value==="quantity"?b.quantity-a.quantity:itemName(a).localeCompare(itemName(b),"pl"));
  list.replaceChildren(...shown.map(row=>{const b=button("",()=>{selected=row.uid;render();});b.className="inventory-item";b.dataset.uid=row.uid;b.setAttribute("aria-pressed",String(selected===row.uid));b.dataset.equipped=String(Object.values(eq).includes(row.uid));b.title=itemName(row)+" ×"+row.quantity;b.setAttribute("aria-label",b.title);const art=make("span");art.className="inventory-item-art";art.append(icon(row));const name=make("span",itemName(row)+" ×"+row.quantity);name.className="inventory-item-name";const qty=make("span",String(row.quantity));qty.className="inventory-item-qty";qty.setAttribute("aria-hidden","true");b.append(art,name,qty);return b;}));
  const blanks=Math.max(0,Math.max(18,Math.ceil(shown.length/6)*6)-shown.length);for(let n=0;n<blanks;n++){const cell=make("span");cell.className="inventory-empty-cell";cell.setAttribute("aria-hidden","true");list.append(cell);}
  $("inventoryEmpty").textContent=shown.length?"":s.inventory.length?"Brak wyników.":"Ekwipunek jest pusty."
  detail.replaceChildren();const row=s.inventory.find(r=>r.uid===selected);
  if(!row){detail.append(make("p","Wybierz przedmiot, aby zobaczyć szczegóły."));return;}
  const def=definition(row.itemId);detail.append(make("h3",itemName(row)));
  if(!def){detail.append(make("p","Zachowany przedmiot ze starszego zapisu. Brak definicji katalogowej i masy."));}
  if(def){
  const data=make("dl");for(const [k,v] of [["Kategoria",CATEGORIES[def.category]],["Materiał",def.material],["Jakość",QUALITY_LABELS[row.quality]],["Stan",row.condition+"%"],["Rzadkość",RARITY_LABELS[row.rarity]],["Masa sztuki",itemUnitMass(row).toFixed(2)+" kg"],["Wartość bazowa",def.baseValue+" monet"],["Mnożnik jakości i stanu",(QUALITY[row.quality]*conditionMultiplier(row.condition)).toFixed(2)],["Właściciel",row.owner||"—"],["Pochodzenie",row.origin==="nature.gathered"?"Zebrano w naturze":row.origin||"—"],["Legalność",row.legal],["Wymagania",Object.entries(def.requirements).map(([k,v])=>k+" "+v).join(", ")||"—"]])data.append(make("dt",k),make("dd",String(v)));detail.append(data);
  const actions=make("div");actions.className="row wrap";
  const equipped=Object.keys(eq).find(k=>eq[k]===row.uid);
  if(equipped)actions.append(button("Zdejmij",()=>{unequip(eq,equipped);changed();render();}));
  else for(const slot of def.slots)actions.append(button("Załóż · "+SLOTS[slot],()=>{const result=equipItem(s.inventory,eq,row.uid,slot,a);if(result.ok){selected=result.uid;changed();render();}else $("inventoryMessage").textContent=result.reason;}));
  const effects=consumableEffects(row);
  if(def.waterCapacity){data.append(make("dt","Woda"),make("dd",waterPortions(row)+" / "+def.waterCapacity+" porcji"));if(nearFreshWater(s.player))actions.append(button("Napełnij bukłak",()=>{const r=fillFlask(s,row.uid);if(r.ok){changed();render();}$("inventoryMessage").textContent=r.message;}));}
  if(effects.length){data.append(make("dt","Efekt (wartość robocza)"),make("dd",effects.map(e=>VITAL_LABELS[e.stat]+" +"+e.amount).join(", ")));actions.append(button(def.waterCapacity?"Wypij":def.category==="medicine"?"Użyj":"Zjedz",()=>{const result=consumeItem(s,row.uid);if(result.ok){changed();render();}$("inventoryMessage").textContent=result.message;}));}
  detail.append(actions);}
  if(!Object.values(eq).includes(row.uid)){const amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.value="1";amount.setAttribute("aria-label","Ilość do odłożenia");const drop=button("Odłóż na ziemię",()=>{const result=onDrop(row.uid,Number(amount.value));if(result.ok){changed();render();}$("inventoryMessage").textContent=result.message;});const line=make("div");line.className="object-transfer";line.append(make("span","Na ziemię"),amount,drop);detail.append(line);}
 }
 function close(){if(panel.open)panel.close();}
 function open(){if(panel.open||!canOpen())return;selected=null;$("inventoryMessage").textContent="";onOpen();render();panel.showModal();preview();}
 $("openInventory").onclick=open;$("inventoryClose").onclick=close;
 for(const input of [filter,sort,search])input.addEventListener(input===search?"input":"change",render);
 panel.addEventListener("close",()=>{previewRevision++;onClose();});
 $("inventoryDevBow").onclick=()=>{const s=getState();if(!isDev()||s.objects?.["dev.ranged-kit"]?.taken)return;addItems(s.inventory,[{itemId:"shortbow"},{itemId:"arrow",quantity:20}],{owner:"gracz",origin:"dev.ranged-kit",legal:"legal"});s.objects||={};s.objects["dev.ranged-kit"]={taken:true};changed();render();};
 $("inventoryDevKit").onclick=()=>{const s=getState();if(!isDev()||s.inventory.some(r=>r.origin==="dev.test-kit"))return;addItems(s.inventory,DEV_KIT,{owner:"gracz",origin:"dev.test-kit"});changed();render();};
 return {open,close,active:()=>panel.open,render};
}
