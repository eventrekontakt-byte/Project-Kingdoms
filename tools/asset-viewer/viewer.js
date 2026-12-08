import {setupCtlManager} from "./ctl-manager.js?v=1.0.0";
import {readManagedCatalog} from "../../engine/asset-overrides.js?v=0.3.50";
import {setupRoomPreview} from "./room-preview.js?v=1.5.0";
import {setupCharacters} from "./characters.js?v=1.1.0";
import {setupCharacterCreator} from "./character-creator.js?v=1.4.0";
import {setupNature} from "./nature.js?v=1.1.0";
import {setupNavigation} from "./navigation.js?v=2.0.0";
import {setupGlobalCatalog} from "./global-catalog.js?v=3.1.0";
const $=id=>document.getElementById(id);
try{
 const base=new URL("../../",location.href),read=async p=>{const r=await fetch(new URL(p,base));if(!r.ok)throw Error(p);return r.json();};
 setupNavigation();setupGlobalCatalog(base).catch(e=>{$("globalCount").textContent="Błąd indeksu: "+e.message;});
 const [ftl,sets]=await Promise.all([readManagedCatalog(base,"FTL"),read("assets/catalogs/furniture/interior-collections-v1.json")]);
 setupNature(base).catch(e=>{$("ntlCount").textContent="Błąd: "+e.message;});
 setupCtlManager(base).catch(e=>{$("cmStatus").textContent="Błąd: "+e.message;});
 setupCharacterCreator(base).catch(e=>{$("creatorStatus").textContent="Błąd: "+e.message;});
 setupCharacters(base).catch(e=>{$("ctlStatus").textContent="Błąd: "+e.message;});
 setupRoomPreview(base,ftl).catch(e=>{$("roomStatus").textContent="Błąd: "+e.message;});
 for(const s of sets.collections){const o=document.createElement("option");o.value=s.id;o.textContent=s.name;$("collection").append(o);}
 const element=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e;};
 function render(){
  const q=$("q").value.toLocaleLowerCase("pl"),set=sets.collections.find(s=>s.id===$("collection").value);
  const items=ftl.entries.filter(e=>(!$("ready").checked||e.variants.length)&&(!set||set.assetIds.includes(e.id))&&(e.name+" "+e.id).toLocaleLowerCase("pl").includes(q));
  $("count").textContent=items.length+" / "+ftl.entries.length+" definicji";$("cards").replaceChildren();
  for(const e of items){const a=element("article");a.append(element("h2",e.name),element("small",e.sourceRef.id+"@"+e.sourceRef.version+" · "+e.footprint.w+"×"+e.footprint.h+" · "+e.category),element("p",e.variants.length?"Warianty robocze":"Brak nowej grafiki; istniejący renderer"));
   for(const v of e.variants){const f=element("figure"),img=element("img");img.src=new URL(v.sprite,base);img.alt=e.name+" "+v.style;img.loading="lazy";const b=element("button",ftl.styles.find(s=>s.id===v.style)?.name||v.style);b.type="button";b.onclick=()=>{$("selection").textContent="Wybrano do podglądu: "+e.id+" / "+v.id+" (bez zmiany gry)";};f.append(img,b);a.append(f);}
   $("cards").append(a);
  }
 }
 for(const id of ["q","collection","ready"])$(id).addEventListener("input",render);render();
}catch(e){$("count").textContent="Błąd odczytu katalogu: "+e.message;}
