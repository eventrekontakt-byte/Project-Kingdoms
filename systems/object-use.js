import {stationAccess} from "./station-access.js?v=1.0.0";
// MDS/IDS: inspect every authored physical object; execute only real stations,
// never take decorative props or grant access by the presence of artwork.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {GUEST_ROOM} from "./brzezina-equipment.js?v=1.0.1";
import {campaignMinute} from "./world-items.js?v=1.3.1";
import {waterPortions,normalizeInventory} from "./inventory.js?v=1.2.0";
import {normalizeVitals} from "./vitals.js?v=1.3.4";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
import {recipeById} from "./crafting-catalog.js?v=1.0.0";
const indexes=new WeakMap();
const onGrid=(s,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<s.width&&y<s.height;
const hasRect=o=>o?.geometry?.type==="rect"&&Number.isInteger(o.geometry.x)&&Number.isInteger(o.geometry.y)&&Number.isInteger(o.geometry.w)&&Number.isInteger(o.geometry.h)&&o.geometry.w>0&&o.geometry.h>0;
const nearest=(g,p)=>({x:Math.max(g.x,Math.min(p.x,g.x+g.w-1)),y:Math.max(g.y,Math.min(p.y,g.y+g.h-1))});
export const canUseObjects=state=>!!state?.player&&!state.paused&&!state.worldMode&&!state.encounter?.active&&state.player.vitals?.hp!==0&&!state.player.vitals?.statusEffects?.stun&&!state.player.vitals?.statusEffects?.knockdown;
function sceneIndex(scene){
 if(indexes.has(scene))return indexes.get(scene);
 const byTile=new Map(),add=(x,y,o)=>{if(!onGrid(scene,x,y))return;const key=y*scene.width+x,rows=byTile.get(key)||[];if(!rows.some(v=>v.id===o.id))rows.push(o);byTile.set(key,rows);};
 // Only physical objects already compiled by MFS, not every record (roads, parcels, rooms).
 const objects=new Map([...scene.objects.values()].map(o=>[o.id,o]));
 for(const o of objects.values())for(const s of o.stations||[])if(s.capacity>0&&s.approach)add(s.approach.x,s.approach.y,o);
 for(const d of scene.decorations||[]){
  if(!hasRect(d))continue;const o={...d,kind:"inspect",description:d.name,decoration:true};
  const g=d.geometry;
  for(let y=g.y-1;y<=g.y+g.h;y++)for(let x=g.x-1;x<=g.x+g.w;x++){
   const q=nearest(g,{x,y});if(Math.abs(x-q.x)+Math.abs(y-q.y)<=1)add(x,y,o);
  }
 }
 indexes.set(scene,byTile);return byTile;
}
export function extraNearbyObjects(player,scene=mfsScene(player.map)){
 if(!scene||player.floor!==0||!onGrid(scene,player.x,player.y)||scene.blocked(player.x,player.y))return [];
 const rows=new Map(),add=o=>{if(!o||rows.has(o.id))return;rows.set(o.id,o);};
 // Static index accelerates large maps; resolve actual physical records on
 // every query. A local scan also discovers newly placed adjacent equipment.
 const current=o=>o&&o.stations?.some(st=>st.capacity>0&&st.approach?.x===player.x&&st.approach?.y===player.y);
 for(const cached of sceneIndex(scene).get(player.y*scene.width+player.x)||[]){
  if(cached.decoration){if(scene.decorations?.some(d=>d.id===cached.id))add(cached);}
  else{const o=scene.records.get(cached.id);if(current(o))add(o);}
 }
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=player.x+dx,y=player.y+dy;if(!onGrid(scene,x,y))continue;
  const o=scene.records.get(scene.objects.get(y*scene.width+x)?.id);if(current(o))add(o);
 }
 return [...rows.values()];
}
export function objectAtPointer(objects,x,y){
 return objects.find(o=>!o.decoration&&o.blocking!==false&&hasRect(o)&&x>=o.geometry.x&&y>=o.geometry.y&&x<o.geometry.x+o.geometry.w&&y<o.geometry.y+o.geometry.h)
  ||objects.find(o=>o.decoration&&o.mount==="wall"&&hasRect(o)&&x>=o.geometry.x&&y>=o.geometry.y&&x<o.geometry.x+o.geometry.w&&y<o.geometry.y+o.geometry.h)||null;
}
export function stationAt(state,object,action,scene=mfsScene(state.player.map)){
 const r=stationAccess(state,object,action,scene);return r.ok?{o:r.o,st:r.st}:null;
}
const publicOwner=o=>["gracz","publiczny"].includes(o.owner??o.ownerId);
function guestWash(state,o){
 const now=campaignMinute(state.clock),until=state.objects?.[GUEST_ROOM.bed]?.lodgingUntil;
 // Only the washstand in the commissioned guest room; no access to other rooms.
 return o.id==="brzezina_001.b001.f1.o12"&&!o.owner&&!o.ownerId&&now!==null&&Number.isSafeInteger(until)&&now<until;
}
const chapel=o=>o.id.startsWith("brzezina_001.b009.f0.")&&!o.owner&&!o.ownerId; // authored Z0 ritual hall
export function washAccess(state,o){
 const hit=stationAt(state,o,"wash");
 return !!hit&&(publicOwner(hit.o)||guestWash(state,hit.o));
}
export function extraObjectActions(state,o){
 if(!canUseObjects(state))return [];
 const rows=[];
 if(o.type==="wall_clock")rows.push({id:"object_clock",label:"Sprawdź godzinę"});
 if(["wall_mirror","prop_mirror_small"].includes(o.type))rows.push({id:"object_mirror",label:"Przejrzyj się"});
 if(o.decoration&&/book|scroll|ledger|parchment/.test(o.type))rows.push({id:"object_read",label:"Obejrzyj zapis"});
 else if(stationAt(state,o,"read"))rows.push({id:"object_read",label:"Obejrzyj teksty"});
 if(washAccess(state,o))rows.push({id:"object_wash",label:"Umyj się (5 min · 1 porcja wody)"});
 const prayer=stationAt(state,o,"pray");if(prayer&&(publicOwner(prayer.o)||chapel(prayer.o)))rows.push({id:"object_pray",label:"Pomódl się (5 min)"});
 return rows;
}
export function performExtraObjectAction(state,o,action){
 if(!extraObjectActions(state,o).some(a=>a.id===action))return {ok:false,message:"Ta interakcja nie jest teraz dostępna."};
 if(action==="object_clock"){const c=state.clock;return {ok:true,message:"Dzień "+c.day+", "+String(c.hour).padStart(2,"0")+":"+String(c.minute).padStart(2,"0")+"."};}
 if(action==="object_mirror")return {ok:true,message:"Przyglądasz się swojemu odbiciu."};
 if(action==="object_read")return {ok:true,message:o.name+": brak udostępnionej treści do przeczytania."};
 if(action==="object_pray"){if(!advanceEncounterClock(state,5,"low",300))return {ok:false,message:"Nie można przesunąć zegara."};return {ok:true,message:"Spędzono pięć minut na modlitwie."};}
 if(action==="object_wash"){
  const inventory=normalizeInventory(state.inventory),row=inventory.find(r=>r.legal!=="stolen"&&r.condition>0&&r.quantity===1&&waterPortions(r)>0);
  if(!row)return {ok:false,message:"Potrzebujesz wody w sprawnym bukłaku."};
  const before=normalizeVitals(state.player.vitals,state.player);if(before.comfort>=100)return {ok:false,message:"Komfort jest już maksymalny."};
  const sim={player:structuredClone(state.player),inventory,clock:structuredClone(state.clock),encounter:structuredClone(state.encounter),equipment:structuredClone(state.equipment||{}),paused:state.paused};
  if(!advanceEncounterClock(sim,5,"low",300)||normalizeVitals(sim.player.vitals,sim.player).hp<=0)return {ok:false,message:"Nie można teraz umyć się."};
  row.waterPortions=waterPortions(row)-1;sim.player.vitals.comfort=Math.min(100,sim.player.vitals.comfort+3);
  state.inventory=sim.inventory;state.player.vitals=sim.player.vitals;Object.assign(state.clock,sim.clock);if(state.encounter)state.encounter=sim.encounter;
  return {ok:true,message:"Umyto się. Zużyto 1 porcję wody · 5 min · komfort +3 (do maksimum)."};
 }
 return {ok:false,message:"Nieznana czynność."};
}
// Procedural CTL gestures. They represent completed atomic operations, never
// advance the simulation themselves. New actions can reuse semantic clips.
export function interactionProfile(action,object={}){
 let clip="inspect",duration=1000;
 if(action==="hunt"||action==="free_swing")return {clip:"combat",duration:600};
 if(action==="sit")return {clip:"sit_down",duration:850};
 if(action==="stand")return {clip:"stand_up",duration:650};
 if(action==="rest")return {clip:"sleep",duration:2000,bed:true};
 if(action==="object_pray")return {clip:"kneel",duration:1600};
 if(action==="object_read"||action==="read"||action==="mill_read")clip="read";
 else if(action==="object_wash")clip="wash";
 else if(action==="object_clock"||action==="object_mirror"||action==="inspect"||action==="mill_inspect")clip="inspect";
 else if(action==="fire_warm")clip="warm";
 else if(["fire_light","fire_add","fire_out","light"].includes(action))clip="light_fire";
 else if(action.startsWith("meal_eat"))clip="eat";
 else if(action.startsWith("meal_drink")||action==="drink")clip="drink";
 else if(action==="fill")clip="draw_water";
 else if(action==="fish")return {clip:"fish",duration:1800,tool:"fishing-rod"};
 else if(action==="mine_ore")return {clip:"mine",duration:1800,tool:"pickaxe"};
 else if(action==="forestry_fell")return {clip:"chop",duration:1800,tool:"axe"};
 else if(action.startsWith("craft_")){
  const facility=recipeById(action.slice(6))?.facility;
  clip=({saw:"saw",mill:"mill",inn:"cook",bakery:"cook",carpenter:"carve",smelter:"smelt",smith:"smith",herbs:"mix",sewing:"sew"})[facility]||"work";duration=1800;
  if(facility==="smith"&&object.type==="anvil"&&object.stations?.some(s=>s.action==="smith"&&s.capacity>0))return {clip,duration,fixtureTool:"hammer"};
 }
 else if(action.startsWith("farm_")&&action!=="farm_inspect"){clip="farm";duration=1500;}
 else if(action==="mill_manifest")clip="reach";
 else if(action.startsWith("mill_")){clip="mill";duration=1500;}
 else if(action==="take"||action==="put"||action==="pickup"||action==="gather"||action==="free_hostages"||action==="disarm")clip="lift";
 else if(action==="open"||action==="close"||action==="lock"||action==="unlock"||action==="door"||action==="mill_manifest"||action.startsWith("meal_buy")||action==="fire_buy")clip="reach";
 return {clip,duration};
}
// Station tools are visual attachments, not new inventory or capability.
// Handheld tools always come from the already-equipped, validated action.
export function interactionAppearance(base,profile,action){
 const main=["hunt","free_swing"].includes(action)?base.held?.main:profile.tool&&base.held?.main===profile.tool?profile.tool:profile.fixtureTool||null;
 return {...base,held:{main:main||null,off:null}};
}
export function interactionTarget(player,object){
 const g=object?.geometry;if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return {direction:"south",x:player.x+.5,y:player.y+.5};
 const q=hasRect(object)?nearest(g,player):g,dx=q.x-player.x,dy=q.y-player.y;
 return {direction:Math.abs(dx)>Math.abs(dy)?dx>0?"east":"west":dy<0?"north":dy>0?"south": "south",x:q.x+.5,y:q.y+.5};
}
export function sameInteractionPosition(anchor,p){return !!anchor&&anchor.map===p.map&&anchor.floor===p.floor&&anchor.x===p.x&&anchor.y===p.y;}
