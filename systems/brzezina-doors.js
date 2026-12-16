// R2E: existing MFS portal IDs and campaign doors delta are the sole state.
// Preview entrances stay open by default. Room anchors and gaps in fences
// are NOT doors or proof of ownership.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
const allowedMap=id=>id==="brzezina_001"||typeof id==="string"&&id.startsWith("brzezina_001.");
const validStatus=s=>["open","closed","locked"].includes(s);
const fail=message=>({ok:false,message});
export function doorStatus(state,door){
 const s=state.doors?.[door.id];return validStatus(s)?s:validStatus(door.initial)?door.initial:"open";
}
const cellsFor=(scene,id)=>[...scene.doors].filter(([,d])=>d.id===id).map(([k])=>({x:k%scene.width,y:Math.floor(k/scene.width)}));
export function nearbyBrzezinaDoors(state){
 const p=state?.player;if(!p||p.floor!==0||!allowedMap(p.map))return [];
 const sc=mfsScene(p.map);if(!sc)return [];
 const seen=new Set(),out=[];
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
  const x=p.x+dx,y=p.y+dy;if(x<0||y<0||x>=sc.width||y>=sc.height)continue;
  const d=sc.doors.get(y*sc.width+x);
  if(d&&!seen.has(d.id)){seen.add(d.id);out.push({...d,status:doorStatus(state,d)});}
 }
 return out;
}
function authorizedLock(d){return (d.owner??d.ownerId)==="gracz";}
// No synthetic keys, no assumption that a null owner is a player's property.
export function brzezinaDoorActions(state,id){
 const d=nearbyBrzezinaDoors(state).find(o=>o.id===id);
 if(!d||state.paused||state.worldMode||state.encounter?.active||state.player.vitals?.hp===0||state.player.vitals?.statusEffects?.stun||state.player.vitals?.statusEffects?.knockdown)return [];
 const status=d.status,actions=[];
 if(status==="open")actions.push({id:"close",label:"Zamknij"});
 else if(status==="closed")actions.push({id:"open",label:"Otwórz"});
 if(authorizedLock(d)){if(status==="closed")actions.push({id:"lock",label:"Zamknij na klucz"});if(status==="locked")actions.push({id:"unlock",label:"Otwórz zamek"});}
 return actions;
}
export function useBrzezinaDoor(state,id,action,extraActors=[]){
 const d=nearbyBrzezinaDoors(state).find(o=>o.id===id);if(!d)return fail("Podejdź do właściwych drzwi.");
 if(!brzezinaDoorActions(state,id).some(a=>a.id===action))return fail(d.status==="locked"?"Drzwi są zamknięte na klucz. Brak uprawnienia.":"Ta czynność nie jest teraz dostępna.");
 if(action==="close"||action==="lock"){
  const p=state.player,sc=mfsScene(p.map),cells=cellsFor(sc,id),actors=[p,...(state.npcs||[]),...Object.values(state.encounter?.actors||{}),...extraActors];
  // Check every lane, including any actor standing on a neighbouring leaf.
  // Linked portal destination thresholds are checked too, not the arrival squares.
  const occupied=(map,tiles)=>actors.some(a=>a&&a.map===map&&(a.floor??0)===0&&!a.indoors&&(a.vitals?.hp??a.hp??1)>0&&tiles.some(c=>a.x===c.x&&a.y===c.y));
  if(occupied(sc.id,cells))return fail("Próg jest zajęty. Nie można zamknąć drzwi.");
  const linked=new Set(cells.map(c=>sc.portals.get(c.y*sc.width+c.x)?.map).filter(Boolean));
  for(const map of linked){const target=mfsScene(map);if(target&&occupied(map,cellsFor(target,id)))return fail("Próg jest zajęty po drugiej stronie.");}
 }
 state.doors||={};state.doors[id]={open:"open",close:"closed",lock:"locked",unlock:"closed"}[action];
 return {ok:true,message:d.name+": "+{open:"otwarto",close:"zamknięto",lock:"zamknięto na klucz",unlock:"odblokowano"}[action]+"."};
}
