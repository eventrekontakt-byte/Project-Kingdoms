import {validateAtlas,validateAtlasRegistry,atlasRoute} from "../engine/world-atlas.js?v=2.0.0";
import {AtlasCamera} from "../engine/atlas-camera.js?v=1.0.0";
import {validateWorldAreas,hitWorldArea,areaBounds} from "../engine/atlas-areas.js?v=1.0.0";
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text)a.textContent=text;return a;};
const button=(id,label,fn,title)=>{const b=el("button","",label);b.type="button";b.id=id;b.onclick=fn;if(title){b.title=title;b.setAttribute("aria-label",title);}return b;};
const status={campaign:"Kampania",review:"Mapa DEV / odbiór",planned:"Planowana"};
const kind={story:"Przesmyk",village:"Wieś",city:"Miasto",farm:"Gospodarstwo",crossing:"Przeprawa",ruin:"Ruiny"};
const color={campaign:"#a8552b",review:"#446c52",planned:"#9a784a"};
let loading=null,atlas=null,dialog=null,observer=null,trigger=null,images=null,worldAreas=null;
let areaSelection={geographic:null,political:null},hoverArea=null;
const areaPaths=new WeakMap();
let selected="brzezina",origin="rocky-pass",canvas=null,camera=null,view="world",layer="geographic";
const root=new URL("../",import.meta.url);
async function getAtlas(){
 const resp=await fetch(new URL("maps/world.json",root));if(!resp.ok)throw Error("Brak rejestru świata");
 const world=await resp.json();if(world.atlas?.source!=="atlas-region-v1.json")throw Error("Nieobsługiwany atlas");
 const r=await fetch(new URL("maps/"+world.atlas.source,root));if(!r.ok)throw Error("Nie można wczytać atlasu");const data=validateAtlas(await r.json());validateAtlasRegistry(data,world);
 const art=await Promise.all(Object.entries(data.worldViews).map(async ([key,v])=>{const img=new Image();img.src=new URL(v.image,root).href;await img.decode();return [key,img];}));
 const areaResponse=await fetch(new URL("maps/atlas-world-regions-v1.json",root));if(!areaResponse.ok)throw Error("Brak konturów atlasu");
 const areas=validateWorldAreas(await areaResponse.json());
 for(const [,img] of art)if(img.naturalWidth!==areas.width||img.naturalHeight!==areas.height)throw Error("Niezgodne wymiary konturów");
 return {data,images:Object.fromEntries(art),areas};
}
export async function openAtlas({mapId=null,canOpen=()=>true,onOpen=()=>{},onError=message=>{$("mainStatus").textContent=message;}}={}){
 if(dialog?.open||loading||!canOpen())return false;
 trigger=document.activeElement;
 if(trigger?.tagName==="BUTTON")trigger.disabled=true;
 try{
  loading=atlas?Promise.resolve({data:atlas,images,areas:worldAreas}):getAtlas();const result=await loading;
  if(!canOpen())return false;atlas=result.data;images=result.images;worldAreas=result.areas;areaSelection={geographic:null,political:null};hoverArea=null;
  origin=atlas.locations.find(l=>l.mapId===mapId)?.id||"rocky-pass";selected=origin==="brzezina"?"city":"brzezina";view="world";layer="geographic";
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
function resetCamera(){
 const source=view==="world"?images[layer]:atlas;
 camera=new AtlasCamera(source.naturalWidth||source.width,source.naturalHeight||source.height,view==="world"?8:6);const r=canvas.getBoundingClientRect();camera.resize(r.width,r.height).reset();
}
function navigate(next){
 if(next===view)return;
 view=next;hoverArea=null;canvas.classList.remove("area-hover");resetCamera();render();
}
function setLayer(next){if(next===layer)return;layer=next;hoverArea=null;canvas.classList.remove("area-hover");render();}
const areas=()=>worldAreas.layers[layer];
const activeArea=()=>areas().find(a=>a.id===areaSelection[layer])||null;
function areaAt(x,y){const p=camera.point(x,y);return hitWorldArea(areas(),p.x,p.y);}
function selectArea(id,focus=false){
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
 selection.append(el("p","atlas-area-kind",a.kind),el("p","atlas-note atlas-area-description",a.description));
 if(a.facts){const dl=el("dl","atlas-area-facts");for(const [k,v] of Object.entries(a.facts)){dl.append(el("dt","",k),el("dd","",v));}selection.append(dl);}
 if(a.regional)selection.append(button("atlasFocus","Otwórz mapę Doliny Koronnej",()=>navigate("region")));
}
function selectLocation(id){selected=id;if(view!=="region")navigate("region");else render();}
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
 const summary=el("section","atlas-route-summary");summary.id="atlasRoute";summary.setAttribute("aria-live","polite");mapWrap.append(summary);
 const legend=el("div","atlas-legend");legend.id="atlasLegend";for(const [state,label] of Object.entries(status)){const line=el("span");const dot=el("i");dot.style.background=color[state];line.append(dot,document.createTextNode(label));legend.append(line);}mapWrap.append(legend);
 const details=el("aside","atlas-details");
 const worldInfo=el("section","atlas-world-info");worldInfo.id="atlasWorldInfo";
 const areaTitle=el("h3","atlas-area-title");areaTitle.id="atlasAreaTitle";const areaInfo=el("div","atlas-world-selection");areaInfo.id="atlasWorldSelection";const live=el("div","atlas-area-live");live.setAttribute("aria-live","polite");live.append(areaTitle,areaInfo);
 const areaSelect=el("select","atlas-select");areaSelect.id="atlasAreaSelect";areaSelect.onchange=()=>selectArea(areaSelect.value,!!areaSelect.value);
 worldInfo.append(live,areaSelect);details.append(worldInfo);
 const regional=el("section","atlas-regional");regional.id="atlasRegional";regional.append(el("p","atlas-note","Valden · Nyra · Góry Koronne. Trakty i odległości są robocze; atlas nie przenosi bohatera."));
 const field=el("label","atlas-label","Początek trasy"),from=el("select","atlas-select");from.id="atlasOrigin";for(const l of atlas.locations){const o=el("option","",l.name);o.value=l.id;from.append(o);}from.value=origin;from.onchange=()=>{origin=from.value;render();};field.append(from);regional.append(field);
 regional.append(el("h3","","Lokacje regionu"));details.append(regional);const list=el("div","atlas-list");list.id="atlasLocations";
 for(const l of atlas.locations){const b=el("button","atlas-location");b.type="button";b.dataset.loc=l.id;b.append(el("strong","",l.name),el("small","",kind[l.kind]+" · "+status[l.status]));b.onclick=()=>selectLocation(l.id);list.append(b);}
 const info=el("section","atlas-info");info.id="atlasInfo";info.setAttribute("aria-live","polite");regional.append(list,info);content.append(mapWrap,details);dialog.append(content);document.body.append(dialog);
 bindGestures();
 observer=new ResizeObserver(()=>{if(dialog?.open&&camera)paint();});observer.observe(canvas);
 dialog.addEventListener("close",()=>{observer?.disconnect();trigger?.focus();});

}
function render(){
 $("atlasWorld").setAttribute("aria-pressed",String(view==="world"));$("atlasRegion").setAttribute("aria-pressed",String(view==="region"));
 for(const [id,key] of [["atlasGeographic","geographic"],["atlasPolitical","political"]]){$(id).hidden=view!=="world";$(id).setAttribute("aria-pressed",String(key===layer));}
 if(view==="world")renderWorldInfo();
 $("atlasWorldInfo").hidden=view!=="world";$("atlasRegional").hidden=view!=="region";$("atlasLegend").hidden=view!=="region";$("atlasRoute").hidden=view!=="region";$("atlasInfo").hidden=view!=="region";
 const l=atlas.locations.find(l=>l.id===selected),route=atlasRoute(atlas,origin,selected),src=atlas.locations.find(l=>l.id===origin);
 for(const b of dialog.querySelectorAll("[data-loc]"))b.setAttribute("aria-pressed",String(view==="region"&&b.dataset.loc===selected));
 const info=$("atlasInfo"),summary=$("atlasRoute");summary.replaceChildren();info.replaceChildren(el("h3","",l.name),el("p","atlas-note",l.description));
 if(l.size)info.append(el("p","atlas-note","Proponowana mapa lokalna: "+l.size.join(" × ")+" pól."));
 if(route){const via=route.legs.map(e=>atlas.locations.find(l=>l.id===e.to).name);summary.append(el("strong","atlas-route-value",(route.meters/1000).toLocaleString("pl-PL",{maximumFractionDigits:1})+" km · "+Math.floor(route.minutes/60)+" h "+route.minutes%60+" min"),el("p","atlas-route-path",[src.name,...via].join(" → ")));}
 paint();
}
function hit(x,y){
 if(view==="world"){selectArea(areaAt(x,y)?.id||null);return;}
 const nearest=atlas.locations.map(l=>{const p=camera.screen(l.x,l.y);return {l,d:Math.hypot(p.x-x,p.y-y)};}).sort((a,b)=>a.d-b.d)[0];if(nearest?.d<=24)selectLocation(nearest.l.id);
}
function bindGestures(){
 const points=new Map();let moved=false,start=null;
 const pos=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
 const pair=()=>{const [a,b]=points.values();return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:null;};
 canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);const p=pos(e);if(!points.size){start=p;moved=false;}else moved=true;points.set(e.pointerId,p);canvas.classList.add("dragging");});
 canvas.addEventListener("pointermove",e=>{if(!points.has(e.pointerId)){if(view==="world"&&e.pointerType==="mouse"&&!points.size){const p=pos(e),id=areaAt(p.x,p.y)?.id||null;if(id!==hoverArea){hoverArea=id;canvas.classList.toggle("area-hover",!!id);paint();}}return;}const old=points.get(e.pointerId),before=pair(),p=pos(e);points.set(e.pointerId,p);const after=pair();if(before&&after&&before.d>3){camera.zoomAt(after.d/before.d,before.x,before.y,after.x,after.y);moved=true;}else if(points.size===1){if(!moved&&Math.hypot(p.x-start.x,p.y-start.y)>5){moved=true;camera.pan(p.x-start.x,p.y-start.y);}else if(moved)camera.pan(p.x-old.x,p.y-old.y);}paint();});
 const end=e=>{if(!points.has(e.pointerId))return;const p=pos(e);points.delete(e.pointerId);if(!points.size){canvas.classList.remove("dragging");if(!moved&&e.type==="pointerup")hit(p.x,p.y);}};
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,end);
 canvas.addEventListener("pointerleave",()=>{if(hoverArea){hoverArea=null;canvas.classList.remove("area-hover");paint();}});
 canvas.addEventListener("wheel",e=>{e.preventDefault();const p=pos(e),d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);camera.zoomAt(Math.exp(-Math.max(-300,Math.min(300,d))*.0025),p.x,p.y);paint();},{passive:false});
 canvas.addEventListener("keydown",e=>{const step=60;switch(e.key){case "+":case "=":camera.zoomAt(1.5);break;case "-":camera.zoomAt(1/1.5);break;case "Home":camera.reset();break;case "ArrowRight":camera.pan(-step,0);break;case "ArrowLeft":camera.pan(step,0);break;case "ArrowDown":camera.pan(0,-step);break;case "ArrowUp":camera.pan(0,step);break;default:return;}e.preventDefault();e.stopPropagation();paint();});
}
function pathFor(a){
 let path=areaPaths.get(a);
 if(!path){path=new Path2D();for(const ring of a.rings){path.moveTo(...ring[0]);for(const p of ring.slice(1))path.lineTo(...p);path.closePath();}areaPaths.set(a,path);}
 return path;
}
function paintWorld(c,w,h){
 c.fillStyle="#242d2b";c.fillRect(0,0,w,h);const img=images[layer];c.drawImage(img,camera.x,camera.y,img.naturalWidth*camera.scale,img.naturalHeight*camera.scale);
 const a=activeArea(),hover=areas().find(row=>row.id===hoverArea);
 canvas.dataset.selectedArea=a?.id||"";canvas.dataset.areaCount=String(areas().length);
 c.save();c.translate(camera.x,camera.y);c.scale(camera.scale,camera.scale);c.lineJoin="round";c.lineCap="round";
 // Physical plates have no original borders. Keep their outlines subtle;
 // political borders already exist in the illustration and need no second ink line.
 if(layer==="geographic"){c.strokeStyle="rgba(57,42,24,.34)";c.lineWidth=.85/camera.scale;for(const row of areas())c.stroke(pathFor(row));}
 if(hover&&hover!==a){c.fillStyle="rgba(255,230,161,.075)";c.fill(pathFor(hover),"evenodd");c.strokeStyle="rgba(247,220,150,.8)";c.lineWidth=1.4/camera.scale;c.stroke(pathFor(hover));}
 if(a){const path=pathFor(a);c.fillStyle="rgba(255,204,98,.19)";c.fill(path,"evenodd");c.strokeStyle="rgba(60,40,16,.82)";c.lineWidth=4.2/camera.scale;c.stroke(path);c.strokeStyle="#ffe4a0";c.lineWidth=2.2/camera.scale;c.stroke(path);}
 c.restore();
}
function paint(){
 const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(w<1||h<1)return;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);
 c.fillStyle="#d8c49a";c.fillRect(0,0,w,h);
 camera.resize(w,h);const scale=camera.scale,ox=camera.x,oy=camera.y;
 canvas.dataset.zoom=String(Math.round(camera.zoom*100));canvas.dataset.view=view;canvas.dataset.layer=layer;canvas.dataset.camera=JSON.stringify([camera.x,camera.y]);$("atlasZoomValue").textContent=canvas.dataset.zoom+"%";$("atlasOut").disabled=camera.zoom<=1;$("atlasIn").disabled=camera.zoom>=camera.maxZoom;
 if(view==="world"){paintWorld(c,w,h);return;}delete canvas.dataset.selectedArea;delete canvas.dataset.areaCount;
 const x=v=>ox+v*scale,y=v=>oy+v*scale;
 const stroke=(pts,close=false)=>{c.beginPath();for(let i=0;i<pts.length;i++){const [a,b]=pts[i];if(i)c.lineTo(x(a),y(b));else c.moveTo(x(a),y(b));}if(close)c.closePath();};
 c.save();c.beginPath();c.rect(ox,oy,atlas.width*scale,atlas.height*scale);c.clip();
 c.fillStyle="#e1cf9f";c.fillRect(ox,oy,atlas.width*scale,atlas.height*scale);
 for(let i=0;i<700;i++){const px=(i*67%997)/997*atlas.width,py=(i*137%887)/887*atlas.height;c.fillStyle=i%2?"#72512a0b":"#fff6d420";c.fillRect(x(px),y(py),1+scale*.25,1);}
 for(const t of atlas.terrain){
  stroke(t.points,true);c.fillStyle={forests:"#9fa77c",mountains:"#b8a88a",hills:"#c8b58c"}[t.type];c.fill();c.strokeStyle="#5e664551";c.lineWidth=.8;c.stroke();c.save();c.clip();
  const spacing=t.type==="forests"?5:8;
  for(let a=1;a<atlas.width;a+=spacing)for(let b=1;b<atlas.height;b+=spacing){
   const px=x(a+(b%3)),py=y(b),s=Math.max(2,scale*.65);c.strokeStyle=t.type==="forests"?"#52684d":t.type==="mountains"?"#776650":"#907d56";c.lineWidth=.8;
   if(t.type==="forests"){c.beginPath();c.moveTo(px-s*.65,py+s*.4);c.lineTo(px,py-s);c.lineTo(px+s*.65,py+s*.4);c.lineTo(px,py+s*.16);c.closePath();c.stroke();c.beginPath();c.moveTo(px,py+s*.25);c.lineTo(px,py+s*.8);c.stroke();}
   else {c.beginPath();c.moveTo(px-s,py+s*.55);c.lineTo(px,py-s);c.lineTo(px+s,py+s*.55);c.moveTo(px,py-s);c.lineTo(px-s*.15,py+.15*s);c.stroke();}
  }c.restore();
 }
 c.lineJoin="round";c.lineCap="round";stroke(atlas.river);c.strokeStyle="#6a8f93";c.lineWidth=Math.max(3,scale*1.6);c.stroke();c.lineWidth=Math.max(1,scale*.58);c.strokeStyle="#a9c2b9";c.stroke();
 for(const e of atlas.connections){stroke(e.points);c.strokeStyle="#826c51";c.lineWidth=e.kind==="dirt"?Math.max(1.5,scale*.55):Math.max(1,scale*.3);c.setLineDash(e.kind==="trail"?[3,3]:[]);c.stroke();}
 c.setLineDash([]);
 const route=atlasRoute(atlas,origin,selected);for(const leg of route?.legs||[]){stroke(leg.connection.points);c.strokeStyle="#f8e6ac";c.lineWidth=Math.max(5,scale*1.2);c.stroke();c.strokeStyle="#a05c31";c.lineWidth=Math.max(2,scale*.55);c.stroke();}
 c.restore();c.strokeStyle="#8c784c";c.lineWidth=1;c.strokeRect(ox,oy,atlas.width*scale,atlas.height*scale);
 c.font="italic "+Math.max(10,Math.min(16,scale*2.7))+"px Georgia";c.fillStyle="#655c40";c.textAlign="center";c.save();c.translate(x(93),y(42));c.rotate(-Math.PI/2);c.fillText("Góry Koronne",0,0);c.restore();c.fillText("Dolina Koronna",x(37),y(8));c.fillStyle="#416a70";c.fillText("Nyra",x(44),y(54));
 for(const l of atlas.locations){
  const px=x(l.x),py=y(l.y),radius=l.kind==="city"?8:6;
  if(l.id===selected||l.id===origin){c.strokeStyle=l.id===selected?"#9c4a26":"#355c4b";c.lineWidth=2;c.beginPath();c.arc(px,py,radius+5,0,Math.PI*2);c.stroke();}
  c.fillStyle=color[l.status];c.strokeStyle="#f3e5b9";c.lineWidth=1.5;
  c.beginPath();if(l.kind==="city"){c.rect(px-radius,py-radius,radius*2,radius*2);}else if(l.kind==="ruin"||l.kind==="story"){c.moveTo(px,py-radius-1);c.lineTo(px+radius+2,py+radius);c.lineTo(px-radius-2,py+radius);c.closePath();}else c.arc(px,py,radius,0,Math.PI*2);c.fill();c.stroke();
  const fs=Math.max(10,Math.min(14,scale*2.3));c.font="bold "+fs+"px Georgia";c.fillStyle="#3d3326";c.strokeStyle="#e1cf9f";c.lineWidth=3;const left=l.id==="city"||l.id==="rocky-pass"||l.id==="watchtower";c.textAlign=left?"right":"left";const tx=px+(left?-10:10),ty=py+(l.id==="farm"?14:l.id==="crossing"?18:-9);c.strokeText(l.name,tx,ty);c.fillText(l.name,tx,ty);
 }
 c.fillStyle="#665536";c.font="bold 12px Georgia";c.textAlign="center";c.fillText("N",w-18,14);c.beginPath();c.moveTo(w-18,19);c.lineTo(w-23,31);c.lineTo(w-13,31);c.closePath();c.fill();
 const km=5000/atlas.metersPerUnit*scale<w*.5?5:1;const length=km*1000/atlas.metersPerUnit*scale,bx=12,by=h-12;c.strokeStyle="#665536";c.lineWidth=2;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+length,by);c.stroke();c.font="10px Georgia";c.textAlign="left";c.fillText(km+" km",bx,by-4);
}
