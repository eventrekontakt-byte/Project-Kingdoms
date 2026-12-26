import {employmentState,EMPLOYERS,DAILY_WORK_MINUTES} from "../systems/employment.js?v=1.0.0";
import {professionRows,selectProfession} from "../systems/professions.js?v=1.0.0";
import {trainingDirectory} from "../systems/training.js?v=1.0.0";
import {socialRows} from "../systems/social-checks.js?v=1.0.0";
import {maxMana,normalizeMagic} from "../systems/magic.js?v=1.0.0";
import {specializationRows,advanceSpecialization} from "../systems/specializations.js?v=1.0.0";
import {attributeCost,spendAttribute,perkRows,spendPerk} from "../systems/progression.js?v=1.0.0";
import {craftingRows} from "../systems/brzezina-crafting.js?v=1.0.0";
import {gatheringRows} from "../systems/world-items.js?v=1.6.0";
import {characterSheet} from "../systems/character-sheet.js?v=1.2.0";
import {SLOTS} from "../assets/catalogs/items/item-catalog.js?v=1.3.6";
export function setupCharacterSheet({getState,canOpen,onOpen,onClose,onCareerChange=()=>{},drawHero=async()=>false}){
 const $=id=>document.getElementById(id),panel=$("characterPanel");
 let revision=0;
 const make=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=String(value);return el;};
 const num=v=>v==null?"—":Number(v.toFixed(2)).toLocaleString("pl-PL");
 const signed=v=>v==null?"—":(v>0?"+":"")+num(v);
 const pct=v=>Math.round(v*100)+"%";
 function pairs(host,rows){host.replaceChildren(...rows.flatMap(([label,value])=>[make("dt",label),make("dd",value)]));}
 function renderSpecializations(){
  const group=$("characterSpecializationFilter").value,rows=specializationRows(getState().player).filter(s=>s.group===group);
  $("characterSpecializations").replaceChildren(...rows.map(s=>{
   const row=make("div");row.className="character-perk";row.dataset.specialization=s.id;
   const content=make("div");content.append(make("strong",s.label+" · "+s.rank+"/5"),make("p","+"+s.bonus+"% · "+(s.effect==="damage"?"obrażenia tego ataku":"ocena jakości tej receptury")),make("small",s.rank===5?"Poziom maksymalny":s.skillLabel+": "+s.base+"/"+s.requiredLevel+" · Praktyka: "+s.practice+"/"+s.requiredPractice));
   const b=make("button",s.rank===5?"MAX":"Rozwiń do "+(s.rank+1)+"/5");b.type="button";b.disabled=!s.available;b.onclick=()=>{if(advanceSpecialization(getState().player,s.id)){ $("characterSpecializationStatus").textContent="Rozwinięto: "+s.label+" · "+(s.rank+1)+"/5.";render();}};row.append(content,b);return row;
  }));
 }
 function renderCareers(){
  const state=getState(),rows=professionRows(state),filter=$("characterProfessionFilter").value,focus=rows.find(p=>p.focused);
  $("characterProfessionFocus").textContent=focus?"Obserwowana profesja: "+focus.label:"Nie obserwujesz żadnej profesji.";
  $("characterProfessionClear").disabled=!focus;
  const work=employmentState(state);
  $("characterEmploymentStatus").textContent="Dziś: "+work.minutes+" / "+DAILY_WORK_MINUTES+" min · wykonane prace: "+work.shifts+" · zarobiono: "+work.earnings+" monet";
  $("characterEmployers").replaceChildren(...EMPLOYERS.map(e=>make("p",e.name+" · "+(e.town==="brzezina_001"?"Brzezina":"Koronogród"))));
  $("characterProfessions").replaceChildren(...rows.filter(p=>filter==="all"||p.group===filter).map(p=>{
   const row=make("div");row.className="character-perk";const body=make("div"),title=make("strong",p.label+" · "+p.title);
   const bar=make("progress");bar.max=100;bar.value=p.competence;bar.setAttribute("aria-label",p.label+" — kompetencje");
   body.append(title,make("p",p.competence+"/100 · "+p.skills.map(s=>s.label+" "+s.level).join(" · ")),bar,make("small","Mnożnik płacy: ×"+p.factor.toLocaleString("pl-PL")+(p.formal?" · Potwierdzenie: "+(p.certificate?p.recognized:"brak"):"")),make("p","Reputacja: Brzezina "+p.reputation.brzezina_001+" · Koronogród "+p.reputation.city_001));
   const b=make("button",p.focused?"Obserwowana":"Obserwuj");b.type="button";b.disabled=p.focused;b.onclick=()=>{if(selectProfession(state,p.id)){onCareerChange();renderCareers();}};row.append(body,b);return row;
  }));
 }
 function render(){
  const s=characterSheet(getState()),p=s.progression;
  $("characterLevel").textContent="Poziom "+p.level+" / 100 · "+p.totalXP.toLocaleString("pl-PL")+" XP łącznie";
  $("characterXP").max=p.next||1;$("characterXP").value=p.next?p.xp:1;
  $("characterXPText").textContent=p.next?p.xp+" / "+p.next+" XP do awansu":"Maksymalny poziom";
  $("characterPoints").textContent="Punkty atrybutów: "+p.attributePoints+" · Punkty atutów: "+p.perkPoints+" / "+p.perkPointsEarned+" (wydane: "+p.perkPointsSpent+")";
  $("characterDevelop").replaceChildren(...s.attributes.map(a=>{const b=make("button"),cost=attributeCost(a.base+1);b.type="button";b.textContent=a.label+" +1 · "+(cost?cost+" pkt":"MAX");b.disabled=!cost||p.attributePoints<cost;b.onclick=()=>{if(spendAttribute(getState().player,a.id))render();};return b;}));
  const rows=perkRows(getState().player);
  const nodes=rows.map(perk=>{
   const row=make("div");row.className="character-perk skill-node";row.dataset.perk=perk.id;row.dataset.state=perk.owned?"owned":perk.available?"available":"locked";
   const text=make("div"),name=make("strong",perk.label+" · "+perk.group),description=make("p",perk.description),req=make("small", "Wymagania: "+perk.requirements.join(" · "));
   text.append(name,description,req);if(!perk.owned&&!perk.available){const note=make("small","Brakuje: "+perk.missing.join(", "));note.className="character-note";text.append(note);}
   const b=make("button",perk.owned?"Nabyty":"Nabądź · "+perk.cost+" pkt");b.type="button";b.disabled=!perk.available;b.onclick=()=>{if(spendPerk(getState().player,perk.id)){ $("characterPerkStatus").textContent="Nabyto atut: "+perk.label+". Wybór jest trwały.";render();}};row.append(text,b);return {perk,row};
  });
  const groups=[...new Set(rows.map(p=>p.group))];
  $("characterPerks").replaceChildren(...groups.map(group=>{const branch=make("section");branch.className="skill-branch";branch.append(make("h4",group));for(const {perk,row} of nodes.filter(n=>n.perk.group===group)){if(perk.requires){const link=make("span");link.className="skill-connection";link.setAttribute("aria-hidden","true");branch.append(link);}branch.append(row);}return branch;}));
  renderSpecializations();renderCareers();
  $("characterName").textContent=s.name;$("characterIdentity").textContent=s.race+" · "+s.build+" · "+s.mode;
  $("characterProfileNote").textContent=s.hasProfile?"Baza zawiera trwały rozwój; historia i kondycja modyfikują wynik.":"Starszy zapis / DEV: dostępne wartości robocze, brak pełnej historii.";
  $("characterAttributes").replaceChildren(...s.attributes.map(a=>{const tr=make("tr");tr.dataset.attribute=a.id;const th=make("th",a.label+" ("+a.id+")");th.scope="row";tr.append(th,make("td",num(a.base)),make("td",signed(a.lifepath)),make("td",signed(a.condition)),make("td",num(a.effective)));return tr;}));
  $("characterVitals").replaceChildren(...s.vitalRows.map(v=>{const row=make("div");row.dataset.stat=v.id;const line=make("div"),value=make("strong",num(v.value)+" / "+num(v.max)),bar=make("progress");line.append(make("span",v.label),value);bar.max=v.max;bar.value=v.value;bar.setAttribute("aria-label",v.label);row.append(line,bar);return row;}));
  pairs($("characterCombatSkills"),s.combatSkills.map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  pairs($("characterCraftingSkills"),craftingRows(getState().player).map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  pairs($("characterSocialSkills"),socialRows(getState().player).map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  const openTeachers=new Set([...$("characterTeachers").querySelectorAll("details[open]")].map(d=>d.dataset.teacher));
  $("characterTeachers").replaceChildren(...trainingDirectory(getState().player,{dev:getState().player.map==="brzezina_001.poligon"}).map(t=>{
   const details=make("details"),summary=make("summary",t.name+" · "+t.region);details.dataset.teacher=t.id;details.open=openTeachers.has(t.id);details.append(summary,...t.courses.map(c=>make("p",c.label+" · poziom "+c.level+" · uczy do "+c.cap)));return details;
  }));
  pairs($("characterGatheringSkills"),gatheringRows(getState().player).map(v=>[v.label,v.level+"/100 · "+(v.next?v.xp+"/"+v.next+" XP":"MAX")]));
  $("characterCondition").textContent=(s.conditionText||"Brak kar zdrowia i potrzeb")+" · Sprawność "+pct(s.condition.physical)+" · Regeneracja "+pct(s.condition.energy);
  pairs($("characterDerived"),[["Maksymalne HP",num(s.limits.hp)],["Maksymalna energia",num(s.limits.energy)],["Udźwig",num(s.load.capacity)+" kg"],["Obciążenie",num(s.load.mass)+" kg ("+pct(s.load.ratio)+")"],["Pancerz",s.armor.label+" · "+num(s.armor.protection)+" pkt"],["Kara pancerza","Ruch −"+pct(1-s.armor.speed)+" · regeneracja −"+pct(1-s.armor.energy)],["Ruch lokalny",s.movable?pct(s.speed)+" prędkości podstawowej":"Zablokowany"],["Regeneracja energii",num(s.regenPerSecond)+" pkt/s"],["Mana",normalizeMagic(getState().player.magic,getState().player)?num(getState().player.magic.mp)+" / "+num(maxMana(getState().player)):"Nieustalony potencjał"],...(normalizeMagic(getState().player.magic,getState().player)?[["Magia","Potencjał ujawniony · brak wyuczonych zaklęć"]]:[]),["Nauka (wzór GMS)",s.formula?pct(s.formula.learningMultiplier):"—"],["Ruch DEX (wzór GMS)",s.formula?pct(s.formula.movementMultiplier):"—"],["Obrażenia wręcz (wzór GMS)",s.formula?pct(s.formula.meleeMultiplier):"—"]]);
  $("characterHistory").replaceChildren(...(s.history.length?s.history.map(x=>make("li",x.label+": "+x.choice)):[make("li","Brak zapisanej historii.")]));
  pairs($("characterAssets"),[["Monety przy bohaterze",num(s.coins)],["Bagaż przy wrakach",s.baggage.available?(s.baggage.count?s.baggage.count+" poz. w skrzyni":"Pusty"):"Brak danych bagażu"],["Monety w bagażu",s.baggage.available?num(s.baggage.coins):"—"],["Reputacja",num(s.reputation)],["Reputacja w Brzezinie",num(getState().brzezina?.localReputation||0)],["Reputacja w Koronogrodzie",num(getState().cityEconomy?.localReputation||0)],["Odnotowane kradzieże",num(s.crimes)]]);
  $("characterBaggage").textContent=s.baggage.available&&s.baggage.count?s.baggage.rows.map(r=>r.name+" ×"+r.quantity).join(" · "):"";
  $("characterEquipment").replaceChildren(...(s.equipment.length?s.equipment.map(e=>make("li",(SLOTS[e.slot]||e.slot)+": "+e.name)):[make("li","Brak założonego wyposażenia.")]));
 }
 function close(){if(panel.open)panel.close();}
 async function preview(){const rev=++revision,c=$("characterPortrait");c.dataset.ready="false";$("characterPortraitStatus").textContent="Podgląd sylwetki…";try{const ok=await drawHero(c,()=>rev===revision&&panel.open);if(rev===revision&&panel.open){c.dataset.ready=String(Boolean(ok));$("characterPortraitStatus").textContent=ok?"Sylwetka CTL":"Podgląd niedostępny";}}catch{if(rev===revision&&panel.open)$("characterPortraitStatus").textContent="Podgląd niedostępny";}}
 function open(){if(panel.open||!canOpen())return;onOpen();$("characterPerkStatus").textContent="";$("characterSpecializationStatus").textContent="";render();panel.showModal();panel.scrollTop=0;preview();}
 $("characterProfessionFilter").onchange=renderCareers;
 $("characterProfessionClear").onclick=()=>{if(selectProfession(getState(),null)){onCareerChange();renderCareers();}};
 $("characterSpecializationFilter").onchange=renderSpecializations;
 $("openCharacter").onclick=open;$("characterClose").onclick=close;panel.addEventListener("close",()=>{revision++;onClose();});
 return {open,close,active:()=>panel.open,render};
}
