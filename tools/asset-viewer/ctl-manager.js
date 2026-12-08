import {CTL_KEY,emptyCtl,sanitizeCtl,mergeCtl} from "../../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
import {renderAnimationFrame,splitBody} from "../../assets/catalogs/characters/animation-art.mjs?v=1.1.0";
import {readOverrides} from "../../engine/asset-overrides.js?v=0.3.50";
import {publishOverride} from "./manager-github.js?v=1.0.0";
const copy=x=>JSON.parse(JSON.stringify(x));
export async function setupCtlManager(base){
 const $=id=>document.getElementById(id),r=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!r.ok)throw Error("CTL unavailable");
 const lib=await r.json(),cat=lib.overlayCatalog,controls={},sources=new Map();let baseline=await readOverrides(base),draft=sanitizeCtl(lib,baseline.assets[CTL_KEY]),history=copy(baseline.assets[CTL_KEY]?.history||[]),dirty=false,busy=false,serial=0;
 const say=s=>$("cmStatus").textContent=s,merged=()=>mergeCtl(lib,{assets:{[CTL_KEY]:draft}}),fill=(id,items)=>{$(id).replaceChildren(...items.map(x=>new Option(x.name,x.id)));};
 const names={clothing:"Ubiór",armor:"Pancerz",hair:"Włosy i zarost",headgear:"Nakrycie głowy",accessories:"Akcesoria",heldEquipment:"Trzymany przedmiot"};
 fill("cmLayer",cat.layers.map(id=>({id,name:names[id]})));fill("cmBody",lib.entries.map(e=>({id:e.id,name:lib.races.find(r=>r.id===e.raceId).name+" · "+lib.builds.find(b=>b.id===e.build).name})));$("cmBody").value="ctl.body.human.balanced";
 fill("cmDirection",lib.directions.map(id=>({id,name:{south:"Przód",north:"Tył",east:"Prawo",west:"Lewo"}[id]})));fill("cmClip",lib.animationCatalog.clips);fill("cmPreset",cat.presets);fill("cmPalette",cat.palettes);
 for(const l of cat.layers){const label=document.createElement("label"),select=document.createElement("select");select.id="cm-preset-"+l;label.append(document.createTextNode(names[l]+" "),select);$("cmPresetLayers").append(label);controls[l]=select;}
 function setOptions(){const l=$("cmLayer").value,prior=$("cmOption").value;fill("cmOption",merged().overlayCatalog.options.filter(o=>o.layer===l));if([...$("cmOption").options].some(o=>o.value===prior))$("cmOption").value=prior;readOption();}
 function readOption(){const l=$("cmLayer").value,o=merged().overlayCatalog.options.find(x=>x.layer===l&&x.id===$("cmOption").value);if(!o)return;$("cmName").value=o.name;$("cmColor").value=o.managedColor||o.color;$("cmForceColor").checked=!!o.managedColor;$("cmScale").value=o.fit?.scale??1;$("cmX").value=o.fit?.x??0;$("cmY").value=o.fit?.y??0;}
 function presetControls(){const c=merged().overlayCatalog,p=c.presets.find(x=>x.id===$("cmPreset").value);for(const [l,el] of Object.entries(controls)){el.replaceChildren(new Option("Brak",""),...c.options.filter(o=>o.layer===l).map(o=>new Option(o.name,o.id)));el.value=p.selection[l]||"";}}
 function state(){ $("cmPublish").disabled=busy||!dirty;$("cmRestore").disabled=busy||!history.length;$("cmDirty").textContent=dirty?"Niezapisany szkic":"Brak zmian";for(const el of $("cmPanel").querySelectorAll("input,select,button"))if(!["cmPublish","cmRestore"].includes(el.id))el.disabled=busy;}
 function listHistory(){fill("cmHistory",history.map((h,i)=>({id:String(i),name:h.at+" · "+h.reason})));}
 function draftOption(){const layer=$("cmLayer").value,o=merged().overlayCatalog.options.find(x=>x.layer===layer&&x.id===$("cmOption").value);return {id:o.id,layer,shapeId:o.shapeId||o.id,name:$("cmName").value,managedColor:$("cmForceColor").checked?$("cmColor").value:null,fit:{scale:Number($("cmScale").value),x:Number($("cmX").value),y:Number($("cmY").value)}};}
 function upsert(v,target=draft){target.options=target.options.filter(x=>x.layer!==v.layer||x.id!==v.id);target.options.push(v);return sanitizeCtl(lib,target);}
 async function preview(){
  const rev=++serial,body=lib.entries.find(e=>e.id===$("cmBody").value),d=$("cmDirection").value,clip=lib.animationCatalog.clips.find(c=>c.id===$("cmClip").value),frame=Math.min(clip.frames-1,Number($("cmFrame").value));$("cmFrame").max=String(clip.frames-1);$("cmFrame").value=String(frame);$("cmFrameLabel").textContent=(frame+1)+" / "+clip.frames;
  try{
   const v=draftOption(),temp=upsert(v,copy(draft)),c=mergeCtl(lib,{assets:{[CTL_KEY]:temp}}),sel=Object.fromEntries(Object.entries(controls).map(([l,el])=>[l,el.value]));sel[v.layer]=v.id;
   const path=body.directions[d];if(!sources.has(path))sources.set(path,fetch(new URL(path,base)).then(async r=>{if(!r.ok)throw Error(path);return r.text();}).catch(e=>{sources.delete(path);throw e;}));
   const src=await sources.get(path),svg=renderAnimationFrame(c,body,d,src,sel,$("cmPalette").value,clip.id,frame,splitBody(src));if(rev!==serial)return;
   const img=$("cmPreview");img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);img.dataset.frame=String(frame);img.dataset.body=body.id;
  }catch(e){if(rev===serial)say("Błąd podglądu: "+e.message);}
 }
 $("cmLayer").onchange=()=>{setOptions();preview();};$("cmOption").onchange=()=>{readOption();preview();};
 for(const id of ["cmName","cmColor","cmForceColor","cmScale","cmX","cmY","cmBody","cmDirection","cmClip","cmFrame","cmPalette"])$(id).addEventListener("input",preview);
 $("cmPreset").onchange=()=>{presetControls();preview();};for(const el of Object.values(controls))el.onchange=preview;
 $("cmApply").onclick=()=>{draft=upsert(draftOption());dirty=true;presetControls();state();preview();say("Zapisano nakładkę w szkicu.");};
 $("cmAdd").onclick=()=>{const v=draftOption(),id=$("cmNewId").value.trim();if(!/^[a-zA-Z0-9_-]{1,48}$/.test(id)||merged().overlayCatalog.options.some(o=>o.layer===v.layer&&o.id===id)){say("Podaj nowe, unikalne ID wariantu.");return;}v.id=id;draft=upsert(v);dirty=true;setOptions();$("cmOption").value=id;readOption();presetControls();state();preview();say("Dodano wariant do szkicu.");};
 $("cmSavePreset").onclick=()=>{draft.presets[$("cmPreset").value]=Object.fromEntries(Object.entries(controls).map(([l,el])=>[l,el.value]));draft=sanitizeCtl(lib,draft);dirty=true;state();preview();say("Zapisano zestaw w szkicu.");};
 $("cmOriginal").onclick=()=>{draft=emptyCtl();dirty=true;setOptions();presetControls();state();preview();say("Przywrócono bazę CTL w szkicu.");};
 $("cmRestore").onclick=()=>{const h=history[Number($("cmHistory").value)];if(!h)return;draft=sanitizeCtl(lib,h.previous);dirty=true;setOptions();presetControls();state();preview();say("Przywrócono wersję do szkicu.");};
 $("cmPublish").onclick=async()=>{if(busy||!dirty)return;const token=$("cmToken").value;$("cmToken").value="";if(!token.trim()){say("Podaj token GitHub Contents: Read and write.");return;}if(!confirm("Opublikować zmiany wyglądu CTL?"))return;busy=true;state();
  try{const next=copy(baseline),record=baseline.assets[CTL_KEY];next.assets[CTL_KEY]={...draft,history:[{at:new Date().toISOString(),reason:"Edycja CTL",previous:sanitizeCtl(lib,record)},...(record?.history||[])]};const result=await publishOverride({token,baseline,manifest:next,message:"art(manager): update CTL rig appearance"});baseline=next;history=copy(next.assets[CTL_KEY].history);dirty=false;listHistory();$("cmCommit").href=result.url;$("cmCommit").hidden=false;say("Zapisano "+result.sha.slice(0,7)+". Odśwież grę i Manager po publikacji Pages.");}catch(e){say("Nie zapisano: "+e.message);}finally{busy=false;state();}
 };
 setOptions();presetControls();listHistory();state();preview();
}
