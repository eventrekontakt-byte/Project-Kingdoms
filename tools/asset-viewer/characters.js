export async function setupCharacters(base){
 const $=id=>document.getElementById(id),r=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!r.ok)throw Error("CTL unavailable");
 const lib=await r.json(),builds=$("ctlBuild"),directions=$("ctlDirection"),zoom=$("ctlZoom");
 for(const b of lib.builds)builds.append(new Option(b.name,b.id));builds.value="balanced";
 for(const d of lib.directions)directions.append(new Option({south:"Przód",west:"Lewo",east:"Prawo",north:"Tył"}[d],d));
 function img(src,alt,w,h){const i=document.createElement("img");i.src=new URL(src,base);i.alt=alt;i.width=w;i.height=h;i.style.width=w+"px";i.style.height=h+"px";i.loading="lazy";return i;}
 function render(){
  const b=builds.value,d=directions.value,z=Number(zoom.value),stage=$("ctlStage"),gallery=$("ctlGallery");stage.replaceChildren();gallery.replaceChildren();
  for(const race of lib.races){const entry=lib.entries.find(e=>e.raceId===race.id&&e.build===b);if(!entry)continue;
   const cell=document.createElement("figure"),caption=document.createElement("figcaption"),frame=document.createElement("div");frame.className="ctl-frame";frame.style.width=(64*z)+"px";frame.style.height=(64*z)+"px";frame.style.backgroundSize=(32*z)+"px "+(32*z)+"px";frame.append(img(entry.directions[d],race.name,entry.canvas.w*z,entry.canvas.h*z));caption.textContent=race.name+" · "+race.footprint.w+"×"+race.footprint.h;cell.append(frame,caption);stage.append(cell);
   const card=document.createElement("article"),h=document.createElement("h2");h.textContent=race.name;card.append(h);
   for(const v of lib.entries.filter(x=>x.raceId===race.id)){const f=document.createElement("figure"),label=document.createElement("figcaption");f.append(img(v.directions[d],race.name+" "+v.build,v.canvas.w*2,v.canvas.h*2));label.textContent=lib.builds.find(x=>x.id===v.build).name;f.append(label);card.append(f);}gallery.append(card);
  }
  $("ctlStatus").textContent=lib.races.length+" ras · "+lib.entries.length+" sylwetek · "+lib.entries.reduce((n,e)=>n+Object.keys(e.directions).length,0)+" grafik. Skala: "+(z*100)+"%; 1 kafel = "+(32*z)+" px.";
 }
 for(const e of [builds,directions,zoom])e.addEventListener("change",render);render();
}
