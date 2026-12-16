import {craftingRows} from "../systems/brzezina-crafting.js?v=1.0.0";
import {gatheringRows} from "../systems/world-items.js?v=1.6.0";
import {characterSheet} from "../systems/character-sheet.js?v=1.2.0";
import {SLOTS} from "../assets/catalogs/items/item-catalog.js?v=1.2.0";
export function setupCharacterSheet({getState,canOpen,onOpen,onClose,drawHero=async()=>false}){
 const $=id=>document.getElementById(id),panel=$("characterPanel");
 let revision=0;
 const make=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=String(value);return el;};
 const num=v=>v==null?"—":Number(v.toFixed(2)).toLocaleString("pl-PL");
 const signed=v=>v==null?"—":(v>0?"+":"")+num(v);
 const pct=v=>Math.round(v*100)+"%";
 function pairs(host,rows){host.replaceChildren(...rows.flatMap(([label,value])=>[make("dt",label),make("dd",value)]));}
 function render(){
  const s=characterSheet(getState());
  $("characterName").textContent=s.name;$("characterIdentity").textContent=s.race+" · "+s.build+" · "+s.mode;
  $("characterProfileNote").textContent=s.hasProfile?"Baza + Lifepath + kondycja. Pozostałe źródła modyfikatorów jeszcze nieaktywne.":"Starszy zapis / DEV: dostępne wartości robocze, brak pełnej historii.";
  $("characterAttributes").replaceChildren(...s.attributes.map(a=>{const tr=make("tr");tr.dataset.attribute=a.id;const th=make("th",a.label+" ("+a.id+")");th.scope="row";tr.append(th,make("td",num(a.base)),make("td",signed(a.lifepath)),make("td",signed(a.condition)),make("td",num(a.effective)));return tr;}));
  $("characterVitals").replaceChildren(...s.vitalRows.map(v=>{const row=make("div");row.dataset.stat=v.id;const line=make("div"),value=make("strong",num(v.value)+" / "+num(v.max)),bar=make("progress");line.append(make("span",v.label),value);bar.max=v.max;bar.value=v.value;bar.setAttribute("aria-label",v.label);row.append(line,bar);return row;}));
  pairs($("characterCombatSkills"),s.combatSkills.map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  pairs($("characterCraftingSkills"),craftingRows(getState().player).map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  pairs($("characterGatheringSkills"),gatheringRows(getState().player).map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  $("characterCondition").textContent=(s.conditionText||"Brak kar zdrowia i potrzeb")+" · Sprawność "+pct(s.condition.physical)+" · Regeneracja "+pct(s.condition.energy);
  pairs($("characterDerived"),[["Maksymalne HP",num(s.limits.hp)],["Maksymalna energia",num(s.limits.energy)],["Udźwig",num(s.load.capacity)+" kg"],["Obciążenie",num(s.load.mass)+" kg ("+pct(s.load.ratio)+")"],["Ruch lokalny",s.movable?pct(s.speed)+" prędkości podstawowej":"Zablokowany"],["Regeneracja energii",num(s.regenPerSecond)+" pkt/s"],["Mana","Nieustalony potencjał"],["Nauka (wzór GMS)",s.formula?pct(s.formula.learningMultiplier):"—"],["Ruch DEX (wzór GMS)",s.formula?pct(s.formula.movementMultiplier):"—"],["Obrażenia wręcz (wzór GMS)",s.formula?pct(s.formula.meleeMultiplier):"—"]]);
  $("characterHistory").replaceChildren(...(s.history.length?s.history.map(x=>make("li",x.label+": "+x.choice)):[make("li","Brak zapisanej historii.")]));
  pairs($("characterAssets"),[["Monety przy bohaterze",num(s.coins)],["Bagaż przy wrakach",s.baggage.available?(s.baggage.count?s.baggage.count+" poz. w skrzyni":"Pusty"):"Brak danych bagażu"],["Monety w bagażu",s.baggage.available?num(s.baggage.coins):"—"],["Reputacja",num(s.reputation)],["Odnotowane kradzieże",num(s.crimes)]]);
  $("characterBaggage").textContent=s.baggage.available&&s.baggage.count?s.baggage.rows.map(r=>r.name+" ×"+r.quantity).join(" · "):"";
  $("characterEquipment").replaceChildren(...(s.equipment.length?s.equipment.map(e=>make("li",(SLOTS[e.slot]||e.slot)+": "+e.name)):[make("li","Brak założonego wyposażenia.")]));
 }
 function close(){if(panel.open)panel.close();}
 async function preview(){const rev=++revision,c=$("characterPortrait");c.dataset.ready="false";$("characterPortraitStatus").textContent="Podgląd sylwetki…";try{const ok=await drawHero(c,()=>rev===revision&&panel.open);if(rev===revision&&panel.open){c.dataset.ready=String(Boolean(ok));$("characterPortraitStatus").textContent=ok?"Sylwetka CTL":"Podgląd niedostępny";}}catch{if(rev===revision&&panel.open)$("characterPortraitStatus").textContent="Podgląd niedostępny";}}
 function open(){if(panel.open||!canOpen())return;onOpen();render();panel.showModal();panel.scrollTop=0;preview();}
 $("openCharacter").onclick=open;$("characterClose").onclick=close;panel.addEventListener("close",()=>{revision++;onClose();});
 return {open,close,active:()=>panel.open,render};
}
