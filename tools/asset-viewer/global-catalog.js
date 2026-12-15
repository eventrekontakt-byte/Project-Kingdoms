import {FAUNA_ART} from "../../assets/catalogs/fauna/fauna-art-v1.js?v=1.0.0";
import {mergeCtl} from "../../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
import {readOverrides,mergeEntry} from "../../engine/asset-overrides.js?v=0.3.50";
import {setupAssetManager} from "./asset-manager.js?v=1.2.0";
import {renderLayer} from "../../assets/catalogs/characters/layer-art.mjs?v=1.1.0";
export const normalize=s=>String(s??"").toLocaleLowerCase("pl").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/[._-]/g," ");
const labels={FTL:"Meble",ATL:"Architektura",OTL:"Dekoracje",NTL:"Natura",CTL:"Postacie"};
const categories={building:"Bryły budynków",roof:"Dachy",exterior:"Elewacje",terrain:"Teren",sleep:"Sen",heating:"Ogrzewanie",craft:"Rzemiosło",sacred:"Religia i ceremonie",military:"Wojsko",agriculture:"Rolnictwo",specialized:"Wyposażenie specjalistyczne",trade:"Handel",storage:"Przechowywanie",seating:"Siedzenia",table:"Stoły",tables:"Stoły",work:"Stanowiska pracy",cooking:"Gotowanie",light:"Oświetlenie",hygiene:"Higiena",floor:"Podłogi",wall:"Ściany",door:"Drzwi",stairs:"Schody",clothing:"Ubrania",armor:"Pancerze",hair:"Włosy i zarost",headgear:"Nakrycia głowy",accessories:"Akcesoria",heldEquipment:"Trzymane wyposażenie",body:"Sylwetki"};
const styles={fallow:"Ugór",sown:"Zasiane",growing:"Rosnące",ripe:"Dojrzałe",plain:"Prosty",artisan:"Rzemieślniczy",ornate:"Ozdobny",default:"Domyślny",ready:"Gotowa do zbioru",harvested:"Po zbiorze",regrowing:"Odrastająca",open:"Otwarte",closed:"Zamknięte",locked:"Zablokowane",up:"W górę",down:"W dół",south:"Przód",north:"Tył",east:"Prawo",west:"Lewo"};
const variantLabel=v=>[v.state?styles[v.state]||v.state:null,styles[v.id]||v.id].filter(Boolean).join(" · ");
export async function setupGlobalCatalog(base){
 const $=id=>document.getElementById(id),read=async p=>{const r=await fetch(new URL(p,base));if(!r.ok)throw Error(p);return r.json();};
 const manifest=await readOverrides(base),manager=setupAssetManager(base,manifest);
 const sources={FTL:"furniture/FTL_1.0.json",ATL:"architecture/ATL_1.0.json",OTL:"objects/OTL_1.0.json",NTL:"nature/NTL_1.0.json",CTL:"characters/CTL_1.0.json"};
 const results=await Promise.allSettled(Object.entries(sources).map(async ([id,p])=>[id,await read("assets/catalogs/"+p)])),entries=[],failures=[];
 for(const result of results){if(result.status==="rejected"){failures.push(result.reason.message);continue;}const [lib,raw]=result.value,data=lib==="CTL"?mergeCtl(raw,manifest):raw;
  if(lib==="CTL"){
   for(const e of data.entries){const race=data.races.find(r=>r.id===e.raceId),build=data.builds.find(b=>b.id===e.build);entries.push({lib,id:e.id,name:race.name+" · "+build.name,category:"Sylwetki",footprint:e.footprint,variants:Object.entries(e.directions).map(([id,sprite])=>({id,sprite})),terms:e.raceId+" "+e.build});}
   const body=data.entries.find(e=>e.raceId==="human"&&e.build==="balanced");
   for(const o of data.overlayCatalog.options){const variants=data.directions.map(d=>({id:d,svg:renderLayer(body,d,o)}));entries.push({lib,id:"ctl."+o.layer+"."+o.id,name:o.name,category:categories[o.layer]||o.layer,variants,terms:o.id+" "+o.layer,procedural:true});}
  }else for(const definition of data.entries){const e=mergeEntry(lib,definition,manifest);const category=lib==="OTL"?data.themes.find(t=>t.id===e.theme)?.name:lib==="NTL"?data.categories.find(t=>t.id===e.category)?.name:categories[e.category]||e.category;entries.push({lib,definition,id:e.id,name:e.name,category:category||"Inne",footprint:e.footprint,variants:e.variants||[],terms:[e.sourceRef?.id,e.subcategory,e.theme,e.mount,...(e.biomes||[]),e.interactionType,e.pack,...(e.tags||[]),...(e.settlementTypes||[])].filter(Boolean).join(" ")});}
 }
 for(const a of Object.values(FAUNA_ART))entries.push({lib:"CTL",id:a.id,name:a.name,category:"Zwierzęta",variants:[...Object.entries(a.directions).map(([id,sprite])=>({id,sprite})),{id:"atlas",sprite:a.atlas}],terms:"fauna zwierzę "+a.name,fauna:true});
 for(const e of entries)e.search=normalize([e.name,e.id,e.lib,labels[e.lib],e.category,e.terms,...e.variants.map(variantLabel)].join(" "));
 const pageSize=36,grid=$("globalGrid"),dialog=$("assetDetail");let page=0,active=null;
 const element=(tag,str)=>{const e=document.createElement(tag);if(str!==undefined)e.textContent=str;return e;};
 const imageSrc=v=>v.sprite?new URL(v.sprite,base).href:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(v.svg);
 function refreshCategories(){const lib=$("globalLibrary").value,previous=$("globalCategory").value,values=[...new Set(entries.filter(e=>!lib||e.lib===lib).map(e=>e.category))].sort((a,b)=>a.localeCompare(b,"pl"));$("globalCategory").replaceChildren(new Option("Wszystkie",""),...values.map(c=>new Option(c,c)));if(values.includes(previous))$("globalCategory").value=previous;}
 function render(){
  const terms=normalize($("globalSearch").value).trim().split(/\s+/).filter(Boolean),lib=$("globalLibrary").value,cat=$("globalCategory").value,ready=$("globalReady").checked,byLib=$("globalSort").value==="library";
  const found=entries.filter(e=>(!lib||e.lib===lib)&&(!cat||e.category===cat)&&(!ready||e.variants.length)&&terms.every(t=>e.search.includes(t))).sort((a,b)=>(byLib?a.lib.localeCompare(b.lib):0)||a.name.localeCompare(b.name,"pl")||a.id.localeCompare(b.id));
  const pages=Math.max(1,Math.ceil(found.length/pageSize));page=Math.min(page,pages-1);grid.replaceChildren();
  $("globalCount").textContent=found.length+" wyników / "+entries.length+" definicji"+(failures.length?" · Nie wczytano "+failures.length+" katalogów":"");
  $("globalPage").textContent=(page+1)+" / "+pages;$("globalPrev").disabled=page===0;$("globalNext").disabled=page>=pages-1;
  for(const e of found.slice(page*pageSize,(page+1)*pageSize)){
   const card=element("button"),thumb=element("div");card.type="button";card.className="av-card";card.dataset.asset=e.id;thumb.className="av-thumbnail";
   const v=e.variants.find(v=>v.state==="ready"||v.id==="south")||e.variants[0];if(v){const img=element("img");img.src=imageSrc(v);img.alt="";img.loading="lazy";thumb.append(img);}else thumb.append(element("small","Brak grafiki"));
   const tag=element("span",e.lib+" · "+e.category);tag.className="av-tag";const count=element("span",e.variants.length+" wariantów"+(e.procedural?" · generowane":""));count.className="av-variant-count";card.append(thumb,tag,element("strong",e.name),element("small",e.id),count);card.onclick=()=>open(e);grid.append(card);
  }
  if(!found.length)grid.append(element("p","Nie znaleziono grafik. Zmień wyszukiwanie lub wyczyść filtry."));
 }
 function open(e){
  active=e;$("assetDetailName").textContent=e.name;$("assetDetailMeta").textContent=e.lib+" · "+e.category+" · "+e.id+(e.footprint?" · "+e.footprint.w+"×"+e.footprint.h+" kafli":"");$("assetDetailNotice").textContent="";
  $("assetDetailVariant").replaceChildren(...e.variants.map((v,i)=>new Option(variantLabel(v),String(i))));
  $("assetDetailVariant").disabled=!e.variants.length;updateVariant();manager.open(e,0);document.getElementById("amPanel").open=false;dialog.showModal();
 }
 function updateVariant(){
  const v=active?.variants[Number($("assetDetailVariant").value)],img=$("assetDetailImage"),link=$("assetDetailLink");
  img.hidden=!v;link.hidden=!v?.sprite;
  if(v){img.src=imageSrc(v);img.alt=active.name+" · "+variantLabel(v);if(v.sprite)link.href=imageSrc(v);}
  else{img.removeAttribute("src");img.alt="";}
  $("assetDetailInfo").textContent=!v?"Brak opracowanej grafiki.":active.fauna?"Atlas 4 kierunki × 5 klipów · podgląd animacji w sekcji Postacie. "+variantLabel(v):active.procedural?"Nakładka generowana dla średniej sylwetki człowieka; inne proporcje w kreatorze postaci.":variantLabel(v)+" · "+v.sprite;
 }
 $("assetDetailVariant").onchange=updateVariant;$("assetDetailClose").onclick=()=>{if(manager.canClose())dialog.close();};dialog.addEventListener("cancel",e=>{if(!manager.canClose())e.preventDefault();});
 $("assetDetailCopy").onclick=async()=>{if(!active)return;try{await navigator.clipboard.writeText(active.id);$("assetDetailNotice").textContent="Skopiowano ID";}catch{$("assetDetailNotice").textContent=active.id;}};
 $("globalLibrary").onchange=()=>{page=0;refreshCategories();render();};
 for(const id of ["globalSearch","globalCategory","globalSort","globalReady"])$(id).addEventListener("input",()=>{page=0;render();});
 $("globalReset").onclick=()=>{$("globalSearch").value="";$("globalLibrary").value="";$("globalCategory").value="";$("globalSort").value="name";$("globalReady").checked=true;page=0;refreshCategories();render();};
 $("globalPrev").onclick=()=>{page--;render();};$("globalNext").onclick=()=>{page++;render();};
 refreshCategories();render();
}
