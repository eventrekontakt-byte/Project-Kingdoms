// UI-only presentation modes. DEV is always the default on a fresh page.
const sections={dev:[["state","Stan"],["map","Mapa"],["tests","Testy"],["assets","Zasoby"],["campaign","Gra"]],player:[["travel","Podróż"],["settings","Ustawienia"],["campaign","Kampania"]]};
export function setupInterface({onMode=()=>{}}={}){
 const $=id=>document.getElementById(id),body=document.body,panel=$("sidePanel"),tabs=$("interfaceTabs"),dock=matchMedia("(min-width:1000px) and (pointer:fine)");
 let mode="dev",selected={dev:"state",player:"travel"},open=dock.matches,last=null;
 function renderTabs(){tabs.replaceChildren(...sections[mode].map(([id,label])=>{const b=document.createElement("button");b.type="button";b.dataset.uiTab=id;b.textContent=label;b.setAttribute("aria-pressed",String(selected[mode]===id));b.onclick=()=>{selected[mode]=id;renderTabs();renderContent();if(last)update(last);};return b;}));}
 function renderContent(){for(const el of $("interfaceContent").children){el.hidden=el.dataset[mode+"Tab"]!==selected[mode];}$("interfaceContent").scrollTop=0;}
 function setOpen(value){open=!!value;panel.classList.toggle("open",open);body.dataset.panelOpen=String(open);$("menuBtn").setAttribute("aria-expanded",String(open));if(last)update(last);}
 function setMode(next){if(!sections[next]||next===mode)return;mode=next;body.dataset.interface=mode;$("interfaceBadge").textContent=mode==="dev"?"DEV":"GRACZ";$("interfaceMode").textContent=mode==="dev"?"Tryb gracza":"Tryb DEV";$("interfaceMode").setAttribute("aria-label",mode==="dev"?"Przełącz na interfejs gracza":"Przełącz na interfejs DEV");$("panelTitle").textContent=mode==="dev"?"Centrum DEV":"Menu gry";$("panelSubtitle").textContent=mode==="dev"?"Narzędzia produkcyjne":"Podróż, ustawienia i kampania";renderTabs();renderContent();setOpen(mode==="dev"&&dock.matches);onMode(mode);}
 $("interfaceMode").onclick=()=>setMode(mode==="dev"?"player":"dev");
 $("menuBtn").onclick=()=>setOpen(!open);$("panelClose").onclick=()=>setOpen(false);
 dock.addEventListener("change",()=>setOpen(mode==="dev"&&dock.matches));
 function update(data){last=data;const {location,clock,scene,world,canvas:c}=data;const set=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v;};
  set("playerLocation",world?"Mapa świata":location.replace(" — organiczny układ",""));set("playerClock",clock);
  if(mode!=="dev"||!open||selected.dev!=="state")return;
  set("devScene",scene);set("devActor",(c.playerSprite||"—")+" · "+(c.playerClip||"—")+" · "+(c.playerDirection||"—"));
  set("devInterior",c.interiorArt==="none"?"—":(c.interiorArt||"—")+" · meble "+(c.assetFurniture||"0")+" · dekoracje "+(c.assetDecorations||"0"));
  set("devNature",c.natureArt?c.natureArt+" · obiekty "+(c.natureExisting||"0")+" · detale "+(c.natureDetails||"0"):"—");
  set("devDepth",c.depthObjects||"0");set("devCache",(c.characterCache||"0")+" / 48");
 }
 body.dataset.interface="dev";renderTabs();renderContent();setOpen(open);
 return {update,closeOnOverlay:()=>{if(mode==="player"||!dock.matches)setOpen(false);}};
}
