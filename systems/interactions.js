import {extraNearbyObjects,extraObjectActions,performExtraObjectAction,canUseObjects} from "./object-use.js?v=1.0.0";
import {nearbyDeposits,miningActions,mineOre} from "./mining.js?v=1.0.0";
import {craftActions,useCraft} from "./brzezina-crafting.js?v=1.0.0";
import {farmActions,useFarm} from "./brzezina-farming.js?v=1.0.2";
import {forestryActions,fellTree} from "./brzezina-forestry.js?v=1.0.2";
import {nearbyBrzezinaDoors,useBrzezinaDoor} from "./brzezina-doors.js?v=1.0.0";
import {mealActions,useMeal} from "./brzezina-meals.js?v=1.1.0";
import {isBrzezinaFire,fireActions,useFire} from "./brzezina-fire.js?v=1.0.0";
import {isBrzezinaObject,isBrzezinaStorage,isBrzezinaBed,equipmentAccess,sleepAtEquipment,GUEST_ROOM} from "./brzezina-equipment.js?v=1.0.1";
import {seatOptions,takeSeat,activeSeat,standUp} from "./seating.js?v=1.0.1";
import {addItems,itemName,normalizeInventory,normalizeEquipment} from "./inventory.js?v=1.2.0";
import {SCOUT,MAP,RESCUE_SURVIVOR,RESCUE_HOSTAGES,rescueAction,rescueCampSafe,hostileName,actorMarker,restParty,hostileActors,nearbySurrendered,surrenderedActorAction,huntingTargets} from "./party-combat.js?v=1.8.30";
import {faunaActors,FAUNA_SPECIES} from "./fauna.js?v=1.2.0";
import {graphForCaptive} from "../story/dialogue-catalog.js?v=1.3.0";
import {recordObservation} from "./observations.js?v=1.0.0";
import {millActions,useMillAction} from "../story/chapter-mill.js?v=1.0.3";
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
import {OBJECTS,objectAt,doorAt,mapSize} from "../engine/world.js?v=0.3.29";
export function defaultObjects(){return Object.fromEntries(Object.values(OBJECTS).map(o=>[o.id,{opened:false,inspected:false}]));}
// M07: physical storage. Runtime MFS records remain immutable; contents live in campaign state.
export function isContainer(o){if(isBrzezinaObject(o)||isBrzezinaStorage(o))return isBrzezinaStorage(o);return !!o&&(["container","chest"].includes(o.kind)||["crate","chest","barrel","corpse","wagon"].includes(o.type)||["wood_crates_outdoor","mine_cart","stone_sarcophagus","relic_pedestal","prop_burial_urn"].includes(o.type)&&o.container===true);}
const hasOwner=o=>Boolean(o.owner&&o.owner!=="publiczny"&&o.owner!=="gracz");
// Defeated hostile inventory remains the sole source of loot.
export const SCOUT_CORPSE_ID=SCOUT+".body";
function defeatedScout(state,id=SCOUT_CORPSE_ID){
 const a=hostileActors(state||{},false).find(a=>a.id+".body"===id);
 return a&&(a.map===MAP||a.map==="brzezina_001.poligon")&&a.floor===0&&a.vitals?.hp===0&&Array.isArray(a.inventory)?a:null;
}
export function interactionActorMarker(state,o,explicit=false){
 if(!explicit&&state.encounter?.members?.includes(o.id))return null;
 return actorMarker(state,o);
}
function faunaCorpse(state,id){return faunaActors(state).find(a=>a.hp===0&&a.id+".body"===id)||null;}
export function nearbyObjects(player,state=null){
 const {w,h}=mapSize(player.map),seen=new Set(),out=[];
 for(const node of nearbyDeposits(player)){out.push(node);seen.add(node.id);}
 if(state&&player.map===MAP&&player.floor===0&&player.prologue?.awakening==="complete"&&Math.abs(player.x-81)+Math.abs(player.y-55)<=1&&!state.encounter?.actors?.[RESCUE_SURVIVOR]&&RESCUE_HOSTAGES.every(id=>state.encounter?.actors?.[id]?.vitals.hp>0)){out.push({id:RESCUE_SURVIVOR+".escort",kind:"rescue_survivor",type:"actor_marker",name:"Ranny podróżny — eskorta",geometry:{x:81,y:55},description:"Zabierz rannego do grupy ocalałych."});}
 for(const a of faunaActors(state)){if(a.hp!==0||Math.abs(player.x-a.x)+Math.abs(player.y-a.y)>1)continue;const id=a.id+".body";out.push({id,name:(FAUNA_SPECIES[a.species].damage?"Łup: ":"Tusza: ")+FAUNA_SPECIES[a.species].name,type:"corpse",kind:"container",description:"Pozostałe przedmioty.",geometry:{x:a.x,y:a.y},blocking:false});seen.add(id);}
 if(state)for(const a of huntingTargets(state)){const id=a.id+".hunt",def=FAUNA_SPECIES[a.species];out.push({id,actorId:a.id,name:def.name,kind:"hunt",type:"animal",description:(def.damage?"Przeciwnik · ":"Dzikie zwierzę · ")+a.hp+"/"+def.hp+" HP.",geometry:{x:a.x,y:a.y},blocking:false});seen.add(id);}
 for(const a of nearbySurrendered(state)){const id=a.id+".surrender";out.push({id,actorId:a.id,name:(a.captive?"Jeniec — ":"Poddany ")+hostileName(a.id),type:"surrendered",kind:"surrendered",description:a.captive?"Jeniec — "+(a.captiveOrder==="hold"?"pozostaje na miejscu.":"podąża za bohaterem."):a.disarmed?"Żywy, rozbrojony przeciwnik.":"Żywy przeciwnik, który zaprzestał walki.",geometry:{x:a.x,y:a.y},blocking:true});seen.add(id);}
 for(const a of hostileActors(state||{},false)){const id=a.id+".body";if(defeatedScout(state,id)&&player.map===a.map&&player.floor===a.floor&&Math.abs(player.x-a.x)+Math.abs(player.y-a.y)<=1){out.push({id,name:a.id===SCOUT?"Ciało orka zwiadowcy":"Ciało — "+hostileName(a.id),type:"corpse",kind:"container",description:"Pokonany ork. Możesz przeszukać jego rzeczy.",geometry:{x:a.x,y:a.y},blocking:false});seen.add(id);}}
 for(const [x,y] of [[player.x,player.y],[player.x+1,player.y],[player.x-1,player.y],[player.x,player.y+1],[player.x,player.y-1]]){
  if(x<0||y<0||x>=w||y>=h)continue;
  const o=objectAt(player.map,player.floor,x,y);
  if(!o||seen.has(o.id)||o.type==="actor_marker")continue;
  seen.add(o.id);out.push(o);
 }
 for(const o of extraNearbyObjects(player)){if(!seen.has(o.id)){seen.add(o.id);out.push(o);}}
 return out;
}
export function interactionNear(player,state=null){const out=nearbyObjects(player,state);return out.find(isContainer)||out[0]||null;}
function recordFor(state,object){state.objects ||= {};return state.objects[object.id]||(state.objects[object.id]={opened:false,inspected:false});}
// Curated, non-scaled M07 finds; existing opened/emptied containers never restock.
const authoredFinds=Object.freeze({
 "prologue_001.obj.stash":[{itemId:"amber-road-pendant",quality:"good",condition:82}],
 "prologue_001.obj.loot1":[{itemId:"road-chronicle",condition:65},{itemId:"coins",quantity:7}]
});
export function containerItems(state,object){
 if(!isContainer(object)||isBrzezinaStorage(object)&&!equipmentAccess(state,object,"storage").ok)return [];
 const rec=recordFor(state,object);
 if(!rec.opened)return [];
 if(defeatedScout(state,object.id))return defeatedScout(state,object.id).inventory;
 const animal=faunaCorpse(state,object.id);if(animal)return animal.loot;
 if(!rec.lootCanonical){
  const source=Array.isArray(rec.loot)?rec.loot:rec.taken?[]:[...(Array.isArray(object.loot)?object.loot:[]),...(authoredFinds[object.id]||[])];
  const items=[];addItems(items,source,{owner:hasOwner(object)?object.owner:"gracz",origin:object.id,legal:"legal"});
  rec.loot=items;rec.lootCanonical=true;
 }
 return rec.loot;
}
export function transferObjectItem(state,object,direction,uid,amount){
 if(state.paused||state.worldMode||state.encounter?.active||state.player?.vitals?.hp===0)return {ok:false,message:"Przeszukiwanie jest teraz niedostępne."};
 const actual=nearbyObjects(state.player,state).find(o=>o.id===object.id);
 if(!isContainer(actual))return {ok:false,message:"Podejdź do pojemnika."};
 object=actual;
 if(isBrzezinaStorage(object)){
  const access=equipmentAccess(state,object,"storage");
  if(!access.ok)return {ok:false,message:access.message};
  if(direction==="put"&&!access.put)return {ok:false,message:"Nocleg wygasł — możesz tylko odebrać depozyt."};
 }
 if(!recordFor(state,object).opened)return {ok:false,message:"Najpierw otwórz pojemnik."};
 if(direction!=="take"&&direction!=="put")return {ok:false,message:"Nieznany kierunek transferu."};
 if(direction==="put"&&object.type==="corpse")return {ok:false,message:"Nie można odkładać przedmiotów do ciała."};
 if(!Number.isSafeInteger(amount)||amount<1)return {ok:false,message:"Nieprawidłowa ilość."};
 const contents=containerItems(state,object);state.inventory=normalizeInventory(state.inventory);
 const from=direction==="take"?contents:state.inventory,to=direction==="take"?state.inventory:contents;
 const row=from.find(r=>r.uid===uid);if(!row||row.quantity<amount)return {ok:false,message:"Nie ma takiej ilości przedmiotów."};
 if(direction==="put"&&Object.values(state.equipment||{}).includes(uid))return {ok:false,message:"Najpierw zdejmij wyposażenie."};
 const moved={...row,quantity:amount},theft=direction==="take"&&hasOwner(object)&&row.owner===object.owner&&row.legal!=="stolen";
 if(theft)moved.legal="stolen";
 if(faunaCorpse(state,object.id)&&direction==="take")moved.owner="gracz";
 if(defeatedScout(state,object.id)&&direction==="take"){moved.owner="gracz";if(moved.legal!=="stolen")moved.legal="legal";}
 addItems(to,[moved]);row.quantity-=amount;if(row.quantity===0)from.splice(from.indexOf(row),1);
 if(direction==="put"&&object.id===GUEST_ROOM.chest)recordFor(state,object).guestDeposit=true;
 if(defeatedScout(state,object.id)){const a=defeatedScout(state,object.id);a.equipment=normalizeEquipment(a.equipment,a.inventory);}
 if(theft){state.crimes=(state.crimes||0)+1;state.reputation=(state.reputation||0)-2;}
 return {ok:true,message:(direction==="take"?"Zabrano: ":"Odłożono: ")+itemName(moved)+" ×"+amount+(theft?" · Kradzież! Reputacja -2.":"")};
}
export function interact(state){
 const bd=nearbyBrzezinaDoors(state)[0];if(bd)return useBrzezinaDoor(state,bd.id,bd.status==="open"?"close":"open").message;
 const positions=[[state.player.x+1,state.player.y],[state.player.x-1,state.player.y],[state.player.x,state.player.y+1],[state.player.x,state.player.y-1]];
 for(const [x,y] of positions){const door=doorAt(state.player.map,state.player.floor,x,y);if(!door)continue;
  const status=state.doors?.[door.id]||door.initial;
  if(door.gate&&status==="open"&&doorAt(state.player.map,state.player.floor,state.player.x,state.player.y)?.id===door.id)return "Zejdź z progu bramy przed zamknięciem.";
  if(status==="locked")return door.name+": zamknięte na klucz.";
  state.doors[door.id]=status==="open"?"closed":"open";return door.name+": "+(state.doors[door.id]==="open"?"otwarte.":"zamknięte.");
 }

 const object=interactionNear(state.player,state);
 if(!object)return "Nie ma tu niczego do zbadania.";
 const record=state.objects[object.id]||(state.objects[object.id]={opened:false,inspected:false});
 record.inspected=true;
 if(object.kind==="chest"){
  if(record.opened)return `${object.name}: skrzynia jest już otwarta.`;
  record.opened=true;return `${object.name}: otwarto. ${object.description}`;
 }
 return `${object.name}: ${object.description}`;
}

