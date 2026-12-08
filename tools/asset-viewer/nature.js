import {readManagedCatalog,chooseVariant,visualRect} from "../../engine/asset-overrides.js?v=0.3.50";
export async function setupNature(base){
 const $=id=>document.getElementById(id);
 const lib=await readManagedCatalog(base,"NTL"),names=new Map(lib.categories.map(c=>[c.id,c.name])),states={default:"Domyślny",ready:"Gotowa do zbioru",harvested:"Po zbiorze",regrowing:"Odrastająca"};
 for(const c of lib.categories)$("ntlCategory").append(new Option(c.name,c.id));
 const biomes=[...new Set(lib.entries.flatMap(e=>e.biomes))].sort();const biomeNames={forest:"Las",plains:"Równiny",village:"Wieś",marsh:"Mokradła",riverbank:"Brzeg rzeki",park:"Park",roadside:"Pobocze",hills:"Wzgórza",mountain:"Góry",ruins:"Ruiny",garden:"Ogród",orchard:"Sad",wasteland:"Pustkowia",swamp:"Bagna",burned:"Spalony teren",camp:"Obóz",steppe:"Step",all_outdoor:"Teren otwarty",quarry:"Kamieniołom",meadow:"Łąka",rocky:"Teren skalisty"};
 for(const b of biomes)$("ntlBiome").append(new Option(biomeNames[b]||b,b));
 const labels={decorative:"Dekoracja",harvestable:"Przyszły zbiór",resource:"Przyszły surowiec"};
 const element=(tag,str)=>{const e=document.createElement(tag);if(str!==undefined)e.textContent=str;return e;};
 function render(){
  const q=$("ntlSearch").value.toLocaleLowerCase("pl"),category=$("ntlCategory").value,biome=$("ntlBiome").value,state=$("ntlState").value,kind=$("ntlKind").value;
  const items=lib.entries.filter(e=>(!category||e.category===category)&&(!biome||e.biomes.includes(biome)||e.biomes.includes("all_outdoor"))&&(!kind||e.interactionType===kind)&&(!state||e.states.includes(state))&&(e.name+" "+e.id).toLocaleLowerCase("pl").includes(q));
  $("ntlCount").textContent=items.length+" / "+lib.entries.length+" typów · "+items.reduce((n,e)=>n+e.variants.filter(v=>!state||v.state===state).length,0)+" grafik";
  const gallery=$("ntlGallery");gallery.replaceChildren();
  for(const e of items){
   const a=element("article");a.dataset.asset=e.id;a.append(element("h2",e.name),element("small",e.id+" · "+e.footprint.w+"×"+e.footprint.h+" · "+labels[e.interactionType]));
   for(const s of e.states.filter(s=>!state||s===state)){
    const row=element("div");row.className="ntl-state";row.append(element("p",states[s]));
    for(const v of e.variants.filter(v=>v.state===s)){
     const fig=element("figure"),im=element("img");im.src=new URL(v.sprite,base);im.alt=e.name+" · "+states[s]+" · "+v.id;im.loading="lazy";im.width=v.canvas.w*2;im.height=v.canvas.h*2;im.style.width=im.width+"px";im.style.height=im.height+"px";
     const cap=element("button","Wariant "+v.id.toUpperCase());cap.type="button";cap.onclick=()=>{$("ntlSelection").textContent=e.id+" · "+s+" · "+v.id+" — wybrano do podglądu (bez zmian gry)";};
     fig.append(im,cap);row.append(fig);
    }a.append(row);
   }gallery.append(a);
  }
 }
 for(const id of ["ntlSearch","ntlCategory","ntlBiome","ntlState","ntlKind"])$(id).addEventListener("input",render);
 render();
}
