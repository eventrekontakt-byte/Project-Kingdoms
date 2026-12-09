import {CATEGORIES,SLOTS,QUALITY_LABELS,RARITY_LABELS,QUALITY,DEV_KIT} from "../assets/catalogs/items/item-catalog.js?v=1.0.0";
import {definition,itemName,inventorySummary,conditionMultiplier,equipItem,unequip,addItems} from "../systems/inventory.js?v=1.0.0";
export function setupInventory({getState,attributes,canOpen,isDev,onOpen,onClose,onChange}){
 const $=id=>document.getElementById(id),panel=$("inventoryPanel"),list=$("inventoryList"),detail=$("inventoryDetail"),slots=$("inventorySlots"),filter=$("inventoryCategory"),sort=$("inventorySort"),search=$("inventorySearch");
 let selected=null;
 const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=fn;return b;};
 filter.replaceChildren(new Option("Wszystkie kategorie","all"),...Object.entries(CATEGORIES).map(([id,label])=>new Option(label,id)));
 function render(){
  const s=getState(),a=attributes(),summary=inventorySummary(s.inventory,a.STR),eq=s.equipment;
  $("inventoryLoad").textContent=summary.mass.toFixed(2)+" / "+summary.capacity+" kg · "+Math.round(summary.ratio*100)+"%"+(summary.unknown?" · "+summary.unknown+" bez danych masy":"");
  $("inventoryBurden").textContent=(summary.speed===0?"Przeciążenie — docelowo brak ruchu":summary.speed===1?"Brak kar obciążenia":"Próg M07: prędkość "+Math.round(summary.speed*100)+"%")+" (kary jeszcze nieaktywne)";
  $("inventoryMeter").value=Math.min(125,summary.ratio*100);$("inventoryMeter").max=125;
  $("inventoryDevKit").hidden=!isDev();$("inventoryDevKit").disabled=s.inventory.some(r=>r.origin==="dev.test-kit");
  slots.replaceChildren(...Object.entries(SLOTS).map(([id,label])=>{const r=s.inventory.find(x=>x.uid===eq[id]),b=button(label+" · "+(r?itemName(r):"—"),()=>{if(r){selected=r.uid;render();}});b.dataset.slot=id;b.disabled=!r;return b;}));
  const term=search.value.toLocaleLowerCase("pl").trim();
  const shown=s.inventory.filter(r=>(filter.value==="all"||((definition(r.itemId)?.category||"special")===filter.value))&&(!term||itemName(r).toLocaleLowerCase("pl").includes(term))).sort((a,b)=>sort.value==="mass"?((definition(b.itemId)?.weightKg||0)*b.quantity-(definition(a.itemId)?.weightKg||0)*a.quantity):sort.value==="quantity"?b.quantity-a.quantity:itemName(a).localeCompare(itemName(b),"pl"));
  list.replaceChildren(...shown.map(row=>{const def=definition(row.itemId),b=button("",()=>{selected=row.uid;render();});b.className="inventory-item";b.dataset.uid=row.uid;b.setAttribute("aria-pressed",String(selected===row.uid));if(def?.sprite){const img=make("img");img.src=new URL("../"+def.sprite,import.meta.url).href;img.alt="";img.loading="lazy";b.append(img);}const text=make("span",itemName(row)+" ×"+row.quantity+(Object.values(eq).includes(row.uid)?" · założony":""));b.append(text);return b;}));
  if(!shown.length)list.append(make("p",s.inventory.length?"Brak wyników.":"Ekwipunek jest pusty."));
  detail.replaceChildren();const row=s.inventory.find(r=>r.uid===selected);
  if(!row){detail.append(make("p","Wybierz przedmiot, aby zobaczyć szczegóły."));return;}
  const def=definition(row.itemId);detail.append(make("h3",itemName(row)));
  if(!def){detail.append(make("p","Zachowany przedmiot ze starszego zapisu. Brak definicji katalogowej i masy."));return;}
  const data=make("dl");for(const [k,v] of [["Kategoria",CATEGORIES[def.category]],["Materiał",def.material],["Jakość",QUALITY_LABELS[row.quality]],["Stan",row.condition+"%"],["Rzadkość",RARITY_LABELS[row.rarity]],["Masa sztuki",def.weightKg+" kg"],["Wartość bazowa",def.baseValue+" monet"],["Mnożnik jakości i stanu",(QUALITY[row.quality]*conditionMultiplier(row.condition)).toFixed(2)],["Właściciel",row.owner||"—"],["Pochodzenie",row.origin||"—"],["Legalność",row.legal],["Wymagania",Object.entries(def.requirements).map(([k,v])=>k+" "+v).join(", ")||"—"]])data.append(make("dt",k),make("dd",String(v)));detail.append(data);
  const actions=make("div");actions.className="row wrap";
  const equipped=Object.keys(eq).find(k=>eq[k]===row.uid);
  if(equipped)actions.append(button("Zdejmij",()=>{unequip(eq,equipped);onChange();render();}));
  else for(const slot of def.slots)actions.append(button("Załóż · "+SLOTS[slot],()=>{const result=equipItem(s.inventory,eq,row.uid,slot,a);if(result.ok){selected=result.uid;onChange();render();}else $("inventoryMessage").textContent=result.reason;}));
  detail.append(actions);
 }
 function close(){if(panel.open)panel.close();}
 function open(){if(panel.open||!canOpen())return;selected=null;$("inventoryMessage").textContent="";onOpen();render();panel.showModal();}
 $("openInventory").onclick=open;$("inventoryClose").onclick=close;
 for(const input of [filter,sort,search])input.addEventListener(input===search?"input":"change",render);
 panel.addEventListener("close",onClose);
 $("inventoryDevKit").onclick=()=>{const s=getState();if(!isDev()||s.inventory.some(r=>r.origin==="dev.test-kit"))return;addItems(s.inventory,DEV_KIT,{owner:"gracz",origin:"dev.test-kit"});onChange();render();};
 return {open,close,active:()=>panel.open,render};
}