export function isRestObject(object){return isBrzezinaBed(object)||!!object&&(object.kind==="rest"||object.type==="bedroll");}
export function captiveDialogueActor(state,id){
 if(state.paused||state.encounter?.active||!(state.player?.vitals?.hp>0))return null;
 const a=nearbySurrendered(state).find(v=>v.id===id),dialogue=graphForCaptive(a);
 if(!dialogue)return null;
 return {id:a.id,name:hostileName(a.id),role:"Jeniec",storyRole:"hostile",map:a.map,x:a.x,y:a.y,dialogue,captiveDialogue:true};
}
// Inspectable metadata may be queried without a player. Keep combat-specific
// corpse/captive/hunt rules in their existing authoritative systems.
function interactionAllowed(state,object){
 if(canUseObjects(state))return true;
 return !!state.player&&state.encounter?.active&&canUseObjects({...state,encounter:null})&&(object?.type==="corpse"||["surrendered","hunt"].includes(object?.kind));
}
export function objectActions(object,state){
 if(state.player&&!interactionAllowed(state,object))return [];
 const story=millActions(state,object);if(story!==null)return story;
 if(object.kind==="rescue_survivor")return [{id:"escort_survivor",label:"Zabierz rannego"}];
 if(object.id==="prologue_001.obj.cage"&&state.player?.prologue?.awakening==="complete"&&!RESCUE_HOSTAGES.every(id=>state.encounter?.actors?.[id]))return [{id:"inspect",label:"Zbadaj"},{id:"free_hostages",label:"Uwolnij zakładników"}];
 if(object.kind==="hunt")return [{id:"hunt_light",label:"Atak lekki / strzał"},{id:"hunt_heavy",label:"Atak ciężki / celowany strzał"}];
 if(object.kind==="surrendered"){const a=nearbySurrendered(state).find(a=>a.id===object.actorId);if(!a)return [];return [{id:"inspect",label:"Zbadaj"},...(!a.disarmed?[{id:"disarm",label:"Rozbrój (broń na ziemię)"}]:!a.captive?[{id:"capture",label:"Weź do niewoli"}]:[{id:a.captiveOrder==="hold"?"follow":"hold",label:a.captiveOrder==="hold"?"Podążaj za mną":"Pozostań tutaj"}]),...(captiveDialogueActor(state,a.id)?[{id:"talk_captive",label:"Rozmawiaj z jeńcem"}]:[]),{id:"release",label:"Uwolnij"}];}
 const rec=state.objects?.[object.id]||{};
 const actions=[{id:"inspect",label:"Zbadaj"}];
 if(isContainer(object)&&(!isBrzezinaStorage(object)||equipmentAccess(state,object,"storage").ok))actions.push({id:"open",label:rec.opened?"Zamknij":object.type==="corpse"?"Przeszukaj":"Otwórz"});
 if(isContainer(object)&&rec.opened&&containerItems(state,object).length)actions.push({id:"take",label:"Zabierz zawartość"});
 if(object.kind==="read")actions.push({id:"read",label:"Przeczytaj"});
 if(isBrzezinaBed(object)){const access=equipmentAccess(state,object,"sleep");if(access.ok)actions.push({id:"rest",label:access.fee?"Śpij (8 godz.) — "+access.fee+" monety":"Śpij (8 godz.)"});}
 else if(isRestObject(object))actions.push({id:"rest",label:object.type==="bedroll"?"Odpocznij (1 godz.)":"Śpij (8 godz.)"});
 const seats=state.player?seatOptions(mfsScene(state.player.map),object):[];
 if(activeSeat(state)?.objectId===object.id)actions.push({id:"stand",label:"Wstań"});
 else if(object.kind==="sit"||seats.some(s=>s.approach.x===state.player.x&&s.approach.y===state.player.y))actions.push({id:"sit",label:"Usiądź"});
 actions.push(...mealActions(state,object),...forestryActions(state,object),...farmActions(state,object),...miningActions(state,object),...craftActions(state,object));
 if(isBrzezinaFire(object))actions.push(...fireActions(state,object));
 else if(object.kind==="fireplace")actions.push({id:"light",label:rec.lit?"Zgaś":"Rozpal"});
 actions.push(...extraObjectActions(state,object));
 return actions;
}
export function useObject(state,object,action){
 if(!state.player)return "Podejdź do obiektu.";
 const actual=nearbyObjects(state.player,state).find(o=>o.id===object?.id);
 if(!actual)return "Podejdź do obiektu.";
 object=actual;
 if(!interactionAllowed(state,object))return action==="rest"?"Podejdź do właściwego stanowiska; użycie wymaga aktywnej gry.":"Nie można teraz korzystać z obiektu.";
 if(millActions(state,object)!==null)return useMillAction(state,object,action,recordObservation);
 if(typeof action==="string"&&action.startsWith("object_"))return performExtraObjectAction(state,object,action).message;
 if(typeof action==="string"&&action.startsWith("craft_"))return useCraft(state,object,action);
 if(typeof action==="string"&&action.startsWith("farm_"))return useFarm(state,object,action);
 if(action==="mine_ore")return mineOre(state,object).message;
 if(action==="forestry_fell")return fellTree(state,object);
 if(typeof action==="string"&&action.startsWith("meal_"))return useMeal(state,object,action);
 if(typeof action==="string"&&action.startsWith("fire_"))return useFire(state,object,action);
 if(isBrzezinaFire(object)&&action==="light")return "Użyj właściwej czynności paleniska.";
 if(action==="free_hostages"&&object.id==="prologue_001.obj.cage")return rescueAction(state,mfsScene(MAP),"hostages").message;
 if(action==="escort_survivor"&&object.kind==="rescue_survivor")return rescueAction(state,mfsScene(MAP),"survivor").message;
 if(object.kind==="surrendered"){if(action==="inspect")return object.description;return surrenderedActorAction(state,object.actorId,action).message;}
 if(action==="stand"&&activeSeat(state)?.objectId===object.id){standUp(state);return "Wstajesz.";}if(action==="sit"&&seatOptions(mfsScene(state.player.map),object).length)return takeSeat(state,object).message;
 if(!["inspect","open","take","read","rest","sit","light"].includes(action))return "Nieznana czynność.";
 if(["open","take"].includes(action)&&!isContainer(object))return "To nie jest pojemnik.";
 if(action==="read"&&object.kind!=="read"||action==="sit"&&object.kind!=="sit"||action==="light"&&object.kind!=="fireplace"||action==="rest"&&!isRestObject(object))return "Ta czynność nie jest dostępna.";
 const rec=recordFor(state,object);
 if(action==="inspect"){rec.inspected=true;const observed=recordObservation(state,object,rec);return observed?observed.basic+(observed.detail?" "+observed.detail:""):object.name+": "+(object.description||object.name);}
 if(action==="open"){if(isBrzezinaStorage(object)){const access=equipmentAccess(state,object,"storage");if(!access.ok)return access.message;}rec.opened=!rec.opened;if(rec.opened&&object.type==="corpse"){rec.inspected=true;recordObservation(state,object,rec);}return object.name+(rec.opened?": otwarto.":": zamknięto.");}
 if(action==="read"){rec.inspected=true;return object.description;}
 if(action==="take"){
  if(isBrzezinaStorage(object)){const access=equipmentAccess(state,object,"storage");if(!access.ok)return access.message;}
  if(!rec.opened)return "Najpierw otwórz pojemnik.";
  const rows=containerItems(state,object).map(r=>({uid:r.uid,quantity:r.quantity}));
  if(!rows.length)return "Pojemnik jest pusty.";
  const messages=[];for(const row of rows){const result=transferObjectItem(state,object,"take",row.uid,row.quantity);messages.push(result.message);}
  return messages.join(" · ");
 }
 if(action==="rest"){if(isBrzezinaBed(object))return sleepAtEquipment(state,object);const actual=nearbyObjects(state.player,state).find(o=>o.id===object.id);if(!isRestObject(actual))return "Podejdź do miejsca odpoczynku.";if(hasOwner(actual))return "Nie masz uprawnień do tego miejsca.";return restParty(state,actual.type==="bedroll"?60:480).message;}
 if(action==="sit")return "Siadasz na chwilę.";
 if(action==="light"){rec.lit=!rec.lit;return rec.lit?"Rozpalono kominek.":"Zgaszono kominek.";}
 return "Nieznana czynność.";
}

// Preserve the established string-returning API used by quests and QA, while
// supplying the animation layer with a real completion signal.
export function useObjectResult(state,object,action){
 const actual=nearbyObjects(state.player,state).find(o=>o.id===object?.id);
 if(!actual||!objectActions(actual,state).some(a=>a.id===action))return {ok:false,message:"Ta interakcja nie jest teraz dostępna."};
 if(action.startsWith("object_"))return performExtraObjectAction(state,actual,action);
 if(action==="sit"&&seatOptions(mfsScene(state.player.map),actual).length)return takeSeat(state,actual);
 const stamp=()=>JSON.stringify([state.objects?.[actual.id]||{opened:false,inspected:false},state.player.vitals,state.player.prologue,state.inventory,state.clock,state.seating,state.encounter?.actors,state.quests,state.chapter]);
 const before=stamp(),message=useObject(state,actual,action);
 return {ok:["inspect","read","mill_inspect","mill_read"].includes(action)||action==="sit"&&actual.kind==="sit"||stamp()!==before,message};
}
