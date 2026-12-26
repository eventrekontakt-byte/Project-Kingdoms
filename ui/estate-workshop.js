import {FACILITIES,WORKERS,workshopPreview,workshopStockUsed,STOCK_LIMIT,recipesFor} from "../systems/estate-production.js?v=1.0.0";
import {METHODS} from "../systems/crafting-catalog.js?v=1.0.0";
import {definition} from "../systems/inventory.js?v=1.2.0";
import {QUALITY_LABELS} from "../assets/catalogs/items/item-catalog.js?v=1.3.3";
import {itemIcon} from "./item-art.js?v=1.0.0";
const costText=o=>Object.entries(o).map(([id,n])=>definition(id).name+" ×"+n).join(" · ");
export function workshopTools({el,btn,dialog,tool,choose}){
 const wrap=el("section","",dialog);wrap.className="estate-workshop";
 el("strong","Warsztaty",wrap);
 const select=el("select","",wrap);select.setAttribute("aria-label","Rodzaj warsztatu");
 for(const [kind,f] of Object.entries(FACILITIES)){const option=el("option",f.name+" · "+costText(f.cost),select);option.value=kind;option.selected=tool==="workshop:"+kind;}
 select.onchange=()=>choose("workshop:"+select.value);
 const active=tool.startsWith("workshop:");
 btn(active?"Ustaw na wolnym polu":"Wybierz stanowisko",()=>choose("workshop:"+select.value),wrap,active);
 el("p",active?"Wybierz wolne pole wnętrza. Budowa wymaga podejścia do działki.":"Dotknij gotowego stanowiska w planie wnętrza, aby zarządzać produkcją.",wrap);
}
export function renderEstateWorkshop({el,btn,dialog,state,b,pos,action,settings}){
 const w=b.workshops?.[pos];if(!w)return;
 const section=el("section","",dialog);section.className="estate-workshop";section.setAttribute("data-workshop-position",String(pos));
 el("strong",FACILITIES[w.kind].name+" · stanowisko "+(Number(pos)+1),section);
 const metrics=el("div","",section);metrics.className="estate-workshop-metrics";
 el("span","Narzędzia "+w.tool+"%",metrics);el("span","Stanowisko "+w.condition+"%",metrics);el("span","Magazyn "+workshopStockUsed(w)+"/"+STOCK_LIMIT,metrics);el("span","Wyroby "+w.completed+" · płace "+w.wages+" m",metrics);
 if(w.tool<100||w.condition<100){const repair=btn("Napraw · deska + sztabka · 30 min",()=>action("workshop_repair",{pos}),section);repair.disabled=Boolean(w.queue.length);}
 el("h4","Pracownik",section);
 if(w.worker){
  const grade=WORKERS[w.worker];
  el("p",grade.name+" · poziom "+grade.level+" · "+grade.rate+" m/godz. zlecenia · zmiana 08:00–16:00",section);
  btn(w.paused?"Wznów pracę":"Wstrzymaj pracę",()=>action("workshop_pause",{pos,paused:!w.paused}),section);
  const dismiss=btn("Zakończ umowę",()=>action("workshop_dismiss",{pos}),section);dismiss.disabled=Boolean(w.queue.length);
 }else{
  const hire=el("select","",section);hire.setAttribute("aria-label","Kwalifikacje pracownika");
  for(const [grade,v] of Object.entries(WORKERS)){const option=el("option",v.name+" · poziom "+v.level+" · "+v.rate+" m/godz.",hire);option.value=grade;}
  btn("Zatrudnij na zlecenia",()=>action("workshop_hire",{pos,grade:hire.value||"apprentice"}),section);
  el("p","Płacisz za konkretne zamówienia. Pracownik wykonuje je podczas zmiany, także pod twoją nieobecność.",section);
 }
 el("h4","Produkcja",section);
 const recipes=recipesFor(w.kind),recipe=el("select","",section);recipe.setAttribute("aria-label","Receptura warsztatu");
 if(!recipes.some(r=>r.id===settings.recipe))settings.recipe=recipes[0].id;
 for(const r of recipes){const option=el("option",definition(r.output).name+" ×"+r.quantity,recipe);option.value=r.id;option.selected=settings.recipe===r.id;}
 const params=el("div","",section);params.className="estate-workshop-settings";
 const method=el("select","",params);method.setAttribute("aria-label","Metoda warsztatu");
 for(const [id,m] of Object.entries(METHODS)){const option=el("option",m.label,method);option.value=id;option.selected=settings.method===id;}
 const amount=el("input","",params);amount.type="number";amount.min=1;amount.max=20;amount.step=1;amount.value=String(settings.batches);amount.setAttribute("aria-label","Liczba partii warsztatu");
 const preview=el("div","",section);preview.className="estate-workshop-preview";
 const controls=el("div","",section);controls.className="estate-workshop-controls";
 function current(){return {pos,recipe:settings.recipe,batches:settings.batches,method:settings.method};}
 function row(title,mode){
  const p=workshopPreview(state,w,settings.recipe,settings.batches,settings.method,mode);
  const box=el("div","",preview);box.className="estate-workshop-plan";
  el("b",title,box);
  if(p.minutes!==undefined){
   el("div",p.quantity+" szt. · "+p.minutes+" min · "+(mode==="order"?p.wage+" monet płacy":p.energy+" energii")+" · "+(p.quality?QUALITY_LABELS[p.quality.quality]+" ("+Math.round(p.quality.score)+")":"—"),box);
   for(const v of p.materials){const a=el("span",definition(v.itemId).name+" "+v.have+"/"+v.need,box);a.className=v.have>=v.need?"available":"missing";}
  }
  if(p.message)el("p",p.message,box).className="missing";
  const a=btn(mode==="personal"?"Wytwórz osobiście":"Dodaj zlecenie",()=>action(mode==="personal"?"workshop_personal":"workshop_order",current()),controls);a.disabled=!p.ok;
 }
 function update(){
  preview.replaceChildren();controls.replaceChildren();row("Własna praca","personal");row("Zlecenie pracownikowi","order");
 }
 recipe.onchange=()=>{settings.recipe=recipe.value;update();};
 method.onchange=()=>{settings.method=method.value;update();};
 amount.oninput=()=>{settings.batches=Number(amount.value);update();};
 update();
 el("h4","Kolejka · "+w.queue.length+"/6",section);
 if(!w.queue.length)el("p","Brak zleceń.",section);
 for(const [i,o] of w.queue.entries()){
  const line=el("div","",section);line.className="estate-workshop-order";line.setAttribute("data-order",String(o.id));
  const r=recipes.find(v=>v.id===o.recipe);
  el("b",(i+1)+". "+definition(r.output).name+" ×"+(r.quantity*o.batches),line);
  el("div",(w.paused?"Wstrzymane":i?"Oczekujące":"W realizacji")+" · pozostało "+o.remaining+"/"+o.minutes+" min · "+o.wage+" m",line);
  const progress=el("progress","",line);progress.max=o.minutes;progress.value=o.minutes-o.remaining;
  if(o.remaining===o.minutes)btn("Anuluj i zwróć materiały do magazynu",()=>action("workshop_cancel",{pos,order:o.id}),line);
 }
 el("h4","Magazyn warsztatu",section);
 if(!w.stock.length)el("p","Pusty.",section);
 for(const row of w.stock){
  const line=el("div","",section);line.className="estate-workshop-stock";
  const img=el("img","",line);img.src=itemIcon(definition(row.itemId));img.alt="";
  el("span",definition(row.itemId).name+" ×"+row.quantity+" · "+QUALITY_LABELS[row.quality],line);
  const n=el("input","",line);n.type="number";n.min=1;n.max=row.quantity;n.step=1;n.value=String(row.quantity);n.setAttribute("aria-label","Ilość: "+definition(row.itemId).name);
  btn("Zabierz",()=>action("workshop_take",{pos,uid:row.uid,quantity:Number(n.value)}),line);
 }
 if(!w.queue.length&&!w.stock.length&&!w.worker){const confirm=el("label","",section);const c=el("input","",confirm);c.type="checkbox";el("span"," Potwierdzam rozbiórkę bez odzyskania materiałów.",confirm);btn("Usuń stanowisko",()=>action("workshop_remove",{pos,confirm:c.checked===true}),section);}
}
