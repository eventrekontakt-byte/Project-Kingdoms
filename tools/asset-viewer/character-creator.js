import {selectedLayers} from "../../assets/catalogs/characters/layer-art.mjs?v=1.0.0";
export async function setupCharacterCreator(base){
 const $=id=>document.getElementById(id),res=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!res.ok)throw Error("CTL unavailable");
 const lib=await res.json(),cat=lib.overlayCatalog,controls={},canvas=$("creatorCanvas"),ctx=canvas.getContext("2d");let serial=0;
 const add=(el,items)=>{for(const x of items)el.append(new Option(x.name,x.id));};
 add($("creatorRace"),lib.races);add($("creatorBuild"),lib.builds);$("creatorBuild").value="balanced";
 add($("creatorDirection"),lib.directions.map(id=>({id,name:{south:"Przód",west:"Lewo",east:"Prawo",north:"Tył"}[id]})));
 add($("creatorPalette"),cat.palettes);add($("creatorPreset"),cat.presets);
 const names={clothing:"Ubiór",armor:"Pancerz",hair:"Włosy / zarost",headgear:"Nakrycie głowy",accessories:"Akcesoria",heldEquipment:"Trzymany przedmiot"};
 for(const layer of cat.layers){const label=document.createElement("label"),select=document.createElement("select");select.id="creator-"+layer;label.append(document.createTextNode(names[layer]+" "),select);select.append(new Option("Brak",""));add(select,cat.options.filter(o=>o.layer===layer));$("creatorLayers").append(label);controls[layer]=select;}
 const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Nie udało się odczytać warstwy"));img.src=src;});
 const selection=()=>Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value]));
 async function render(){
  const rev=++serial,body=lib.entries.find(e=>e.raceId===$("creatorRace").value&&e.build===$("creatorBuild").value),direction=$("creatorDirection").value,palette=$("creatorPalette").value;
  $("creatorStatus").textContent="Składanie grafiki…";$("creatorExport").disabled=true;
  try{
   const layers=selectedLayers(lib,body,direction,selection(),palette),images=await Promise.all([load(new URL(body.directions[direction],base).href),...layers.map(l=>load("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(l.svg)))]);
   if(rev!==serial)return;canvas.width=body.canvas.w;canvas.height=body.canvas.h;ctx.clearRect(0,0,canvas.width,canvas.height);for(const img of images)ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const z=Number($("creatorZoom").value);canvas.style.width=canvas.width*z+"px";canvas.style.height=canvas.height*z+"px";
   canvas.dataset.body=body.id;canvas.dataset.direction=direction;canvas.dataset.layers=String(layers.length);canvas.dataset.palette=palette;canvas.dataset.ready="true";
   $("creatorStatus").textContent=lib.races.find(r=>r.id===body.raceId).name+" · "+canvas.width+"×"+canvas.height+" px · "+layers.length+" warstw dodatkowych. Wyłącznie wygląd.";
   $("creatorExport").disabled=false;
  }catch(e){if(rev===serial){canvas.dataset.ready="false";$("creatorStatus").textContent="Błąd: "+e.message;}}
 }
 function preset(){const p=cat.presets.find(x=>x.id===$("creatorPreset").value);for(const [k,v] of Object.entries(controls))v.value=p?.selection[k]||"";render();}
 $("creatorPreset").onchange=preset;
 for(const el of Object.values(controls))el.onchange=()=>{$("creatorPreset").value="";render();};
 for(const id of ["creatorRace","creatorBuild","creatorDirection","creatorPalette","creatorZoom"])$(id).onchange=render;
 $("creatorReset").onclick=()=>{$("creatorPreset").value="";$("creatorPalette").value="default";for(const el of Object.values(controls))el.value="";render();};
 $("creatorExport").onclick=()=>{if(canvas.dataset.ready!=="true")return;const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download=canvas.dataset.body+"-"+canvas.dataset.direction+".png";a.click();};
 $("creatorPreset").value="villager";preset();
}
