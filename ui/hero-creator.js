import {DEFAULT_HERO,normalizeHero,HERO_RACES,HERO_BUILDS,HERO_HAIR,HERO_PALETTES,heroArtwork} from "../systems/hero.js?v=1.0.0";
import {mergeCtl} from "../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
import {readOverrides} from "../engine/asset-overrides.js?v=0.3.50";
import {renderAnimationFrame} from "../assets/catalogs/characters/animation-art.mjs?v=1.1.0";
export function setupHeroCreator(base){
 const $=id=>document.getElementById(id),status=$("heroPreviewStatus"),preview=$("heroPreview");
 let lib=null,revision=0;const sources=new Map();
 const fields={name:$("heroName"),raceId:$("heroRace"),build:$("heroBuild"),hair:$("heroHair"),palette:$("heroPalette")};
 const choice=()=>normalizeHero(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])));
 function fill(el,items){el.replaceChildren(...items.map(x=>new Option(x.name,x.id)));}
 function reset(){for(const [k,v] of Object.entries(DEFAULT_HERO))fields[k].value=v;$("heroDirection").value="south";render();}
 async function render(){
  const rev=++revision,h=choice(),a=heroArtwork(h);preview.hidden=true;preview.removeAttribute("src");preview.dataset.ready="false";
  if(!lib||!a){status.textContent=lib?"Podaj imię bohatera (1–60 znaków).":"Ładowanie CTL…";return;}
  const body=lib.entries.find(b=>b.id===a.bodyId),direction=$("heroDirection").value,path=body?.directions[direction];
  if(!path){status.textContent="Brak grafiki sylwetki.";return;}
  status.textContent="Przygotowywanie podglądu…";
  try{
   if(!sources.has(path))sources.set(path,fetch(new URL(path,base)).then(r=>{if(!r.ok)throw Error(path);return r.text();}).catch(e=>{sources.delete(path);throw e;}));
   const source=await sources.get(path),svg=renderAnimationFrame(lib,body,direction,source,a.selection,a.palette,"idle",0);
   if(rev!==revision)return;
   const img=new Image();img.onload=()=>{if(rev!==revision)return;preview.src=img.src;preview.hidden=false;preview.dataset.ready="true";preview.dataset.body=body.id;preview.dataset.direction=direction;status.textContent=lib.races.find(r=>r.id===h.raceId).name+" · "+lib.builds.find(b=>b.id===h.build).name;};img.onerror=()=>{if(rev===revision)status.textContent="Podgląd niedostępny.";};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
  }catch{if(rev===revision)status.textContent="Podgląd niedostępny — wybory zostaną zachowane.";}
 }
 for(const v of Object.values(fields))v.addEventListener(v===fields.name?"input":"change",render);
 $("heroDirection").addEventListener("change",render);
 $("heroReset").onclick=reset;
 const ready=(async()=>{try{
  const r=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!r.ok)throw Error("CTL");
  const raw=await r.json();lib=mergeCtl(raw,await readOverrides(base));
  fill(fields.raceId,raw.races.filter(x=>HERO_RACES.includes(x.id)));fill(fields.build,raw.builds.filter(x=>HERO_BUILDS.includes(x.id)));
  fill(fields.hair,[{id:"",name:"Brak"},...raw.overlayCatalog.options.filter(x=>x.layer==="hair"&&HERO_HAIR.includes(x.id))]);fill(fields.palette,raw.overlayCatalog.palettes.filter(x=>HERO_PALETTES.includes(x.id)));
  reset();return true;
 }catch{status.textContent="Nie udało się załadować CTL. Wczytywanie istniejących kampanii pozostaje dostępne.";return false;}})();
 return {ready,choice,reset};
}
