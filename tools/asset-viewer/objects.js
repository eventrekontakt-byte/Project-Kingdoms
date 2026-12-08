import {readManagedCatalog,chooseVariant,visualRect} from "../../engine/asset-overrides.js?v=0.3.50";
export async function setupObjects(base,image,render){
 const $=id=>document.getElementById(id);
 const lib=await readManagedCatalog(base,"OTL"),byRef=new Map(lib.entries.map(e=>[e.sourceRef.id+"@"+e.sourceRef.version,e])),overrides=new Map(),slots=[[.27,.27],[.73,.27],[.73,.73],[.27,.73]];
 for(const theme of lib.themes||[])$("otlTheme").append(new Option(theme.name,theme.id));
 const entry=o=>byRef.get(o.templateRef?.id+"@"+o.templateRef?.version);
 function style(o,roomStyle){return overrides.get(o.id)||($("otlStyle").value==="room"?roomStyle:$("otlStyle").value);}
 async function load(f,roomStyle){if(roomStyle==="legacy"||$("otlStyle").value==="legacy")return new Map();return new Map(await Promise.all((f.decorations||[]).map(async o=>{const e=entry(o),v=overrides.has(o.id)?e?.variants.find(v=>v.id===overrides.get(o.id)):chooseVariant("OTL",e,style(o,roomStyle));return [o.id,v?await image(v.sprite):null];})));}
 function draw(c,o,images){const e=entry(o),img=images.get(o.id),g=o.geometry,r=o.rotation||0;if(!e||!img||g.type!=="rect"||e.mount!==o.mount)return false;
  c.save();
  if(o.mount==="surface"){const slot=slots[o.slot],z=o.size;if(!slot||!(z>0&&z<=.4)){c.restore();return false;}c.translate(g.x+slot[0],g.y+slot[1]);c.rotate(r*Math.PI/180);const [dx,dy,w,h]=visualRect(z,z,e.visualLayout);c.drawImage(img,dx-z/2,dy-z/2,w,h);}
  else{const w=e.footprint.w,h=e.footprint.h;if(g.w!==(r%180?h:w)||g.h!==(r%180?w:h)){c.restore();return false;}c.translate(g.x+g.w/2,g.y+g.h/2);c.rotate(r*Math.PI/180);const [dx,dy,W,H]=visualRect(w,h,e.visualLayout);c.drawImage(img,dx-w/2,dy-h/2,W,H);}
  c.restore();return true;
 }
 function show(f){const select=$("otlObject");select.replaceChildren(new Option("Wybierz dekorację",""));for(const o of f.decorations||[])select.append(new Option(o.name+" · "+o.id.split(".").pop(),o.id));$("otlVariant").value="";}
 $("otlStyle").onchange=render;$("otlObject").onchange=()=>{$("otlVariant").value=overrides.get($("otlObject").value)||"";};
 $("otlVariant").onchange=()=>{const id=$("otlObject").value,v=$("otlVariant").value;if(!id)return;v?overrides.set(id,v):overrides.delete(id);render();};
 function reset(){overrides.clear();$("otlStyle").value="room";$("otlObject").value="";$("otlVariant").value="";}
 function gallery(){const q=$("otlSearch").value.toLocaleLowerCase("pl"),mount=$("otlMount").value,theme=$("otlTheme").value,ready=$("otlReady").checked,items=lib.entries.filter(e=>(!ready||e.variants.length)&&(!mount||e.mount===mount)&&(!theme||e.theme===theme)&&(e.name+" "+e.id).toLocaleLowerCase("pl").includes(q));$("otlCount").textContent=items.length+" / "+lib.entries.length+" definicji";$("otlGallery").replaceChildren();for(const e of items){const a=document.createElement("article"),h=document.createElement("h2");h.textContent=e.name;a.append(h);const small=document.createElement("small");small.textContent=e.id+" · "+(lib.themes.find(t=>t.id===e.theme)?.name||e.mount);a.append(small);for(const v of e.variants){const f=document.createElement("figure"),img=new Image(),label=document.createElement("figcaption");img.src=new URL(v.sprite,base);img.alt=e.name+" "+v.id;img.loading="lazy";label.textContent=v.id;f.append(img,label);a.append(f);}if(!e.variants.length){const p=document.createElement("p");p.textContent="Oczekuje na grafikę";a.append(p);}$("otlGallery").append(a);}}
 for(const id of ["otlSearch","otlMount","otlTheme","otlReady"])$(id).oninput=gallery;gallery();return {load,draw,show,reset};
}
