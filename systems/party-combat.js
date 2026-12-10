// PARTY-001A / COMBAT-001A. Local real-time actors, no plot flags or level scaling.
import {normalizeVitals,vitalLimits,conditionEffects,conditionAttributes,advanceNeeds} from "./vitals.js?v=1.2.0";
import {effectiveAttributes} from "./hero-profile.js?v=1.2.0";
import {conditionMultiplier,normalizeInventory,normalizeEquipment,inventorySummary} from "./inventory.js?v=1.1.0";
import {QUALITY} from "../assets/catalogs/items/item-catalog.js?v=1.2.0";
export const JASON="prologue_001.obj.jason",SCOUT="prologue_001.obj.scout",MAP="prologue_001";
const SPECS=Object.freeze({
 [JASON]:{name:"Jason Woolf",x:81,y:81,STR:13,DEX:12,END:12,weapon:"sword",armor:5,skill:30,loyalty:65},
 [SCOUT]:{name:"Ork zwiadowca",x:36,y:46,STR:12,DEX:10,END:10,weapon:"sword",armor:10,skill:10}
});
const directions=[[0,-1,"north"],[1,0,"east"],[0,1,"south"],[-1,0,"west"]];
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const clamp=(v,min,max,d)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):d;
const actorProfile=id=>({attributes:{STR:SPECS[id].STR,DEX:SPECS[id].DEX,END:SPECS[id].END},modifiers:{}});
const blank=()=>({version:1,members:[],actors:{},active:false,playerCooldown:0,blocking:false,clockSeconds:0});
const createActor=id=>{const spec=SPECS[id],inventory=normalizeInventory([{itemId:spec.weapon,quantity:1,owner:id,origin:id}]);return {id,map:MAP,floor:0,x:spec.x,y:spec.y,direction:"south",order:"assist",loyalty:spec.loyalty||0,vitals:normalizeVitals(undefined,{heroProfile:actorProfile(id)}),inventory,equipment:{mainHand:inventory[0].uid},cooldown:0};};
export function normalizeEncounter(raw){
 const out=blank();if(raw?.version!==1)return out;
 for(const id of Object.keys(SPECS)){const r=raw.actors?.[id];if(!r||!Number.isInteger(r.x)||!Number.isInteger(r.y)||r.x<0||r.y<0||r.x>=96||r.y>=96)continue;
  const a=createActor(id);a.x=r.x;a.y=r.y;a.direction=directions.some(d=>d[2]===r.direction)?r.direction:"south";a.order=["follow","hold","assist"].includes(r.order)?r.order:"assist";a.loyalty=clamp(r.loyalty,0,100,a.loyalty);a.vitals=normalizeVitals(r.vitals,{heroProfile:actorProfile(id)});a.inventory=normalizeInventory(r.inventory??a.inventory);a.equipment=normalizeEquipment(r.equipment??a.equipment,a.inventory);a.cooldown=Math.trunc(clamp(r.cooldown,0,20,0));out.actors[id]=a;
 }
 out.members=Array.isArray(raw.members)&&raw.members.includes(JASON)&&out.actors[JASON]?[JASON]:[];
 out.active=raw.active===true&&!!out.actors[SCOUT]&&out.actors[SCOUT].vitals.hp>0;out.playerCooldown=Math.trunc(clamp(raw.playerCooldown,0,20,0));out.blocking=raw.blocking===true&&out.active;out.clockSeconds=Math.trunc(clamp(raw.clockSeconds,0,59,0));return out;
}
export function partyLimit(player){return Math.max(2,Math.min(6,2+Math.floor(clamp(player?.heroProfile?.attributes?.LDR,1,20,10)/5)));}
export function actorAt(state,id){return state.encounter?.actors?.[id]||null;}
export function recruitJason(state,scene){
 state.encounter||=blank();const e=state.encounter,p=state.player,existing=actorAt(state,JASON),point=existing||SPECS[JASON];
 if(p.map!==MAP||p.floor!==0||scene?.id!==MAP||distance(p,point)>2||!conditionEffects(p).movable||e.members.includes(JASON)||e.members.length>=partyLimit(p)||existing?.vitals.hp===0)return false;
 const a=existing||createActor(JASON);if(scene.blocked(a.x,a.y))return false;e.actors[JASON]=a;e.members.push(JASON);a.order="assist";return true;
}
export function partyOrder(state,id,order){const e=state.encounter,a=actorAt(state,id);if(!a||!e.members.includes(id)||a.vitals.hp<=0||!["follow","hold","assist"].includes(order))return false;a.order=order;return true;}
export function actorMarker(state,o){
 const a=actorAt(state,o.id);if(!a)return o;
 return {...o,geometry:{...o.geometry,x:a.x,y:a.y},runtimeActor:a};
}
export function playerAttributesForCombat(p){const h=p.heroProfile;return conditionAttributes(h?effectiveAttributes(h.attributes,h.modifiers):{STR:10,DEX:10,END:10},p);}
const asPlayer=a=>({heroProfile:actorProfile(a.id),vitals:a.vitals});
const round=v=>Math.round(v*100)/100;
export function meleeDamage({base,quality=1,condition=1,str=10,skill=0,heavy=false,armor=0,block=0}){
 return round(Math.max(0,base*quality*condition*(1+.025*(str-10))*(.75+.005*skill)*(heavy?1.5:1)*100/(100+Math.max(0,armor))*(1-clamp(block,0,.95,0))));
}
function gear(inventory,equipment){const row=(inventory||[]).find(r=>r.uid===equipment?.mainHand),base=({sword:16,greatsword:24})[row?.itemId];return base&&row.condition>0?{name:row.itemId,base,quality:QUALITY[row.quality]||1,condition:conditionMultiplier(row.condition)}:{name:"unarmed",base:8,quality:1,condition:1};}
function playerArmor(state){return (state.inventory||[]).some(r=>Object.values(state.equipment||{}).includes(r.uid)&&r.itemId==="clothes"&&r.condition>0)?3:0;}
function blockInfo(state){const shield=(state.inventory||[]).find(r=>r.uid===state.equipment?.offHand&&r.itemId==="shield"&&r.condition>0);return shield?{reduction:.8,cost:5}:gear(state.inventory,state.equipment).name!=="unarmed"?{reduction:.4,cost:5}:{reduction:.3,cost:5};}
function occupied(state,x,y,except){return state.player.x===x&&state.player.y===y||Object.values(state.encounter.actors).some(a=>a.id!==except&&a.x===x&&a.y===y&&a.vitals.hp>0);}
export function actorBlocks(state,x,y){return state.player.map===MAP&&Object.values(state.encounter?.actors||{}).some(a=>a.x===x&&a.y===y&&a.vitals.hp>0);}
// BFS to a neighboring walkable tile. No jumps, no wall crossing; capped local search.
function stepToward(state,scene,a,target){
 if(distance(a,target)<=1)return false;
 const start={x:a.x,y:a.y},queue=[{...start,first:null}],seen=new Set([a.x+","+a.y]);
 for(let i=0;i<queue.length&&i<2400;i++){
  const p=queue[i];if(distance(p,target)<=1&&p.first){a.x=p.first.x;a.y=p.first.y;a.direction=p.first.dir;return true;}
  for(const [dx,dy,dir] of directions){const x=p.x+dx,y=p.y+dy,k=x+","+y;if(seen.has(k)||x<0||y<0||x>=scene.width||y>=scene.height||scene.blocked(x,y)||occupied(state,x,y,a.id))continue;seen.add(k);queue.push({x,y,first:p.first||{x,y,dir}});}
 }return false;
}
function ensureScout(state,scene){const e=state.encounter;if(!e.actors[SCOUT]&&scene?.id===MAP&&distance(state.player,SPECS[SCOUT])<=4&&!scene.blocked(SPECS[SCOUT].x,SPECS[SCOUT].y))e.actors[SCOUT]=createActor(SCOUT);return e.actors[SCOUT];}
export function combatActive(state){return state.player?.map===MAP&&!!state.encounter?.active;}
export function combatView(state){const e=state.encounter||blank(),scout=e.actors[SCOUT],p=state.player,j=e.actors[JASON];return {active:combatActive(state),paused:!!state.paused,player:normalizeVitals(p.vitals,p),playerMax:vitalLimits(p).hp,enemy:scout?{name:SPECS[SCOUT].name,hp:scout.vitals.hp,max:vitalLimits(asPlayer(scout)).hp,range:distance(p,scout)}:null,party:e.members.map(id=>({id,name:SPECS[id].name,hp:e.actors[id].vitals.hp,max:vitalLimits(asPlayer(e.actors[id])).hp,energy:e.actors[id].vitals.energy,order:e.actors[id].order,loyalty:e.actors[id].loyalty})),limit:partyLimit(p),blocking:e.blocking,cooldown:e.playerCooldown};}
function hitActor(a,damage){a.vitals.hp=round(Math.max(0,a.vitals.hp-damage));}
function endIfNeeded(state,events){const e=state.encounter,s=e.actors[SCOUT];if(s&&s.vitals.hp<=0&&e.active){e.active=false;e.blocking=false;events.push("Ork zwiadowca pokonany.");}else if(normalizeVitals(state.player.vitals,state.player).hp<=0&&e.active){e.active=false;e.blocking=false;events.push("Bohater w stanie krytycznym.");}}
export function playerCombatAction(state,action){
 const e=state.encounter,s=e?.actors[SCOUT],p=state.player;if(!combatActive(state)||state.paused||!s||s.vitals.hp<=0)return {ok:false,message:"Brak aktywnego starcia."};
 p.vitals=normalizeVitals(p.vitals,p);if(p.vitals.hp<=0)return {ok:false,message:"Stan krytyczny."};
 if(action==="block"){if(e.playerCooldown>0)return {ok:false,message:"Poczekaj na zakończenie ataku."};e.blocking=!e.blocking;return {ok:true,message:e.blocking?"Obrona przygotowana.":"Opuszczono obronę."};}
 if(!["light","heavy"].includes(action))return {ok:false,message:"Nieznana akcja."};
 if(distance(p,s)>1)return {ok:false,message:"Podejdź do przeciwnika."};
 if(e.playerCooldown>0)return {ok:false,message:"Poczekaj na zakończenie ataku."};
 const heavy=action==="heavy",cost=Math.ceil((heavy?12:5)*inventorySummary(state.inventory||[],playerAttributesForCombat(p).STR).energy);if(p.vitals.energy<cost)return {ok:false,message:"Za mało energii."};
 p.vitals.energy=round(p.vitals.energy-cost);e.playerCooldown=heavy?5:3;e.blocking=false;
 const damage=meleeDamage({...gear(state.inventory,state.equipment),str:playerAttributesForCombat(p).STR,skill:0,heavy,armor:SPECS[SCOUT].armor});hitActor(s,damage);
 const events=[];endIfNeeded(state,events);return {ok:true,damage,message:"Trafienie: "+damage+" HP."+ (events.length?" "+events.join(" "):"")};
}
// 250 ms fixed action tick. Runtime callers suppress ticks during menus, dialogue, pause.
export function stepEncounter(state,scene){
 const p=state.player;if(p.map!==MAP||p.floor!==0||scene?.id!==MAP||state.paused)return {changed:false,events:[]};
 state.encounter||=blank();const e=state.encounter,events=[];let changed=false;
 if(e.playerCooldown>0){e.playerCooldown--;changed=true;}
 for(const a of Object.values(e.actors))if(a.cooldown>0){a.cooldown--;changed=true;}
 const j=e.members.includes(JASON)?e.actors[JASON]:null,s=ensureScout(state,scene);
 if(s&&s.vitals.hp>0&&normalizeVitals(p.vitals,p).hp>0){
  if(!e.active&&distance(p,s)<=4){e.active=true;events.push("Ork zwiadowca zaatakował!");changed=true;}
  if(e.active&&distance(p,s)>8){e.active=false;e.blocking=false;events.push("Wycofano się ze starcia.");changed=true;}
  if(e.active){
   const target=j&&j.vitals.hp>0&&distance(s,j)<distance(s,p)?j:p;
   if(distance(s,target)>1){if(!s.cooldown&&stepToward(state,scene,s,target)){s.cooldown=2;changed=true;}}
   else if(!s.cooldown&&s.vitals.energy>=5){
    s.vitals.energy-=5;s.cooldown=5;let reduction=0;
    if(target===p){p.vitals=normalizeVitals(p.vitals,p);if(e.blocking){const b=blockInfo(state);if(p.vitals.energy>=b.cost){p.vitals.energy-=b.cost;reduction=b.reduction;}e.blocking=false;}}
    const armor=target===p?playerArmor(state):SPECS[JASON].armor,damage=meleeDamage({...gear(s.inventory,s.equipment),str:conditionAttributes(actorProfile(SCOUT).attributes,asPlayer(s)).STR,skill:SPECS[SCOUT].skill,armor,block:reduction});
    hitActor(target,damage);events.push((target===p?"Ork trafia bohatera":"Ork trafia Jasona")+": "+damage+" HP.");changed=true;
   }
  }
 }
 if(j&&j.vitals.hp>0&&!j.cooldown){
  const target=e.active&&s?.vitals.hp>0&&j.order==="assist"?s:p;
  if(j.order!=="hold"&&distance(j,target)>1){if(stepToward(state,scene,j,target)){j.cooldown=1;changed=true;}}
  else if(j.order==="assist"&&e.active&&s?.vitals.hp>0&&distance(j,s)<=1&&j.vitals.energy>=5){
   j.vitals.energy-=5;j.cooldown=5;const damage=meleeDamage({...gear(j.inventory,j.equipment),str:conditionAttributes(actorProfile(JASON).attributes,asPlayer(j)).STR,skill:SPECS[JASON].skill,armor:SPECS[SCOUT].armor});hitActor(s,damage);events.push("Jason trafia orka: "+damage+" HP.");changed=true;
  }
 }
 endIfNeeded(state,events);return {changed:changed||events.length>0,events};
}
export function encounterSecond(state){
 const e=state.encounter||blank(),activeNow=combatActive(state);let minutes=1;
 if(activeNow){e.clockSeconds++;minutes=e.clockSeconds>=60?1:0;if(minutes)e.clockSeconds=0;}
 const regen=(p,cooldown)=>{p.vitals=normalizeVitals(p.vitals,p);const v=p.vitals,max=vitalLimits(p).energy;if(v.hp>0&&(!activeNow||cooldown===0))v.energy=round(Math.min(max,v.energy+max*(activeNow?.02:.05)*conditionEffects(p).energy));};
 regen(state.player,e.playerCooldown);
 for(const a of Object.values(e.actors)){if(a.vitals.hp<=0)continue;const ap=asPlayer(a);regen(ap,a.cooldown);if(minutes)advanceNeeds(ap,minutes,activeNow?"high":"normal");a.vitals=ap.vitals;}
 return minutes;
}
