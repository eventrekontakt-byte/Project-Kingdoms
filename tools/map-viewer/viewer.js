import {resolveOutdoorObject,drawOutdoorObject} from "../../engine/mfs/object-exteriors.js?v=1.0.0";
import {resolveNatureObject,resolveCropRegion,drawNatureObject,drawCropRegion} from "../../engine/mfs/nature-exteriors.js?v=1.0.0";
import {resolveBuildingExterior,drawBuildingExterior} from "../../engine/mfs/building-exteriors.js?v=1.0.0";
import {readManagedCatalog} from "../../engine/asset-overrides.js?v=0.3.50";
import {drawUndergroundObject} from "../../engine/mfs/underground-renderer.js?v=0.3.43";
import {drawRuralRegion,drawRuralObject} from "../../engine/mfs/rural-areas.js?v=0.3.42";
import {revisionChoices,revisionLabel,revisionSelection} from "./revision-menu.js?v=0.3.44";
import {drawMfsInterior} from "../../engine/mfs/interior-renderer.js?v=0.3.43";
import {LAYERS,PALETTE,loadRegistry,loadRevision,makeScene,sceneOptions,hits,fit,zoomAt,tile,cell,distance} from "./model.js?v=0.3.43";
const $=id=>document.getElementById(id),canvas=$("map"),ctx=canvas.getContext("2d"),base=new URL("../../maps/",import.meta.url).href;
const defaults=["terrain","rural","water","parcels","roads","fortifications","buildings","vegetation","infrastructure","objects","decorations","surfaceProps","lighting","portals","stations"];
let visible=new Set(defaults),entries=[],p=null,s=null,cam={s:10,x:0,y:0},selection=null,marker=null,points=[],measuring=false,vw=0,vh=0,dpr=1,frame=0,token=0,gesture=null;
const controls=new Map(),pointers=new Map();
const assetBase=new URL("../../",import.meta.url),exteriorImages=new Map();
let exteriors=new Map(),natureObjects=new Map(),natureCrops=new Map(),natureImages=new Map(),outdoorObjects=new Map(),outdoorImages=new Map(),exteriorReturnMode=null;
const exteriorMap=q=>q?.manifest?.mapId==="brzezina_001"&&q.manifest.mapRevision===7;
const exteriorScene=()=>exteriorMap(p)&&s?.id===p.manifest.mapId;
function exteriorImage(path){
 if(!exteriorImages.has(path))exteriorImages.set(path,new Promise(resolve=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{exteriorImages.delete(path);resolve(null);};img.src=new URL(path,assetBase);
 }));
 return exteriorImages.get(path);
}
async function prepareExteriors(n,q){
 try{
  const catalog=await readManagedCatalog(assetBase,"ATL");
  const rows=(q.data.buildings||[]).map(b=>[b.id,resolveBuildingExterior(b,catalog)]).filter(([,v])=>v);
  const loaded=await Promise.all(rows.map(async ([id,binding])=>[id,{binding,image:await exteriorImage(binding.sprite)}]));
  if(n!==token)return;
  exteriors=new Map(loaded);
  canvas.dataset.exteriorBound=String(rows.length);
  canvas.dataset.exteriorLoaded=String(loaded.filter(([,a])=>a.image).length);
  canvas.dataset.exteriorState=loaded.length===(q.data.buildings||[]).length&&loaded.every(([,a])=>a.image)?"ready":"partial";
 }catch(e){if(n!==token)return;canvas.dataset.exteriorState="fallback";console.warn("ATL exterior fallback",e);}
 redraw();
}
function el(t,v,c){const e=document.createElement(t);if(v!==undefined)e.textContent=v;if(c)e.className=c;return e;}
function opt(v,n){const e=el("option",n);e.value=v;return e;}
async function prepareNature(n,q){
 try{
  const catalog=await readManagedCatalog(assetBase,"NTL");
  const objects=(q.data.infrastructure||[]).map(o=>[o.id,resolveNatureObject(o,catalog)]).filter(([,v])=>v);
  const crops=(q.data.terrain?.regions||[]).map(r=>[r.id,resolveCropRegion(r,catalog)]).filter(([,v])=>v);
  const paths=new Set([...objects.map(([,v])=>v.sprite),...crops.flatMap(([,v])=>v.variants.map(a=>a.sprite))]);
  const images=new Map(await Promise.all([...paths].map(async path=>[path,await exteriorImage(path)])));
  if(n!==token)return;
  natureObjects=new Map(objects);natureCrops=new Map(crops);natureImages=images;
  canvas.dataset.natureTrees=String(objects.length);canvas.dataset.natureFields=String(crops.length);
  canvas.dataset.natureState=[...images.values()].every(Boolean)?"ready":"partial";
 }catch(e){if(n!==token)return;canvas.dataset.natureState="fallback";console.warn("NTL exterior fallback",e);}
 redraw();
}
async function prepareOutdoor(n,q){
 try{
  const catalog=await readManagedCatalog(assetBase,"OTL");
  const source=(q.data.infrastructure||[]).filter(o=>o.type!=="tree");
  const objects=source.map(o=>[o.id,resolveOutdoorObject(o,catalog)]).filter(([,v])=>v);
  const paths=new Set(objects.map(([,v])=>v.sprite));
  const images=new Map(await Promise.all([...paths].map(async path=>[path,await exteriorImage(path)])));
  if(n!==token)return;
  outdoorObjects=new Map(objects);outdoorImages=images;
  canvas.dataset.outdoorBound=String(objects.length);
  canvas.dataset.outdoorImages=String([...images.values()].filter(Boolean).length);
  canvas.dataset.outdoorState=objects.length===source.length&&[...images.values()].every(Boolean)?"ready":"partial";
 }catch(e){if(n!==token)return;canvas.dataset.outdoorState="fallback";console.warn("OTL exterior fallback",e);}
 redraw();
}
function redraw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});}
function reset(){if(s&&vw&&vh)cam=fit(s.w,s.h,vw,vh);redraw();}
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const first=!vw;vw=r.width;vh=r.height;dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);if(first)reset();redraw();}
new ResizeObserver(resize).observe(canvas);
for(const [k,n,c] of LAYERS){const l=el("label"),i=el("input"),sw=el("span",undefined,"swatch");i.type="checkbox";i.checked=visible.has(k);sw.style.background=c;l.append(i,sw,el("span",n));$("layers").append(l);controls.set(k,i);i.onchange=()=>{i.checked?visible.add(k):visible.delete(k);if(selection&&!visible.has(selection.layer))choose(null);populate();redraw();};}
function layers(keys){visible=new Set(keys);for(const [k,i] of controls)i.checked=visible.has(k);if(selection&&!visible.has(selection.layer))choose(null);populate();redraw();}
$("all").onclick=()=>layers(LAYERS.map(a=>a[0]));$("plan").onclick=()=>layers(defaults);
$("viewMode").onchange=()=>{const mode=$("viewMode").value;if(mode==="technical"){layers(defaults);$("grid").checked=true;$("ids").checked=true;}else if(mode==="access"){layers(["terrain","water","buildings","objects","portals","access"]);$("grid").checked=true;$("ids").checked=true;}else if(mode==="visual"){layers(exteriorScene()?["terrain","rural","water","roads","fortifications","buildings","vegetation","infrastructure","portals"]:["terrain","buildings","objects","decorations","surfaceProps","portals"]);$("grid").checked=false;$("ids").checked=false;}else{layers(exteriorScene()?["terrain","rural","water","parcels","roads","fortifications","buildings","vegetation","infrastructure","portals","stations"]:["terrain","buildings","objects","decorations","surfaceProps","portals","access","stations"]);$("grid").checked=false;$("ids").checked=false;}redraw();};
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);canvas.dataset.exteriorDrawn="0";canvas.dataset.natureTreesDrawn="0";canvas.dataset.natureCropTiles="0";canvas.dataset.outdoorDrawn="0";if(!s)return;
 const {w,h}=s,z=cam.s,l=Math.max(0,Math.floor(-cam.x/z)),r=Math.min(w-1,Math.ceil((vw-cam.x)/z)),t=Math.max(0,Math.floor(-cam.y/z)),b=Math.min(h-1,Math.ceil((vh-cam.y)/z));
 const fill=c=>{for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(c.has(y*w+x))ctx.fillRect(x,y,1,1);};
 const outline=c=>{ctx.beginPath();for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){const k=y*w+x;if(!c.has(k))continue;if(!x||!c.has(k-1)){ctx.moveTo(x,y);ctx.lineTo(x,y+1);}if(x===w-1||!c.has(k+1)){ctx.moveTo(x+1,y);ctx.lineTo(x+1,y+1);}if(!y||!c.has(k-w)){ctx.moveTo(x,y);ctx.lineTo(x+1,y);}if(y===h-1||!c.has(k+w)){ctx.moveTo(x,y+1);ctx.lineTo(x+1,y+1);}}ctx.stroke();};
 ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(z,z);ctx.fillStyle=visible.has("terrain")?PALETTE[s.background]||"#172026":"#263238";ctx.fillRect(0,0,w,h);
 const visualMode=["visual","hybrid"].includes($("viewMode").value),graphical=!!s.visual&&visualMode,exterior=exteriorScene()&&visualMode;let exteriorDrawn=0,treesDrawn=0,cropTilesDrawn=0,outdoorDrawn=0;if(graphical)drawMfsInterior(ctx,s.visual,{l,r,t,b},visible);
 for(const a of s.items){if(graphical&&["terrain","buildings","objects","decorations","surfaceProps","portals"].includes(a.layer))continue;if(!visible.has(a.layer))continue;const tree=exterior&&a.layer==="vegetation"?natureObjects.get(a.id):null;const bounds=tree?{x:Math.min(tree.x,a.b.x),y:Math.min(tree.y,a.b.y),w:Math.max(tree.x+tree.w,a.b.x+a.b.w)-Math.min(tree.x,a.b.x),h:Math.max(tree.y+tree.h,a.b.y+a.b.h)-Math.min(tree.y,a.b.y)}:a.b;if(bounds.x>r+1||bounds.y>b+1||bounds.x+bounds.w<=l||bounds.y+bounds.h<=t)continue;if(exterior&&a.layer==="buildings"){const asset=exteriors.get(a.id);if(asset&&drawBuildingExterior(ctx,asset.binding,asset.image)){exteriorDrawn++;continue;}}if(a.layer==="rural"){const crop=exterior&&z>=3?natureCrops.get(a.id):null;if(crop&&crop.variants.every(v=>natureImages.get(v.sprite))){drawRuralRegion(ctx,a.record,1);cropTilesDrawn+=drawCropRegion(ctx,crop,natureImages,{l,r,t,b});}else drawRuralRegion(ctx,a.record,z);continue;}if(tree&&drawNatureObject(ctx,tree,natureImages.get(tree.sprite))){treesDrawn++;continue;}if(exterior&&a.layer==="infrastructure"){const obj=outdoorObjects.get(a.id);if(obj&&drawOutdoorObject(ctx,obj,outdoorImages.get(obj.sprite))){outdoorDrawn++;continue;}}if(["infrastructure","vegetation"].includes(a.layer)&&(drawRuralObject(ctx,a.record)||drawUndergroundObject(ctx,a.record)))continue;ctx.fillStyle=a.color||"#999";ctx.globalAlpha=["parcels","elevation","access","npcZones","playerStarts","surfaceProps"].includes(a.layer)?(a.layer==="parcels"&&!a.occupied?.48:a.layer==="access"?.36:.28):1;fill(a.cells);ctx.globalAlpha=1;if(["parcels","buildings","fortifications","npcZones","access"].includes(a.layer)){ctx.strokeStyle=a.layer==="parcels"?"#d4e7ad":"#26342c";ctx.lineWidth=1.4/z;outline(a.cells);}if(a.arrival){ctx.strokeStyle="#fff2b1";ctx.lineWidth=1.5/z;ctx.beginPath();ctx.moveTo(a.b.x+.5,a.b.y+.5);ctx.lineTo(a.arrival.x+.5,a.arrival.y+.5);ctx.stroke();}}
 if(visible.has("collision")&&s.actual){ctx.globalAlpha=.5;ctx.fillStyle="#e04d5c";fill(s.collision);ctx.fillStyle="#d8adf1";fill(s.triggers);ctx.globalAlpha=1;}
 if($("grid").checked&&z>=5){ctx.strokeStyle="#10191055";ctx.lineWidth=.6/z;ctx.beginPath();for(let x=l;x<=r+1;x++){ctx.moveTo(x,t);ctx.lineTo(x,b+1);}for(let y=t;y<=b+1;y++){ctx.moveTo(l,y);ctx.lineTo(r+1,y);}ctx.stroke();}
 if(selection){ctx.strokeStyle="#fff6a1";ctx.lineWidth=3/z;outline(selection.cells);}if(marker){ctx.strokeStyle="#ff5555";ctx.lineWidth=3/z;ctx.strokeRect(marker.x,marker.y,1,1);}
 if(points.length){ctx.fillStyle=ctx.strokeStyle="#fff6a1";ctx.lineWidth=2/z;for(const a of points){ctx.beginPath();ctx.arc(a.x+.5,a.y+.5,Math.max(.1,4/z),0,Math.PI*2);ctx.fill();}if(points.length===2){ctx.beginPath();ctx.moveTo(points[0].x+.5,points[0].y+.5);ctx.lineTo(points[1].x+.5,points[1].y+.5);ctx.stroke();}}ctx.restore();
 if($("ids").checked&&z>=5){ctx.font="11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";for(const a of s.items){if(!visible.has(a.layer)||!["parcels","rural","buildings","portals","fortifications","objects","access"].includes(a.layer)||a.b.w*z<28&&a.layer!=="portals")continue;const x=cam.x+(a.b.x+a.b.w/2)*z,y=cam.y+(a.b.y+a.b.h/2)*z;if(x<0||y<0||x>vw||y>vh)continue;ctx.strokeStyle="#17221b";ctx.lineWidth=3;ctx.fillStyle="#fff8e5";const n=a.id.split(".").pop();ctx.strokeText(n,x,y);ctx.fillText(n,x,y);}}
 canvas.dataset.exteriorDrawn=String(exteriorDrawn);canvas.dataset.natureTreesDrawn=String(treesDrawn);canvas.dataset.natureCropTiles=String(cropTilesDrawn);canvas.dataset.outdoorDrawn=String(outdoorDrawn);
 $("scale").textContent=Math.round(z/32*100)+"% · "+z.toFixed(1)+" px/pole";
}
$("fit").onclick=reset;$("plus").onclick=()=>{cam=zoomAt(cam,cam.s*1.3,vw/2,vh/2);redraw();};$("minus").onclick=()=>{cam=zoomAt(cam,cam.s/1.3,vw/2,vh/2);redraw();};$("grid").onchange=$("ids").onchange=redraw;
function local(e){const a=canvas.getBoundingClientRect();return {x:e.clientX-a.left,y:e.clientY-a.top};}
function pinch(){const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
canvas.onpointerdown=e=>{if(e.pointerType==="mouse"&&e.button!==0)return;const a=local(e);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,a);if(pointers.size===1)gesture={start:a,last:a,moved:false};else if(pointers.size===2)gesture={pinch:pinch(),moved:true};};
canvas.onpointermove=e=>{const a=local(e);if(s){const q=tile(cam,a.x,a.y);if(cell(q.x,q.y,s.w,s.h)!==null)$("position").textContent="X "+q.x+" · Y "+q.y+(s.actual?" · "+s.actual.tile(q.x,q.y):"");}if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,a);
 if(pointers.size===2&&gesture?.pinch){const n=pinch(),o=gesture.pinch;cam=zoomAt(cam,cam.s*n.d/o.d,o.x,o.y);cam.x+=n.x-o.x;cam.y+=n.y-o.y;gesture.pinch=n;redraw();}
 else if(pointers.size===1&&gesture?.last){if(Math.hypot(a.x-gesture.start.x,a.y-gesture.start.y)>5)gesture.moved=true;if(gesture.moved){cam.x+=a.x-gesture.last.x;cam.y+=a.y-gesture.last.y;redraw();}gesture.last=a;}};
