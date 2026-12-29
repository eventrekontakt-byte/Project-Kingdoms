import {CRAFT_SKILLS,METHODS,craftingRecipes,craftPreview,repairCandidates,repairPreview,salvageCandidates,salvagePreview,improvementCandidates,improvementPreview} from "../systems/brzezina-crafting.js?v=1.0.0";
import {definition,itemName} from "../systems/inventory.js?v=1.2.0";
import {QUALITY_LABELS} from "../assets/catalogs/items/item-catalog.js?v=1.3.7";
import {itemIcon} from "./item-art.js?v=1.0.0";
export function closeCraftWindow(){const d=document.getElementById("craftPanel");if(d){if(d.open)d.close();d.remove();}}
export function openCraftWindow({state,object,commit,repair,salvage,improve,onClose}){
 closeCraftWindow();
 const recipes=craftingRecipes(object);if(!recipes.length)return null;
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 const button=(txt,fn,cls)=>{const e=make("button",cls,txt);e.type="button";e.onclick=fn;return e;};
 const art=id=>{const img=make("img","craft-icon");img.src=itemIcon(definition(id));img.alt="";img.draggable=false;return img;};
 const d=make("dialog","craft-window");d.id="craftPanel";d.setAttribute("aria-labelledby","craftTitle");let recipe=recipes[0],repairUid=null,salvageUid=null,improveUid=null,confirmSalvage=false,busy=false,closed=false;
 const finish=()=>{if(closed)return;closed=true;closeCraftWindow();onClose?.();};
 const heading=make("header","craft-header"),title=make("h2","",object.name);title.id="craftTitle";heading.append(title,button("Wróć",finish));
 const body=make("div","craft-body"),list=make("div","craft-list"),detail=make("section","craft-detail");list.setAttribute("aria-label","Receptury");
 const hero=make("div","craft-product"),productTitle=make("h3");hero.append(productTitle);
 const skill=make("p","craft-skill"),materials=make("div","craft-materials"),settings=make("div","craft-settings"),methodLabel=make("label","","Metoda"),method=make("select");method.id="craftMethod";methodLabel.htmlFor=method.id;method.setAttribute("aria-label","Metoda produkcji");
 for(const [id,m] of Object.entries(METHODS))method.append(new Option(m.label,id));method.value="standard";methodLabel.append(method);
 const countLabel=make("label","","Liczba partii"),count=make("input");count.id="craftQuantity";count.type="number";count.min="1";count.max="20";count.step="1";count.value="1";count.inputMode="numeric";count.setAttribute("aria-label","Liczba partii");countLabel.htmlFor=count.id;
 const counter=make("div","craft-counter");counter.append(button("−",()=>change(-1)),count,button("+",()=>change(1)));countLabel.append(counter);settings.append(methodLabel,countLabel);
 const stats=make("div","craft-stats"),status=make("p","craft-status");status.id="craftStatus";status.setAttribute("role","status");const action=button("Wytwórz",produce,"craft-confirm");action.id="craftConfirm";
 const personalize=make("div","craft-settings"),operation=make("select"),nameField=make("input"),engravingField=make("input");
 operation.append(new Option("Ulepsz jakość","upgrade"),new Option("Nazwa i napis","personalize"));operation.setAttribute("aria-label","Rodzaj modyfikacji");
 const nameLabel=make("label","","Własna nazwa (40 znaków)"),engraveLabel=make("label","","Napis / grawer (64 znaki)");nameField.maxLength=40;engravingField.maxLength=64;nameLabel.append(nameField);engraveLabel.append(engravingField);
 personalize.append(operation,nameLabel,engraveLabel);personalize.style.display="none";operation.onchange=()=>render();nameField.oninput=engravingField.oninput=()=>render();
 detail.append(hero,skill,materials,settings,personalize,stats,status,action);body.append(list,detail);d.append(heading,body);document.body.appendChild(d);
 function batches(){return Number(count.value);}
 function change(delta){count.value=String(Math.max(1,Math.min(20,(Number(count.value)||1)+delta)));render();}
 function render(message=""){
  if(closed)return;
  list.replaceChildren(...recipes.map(r=>{const b=button("",()=>{recipe=r;repairUid=salvageUid=improveUid=null;confirmSalvage=false;render();},"craft-recipe");b.dataset.recipe=r.id;b.setAttribute("aria-pressed",String(!repairUid&&!salvageUid&&!improveUid&&recipe===r));b.append(art(r.output),make("span","",definition(r.output).name),make("small","","×"+r.quantity));return b;}));
  const available=repairCandidates(state,object);
  if(available.length){list.append(make("h4","","Naprawy"));for(const row of available){const b=button("",()=>{repairUid=row.uid;salvageUid=improveUid=null;confirmSalvage=false;render();},"craft-recipe");b.setAttribute("aria-pressed",String(repairUid===row.uid));b.append(art(row.itemId),make("span","",itemName(row)),make("small","",Math.round(row.condition)+"%"));list.append(b);}}
  const dismantle=salvageCandidates(state,object);
  if(dismantle.length){list.append(make("h4","","Demontaż"));for(const row of dismantle){const b=button("",()=>{salvageUid=row.uid;repairUid=improveUid=null;confirmSalvage=false;render();},"craft-recipe");b.setAttribute("aria-pressed",String(salvageUid===row.uid));b.append(art(row.itemId),make("span","",itemName(row)),make("small","",Math.round(row.condition)+"%"));list.append(b);}}
  const upgrades=improvementCandidates(state,object);
  if(upgrades.length){list.append(make("h4","","Ulepszanie i personalizacja"));for(const row of upgrades){const b=button("",()=>{improveUid=row.uid;repairUid=salvageUid=null;confirmSalvage=false;operation.value="upgrade";nameField.value=row.customName||"";engravingField.value=row.engraving||"";render();},"craft-recipe");b.setAttribute("aria-pressed",String(improveUid===row.uid));b.append(art(row.itemId),make("span","",itemName(row)),make("small","",QUALITY_LABELS[row.quality]));list.append(b);}}
  const modified=upgrades.find(v=>v.uid===improveUid);personalize.style.display=modified?"":"none";
  if(modified){
   const kind=operation.value,p=improvementPreview(state,object,modified.uid,kind,nameField.value,engravingField.value);
   settings.hidden=true;settings.style.display="none";nameLabel.style.display=engraveLabel.style.display=kind==="personalize"?"":"none";
   hero.replaceChildren(art(modified.itemId),productTitle);productTitle.textContent=itemName(modified);
   skill.textContent=kind==="upgrade"?QUALITY_LABELS[modified.quality]+" → "+(QUALITY_LABELS[p.next]||"maksimum")+" · "+p.skill.label+" "+p.skill.level+"/"+(p.level??"—"):"Nazwa i napis pozostaną przypisane do tego samego przedmiotu.";
   materials.replaceChildren(make("h4","","Materiały"),...(p.materials||[]).map(r=>{const el=make("div","craft-material");el.dataset.enough=String(r.have>=r.need);el.append(art(r.itemId),make("span","",definition(r.itemId).name),make("strong","",r.have+" / "+r.need));return el;}));
   stats.replaceChildren(...[["Czas",p.minutes+" min"],["Energia",p.energy],["Opłata",p.fee+" m"]].map(([label,value])=>{const el=make("div");el.append(make("span","",label),make("strong","",String(value)));return el;}));
   status.textContent=message||p.message||"Pochodzenie, twórca i rzadkość pozostają bez zmian.";status.dataset.error=String(!p.ok&&!message);action.disabled=busy||!p.ok||!improve;action.textContent=kind==="upgrade"?"Ulepsz jakość":"Zapisz nazwę i napis";return;
  }
  improveUid=null;
  const scrap=dismantle.find(v=>v.uid===salvageUid);
  if(scrap){
   const p=salvagePreview(state,object,scrap.uid);
   settings.hidden=true;settings.style.display="none";hero.replaceChildren(art(scrap.itemId),productTitle);productTitle.textContent=itemName(scrap);
   skill.textContent="Stan "+Math.round(scrap.condition)+"% · przedmiot zostanie bezpowrotnie zniszczony.";
   materials.replaceChildren(make("h4","","Odzysk surowców"),...(p.recover||[]).map(r=>{const el=make("div","craft-material");el.append(art(r.itemId),make("span","",definition(r.itemId).name),make("strong","","×"+r.quantity));return el;}));
   stats.replaceChildren(...[["Czas",p.minutes+" min"],["Energia",p.energy],["Opłata",p.fee+" m"],["Jakość odzysku",QUALITY_LABELS[p.quality]||"—"]].map(([label,value])=>{const el=make("div");el.append(make("span","",label),make("strong","",String(value)));return el;}));
   status.textContent=message||p.message||(confirmSalvage?"Potwierdź nieodwracalny demontaż.":"Odzyskasz tylko część surowców.");status.dataset.error=String(!p.ok&&!message);action.disabled=busy||!p.ok||!salvage;action.textContent=confirmSalvage?"Potwierdź demontaż":"Rozmontuj";return;
  }
  salvageUid=null;confirmSalvage=false;
  const target=available.find(v=>v.uid===repairUid);
  settings.hidden=!!target;settings.style.display=target?"none":"";
  if(target){
   const p=repairPreview(state,object,target.uid);
   hero.replaceChildren(art(target.itemId),productTitle);productTitle.textContent=itemName(target);
   skill.textContent="Stan "+Math.round(target.condition)+"% → 100% · jakość: "+QUALITY_LABELS[target.quality];
   materials.replaceChildren(make("h4","","Materiały do naprawy"),...(p.materials||[]).map(r=>{const el=make("div","craft-material");el.dataset.enough=String(r.have>=r.need);el.append(art(r.itemId),make("span","",definition(r.itemId).name),make("strong","",r.have+" / "+r.need));return el;}));
   stats.replaceChildren(...[["Czas",p.minutes+" min"],["Energia",p.energy],["Opłata",p.fee+" m"]].map(([label,value])=>{const el=make("div");el.append(make("span","",label),make("strong","",String(value)));return el;}));
   status.textContent=message||p.message||"Naprawa zachowuje jakość, twórcę i pochodzenie.";status.dataset.error=String(!p.ok&&!message);action.disabled=busy||!p.ok||!repair;action.textContent="Napraw";return;
  }
  repairUid=null;
  const preview=craftPreview(state,object,recipe.id,batches(),method.value);
  const image=art(recipe.output);hero.replaceChildren(image,productTitle);productTitle.textContent=definition(recipe.output).name+" ×"+(preview.quantity??recipe.quantity);
  skill.textContent=CRAFT_SKILLS[recipe.skill]+" · poziom "+(preview.skill?.level??0)+"/100 · wymagany "+recipe.minLevel+" · "+(preview.skill?.next?preview.skill.xp+"/"+preview.skill.next+" XP":"MAX");
  materials.replaceChildren(make("h4","","Surowce"),...(preview.materials||Object.entries(recipe.inputs).map(([itemId,need])=>({itemId,need,have:0}))).map(r=>{const row=make("div","craft-material");row.dataset.itemId=r.itemId;row.dataset.enough=String(r.have>=r.need);row.append(art(r.itemId),make("span","",definition(r.itemId).name),make("strong","",r.have+" / "+r.need));return row;}));
  const data=[["Czas",preview.minutes===undefined?"—":preview.minutes+" min"],["Energia",preview.energy??"—"],["Opłata",preview.fee===undefined?"—":preview.fee+" m / "+preview.availableCoins+" m"],["Przewidywana jakość",preview.quality?QUALITY_LABELS[preview.quality.quality]+" ("+Math.round(preview.quality.score)+")":"—"]];
  if(preview.support)data.push(["Wsparcie specjalisty","+"+preview.support.bonus+" pkt jakości"]);
  stats.replaceChildren(...data.map(([label,value])=>{const row=make("div","");row.append(make("span","",label),make("strong","",String(value)));return row;}));
  status.textContent=message||preview.message||(recipe.fire?"Piec musi pozostać rozpalony podczas całej partii.":recipe.id==="smelt-iron"?"Węgiel drzewny jest zużywany jako paliwo każdej partii.":"Narzędzia stanowiska są dostępne w ramach usługi.");
  status.dataset.error=String(!preview.ok&&!message);action.disabled=busy||!preview.ok;action.textContent="Wytwórz "+(preview.quantity??recipe.quantity)+" szt.";
 }
 function produce(){
  if(busy||!d.open||closed)return;if(salvageUid&&!confirmSalvage){confirmSalvage=true;render();return;}busy=true;action.disabled=true;
  const r=improveUid?improve(improveUid,operation.value,nameField.value,engravingField.value):salvageUid?salvage(salvageUid):repairUid?repair(repairUid):commit(recipe.id,batches(),method.value);busy=false;confirmSalvage=false;render(r.message);
 }
 method.onchange=()=>render();count.oninput=()=>render();d.addEventListener("cancel",e=>{e.preventDefault();finish();});
 render();d.showModal();return d;
}
