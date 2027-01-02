import {validateAtlas,validateAtlasRegistry,atlasContext,atlasPreview,atlasMatchesFilter,SIDE_KINDS,ACTIVITY_LABELS} from "../engine/world-atlas.js?v=2.0.0";
import {AtlasCamera} from "../engine/atlas-camera.js?v=1.0.0";
import {validateWorldAreas,hitWorldArea,areaBounds} from "../engine/atlas-areas.js?v=1.0.0";
import {validateDetailView,projectRegional,regionalPolyline,cameraPose,interpolatePose,screenProjection} from "../engine/atlas-projection.js?v=1.0.0";
import {ITEMS} from "../assets/catalogs/items/item-catalog.js?v=1.3.7";
import {FAUNA_SPECIES} from "../assets/catalogs/fauna/fauna-catalog.js?v=1.0.0";
import {regional as regionalSpecies} from "../systems/frontier.js?v=1.0.0";
const species={...FAUNA_SPECIES,...regionalSpecies};
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text)a.textContent=text;return a;};
const button=(id,label,fn,title)=>{const b=el("button","",label);b.type="button";b.id=id;b.onclick=fn;if(title){b.title=title;b.setAttribute("aria-label",title);}return b;};
const status={campaign:"Kampania",review:"Mapa DEV / odbiór",planned:"Planowana"};
const kind={story:"Przesmyk",village:"Wieś",city:"Miasto",farm:"Gospodarstwo",crossing:"Przeprawa",ruin:"Ruiny",forest:"Las",river:"Rzeka",cave:"Jaskinia",camp:"Kryjówka",mine:"Kopalnia"};
const color={campaign:"#a8552b",review:"#446c52",planned:"#9a784a"};
let loading=null,atlas=null,dialog=null,observer=null,trigger=null,images=null,worldAreas=null;
let areaSelection={geographic:null,political:null},hoverArea=null,dnsSnapshot=null;
const areaPaths=new WeakMap();
let flight=null,flightFrame=0,savedWorldCamera=null,regionalTargets=[];
let locationFilter="all",context=null,selected="brzezina",origin="rocky-pass",canvas=null,camera=null,view="world",layer="geographic";
const root=new URL("../",import.meta.url);
async function getAtlas(){
 const resp=await fetch(new URL("maps/world.json",root));if(!resp.ok)throw Error("Brak rejestru świata");
 const world=await resp.json();if(world.atlas?.source!=="atlas-region-v1.json")throw Error("Nieobsługiwany atlas");
 const r=await fetch(new URL("maps/"+world.atlas.source,root));if(!r.ok)throw Error("Nie można wczytać atlasu");const data=validateAtlas(await r.json());validateAtlasRegistry(data,world);
 const art=await Promise.all(Object.entries(data.worldViews).map(async ([key,v])=>{const img=new Image();img.src=new URL(v.image,root).href;await img.decode();return [key,img];}));
 const areaResponse=await fetch(new URL("maps/atlas-world-regions-v1.json",root));if(!areaResponse.ok)throw Error("Brak konturów atlasu");
 const areas=validateWorldAreas(await areaResponse.json());
 for(const [,img] of art)if(img.naturalWidth!==areas.width||img.naturalHeight!==areas.height)throw Error("Niezgodne wymiary konturów");
 validateDetailView(data,areas.width,areas.height);
 return {data,images:Object.fromEntries(art),areas};
}
export async function openAtlas({mapId=null,campaign=false,exploration={},knownMapIds=[],getContext=null,getDnsSnapshot=null,canOpen=()=>true,onOpen=()=>{},onError=message=>{$("mainStatus").textContent=message;}}={}){
 if(dialog?.open||loading||!canOpen())return false;
 trigger=document.activeElement;
 if(trigger?.tagName==="BUTTON")trigger.disabled=true;
 try{
  loading=atlas?Promise.resolve({data:atlas,images,areas:worldAreas}):getAtlas();const result=await loading;
  if(!canOpen())return false;atlas=result.data;images=result.images;worldAreas=result.areas;areaSelection={geographic:null,political:null};hoverArea=null;
  context=atlasContext(atlas,getContext?.()||{mapId,campaign,exploration,knownMapIds});locationFilter="all";origin=context.originId;selected=visibleLocations().find(l=>l.id===(origin==="brzezina"?"city":"brzezina"))?.id||visibleLocations().find(l=>l.id!==origin)?.id||origin;view=context.guide?"region":"world";layer="geographic";savedWorldCamera=null;flight=null;regionalTargets=[];
  dnsSnapshot=!context.campaign&&!context.guide&&getDnsSnapshot?getDnsSnapshot({atlas,areas:worldAreas}):null;
  build();onOpen();dialog.showModal();resetCamera();render();canvas.focus({preventScroll:true});return true;
 }catch(error){onError("Atlas: "+error.message);return false;}
 finally{loading=null;if(trigger?.tagName==="BUTTON")trigger.disabled=false;}
}
$("mainAtlas")?.addEventListener("click",()=>openAtlas());
// Listen at capture phase: focus can be restored by the game while a modal is
// opening, and closing with M must never propagate into the game's open action.
window.addEventListener("keydown",event=>{
 if(dialog?.open&&!event.repeat&&(event.code==="KeyM"||event.key?.toLowerCase()==="m")&&!event.target?.matches?.("input,select,textarea")){
  event.preventDefault();event.stopImmediatePropagation();dialog.close();
 }
},true);
function makeCamera(which){
 const [,,width,height]=which==="region"?atlas.detailView.source:[0,0,worldAreas.width,worldAreas.height];
 const r=canvas.getBoundingClientRect();return new AtlasCamera(width,height,which==="region"?6:8).resize(r.width,r.height).reset();
}
function resetCamera(){camera=makeCamera(view);}
function saveCamera(cam){return {zoom:cam.zoom,center:cam.point(cam.w/2,cam.h/2)};}
function restoreCamera(cam,state){
 if(state){cam.zoom=Math.min(cam.maxZoom,Math.max(1,state.zoom));cam.x=cam.w/2-state.center.x*cam.scale;cam.y=cam.h/2-state.center.y*cam.scale;cam.clamp();}return cam;
}
function setFlightControls(busy){
 dialog.dataset.flight=busy?"true":"false";
 canvas.setAttribute("aria-busy",String(busy));
 for(const id of ["atlasWorld","atlasRegion","atlasGeographic","atlasPolitical","atlasIn","atlasOut","atlasReset"])$(id).disabled=busy;
}
function finishFlight(next,target){
 flight=null;cancelAnimationFrame(flightFrame);flightFrame=0;camera=target;view=next;
 delete canvas.dataset.transition;delete canvas.dataset.flightProgress;
 setFlightControls(false);hoverArea=null;canvas.classList.remove("area-hover");render();$("atlasWorldInfo").parentElement.scrollTop=0;
}
function navigate(next){
 if(next===view||flight||!dialog?.open)return;
 if(view==="world")savedWorldCamera=saveCamera(camera);
 const target=restoreCamera(makeCamera(next),next==="world"?savedWorldCamera:null);
 hoverArea=null;canvas.classList.remove("area-hover","dragging");
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finishFlight(next,target);return;}
 flight={from:view,to:next,source:camera,target,start:performance.now(),duration:820,progress:0,layer};
 canvas.dataset.transition=view+"-to-"+next;canvas.dataset.flightProgress="0";setFlightControls(true);
 function frame(now){
  if(!flight||!dialog.open)return;
  flight.progress=Math.min(1,(now-flight.start)/flight.duration);
  if(flight.progress>=1){finishFlight(next,target);return;}
  paint();flightFrame=requestAnimationFrame(frame);
 }
 paint();flightFrame=requestAnimationFrame(frame);
}
function setLayer(next){if(flight||next===layer)return;layer=next;hoverArea=null;canvas.classList.remove("area-hover");render();}
const areas=()=>worldAreas.layers[layer];
const activeArea=()=>areas().find(a=>a.id===areaSelection[layer])||null;
function areaAt(x,y){const p=camera.point(x,y);return hitWorldArea(areas(),p.x,p.y);}
function selectArea(id,focus=false){
 if(flight)return;
 const a=areas().find(row=>row.id===id)||null;areaSelection[layer]=a?.id||null;
 if(focus&&a){
  const b=areaBounds(a),zoom=Math.min(camera.w/Math.max(1,b.maxX-b.minX)/1.35,camera.h/Math.max(1,b.maxY-b.minY)/1.35)/camera.fitScale;
  camera.reset();camera.zoomAt(Math.max(1,Math.min(camera.maxZoom,zoom)));const p=camera.screen((b.minX+b.maxX)/2,(b.minY+b.maxY)/2);camera.pan(camera.w/2-p.x,camera.h/2-p.y);
 }
 hoverArea=null;render();$("atlasWorldInfo").parentElement.scrollTop=0;
}
function renderWorldInfo(){
 const a=activeArea(),select=$("atlasAreaSelect"),selection=$("atlasWorldSelection"),title=$("atlasAreaTitle");
 const label=layer==="geographic"?"krainę":"państwo lub obszar";
 if(select.dataset.layer!==layer){
  select.replaceChildren(el("option","","Wybierz "+label+"…"));select.options[0].value="";
  for(const a of areas()){const o=el("option","",a.name);o.value=a.id;select.append(o);}select.dataset.layer=layer;select.setAttribute("aria-label","Wybierz "+label+" na mapie");
 }
 select.value=a?.id||"";
 title.textContent=a?.name||(layer==="geographic"?"Krainy Minarolu":"Państwa Minarolu");
 selection.replaceChildren();
 if(!a){selection.append(el("p","atlas-note","Kliknij obszar na mapie lub wybierz go z listy, aby zobaczyć jego granice i informacje."));return;}
 const restricted=(context.campaign||context.guide)&&a.regional;
 selection.append(el("p","atlas-area-kind",a.kind),el("p","atlas-note atlas-area-description",restricted?(layer==="geographic"?"Dolina Nyry u podnóża Gór Koronnych.":"Państwo, w którym rozpoczyna się kampania."):a.description));
 if(a.facts){const dl=el("dl","atlas-area-facts");for(const [k,v] of Object.entries(a.facts)){dl.append(el("dt","",k),el("dd","",restricted&&k==="Lokacje"?(visibleLocations().map(l=>l.name).join(", ")||"Nieodkryte"):v));}selection.append(dl);}
 if(a.regional)selection.append(button("atlasFocus","Otwórz mapę Doliny Koronnej",()=>navigate("region")));
 const dns=dnsSnapshot?.areas?.[layer]?.[a.id];
 if(dns)renderDnsArea(selection,dns);
}
// DEV snapshot, deliberately not shown to campaign players or to the main-menu
// atlas. All counts describe loaded simulation records, not fictional totals.
function renderDnsArea(target,dns){
 target.append(el("h3","","DNS 3.0 · agregaty (pilotaż)"));
 if(!dns.scope){target.append(el("p","atlas-note","S3 · brak własnej symulacji i danych liczbowych."));return;}
 target.append(el("p","atlas-note",dns.mode+" · Dolina Koronna (nie całe państwo). Dane z działających podsystemów."));
 const dl=el("dl","atlas-area-facts"),row=(k,v)=>dl.append(el("dt","",k),el("dd","",String(v))),num=n=>n===null?"brak danych":n.toLocaleString("pl-PL");
 if(dns.population){
  row("Modelowane tożsamości",num(dns.population.total)+(dns.population.complete?"":" · niepełny zestaw"));
  if(dns.coverage.cityActors)row("Migranci osiedleni we wsi",num(dns.population.migratedToVillage));
 }else row("Modelowane tożsamości","brak danych");
 if(dns.money)row("Monety w sprawdzanych księgach",num(dns.money.total)+(dns.money.complete?"":" · niepełny zestaw"));
 if(dns.cityStock)row("Zapas rynku miejskiego",["Żywność: "+num(dns.cityStock.food),"woda: "+num(dns.cityStock.water),"zboże: "+num(dns.cityStock.grain)].join(" · "));
 if(dns.cityFlow)row("Odnotowane przepływy miejskie","Zbiory: "+num(dns.cityFlow.harvested)+" · import: "+num(dns.cityFlow.imported));
 const age=t=>t.minute===null?"brak zegara":t.lag===0?"aktualne":"opóźnienie "+num(t.lag)+" min";
 row("Zegary źródeł","Miasto: "+age(dns.sources.city)+" · wieś: "+age(dns.sources.village));
 target.append(dl);
}
const visibleLocations=()=>atlas.locations.filter(l=>context.visibleIds.has(l.id));
const filteredLocations=()=>visibleLocations().filter(l=>atlasMatchesFilter(l,locationFilter));
const routePreview=()=>atlasPreview(atlas,origin,selected,context);
function selectLocation(id){if(flight||!context.visibleIds.has(id))return;selected=id;if(view!=="region")navigate("region");else render();}
function campaignLabel(){return context.campaign?"Bohater jest poza zarejestrowanymi lokacjami atlasu.":"Podgląd regionu · bez pozycji bohatera.";}
function build(){
 if(dialog){dialog.remove();observer?.disconnect();}
 dialog=el("dialog","atlas-dialog");dialog.setAttribute("aria-label","Atlas Minarolu");dialog.id="worldAtlas";
 const header=el("header","atlas-header"),heading=el("div");heading.append(el("small","atlas-era",atlas.era+" · ATLAS ŚWIATA"),el("h2","","Minarol"));const close=button("atlasClose","Zamknij ×",()=>dialog.close());close.className="atlas-close";header.append(heading,close);dialog.append(header);
 const content=el("div","atlas-content"),mapWrap=el("div","atlas-mapwrap");
 const tabs=el("nav","atlas-tabs");tabs.setAttribute("aria-label","Widoki atlasu");
 tabs.append(button("atlasWorld","Minarol",()=>navigate("world")),button("atlasRegion","Dolina Koronna",()=>navigate("region")),button("atlasGeographic","Fizyczna",()=>setLayer("geographic")),button("atlasPolitical","Polityczna",()=>setLayer("political")));mapWrap.append(tabs);
 canvas=el("canvas","atlas-map");canvas.id="atlasCanvas";canvas.tabIndex=0;canvas.setAttribute("aria-label","Interaktywna mapa Minarolu; kliknij krainę lub państwo, przeciągaj albo przybliżaj. Lista obszarów jest dostępna poniżej.");mapWrap.append(canvas);
 const toolbar=el("div","atlas-tools");const zv=el("output","","100%");zv.id="atlasZoomValue";
 toolbar.append(button("atlasOut","−",()=>{camera.zoomAt(1/1.5);paint();},"Oddal mapę"),zv,button("atlasIn","+",()=>{camera.zoomAt(1.5);paint();},"Przybliż mapę"),button("atlasReset","Całość",()=>{camera.reset();paint();},"Pokaż cały bieżący obszar"));mapWrap.append(toolbar);
 const summary=el("section","atlas-route-summary");summary.id="atlasRoute";summary.setAttribute("aria-live","polite");
 const legend=el("div","atlas-legend");legend.id="atlasLegend";for(const [label,shade] of context.guide?[["Szlak DEV","#9a784a"],["Bohater","#b6e6ff"]]:context.campaign?[["Odwiedzona","#446c52"],["Znana","#9a784a"],["Bohater","#b6e6ff"]]:Object.entries(status).map(([state,label])=>[label,color[state]])){const line=el("span");const dot=el("i");dot.style.background=shade;line.append(dot,document.createTextNode(label));legend.append(line);}
 const details=el("aside","atlas-details");
 const worldInfo=el("section","atlas-world-info");worldInfo.id="atlasWorldInfo";
 const areaTitle=el("h3","atlas-area-title");areaTitle.id="atlasAreaTitle";const areaInfo=el("div","atlas-world-selection");areaInfo.id="atlasWorldSelection";const live=el("div","atlas-area-live");live.setAttribute("aria-live","polite");live.append(areaTitle,areaInfo);
 const areaSelect=el("select","atlas-select");areaSelect.id="atlasAreaSelect";areaSelect.onchange=()=>selectArea(areaSelect.value,!!areaSelect.value);
 worldInfo.append(live,areaSelect);details.append(worldInfo);
 const regional=el("section","atlas-regional");regional.id="atlasRegional";const current=el("p","atlas-note");current.id="atlasCurrentLocation";const playerLocation=atlas.locations.find(l=>l.id===context.currentId);
 current.textContent=playerLocation?"Położenie bohatera: "+playerLocation.name:campaignLabel();
 regional.append(current,summary,legend,el("p","atlas-note",context.guide?"Wybierz cel, aby sprawdzić pierwsze wyjście. Czas marszu jest orientacyjny.":context.trip?"Wybierz cel wyprawy. Wrócisz do miejsca wyjścia.":context.campaign?"Widoczne są znane lokacje. Trasy są podglądem, nie umożliwiają teleportacji.":"Valden · Nyra · Góry Koronne. Położenie i odległości lokacji są robocze."));
 const field=el("label","atlas-label","Początek trasy"),from=el("select","atlas-select");from.id="atlasOrigin";for(const l of visibleLocations()){const o=el("option","",l.name);o.value=l.id;from.append(o);}from.value=origin||"";from.disabled=!origin;from.onchange=()=>{if(flight)return;origin=from.value;render();};field.append(from);regional.append(field);
 const filterField=el("label","atlas-label","Typ lokacji"),filter=el("select","atlas-select");filter.id="atlasCategory";
 const filterChoices=[["all","Wszystkie"],["settlements","Osady i trakty"],["side","Lokacje poboczne"],...SIDE_KINDS.map(k=>[k,kind[k]])];
 for(const [id,label] of filterChoices){const count=visibleLocations().filter(l=>atlasMatchesFilter(l,id)).length;if(!count&&id!=="all")continue;const o=el("option","",label+" ("+count+")");o.value=id;filter.append(o);}
 filter.value=locationFilter;filterField.hidden=!visibleLocations().some(l=>SIDE_KINDS.includes(l.kind));
 filter.onchange=()=>{if(flight)return;locationFilter=filter.value;const rows=filteredLocations();if(!rows.some(l=>l.id===selected))selected=rows[0]?.id||origin;render();};filterField.append(filter);regional.append(filterField);
 details.append(regional);const list=el("div","atlas-list");list.id="atlasLocations";
 for(const l of visibleLocations()){const b=el("button","atlas-location");b.type="button";b.dataset.loc=l.id;b.append(el("strong","",l.name),el("small","",kind[l.kind]+" · "+(context.guide?"Szlak DEV":context.campaign?(context.visitedIds.has(l.id)?"Odwiedzona":"Znana"):status[l.status])));b.onclick=()=>selectLocation(l.id);list.append(b);}
 const info=el("section","atlas-info");info.id="atlasInfo";info.setAttribute("aria-live","polite");regional.append(info,el("h3","","Lokacje regionu"),list);content.append(mapWrap,details);dialog.append(content);document.body.append(dialog);
 bindGestures();
 observer=new ResizeObserver(()=>{if(dialog?.open&&camera)paint();});observer.observe(canvas);
 dialog.addEventListener("close",()=>{cancelAnimationFrame(flightFrame);flightFrame=0;flight=null;observer?.disconnect();trigger?.focus();});

}
function render(){
 $("atlasWorld").setAttribute("aria-pressed",String(view==="world"));$("atlasRegion").setAttribute("aria-pressed",String(view==="region"));
 for(const [id,key] of [["atlasGeographic","geographic"],["atlasPolitical","political"]]){$(id).hidden=view!=="world";$(id).setAttribute("aria-pressed",String(key===layer));}
 if(view==="world")renderWorldInfo();
 $("atlasWorldInfo").hidden=view!=="world";$("atlasRegional").hidden=view!=="region";$("atlasLegend").hidden=view!=="region";$("atlasRoute").hidden=view!=="region";$("atlasInfo").hidden=view!=="region";
 const l=atlas.locations.find(l=>l.id===selected),route=routePreview(),src=atlas.locations.find(l=>l.id===origin);
 for(const b of dialog.querySelectorAll("[data-loc]")){b.hidden=!filteredLocations().some(l=>l.id===b.dataset.loc);b.setAttribute("aria-pressed",String(view==="region"&&b.dataset.loc===selected));}
 const info=$("atlasInfo"),summary=$("atlasRoute");summary.replaceChildren();info.replaceChildren();if(!l){info.append(el("p","atlas-note","Brak znanych lokacji w tym regionie."));paint();return;}info.append(el("h3","",l.name),el("p","atlas-note",l.description));
 if(l.size&&!context.guide&&!context.trip)info.append(el("p","atlas-note","Proponowana mapa lokalna: "+l.size.join(" × ")+" pól."));
 if(l.profile){
  const p=l.profile,dl=el("dl","atlas-area-facts"),row=(name,value)=>{if(value)dl.append(el("dt","",name),el("dd","",value));};
  row("Aktywności",p.activities.map(a=>ACTIVITY_LABELS[a]).join(", "));
  row("Zwierzęta",p.fauna.map(id=>species[id]?.name||id).join(", "));
  row("Przeciwnicy",p.hostiles.map(id=>species[id]?.name||id).join(", "));
  row("Surowce",p.resources.map(id=>ITEMS[id]?.name||id).join(", "));
  row("Ryzyko",p.risk==="low"?"Niskie":"Umiarkowane");
  info.append(el("p","atlas-note",!context.guide&&!context.trip&&l.status==="planned"?"Plan produkcyjny — nieaktywny w rozgrywce.":"Profil lokacji"),dl);
  if(p.prototype&&!context.guide&&!context.trip)info.append(el("p","atlas-note","Istniejący prototyp MFS — oczekuje na odbiór i podłączenie."));
 }
 if(route){const via=route.legs.map(e=>atlas.locations.find(l=>l.id===e.to).name);summary.append(el("strong","atlas-route-value",(route.meters/1000).toLocaleString("pl-PL",{maximumFractionDigits:1})+" km · "+Math.floor(route.minutes/60)+" h "+route.minutes%60+" min"),el("p","atlas-route-path",[src.name,...via].join(" → ")));if(route.excursion){
   const go=button("atlasTravel",l===context.trip.hub?"Wróć do miejsca wyjścia":"Wyrusz",()=>{
    if(!dialog.open||go.disabled)return;
    go.disabled=true;dialog.close();context.travel(l.mapId);
   });
   summary.append(go);
  }else if(context.guide){
   const gate=context.guide.steps.get(l.mapId);
   summary.append(el("p","atlas-note",gate?"Pierwsze wyjście ("+gate.x+", "+gate.y+"). Podejdź i użyj E lub Zbadaj.":"Jesteś na miejscu."));
  }else if(route.planned)summary.append(el("p","atlas-note","Trasa robocza przez planowane lokacje. Niedostępna w rozgrywce."));else if(context.campaign)summary.append(el("p","atlas-note","Podgląd trasy pieszej — podróż odbywa się w świecie gry."));}else summary.append(el("p","atlas-note","Brak znanego traktu między wybranymi lokacjami."));
 paint();
}
function hit(x,y){
 if(flight)return;
 if(view==="world"){selectArea(areaAt(x,y)?.id||null);return;}
 const nearest=regionalTargets.map(p=>({p,d:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d)[0];
 if(nearest?.d<=12){selectLocation(nearest.p.id);return;}
 const label=regionalTargets.find(p=>p.label&&x>=p.label.x&&x<=p.label.x+p.label.w&&y>=p.label.y&&y<=p.label.y+p.label.h);
 if(label){selectLocation(label.id);return;}
 if(nearest?.d<=22)selectLocation(nearest.p.id);
}
function bindGestures(){
 const points=new Map();let moved=false,start=null;
 const pos=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
 const pair=()=>{const [a,b]=points.values();return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:null;};
 canvas.addEventListener("pointerdown",e=>{if(flight)return;if(e.pointerType==="mouse"&&e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);const p=pos(e);if(!points.size){start=p;moved=false;}else moved=true;points.set(e.pointerId,p);canvas.classList.add("dragging");});
 canvas.addEventListener("pointermove",e=>{if(flight)return;if(!points.has(e.pointerId)){if(view==="world"&&e.pointerType==="mouse"&&!points.size){const p=pos(e),id=areaAt(p.x,p.y)?.id||null;if(id!==hoverArea){hoverArea=id;canvas.classList.toggle("area-hover",!!id);paint();}}return;}const old=points.get(e.pointerId),before=pair(),p=pos(e);points.set(e.pointerId,p);const after=pair();if(before&&after&&before.d>3){camera.zoomAt(after.d/before.d,before.x,before.y,after.x,after.y);moved=true;}else if(points.size===1){if(!moved&&Math.hypot(p.x-start.x,p.y-start.y)>5){moved=true;camera.pan(p.x-start.x,p.y-start.y);}else if(moved)camera.pan(p.x-old.x,p.y-old.y);}paint();});
 const end=e=>{if(!points.has(e.pointerId))return;const p=pos(e);points.delete(e.pointerId);if(!points.size){canvas.classList.remove("dragging");if(!flight&&!moved&&e.type==="pointerup")hit(p.x,p.y);}};
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,end);
 canvas.addEventListener("pointerleave",()=>{if(hoverArea){hoverArea=null;canvas.classList.remove("area-hover");paint();}});
 canvas.addEventListener("wheel",e=>{e.preventDefault();if(flight)return;const p=pos(e),d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);camera.zoomAt(Math.exp(-Math.max(-300,Math.min(300,d))*.0025),p.x,p.y);paint();},{passive:false});
 canvas.addEventListener("keydown",e=>{if(flight)return;const step=60;switch(e.key){case "+":case "=":camera.zoomAt(1.5);break;case "-":camera.zoomAt(1/1.5);break;case "Home":camera.reset();break;case "ArrowRight":camera.pan(-step,0);break;case "ArrowLeft":camera.pan(step,0);break;case "ArrowDown":camera.pan(0,-step);break;case "ArrowUp":camera.pan(0,step);break;default:return;}e.preventDefault();e.stopPropagation();paint();});
}
function pathFor(a){
 let path=areaPaths.get(a);
 if(!path){path=new Path2D();for(const ring of a.rings){path.moveTo(...ring[0]);for(const p of ring.slice(1))path.lineTo(...p);path.closePath();}areaPaths.set(a,path);}
 return path;
}
const pointOnScreen=(p,m)=>({x:m.x+p.x*m.scale,y:m.y+p.y*m.scale});
function plate(c,m,key,opacity=1){
 c.save();c.globalAlpha=opacity;const img=images[key];c.drawImage(img,m.x,m.y,img.naturalWidth*m.scale,img.naturalHeight*m.scale);c.restore();
}
function worldOutline(c,m,key,opacity=1){
 if(opacity<=0)return;
 const rows=worldAreas.layers[key],a=rows.find(row=>row.id===areaSelection[key]),hover=rows.find(row=>row.id===hoverArea);
 c.save();c.globalAlpha=opacity;c.translate(m.x,m.y);c.scale(m.scale,m.scale);c.lineJoin="round";c.lineCap="round";
 if(key==="geographic"){c.strokeStyle="rgba(57,42,24,.34)";c.lineWidth=.85/m.scale;for(const row of rows)c.stroke(pathFor(row));}
 if(hover&&hover!==a){c.fillStyle="rgba(255,230,161,.075)";c.fill(pathFor(hover),"evenodd");c.strokeStyle="rgba(247,220,150,.8)";c.lineWidth=1.4/m.scale;c.stroke(pathFor(hover));}
 if(a){const path=pathFor(a);c.fillStyle="rgba(255,204,98,.19)";c.fill(path,"evenodd");c.strokeStyle="rgba(60,40,16,.82)";c.lineWidth=4.2/m.scale;c.stroke(path);c.strokeStyle="#ffe4a0";c.lineWidth=2.2/m.scale;c.stroke(path);}
 c.restore();
}
function cropRect(m){
 const [x,y,w,h]=atlas.detailView.source;return {x:m.x+x*m.scale,y:m.y+y*m.scale,w:w*m.scale,h:h*m.scale};
}
function shadeOutside(c,w,h,r,alpha=1){
 if(alpha<=0)return;
 c.save();c.globalAlpha=alpha;c.fillStyle="#242d2b";
 c.beginPath();c.rect(0,0,w,h);c.rect(r.x,r.y,r.w,r.h);c.fill("evenodd");c.restore();
}
const labelPreferences={"rocky-pass":["top","left","right"],"farm":["right","bottom","top"],"brzezina":["right","top","bottom"],"crossing":["bottom","left","top"],"city":["left","bottom","top"],"watchtower":["left","top","bottom"]};
function placeRegionalLabels(c,markers,bounds){
 const gap=9,overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const used=markers.map(p=>({x:p.x-8,y:p.y-8,w:16,h:16}));
 for(const p of markers){
  const w=Math.ceil(c.measureText(p.name).width)+6,h=17,sides=[...new Set([...(labelPreferences[p.id]||[]),"top","bottom","left","right","upperLeft","upperRight","lowerLeft","lowerRight"])];
  const rect=side=>{
   let x=p.x-w/2,y=p.y-h/2;
   if(side==="left"||side.endsWith("Left"))x=p.x-gap-w;
   if(side==="right"||side.endsWith("Right"))x=p.x+gap;
   if(side==="top"||side.startsWith("upper"))y=p.y-gap-h;
   if(side==="bottom"||side.startsWith("lower"))y=p.y+gap;
   return {x:Math.min(Math.max(x,bounds.x+2),bounds.x+bounds.w-w-2),y:Math.min(Math.max(y,bounds.y+2),bounds.y+bounds.h-h-2),w,h};
  };
  if(w+4>bounds.w||h+4>bounds.h)continue;
  const r=sides.map(rect).find(r=>!used.some(b=>overlap(r,b)));
  if(!r)continue;p.label=r;used.push(r);
 }
}
function drawRegionOverlay(c,m,w,h,opacity=1,interactive=false){
 if(opacity<=0)return;
 const r=cropRect(m),bounds={x:Math.max(0,r.x),y:Math.max(0,r.y),w:Math.min(w,r.x+r.w)-Math.max(0,r.x),h:Math.min(h,r.y+r.h)-Math.max(0,r.y)};
 if(bounds.w<=0||bounds.h<=0)return;
 c.save();c.globalAlpha=opacity;c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.lineJoin="round";c.lineCap="round";
 const line=(e,active)=>{
  const points=regionalPolyline(atlas,e.points);c.beginPath();for(let i=0;i<points.length;i++){const p=pointOnScreen(points[i],m);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);}
  c.setLineDash(e.kind==="trail"?[3,4]:[]);
  c.strokeStyle=active?"rgba(86,39,18,.92)":"rgba(54,39,20,.78)";c.lineWidth=active?5.4:3;c.stroke();
  c.strokeStyle=active?"#ffe09a":"#d6b17c";c.lineWidth=active?2.7:1.35;c.stroke();
 };
 const filteredIds=new Set(filteredLocations().map(l=>l.id));
 for(const e of atlas.connections)if(context.visibleIds.has(e.from)&&context.visibleIds.has(e.to)&&(locationFilter==="all"||filteredIds.has(e.from)||filteredIds.has(e.to)))line(e,false);
 for(const leg of routePreview()?.legs||[])line(leg.connection,true);
 c.setLineDash([]);
 const markers=visibleLocations().filter(l=>filteredIds.has(l.id)||l.id===context.currentId).map(l=>({...l,...pointOnScreen(projectRegional(atlas,l.x,l.y),m)})).filter(p=>p.x>=bounds.x&&p.x<=bounds.x+bounds.w&&p.y>=bounds.y&&p.y<=bounds.y+bounds.h);
 for(const p of markers){
  const radius=p.kind==="city"?7:5.5;
  if(p.id===selected||p.id===origin){c.strokeStyle="#251d15";c.lineWidth=4;c.beginPath();c.arc(p.x,p.y,radius+4,0,Math.PI*2);c.stroke();c.strokeStyle=p.id===selected?"#ffe19b":"#9de0c0";c.lineWidth=2;c.stroke();}
  if(p.id===context.currentId){c.beginPath();c.arc(p.x,p.y,radius+8,0,Math.PI*2);c.strokeStyle="#b6e6ff";c.lineWidth=2;c.stroke();}
  c.fillStyle=context.campaign?(context.visitedIds.has(p.id)?"#446c52":"#9a784a"):color[p.status];c.strokeStyle="#fff0c8";c.lineWidth=1.6;
  c.beginPath();
  if(p.kind==="city")c.rect(p.x-radius,p.y-radius,radius*2,radius*2);
  else if(p.kind==="forest"){c.moveTo(p.x,p.y-radius-2);c.lineTo(p.x+radius+2,p.y+radius);c.lineTo(p.x- radius-2,p.y+radius);c.closePath();}
  else if(p.kind==="river"){c.moveTo(p.x,p.y-radius-2);c.lineTo(p.x+radius+2,p.y);c.lineTo(p.x,p.y+radius+2);c.lineTo(p.x-radius-2,p.y);c.closePath();}
  else if(p.kind==="cave"||p.kind==="mine"){c.rect(p.x-radius,p.y-2,radius*2,radius+2);c.moveTo(p.x+radius,p.y-2);c.arc(p.x,p.y-2,radius,0,Math.PI,true);c.closePath();}
  else if(p.kind==="camp"){c.moveTo(p.x,p.y-radius);c.lineTo(p.x+radius,p.y-radius/2);c.lineTo(p.x+radius,p.y+radius);c.lineTo(p.x-radius,p.y+radius);c.lineTo(p.x-radius,p.y-radius/2);c.closePath();}
  else if(p.kind==="ruin"||p.kind==="story"){c.moveTo(p.x,p.y-radius-1);c.lineTo(p.x+radius+2,p.y+radius);c.lineTo(p.x-radius-2,p.y+radius);c.closePath();}
  else c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill();c.stroke();
 }
 c.font="bold "+(w<440?11:13)+"px Georgia";c.textBaseline="middle";c.textAlign="left";
 // Give selected and origin labels priority in crowded locations.
 const priority=p=>p.id===selected?3:p.id===context.currentId?2:p.id===origin?1:0;markers.sort((a,b)=>priority(b)-priority(a));
 placeRegionalLabels(c,markers,bounds);
 for(const p of markers){if(!p.label)continue;const q=p.label;
  c.lineWidth=3.5;c.strokeStyle="#342417";c.fillStyle="#fff1cd";
  c.strokeText(p.name,q.x+3,q.y+q.h/2);c.fillText(p.name,q.x+3,q.y+q.h/2);
 }
 c.restore();if(interactive)regionalTargets=markers;
}
function paintFlight(c,w,h){
 const f=flight,t=f.progress,enter=f.to==="region",phase=enter?t:1-t;
 f.source.resize(w,h);f.target.resize(w,h);
 const a=cameraPose(f.source,f.from,atlas.detailView),b=cameraPose(f.target,f.to,atlas.detailView);
 const m=screenProjection(interpolatePose(a,b,t),w,h),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 plate(c,m,"geographic");
 if(f.layer==="political")plate(c,m,"political",1-smooth(phase*2.7));
 worldOutline(c,m,f.layer,1-smooth(phase*3.4));
 shadeOutside(c,w,h,cropRect(m),smooth((phase-.72)/.28));
 drawRegionOverlay(c,m,w,h,smooth((phase-.68)/.32));
 const vignette=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.hypot(w,h)*.54);
 vignette.addColorStop(0,"rgba(31,20,10,0)");vignette.addColorStop(1,"rgba(31,20,10,"+(.20*Math.sin(Math.PI*t))+")");c.fillStyle=vignette;c.fillRect(0,0,w,h);
 canvas.dataset.flightProgress=String(Math.round(t*100));canvas.dataset.flightScale=String(m.scale);
}
function paint(){
 const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(w<1||h<1)return;
 const width=Math.round(w*dpr),height=Math.round(h*dpr);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
 const c=canvas.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle="#242d2b";c.fillRect(0,0,w,h);
 if(flight){paintFlight(c,w,h);return;}
 camera.resize(w,h);const m=screenProjection(cameraPose(camera,view,atlas.detailView),w,h);
 canvas.dataset.zoom=String(Math.round(camera.zoom*100));canvas.dataset.view=view;canvas.dataset.layer=view==="region"?"geographic":layer;canvas.dataset.camera=JSON.stringify([camera.x,camera.y]);$( "atlasZoomValue").textContent=canvas.dataset.zoom+"%";$("atlasOut").disabled=camera.zoom<=1;$("atlasIn").disabled=camera.zoom>=camera.maxZoom;
 if(view==="world"){canvas.dataset.selectedArea=activeArea()?.id||"";canvas.dataset.areaCount=String(areas().length);delete canvas.dataset.plateSource;delete canvas.dataset.regionalTargets;delete canvas.dataset.currentLocation;delete canvas.dataset.locationFilter;plate(c,m,layer);worldOutline(c,m,layer);return;}
 delete canvas.dataset.selectedArea;delete canvas.dataset.areaCount;
 canvas.dataset.locationFilter=locationFilter;canvas.dataset.plateSource=JSON.stringify(atlas.detailView.source);canvas.dataset.currentLocation=context.currentId||"";
 const crop=cropRect(m);c.save();c.beginPath();c.rect(crop.x,crop.y,crop.w,crop.h);c.clip();plate(c,m,"geographic");c.restore();
 drawRegionOverlay(c,m,w,h,1,true);
 canvas.dataset.regionalTargets=JSON.stringify(regionalTargets.map(({id,x,y,label})=>({id,x,y,label})));
}
