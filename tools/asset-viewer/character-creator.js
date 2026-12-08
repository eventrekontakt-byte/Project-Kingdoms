import {mergeCtl} from "../../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
import {readOverrides} from "../../engine/asset-overrides.js?v=0.3.50";
import {selectedLayers} from "../../assets/catalogs/characters/layer-art.mjs?v=1.1.0";
import {renderAnimationFrame,splitBody} from "../../assets/catalogs/characters/animation-art.mjs?v=1.1.0";
export async function setupCharacterCreator(base){
 const $=id=>document.getElementById(id),res=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!res.ok)throw Error("CTL unavailable");
 const lib=mergeCtl(await res.json(),await readOverrides(base)),cat=lib.overlayCatalog,controls={},canvas=$("creatorCanvas"),ctx=canvas.getContext("2d"),sources=new Map();let serial=0,frames=[],clip=null,index=0,raf=0,playing=false,started=0,startIndex=0;
 const add=(el,items)=>{for(const x of items)el.append(new Option(x.name,x.id));};
 add($("creatorRace"),lib.races);add($("creatorBuild"),lib.builds);$("creatorBuild").value="balanced";
 add($("creatorDirection"),lib.directions.map(id=>({id,name:{south:"Przód",west:"Lewo",east:"Prawo",north:"Tył"}[id]})));
 add($("creatorPalette"),cat.palettes);add($("creatorPreset"),cat.presets);add($("creatorAnimation"),lib.animationCatalog.clips);
 const names={clothing:"Ubiór",armor:"Pancerz",hair:"Włosy / zarost",headgear:"Nakrycie głowy",accessories:"Akcesoria",heldEquipment:"Trzymany przedmiot"};
 for(const layer of cat.layers){const label=document.createElement("label"),select=document.createElement("select");select.id="creator-"+layer;label.append(document.createTextNode(names[layer]+" "),select);select.append(new Option("Brak",""));add(select,cat.options.filter(o=>o.layer===layer));$("creatorLayers").append(label);controls[layer]=select;}
 const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Nie udało się odczytać klatki"));img.src=src;});
 const getSource=path=>{if(!sources.has(path))sources.set(path,fetch(new URL(path,base)).then(r=>{if(!r.ok)throw Error(path);return r.text();}).catch(e=>{sources.delete(path);throw e;}));return sources.get(path);};
 const selection=()=>Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value]));
 function draw(i){if(!frames.length)return;index=i;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(frames[index],0,0,canvas.width,canvas.height);canvas.dataset.frame=String(index);$("creatorFrame").value=String(index);$("creatorFrameLabel").textContent=(index+1)+" / "+frames.length;}
 function stop(){playing=false;cancelAnimationFrame(raf);raf=0;canvas.dataset.playing="false";$("creatorPlay").textContent="Odtwórz";}
 function tick(now){if(!playing)return;const elapsed=Math.floor((now-started)*clip.fps*Number($("creatorSpeed").value)/1000),next=startIndex+elapsed;if(!clip.loop&&next>=frames.length){draw(frames.length-1);stop();return;}const i=next%frames.length;if(i!==index)draw(i);raf=requestAnimationFrame(tick);}
 function play(){if(!frames.length||frames.length===1)return;if(playing){stop();return;}if(!clip.loop&&index===frames.length-1)draw(0);playing=true;started=performance.now();startIndex=index;canvas.dataset.playing="true";$("creatorPlay").textContent="Pauza";raf=requestAnimationFrame(tick);}
 function setDisabled(disabled){for(const id of ["creatorExport","creatorSheet","creatorPlay","creatorFrame","creatorPrev","creatorNext"])$(id).disabled=disabled;}
 function zoom(){const z=Number($("creatorZoom").value);canvas.style.width=canvas.width*z+"px";canvas.style.height=canvas.height*z+"px";}
 async function render(){
  const rev=++serial;stop();frames=[];canvas.dataset.ready="false";setDisabled(true);
  const body=lib.entries.find(e=>e.raceId===$("creatorRace").value&&e.build===$("creatorBuild").value),direction=$("creatorDirection").value,palette=$("creatorPalette").value,sel=selection(),chosen=lib.animationCatalog.clips.find(x=>x.id===$("creatorAnimation").value);
  $("creatorStatus").textContent="Składanie klatek…";
  try{
   const source=await getSource(body.directions[direction]),parts=splitBody(source),layers=selectedLayers(lib,body,direction,sel,palette);
   const images=await Promise.all(Array.from({length:chosen.frames},(_,i)=>load("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(renderAnimationFrame(lib,body,direction,source,sel,palette,chosen.id,i,parts)))));
   if(rev!==serial)return;frames=images;clip=chosen;canvas.width=body.canvas.w;canvas.height=body.canvas.h;zoom();$("creatorFrame").max=String(frames.length-1);
   canvas.dataset.body=body.id;canvas.dataset.direction=direction;canvas.dataset.layers=String(layers.length);canvas.dataset.palette=palette;canvas.dataset.animation=clip.id;canvas.dataset.frames=String(frames.length);
   draw(0);canvas.dataset.ready="true";
   $("creatorStatus").textContent=lib.races.find(r=>r.id===body.raceId).name+" · "+canvas.width+"×"+canvas.height+" px · "+layers.length+" warstw · "+clip.name+" · "+clip.frames+" klatek, "+clip.fps+" FPS. Wyłącznie wygląd.";
   setDisabled(false);$("creatorPlay").disabled=frames.length===1;$("creatorPrev").disabled=frames.length===1;$("creatorNext").disabled=frames.length===1;$("creatorFrame").disabled=frames.length===1;
  }catch(e){if(rev===serial){canvas.dataset.ready="false";$("creatorStatus").textContent="Błąd: "+e.message;}}
 }
 function preset(){const p=cat.presets.find(x=>x.id===$("creatorPreset").value);for(const [k,v] of Object.entries(controls))v.value=p?.selection[k]||"";render();}
 $("creatorPreset").onchange=preset;
 for(const el of Object.values(controls))el.onchange=()=>{$("creatorPreset").value="";render();};
 for(const id of ["creatorRace","creatorBuild","creatorDirection","creatorPalette","creatorAnimation"])$(id).onchange=render;
 $("creatorZoom").onchange=zoom;$("creatorPlay").onclick=play;
 $("creatorSpeed").onchange=()=>{if(playing){started=performance.now();startIndex=index;}};
 $("creatorFrame").oninput=()=>{stop();draw(Number($("creatorFrame").value));};
 $("creatorPrev").onclick=()=>{stop();draw((index+frames.length-1)%frames.length);};
 $("creatorNext").onclick=()=>{stop();draw((index+1)%frames.length);};
 $("creatorReset").onclick=()=>{$("creatorPreset").value="";$("creatorPalette").value="default";for(const el of Object.values(controls))el.value="";render();};
 function savePNG(c,suffix){const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=canvas.dataset.body+"-"+canvas.dataset.direction+"-"+clip.id+"-"+suffix+".png";a.click();}
 $("creatorExport").onclick=()=>{if(canvas.dataset.ready==="true")savePNG(canvas,"frame-"+index);};
 $("creatorSheet").onclick=()=>{if(canvas.dataset.ready!=="true")return;const sheet=document.createElement("canvas");sheet.width=canvas.width*frames.length;sheet.height=canvas.height;const g=sheet.getContext("2d");frames.forEach((img,i)=>g.drawImage(img,i*canvas.width,0));savePNG(sheet,"sheet-"+frames.length);};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 $("creatorPreset").value="villager";preset();
}
