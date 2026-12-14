import {assetKey,mergeEntry,variantGroup,variantKey,defaultLayout,normalizeLayout,visualRect,emptyOverrides} from "../../engine/asset-overrides.js?v=0.3.50";
import {publishOverride} from "./manager-github.js?v=1.0.0";
const copy=x=>JSON.parse(JSON.stringify(x));
const blank=()=>({variants:[],defaults:{},layout:null});
const snapshot=x=>({variants:copy(x?.variants||[]),defaults:copy(x?.defaults||{}),layout:x?.layout?copy(x.layout):null});
const groupsFor=(lib,e)=>[...new Set([...(lib==="NTL"?e.states||[]:[]),...(e.variants||[]).map(v=>variantGroup(lib,e,v)),"default"].filter(g=>g!=="default"||lib!=="NTL"&&!(lib==="ATL"&&["door","stairs"].includes(e.category))||e.states?.includes("default")))];
const label=g=>({default:"Domyślny",ready:"Gotowa do zbioru",harvested:"Po zbiorze",regrowing:"Odrastająca",open:"Otwarte",closed:"Zamknięte",locked:"Zablokowane",up:"W górę",down:"W dół"}[g]||g);
const image=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Nie można odczytać obrazu"));im.src=src;});
export async function normalizeUpload(file,w,h){
 if(!file||file.size>5*1024*1024||!/\.(svg|png|jpe?g|webp)$/i.test(file.name))throw Error("Wybierz SVG, PNG, JPG lub WebP (maks. 5 MB).");
 // SVG is never persisted as executable markup. Decode as inert image and rasterize.
 if(/\.svg$/i.test(file.name)){const s=await file.text();if(/<!DOCTYPE|<!ENTITY|<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["']\s*(?!#|data:image\/)[^"']/i.test(s))throw Error("SVG zawiera niedozwolone aktywne lub zewnętrzne elementy.");}
 const url=URL.createObjectURL(file);
 try{
  const im=await image(url);if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>16000000)throw Error("Niewłaściwe wymiary grafiki.");
  const factor=Math.min(4,1024/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*factor));c.height=Math.max(1,Math.round(h*factor));const g=c.getContext("2d"),s=Math.min(c.width/im.naturalWidth,c.height/im.naturalHeight),W=im.naturalWidth*s,H=im.naturalHeight*s;
  g.drawImage(im,(c.width-W)/2,(c.height-H)/2,W,H);const data=c.toDataURL("image/png");return {data,base64:data.split(",")[1]};
 }finally{URL.revokeObjectURL(url);}
}
export function setupAssetManager(base,initialManifest){
 const $=id=>document.getElementById(id);let baseline=copy(initialManifest||emptyOverrides()),active=null,original=null,lib="",key="",draft=blank(),pending=new Map(),history=[],revision=0,busy=false,dirty=false;
 const panel=$("amPanel"),canvas=$("amCanvas"),ctx=canvas.getContext("2d");
 function say(s){$("amStatus").textContent=s;}
 function current(){return mergeEntry(lib,original,{schemaVersion:1,assets:{[key]:draft}});}
 function nominal(e){return e.variants?.[0]?.canvas||{w:(e.footprint?.w||1)*32,h:(e.footprint?.h||1)*32};}
 function sync(){
  const e=current(),group=$("amGroup").value,options=e.variants.filter(v=>variantGroup(lib,e,v)===group),v=$("amVariant").value;
  $("amVariant").replaceChildren(...options.map(v=>new Option(v.id+(v.managed?" · własny":""),v.id)));
  if(options.some(o=>o.id===v))$("amVariant").value=v;
  $("amDefault").replaceChildren(new Option("Automatycznie (reguły gry)",""),...options.map(v=>new Option(v.id,v.id)));$("amDefault").value=e.visualDefaults?.[group]||"";
  const l=normalizeLayout(lib,e,draft.layout);$("amScale").value=l.scale;$("amAnchorX").value=l.anchorX;$("amAnchorY").value=l.anchorY;
  $("amNewId").hidden=$("amMode").value!=="add";$("amVariant").disabled=$("amMode").value==="add"||!options.length;
  $("amDirty").textContent=dirty?"Niezapisany szkic · "+pending.size+" nowych plików":"Brak zmian";
  $("amPublish").disabled=busy||!dirty;$("amApply").disabled=busy;$("amRestore").disabled=busy||!history.length;
  for(const id of ["amGroup","amMode","amNewId","amFile","amDefault","amOriginal","amToken"])$(id).disabled=busy;
  $("amVariant").disabled=busy||$("amMode").value==="add"||!options.length;
  $("amHistory").disabled=busy||!history.length;for(const id of ["amScale","amAnchorX","amAnchorY"])$(id).disabled=busy||lib==="ATL";
  preview();
 }
 async function preview(){
  const serial=++revision,e=current(),group=$("amGroup").value,options=e.variants.filter(v=>variantGroup(lib,e,v)===group),v=options.find(v=>v.id===$("amVariant").value)||options.find(v=>v.id===e.visualDefaults?.[group])||options[0];
  const l=normalizeLayout(lib,e,draft.layout),size=nominal(e),nature=lib==="NTL",tree=nature&&e.category==="trees",surface=lib==="OTL"&&e.mount==="surface";
  const w=nature?(tree?3*size.w/size.h:1):surface?.4:size.w/32,h=nature?(tree?3:1):surface?.4:size.h/32,refY=nature?1:.5;
  const [dx,dy,W,H]=visualRect(w,h,l,.5,refY),logicalW=nature?1:surface?.4:w,logicalH=nature?1:surface?.4:h;
  const unit=Math.min(40,210/Math.max(3,W+2,H+1)),x=canvas.width*.62-logicalW*unit/2,y=canvas.height*.72-logicalH*unit;
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#333f35";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#657463";ctx.lineWidth=1;
  for(let i=x%unit;i<canvas.width;i+=unit){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,canvas.height);ctx.stroke();}
  for(let i=y%unit;i<canvas.height;i+=unit){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(canvas.width,i);ctx.stroke();}
  const src=v&&(pending.get(v.sprite)?.data||new URL(v.sprite,base).href);
  const [human,im]=await Promise.all([image(new URL("assets/sprites/characters/body/human/balanced/south.svg",base).href).catch(()=>null),src?image(src).catch(()=>null):null]);if(serial!==revision)return;
  if(human)ctx.drawImage(human,x-unit*1.5,y+(logicalH-1)*unit,unit,unit);
  // Nature is anchored on the existing 1x1 cell, not on the full crown.
  const X=nature?x+(logicalW*.5-W*l.anchorX)*unit:x+dx*unit,Y=nature?y+(logicalH-H*l.anchorY)*unit:y+dy*unit;
  if(im)ctx.drawImage(im,X,Y,W*unit,H*unit);
  ctx.strokeStyle="#e2b875";ctx.lineWidth=2;ctx.strokeRect(x,y,logicalW*unit,logicalH*unit);
  const ax=x+logicalW*.5*unit,ay=y+logicalH*refY*unit;ctx.fillStyle="#f2cc75";ctx.beginPath();ctx.arc(ax,ay,3,0,Math.PI*2);ctx.fill();
  $("amPreviewInfo").textContent="Grafika "+W.toFixed(2)+" × "+H.toFixed(2)+" kafla · złota ramka: obrys odniesienia · obok sylwetka 1×1. "+(v?v.id:"Brak grafiki");canvas.dataset.ready=im?"true":"false";
 }
 function open(entry,index){
  if(busy)return;active=entry;original=entry.definition;lib=entry.lib;key=assetKey(lib,entry.id);panel.hidden=false;dirty=false;$("amToken").value="";$("amFile").value="";$("amCommit").hidden=true;
  if(entry.fauna){$("amEditor").hidden=true;say("Fauna: atlas wersjonowany w repozytorium. Podgląd klipów w Postacie → Zwierzęta; edycja i publikacja atlasu wymagają partii produkcyjnej.");return;}
  if(lib==="CTL"||!original){$("amEditor").hidden=true;say("CTL: przejdź do zakładki Kreator → Asset Manager · edytor wyglądu CTL. Możesz edytować nakładki, kolory, dopasowanie i zestawy; dowolne pliki ciała są zablokowane.");return;}
  $("amEditor").hidden=false;const record=baseline.assets[key];draft=snapshot(record);history=copy(record?.history||[]);pending=new Map();dirty=false;
  $("amGroup").replaceChildren(...groupsFor(lib,original).map(g=>new Option(label(g),g)));
  const selected=entry.variants[index];if(selected)$("amGroup").value=variantGroup(lib,original,selected);
  $("amMode").value="replace";$("amNewId").value="";$("amHistory").replaceChildren(...history.map((h,i)=>new Option(h.at+" · "+h.reason,String(i))));
  $("amHistory").disabled=!history.length;
  for(const id of ["amScale","amAnchorX","amAnchorY"])$(id).disabled=lib==="ATL";
  $("amLayoutNote").textContent=lib==="ATL"?"Materiały kaflowe mają stałą skalę i kotwicę, aby nie tworzyć szczelin.":"Skala i kotwica dotyczą wyłącznie grafiki; nie zmieniają kolizji.";
  sync();if(selected){$("amVariant").value=selected.id;preview();}say("Edytujesz "+entry.id+". Zmiany nie trafią do gry przed publikacją.");
 }
 $("amGroup").onchange=sync;$("amMode").onchange=sync;$("amVariant").onchange=preview;
 $("amDefault").onchange=()=>{const group=$("amGroup").value,id=$("amDefault").value;if(id)draft.defaults[group]=id;else delete draft.defaults[group];dirty=true;sync();};
 for(const id of ["amScale","amAnchorX","amAnchorY"])$(id).onchange=()=>{draft.layout=normalizeLayout(lib,original,{scale:Number($("amScale").value),anchorX:Number($("amAnchorX").value),anchorY:Number($("amAnchorY").value)});dirty=true;sync();};
 $("amApply").onclick=async()=>{
  if(busy||!original)return;busy=true;sync();
  try{const group=$("amGroup").value,mode=$("amMode").value,id=mode==="add"?$("amNewId").value.trim():$("amVariant").value;
   if(!/^[a-zA-Z0-9_-]{1,48}$/.test(id))throw Error("Podaj ID wariantu (litery, cyfry, _ lub -).");
   const e=current(),exists=e.variants.some(v=>variantGroup(lib,e,v)===group&&v.id===id);if(mode==="add"&&exists)throw Error("Wariant już istnieje; wybierz podmianę.");if(mode==="replace"&&!exists)throw Error("Wybierz istniejący wariant.");
   const size=nominal(e),file=await normalizeUpload($("amFile").files[0],size.w,size.h);
   const rev=crypto.randomUUID().replaceAll("-",""),path="assets/sprites/custom/"+lib+"/"+original.id+"/"+rev+".png";
   const v={id,state:group,sprite:path},i=draft.variants.findIndex(x=>variantKey(lib,original,x)===variantKey(lib,original,v));
   if(i>=0){pending.delete(draft.variants[i].sprite);draft.variants[i]=v;}else draft.variants.push(v);
   pending.set(path,{...file,path});dirty=true;$("amMode").value="replace";$("amFile").value="";say("Grafika dodana do szkicu. Ustaw wariant domyślny, jeśli ma zastąpić regułę gry.");
   sync();$("amVariant").value=id;preview();
  }catch(e){say(e.message);}finally{busy=false;sync();}
 };
 $("amRestore").onclick=()=>{const h=history[Number($("amHistory").value)];if(!h)return;draft=snapshot(h.previous);pending.clear();dirty=true;sync();say("Przywrócono wersję do szkicu. Opublikuj, aby zastosować w grze.");};
 $("amOriginal").onclick=()=>{draft=blank();pending.clear();dirty=true;sync();say("Przywrócono bazowe grafiki i ustawienia w szkicu.");};
 $("amPublish").onclick=async()=>{
  if(busy||!dirty)return;const token=$("amToken").value;$("amToken").value="";
  if(!token.trim()){say("Wprowadź token z uprawnieniem Contents: Read and write wyłącznie do tego repozytorium.");return;}
  if(!confirm("Opublikować zmiany dla "+key+" na głównej gałęzi gry?"))return;
  busy=true;sync();say("Zapisywanie zmian w GitHub…");
  try{
   const next=copy(baseline),record=baseline.assets[key],previous=snapshot(record);
   const rev={at:new Date().toISOString(),reason:"Edycja "+key,previous};
   next.assets[key]={...snapshot(draft),history:[rev,...(record?.history||[])]};
   const result=await publishOverride({token,baseline,manifest:next,files:[...pending.values()],message:"art(manager): update "+key});
   baseline=next;history=copy(next.assets[key].history);dirty=false;pending.clear();$("amHistory").replaceChildren(...history.map((h,i)=>new Option(h.at+" · "+h.reason,String(i))));$("amHistory").disabled=false;
   say("Zapisano commit "+result.sha.slice(0,7)+". Gra wczyta zmiany po udanej publikacji Pages i odświeżeniu. Odśwież także Asset Manager.");
   const link=$("amCommit");link.href=result.url;link.hidden=false;
  }catch(e){say("Nie zapisano: "+e.message);}finally{busy=false;sync();}
 };
 return {open,canClose:()=>{if(busy||dirty&&!confirm("Porzucić niezapisany szkic?"))return false;$("amToken").value="";$("amFile").value="";dirty=false;pending.clear();revision++;return true;}};
}
