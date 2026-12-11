import {JASON,companionInventoryView,transferCompanionItem,equipCompanionItem,unequipCompanionItem,consumeForCompanion} from "../systems/party-combat.js?v=1.6.0";
import {definition,itemName} from "../systems/inventory.js?v=1.1.0";
import {SLOTS,QUALITY_LABELS} from "../assets/catalogs/items/item-catalog.js?v=1.2.0";
import {consumableEffects} from "../systems/vitals.js?v=1.2.0";
export function renderCompanionInventory(panel,state,{message="",onClose,onChange}){
 const v=companionInventoryView(state);if(!v){onClose();return;}
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const button=(label,fn)=>{const e=make("button",label);e.type="button";e.onclick=fn;return e;};
 panel.replaceChildren();panel.setAttribute("aria-label","Ekwipunek Jasona");panel.dataset.partyInventory="true";
 const head=make("div",undefined,"object-heading");head.append(make("h3","Jason Woolf — ekwipunek"),button("Zamknij ×",onClose));panel.append(head);
 panel.append(make("p","HP "+Math.round(v.vitals.hp)+"/"+v.limits.hp+" · Energia "+Math.round(v.vitals.energy)+"/"+v.limits.energy+" · Udźwig "+v.burden.mass.toFixed(1)+"/"+v.burden.capacity.toFixed(1)+" kg"));
 panel.append(make("p","Sytość "+Math.round(v.vitals.satiety)+" · Nawodnienie "+Math.round(v.vitals.hydration)+" · Wypoczęcie "+Math.round(v.vitals.rest)));
 const gear=make("div",undefined,"party-gear-slots");gear.append(make("h4","Wyposażenie"));
 for(const [slot,label] of Object.entries(SLOTS)){const uid=v.equipment[slot],row=v.inventory.find(r=>r.uid===uid),line=make("div",undefined,"party-gear-slot");line.append(make("span",label+": "+(row?itemName(row):"—")));if(row)line.append(button("Zdejmij",()=>onChange(unequipCompanionItem(state,JASON,slot))));gear.append(line);}panel.append(gear);
 const cols=make("div",undefined,"party-inventory-columns");
 for(const [source,title,rows,equipment] of [["player","Twój ekwipunek",state.inventory,state.equipment],["companion","Ekwipunek Jasona",v.inventory,v.equipment]]){
  const col=make("section");col.dataset.inventorySource=source;col.append(make("h4",title));if(!rows.length)col.append(make("p","Pusto."));
  for(const row of rows){const def=definition(row.itemId),worn=Object.values(equipment||{}).includes(row.uid),line=make("div",undefined,"party-item");line.dataset.itemId=row.itemId;line.append(make("strong",itemName(row)+" ×"+row.quantity+(worn?" · założony":"")),make("small",(QUALITY_LABELS[row.quality]||"")+" · stan "+(row.condition??"—")+"%"));
   const controls=make("div",undefined,"party-item-actions"),amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.value="1";amount.setAttribute("aria-label","Ilość: "+itemName(row));const transfer=button(source==="player"?"Przekaż":"Odbierz",()=>onChange(transferCompanionItem(state,JASON,source==="player"?"give":"take",row.uid,Number(amount.value))));transfer.disabled=worn;amount.disabled=worn;controls.append(amount,transfer);
   if(source==="companion"&&def?.slots.length&&!worn){const slot=make("select");slot.setAttribute("aria-label","Miejsce wyposażenia");for(const s of def.slots)slot.append(new Option(SLOTS[s]||s,s));controls.append(slot,button("Załóż",()=>onChange(equipCompanionItem(state,JASON,row.uid,slot.value))));}
   if(consumableEffects(row).length&&(source==="companion"||def?.category==="medicine"))controls.append(button(source==="player"?"Lecz Jasona":"Użyj",()=>onChange(consumeForCompanion(state,JASON,source,row.uid))));
   line.append(controls);col.append(line);
  }cols.append(col);
 }panel.append(cols);const status=make("p",message,"object-status");status.setAttribute("role","status");panel.append(status);
}