function up(e,cancel=false){if(!pointers.has(e.pointerId))return;const a=local(e),tap=!cancel&&pointers.size===1&&!gesture?.moved;pointers.delete(e.pointerId);if(pointers.size===1){const last=pointers.values().next().value;gesture={start:last,last,moved:true};}else if(!pointers.size)gesture=null;if(tap)clickAt(a);}
canvas.onpointerup=e=>up(e);canvas.onpointercancel=e=>up(e,true);canvas.onlostpointercapture=e=>up(e,true);
canvas.addEventListener("wheel",e=>{e.preventDefault();const a=local(e);cam=zoomAt(cam,cam.s*Math.exp(-e.deltaY*.002),a.x,a.y);redraw();},{passive:false});
function clickAt(a){if(!s)return;const q=tile(cam,a.x,a.y);if(cell(q.x,q.y,s.w,s.h)===null)return;marker=null;$("position").textContent="X "+q.x+" · Y "+q.y;if(measuring){if(points.length===2)points=[];points.push(q);const d=points.length===2?distance(...points):null;$("measurement").textContent=d?"Prosta "+d.direct.toFixed(2)+" m · siatka "+d.grid+" m":"Wybierz drugi punkt";redraw();}else{const list=hits(s,q.x,q.y,visible);choose(($("viewMode").value==="access"?list.find(a=>a.layer==="access"):null)||list[0]||null);}}
$("measure").onclick=()=>{measuring=!measuring;points=[];$("measure").setAttribute("aria-pressed",String(measuring));$("measurement").textContent=measuring?"Wybierz pierwszy punkt":"";redraw();};
function populate(){const a=$("object");a.replaceChildren(opt("","— wybierz obiekt —"));if(s)for(const [i,o] of s.items.entries())if(visible.has(o.layer))a.append(opt(String(i),o.id+" · "+o.name));if(selection&&s)a.value=String(s.items.indexOf(selection));}
function choose(a){selection=a;$("object").value=a?String(s.items.indexOf(a)):"";$("enter").hidden=true;const box=$("inspect");box.replaceChildren();if(a){const r=a.record,b=a.b;for(const [k,v] of Object.entries({"ID":a.id,"Nazwa":a.name,"Warstwa":a.layer,"Pozycja":b.x+", "+b.y,"Wymiary":b.w+" × "+b.h,"Powierzchnia":a.cells.size+" m²","Klasa":r.class,"Typ":r.type||r.kind,"Orientacja":Number.isInteger(r.rotation)?r.rotation+"°":undefined,"Powiązany mebel":r.relatedObjectId||r.hostId,"Mocowanie":r.mount,"Pozycja na meblu":Number.isInteger(r.slot)?r.slot+1:undefined,"Szablon":r.templateRef?r.templateRef.id+" @ "+r.templateRef.version:undefined,"Bryła ATL":a.layer==="buildings"&&exteriorScene()?exteriors.get(a.id)?.binding.assetId:undefined,"Asset NTL":exteriorScene()?(natureObjects.get(a.id)?.assetId||natureCrops.get(a.id)?.assetId):undefined,"Asset OTL":exteriorScene()?outdoorObjects.get(a.id)?.assetId:undefined,"Funkcje deklarowane":r.functions?.join(", "),"Czynności z wyposażenia":r.availableFunctions?.join(", "),"Charakter strefy":r.kind==="open_zone"?"otwarta strefa":r.kind==="enclosed"?"wydzielony pokój":undefined,"Obiekty w pokoju":r.objectIds?.map(id=>s.items.find(a=>a.id===id)?.name||id).join(", "),"Sąsiednie pokoje":r.neighborIds?.join(", "),"Portale":r.portalIds?.join(", "),"Działka":r.parcelId,"Kompleks":r.rural?.farmId||r.farmId,"Uprawa":r.rural?.crop,"Faza uprawy":r.rural?.state,"Rodzaj terenu":r.rural?.kind,"Dojście":r.rural?.access?`${r.rural.access.x}, ${r.rural.access.y}`:undefined,"Własność":r.ownershipMode,"Stan":a.layer==="parcels"?(a.occupied?"Zabudowana":"Wolna"):undefined,"Dostęp":r.access,"Drogi":r.accessRoadIds?.join(", "),"Piętra":r.floorIds?.length,"Funkcja":r.action,"Pojemność":r.capacity}))if(v!==undefined)box.append(el("p",k+": "+v));
 const fs=r.floorIds||p.data.buildings?.find(b=>b.parcelId===a.id)?.floorIds,id=fs?.find(id=>p.data.interiors?.some(f=>f.id===id&&f.level===0));if(id){$("enter").hidden=false;$("enter").onclick=()=>setScene(id);}}else box.textContent="Wybierz obiekt na mapie lub z listy.";redraw();}
