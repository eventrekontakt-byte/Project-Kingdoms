import {DEFAULT_HERO,normalizeHero,HERO_RACES,HERO_BUILDS,HERO_HAIR,HERO_BEARDS,HERO_COLORS,HERO_SKIN_COLORS,HERO_PALETTES,heroArtwork} from "../systems/hero.js?v=1.2.0";
import {mergeCtl} from "../assets/catalogs/characters/ctl-managed.mjs?v=1.0.0";
import {readOverrides} from "../engine/asset-overrides.js?v=0.3.50";
import {renderAnimationFrame} from "../assets/catalogs/characters/animation-art.mjs?v=1.3.7";
export function heroVisualAppearance(values,direction){
 const hero=normalizeHero({...values,name:DEFAULT_HERO.name}),a=heroArtwork(hero);
 return {hero,a,key:JSON.stringify([a,direction])};
}
export function setupHeroCreator(base){
 const $=id=>document.getElementById(id),status=$("heroPreviewStatus"),preview=$("heroPreview");
 let lib=null,revision=0,displayedKey="",pendingKey="";const sources=new Map(),portraits=new Map();
 const fields={name:$("heroName"),raceId:$("heroRace"),build:$("heroBuild"),hair:$("heroHair"),palette:$("heroPalette"),beard:$("heroBeard"),hairColor:$("heroHairColor"),beardColor:$("heroBeardColor"),skinColor:$("heroSkinColor")};
 const choice=()=>normalizeHero(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])));
 const grids=new Map();
 function tiles(el,items,kind="text"){let grid=grids.get(el);if(!grid){grid=document.createElement("div");grid.className="hero-tiles "+(kind==="color"?"hero-swatches":"");grid.setAttribute("role","group");grid.setAttribute("aria-label",document.querySelector('label[for="'+el.id+'"]')?.textContent||el.id);el.after(grid);el.hidden=true;grids.set(el,grid);el.addEventListener("change",syncTiles);}
 grid.replaceChildren(...items.map(item=>{const b=document.createElement("button");b.type="button";b.dataset.heroOption=item.id;b.title=item.name;b.setAttribute("aria-label",item.name);if(kind==="color"){const sw=document.createElement("span");sw.className="hero-swatch";sw.style.background=item.color||item.colors?.clothing||"#817660";b.append(sw);}else if(item.icon){const icon=document.createElement("span");icon.className="hero-tile-symbol";icon.textContent=item.icon;b.append(icon);}const label=document.createElement("span");label.textContent=item.name;b.append(label);b.onclick=()=>{el.value=item.id;el.dispatchEvent(new Event("change",{bubbles:true}));};return b;}));syncTiles();}
 function syncTiles(){for(const [el,grid] of grids)for(const b of grid.children){b.setAttribute("aria-pressed",String(b.dataset.heroOption===el.value));b.disabled=el.disabled;}}
 function fill(el,items,kind){el.replaceChildren(...items.map(x=>new Option(x.name,x.id)));tiles(el,items,kind);}
 function reset(){for(const [k,v] of Object.entries(DEFAULT_HERO))fields[k].value=v;for(const k of ["beard","hairColor","beardColor","skinColor"])fields[k].value="";$("heroDirection").value="south";syncTiles();render();}
 // The name is validated by choice() when creating the character, not by the renderer.
 function visualChoice(direction){return heroVisualAppearance(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),direction);}
 async function render(){
  const direction=$("heroDirection").value,{hero:h,a,key}=visualChoice(direction);
  if(!lib||!a){if(!displayedKey)status.textContent="Ładowanie CTL…";return;}
  const body=lib.entries.find(b=>b.id===a.bodyId),path=body?.directions[direction];
  if(!path){status.textContent="Brak grafiki sylwetki.";return;}
  if(key===pendingKey)return;
  if(key===displayedKey){revision++;pendingKey="";return;}
  const rev=++revision;pendingKey=key;
  if(!displayedKey)status.textContent="Przygotowywanie podglądu…";
  try{
   let src=portraits.get(key);
   if(!src){
    if(!sources.has(path))sources.set(path,fetch(new URL(path,base)).then(r=>{if(!r.ok)throw Error(path);return r.text();}).catch(e=>{sources.delete(path);throw e;}));
    const source=await sources.get(path),svg=renderAnimationFrame(lib,body,direction,source,a.selection,a.palette,"idle",0);
    if(rev!==revision)return;
    const img=new Image();img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await img.decode();
    src=img.src;portraits.set(key,src);if(portraits.size>32)portraits.delete(portraits.keys().next().value);
   }
   if(rev!==revision)return;
   preview.src=src;preview.hidden=false;preview.dataset.ready="true";preview.dataset.body=body.id;preview.dataset.direction=direction;
   displayedKey=key;pendingKey="";status.textContent=lib.races.find(r=>r.id===h.raceId).name+" · "+lib.builds.find(b=>b.id===h.build).name;
  }catch{if(rev===revision){pendingKey="";status.textContent="Podgląd niedostępny — wybory zostaną zachowane.";}}
 }
 for(const [key,v] of Object.entries(fields))if(key!=="name")v.addEventListener("change",render);
 $("heroDirection").addEventListener("change",render);
 $("heroReset").onclick=reset;
 const ready=(async()=>{try{
  const r=await fetch(new URL("assets/catalogs/characters/CTL_1.0.json",base));if(!r.ok)throw Error("CTL");
  const raw=await r.json();lib=mergeCtl(raw,await readOverrides(base));
  fill(fields.raceId,raw.races.filter(x=>HERO_RACES.includes(x.id)));fill(fields.build,raw.builds.filter(x=>HERO_BUILDS.includes(x.id)));
  fill(fields.hair,[{id:"",name:"Brak"},...raw.overlayCatalog.options.filter(x=>x.layer==="hair"&&HERO_HAIR.includes(x.id)&&x.id!=="beard")]);fill(fields.beard,[{id:"",name:"Bez zarostu"},...raw.overlayCatalog.options.filter(x=>x.layer==="beard"&&HERO_BEARDS.includes(x.id))]);for(const k of ["hairColor","beardColor"])fill(fields[k],Object.entries(HERO_COLORS).map(([id,name])=>({id,name,color:id})),"color");fill(fields.skinColor,Object.entries(HERO_SKIN_COLORS).map(([id,name])=>({id,name,color:id})),"color");fill(fields.palette,raw.overlayCatalog.palettes.filter(x=>HERO_PALETTES.includes(x.id)),"color");
  tiles($("heroDirection"),[{id:"south",name:"Przód",icon:"↓"},{id:"west",name:"Lewo",icon:"←"},{id:"east",name:"Prawo",icon:"→"},{id:"north",name:"Tył",icon:"↑"}]);
  reset();return true;
 }catch{status.textContent="Nie udało się załadować CTL. Wczytywanie istniejących kampanii pozostaje dostępne.";return false;}})();
 return {ready,choice,reset,syncTiles};
}
