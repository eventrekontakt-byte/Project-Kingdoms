export function setupNavigation(){
 const panels=[...document.querySelectorAll("[data-panel]")],links=[...document.querySelectorAll("[data-route]")];
 function show(){
  const requested=location.hash.slice(1),route=panels.some(p=>p.dataset.panel===requested)?requested:"catalog";
  const c=document.getElementById("creatorCanvas");if(route!=="creator"&&c?.dataset.playing==="true")document.getElementById("creatorPlay").click();
  for(const p of panels)p.hidden=p.dataset.panel!==route;
  for(const l of links){if(l.dataset.route===route)l.setAttribute("aria-current","page");else l.removeAttribute("aria-current");}
  document.body.dataset.route=route;window.scrollTo(0,0);
 }
 window.addEventListener("hashchange",show);show();
}