$("object").onchange=()=>{marker=null;choose($("object").value===""?null:s.items[Number($("object").value)]);};
function setScene(id){try{if(exteriorScene()&&id!==p.manifest.mapId)exteriorReturnMode=$("viewMode").value;s=makeScene(p,id);if(exteriorScene()&&exteriorReturnMode){$("viewMode").value=exteriorReturnMode;exteriorReturnMode=null;}$("scene").value=id;selection=null;marker=null;points=[];$("measurement").textContent="";populate();choose(null);controls.get("collision").disabled=!s.actual;const hasVisual=!!s.visual||exteriorScene();$("viewMode").querySelector('option[value="visual"]').disabled=!hasVisual;$("viewMode").querySelector('option[value="hybrid"]').disabled=!hasVisual;if(["visual","hybrid"].includes($("viewMode").value)){if(!hasVisual)$("viewMode").value="technical";$("viewMode").onchange();}$("hint").textContent=(s.actual?"Kolizje: czerwone = przeszkoda; fioletowe = próg portalu.":"Projekt roboczy — brak skompilowanych kolizji.")+(s.topology?.issues.length?" Access: niepełna topologia starszego projektu; pokazano kotwice.":s.topology?" Access: "+s.topology.rooms.length+" pełnych stref.":"")+(s.issues.length?" Błędy geometrii: "+s.issues.map(i=>i.id).join(", "):"");reset();}catch(e){$("status").textContent=e.message;}}
$("scene").onchange=()=>setScene($("scene").value);
function download(b,n){const url=URL.createObjectURL(b),a=el("a");a.href=url;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("png").onclick=()=>{if(s){draw();canvas.toBlob(b=>{if(b)download(b,p.entry.key+"-"+s.id+".png");});}};
$("json").onclick=()=>{if(p)download(new Blob([JSON.stringify(p.report,null,2)],{type:"application/json"}),p.entry.key+"-report.json");};
function report(){const r=p.report,d=p.data,ps=d.parcels||[],bs=d.buildings||[],built=new Set(bs.map(b=>b.parcelId));$("report").replaceChildren(el("p","ERROR "+r.counts.ERROR+" · WARNING "+r.counts.WARNING+" · INFO "+r.counts.INFO,r.counts.ERROR?"bad":r.counts.WARNING?"warn":"ok"),el("p","Działki "+ps.length+" · zabudowane "+ps.filter(a=>built.has(a.id)).length+" · budynki "+bs.length),el("p","Etap "+r.profile+" · rewizja "+r.mapRevision+" · "+(r.readyForPublication?"kontrole automatyczne zaliczone":"brak certyfikacji produkcyjnej")));$("checks").replaceChildren(...r.checks.map(c=>el("p",c.code+" — "+c.status+(c.reason?" · "+c.reason:""),c.status==="failed"?"bad":"")));$("errors").replaceChildren(opt("","— kontrola —"),...r.entries.map((e,i)=>opt(String(i),e.severity+" "+e.code+" · "+e.message)));$("json").disabled=false;}
$("errors").onchange=()=>{$("focus").disabled=$("errors").value==="";};
$("focus").onclick=()=>{const e=p?.report.entries[Number($("errors").value)];if(!e||!s)return;if(e.sceneId!==s.id&&sceneOptions(p).some(a=>a.id===e.sceneId))setScene(e.sceneId);const a=s.items.find(a=>a.id===e.objectId);if(a){visible.add(a.layer);controls.get(a.layer).checked=true;populate();choose(a);}const q=e.coordinates&&cell(e.coordinates.x,e.coordinates.y,s.w,s.h)!==null?e.coordinates:a?{x:a.b.x,y:a.b.y}:null;if(q){marker=q;cam.x=vw/2-(q.x+.5)*cam.s;cam.y=vh/2-(q.y+.5)*cam.s;redraw();}else $("position").textContent="Kontrola bez konkretnej pozycji.";};
async function select(){const n=++token,e=entries.find(e=>e.key===$("revision").value);if(!e)return;p=s=selection=marker=null;exteriors=new Map();natureObjects=new Map();natureCrops=new Map();natureImages=new Map();outdoorObjects=new Map();outdoorImages=new Map();canvas.dataset.outdoorState="inactive";canvas.dataset.outdoorBound="0";canvas.dataset.outdoorImages="0";exteriorReturnMode=null;canvas.dataset.natureState="inactive";canvas.dataset.natureTrees="0";canvas.dataset.natureFields="0";canvas.dataset.exteriorState="inactive";canvas.dataset.exteriorBound="0";canvas.dataset.exteriorLoaded="0";$("scene").disabled=true;$("json").disabled=true;$("focus").disabled=true;$("status").textContent="Ładowanie "+e.key+"…";$("report").replaceChildren();$("checks").replaceChildren();$("inspect").textContent="—";$("object").replaceChildren();$("enter").hidden=true;redraw();
 try{const q=await loadRevision(base,e);if(n!==token)return;p=q;const m=p.manifest;$("status").textContent=m.name+" · "+m.mapId+" · rewizja "+m.mapRevision+" · "+m.status+" · "+e.profile+" · "+(e.source==="review"?"robocza":"rejestr gry")+" · raport z odczytanych danych";$("scene").replaceChildren(...sceneOptions(p).map(a=>opt(a.id,a.label)));$("scene").disabled=false;report();setScene(m.mapId);if(exteriorMap(q)){canvas.dataset.exteriorState="loading";canvas.dataset.natureState="loading";canvas.dataset.outdoorState="loading";prepareExteriors(n,q);prepareNature(n,q);prepareOutdoor(n,q);}}catch(e){if(n===token)$("status").textContent="Błąd: "+e.message;}}
$("revision").onchange=select;
function refreshRevisions(key){const choices=revisionChoices(entries,$("archives").checked);$("revision").replaceChildren(...choices.map(e=>opt(e.key,revisionLabel(e,entries))));$("revision").disabled=!choices.length;$("revision").value=choices.some(e=>e.key===key)?key:choices[0]?.key||"";}
$("archives").onchange=()=>{const old=$("revision").value;refreshRevisions(old);if(old!==$("revision").value)select();};
try{entries=await loadRegistry(base);const q=new URLSearchParams(location.search),requested=q.has("map")&&q.has("rev")?q.get("map")+"@"+q.get("rev"):null,chosen=revisionSelection(entries,requested);$("archives").checked=chosen.archive;refreshRevisions(chosen.key);if(entries.length)await select();else $("status").textContent="Brak map.";}catch(e){$("status").textContent="Błąd rejestru: "+e.message;}
if("serviceWorker" in navigator)navigator.serviceWorker.register("../../service-worker.js",{updateViaCache:"none"}).catch(console.warn);
