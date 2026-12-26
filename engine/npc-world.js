import {createMeetings} from "./npc-social.js?v=1.1.0";
import {canRob,robBread} from "./city-crime.js?v=1.1.0";
import {marketFor} from "./npc-market.js?v=1.2.0";
// One runtime per MFS bundle, shared by its exterior and all its rooms.
import {startSchedule,stepDay} from "./npc-day.js?v=1.2.0";
import {cityNpcVitals,createCityNeedsClock,gameMinute,cityNpcSupplies} from "./city-npc-needs.js?v=1.1.0";
import {personalityFor} from "./city-relations.js?v=1.0.0";
import {restorePlayerMemory,greetResident,offerSupply} from "./city-player.js?v=1.3.0";
import {restoreReputation,checkDeadline,reputation} from "./city-reputation.js?v=1.2.0";
import {cityNpcProfile} from "./city-npc-appearance.js?v=1.0.0";
import {createCityBackground,exportCityBackground,stepCityBackground,advanceCityBackgroundRoutines} from "./city-runtime.js?v=0.3.215";

const keyOK=id=>typeof id==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
const near=(p,a)=>p.map===a.map&&!p.floor&&Math.abs(p.x-a.x)+Math.abs(p.y-a.y)===1;
function seedFor(id){
 let s=0;for(const c of id)s=(Math.imul(s,31)+c.codePointAt(0))>>>0;
 return s;
}
function district(bundle,count,saved,state){
 const actors=createCityBackground(bundle,count,saved,state.player,state.clock),timer=createCityNeedsClock();
 if(actors.length!==count)throw Error("Brak dostępnych stref lub domów dla profilu miejskiego");
 return {actors:()=>actors,
  crime:(s,a,confirm)=>a.map===bundle.manifest.mapId&&actors.includes(a)&&canRob(s,a)&&
   (confirm?robBread(s,actors,a,bundle.scenes.get(a.map)):true),
  save:()=>exportCityBackground(bundle,actors),reset:()=>timer.reset(),
  tick({player,clock,doors},now,focus){
   const elapsed=timer.sync(actors,clock,{active:true,player});
   if(elapsed)advanceCityBackgroundRoutines(bundle,actors,elapsed,clock);
   return stepCityBackground(bundle,actors,player,doors,now,clock,actors.find(a=>a.id===focus));
  }};
}
function fromData(bundle,rows,saved,state){
 const profiles=new Map(),outside=bundle.manifest.mapId;
 const actors=rows.map((r,index)=>{
  if(!keyOK(r?.id)||profiles.has(r.id)||!r.name?.trim()||!r.role?.trim())throw Error("Niepoprawny lub powtórzony NPC "+r?.id);
  if(r.offset!=null&&(!Number.isInteger(r.offset)||r.offset<0||r.offset>45))throw Error("Błędne przesunięcie "+r.id);
  if(!r.job||!r.home||r.errand!=null&&typeof r.errand!=="object")throw Error("Brak domu lub pracy "+r.id);
  for(const spot of [r.job,r.home,r.errand].filter(Boolean)){
   const map=typeof spot==="string"?spot:spot.map||outside,s=bundle.scenes.get(map);
   if(!s||spot===r.errand&&map!==outside)throw Error("Nieznana scena "+r.id);
   if(typeof spot!=="string"&&(map===outside||spot.x!=null||spot.y!=null||spot===r.home)){
    if(!Number.isInteger(spot.x)||!Number.isInteger(spot.y)||spot.x<0||spot.y<0||spot.x>=s.width||spot.y>=s.height)
     throw Error("Poza granicą mapy "+r.id);
   }
  }
  if(typeof r.job!=="object")throw Error("Niepoprawne stanowisko "+r.id);
  profiles.set(r.id,r);
  const visualProfile=cityNpcProfile("city-bg-"+(seedFor(r.id)%24));
  const dialogueProfile=Object.fromEntries(["welcome","work","about","local","difficulty"].filter(k=>typeof r.dialogueProfile?.[k]==="string"&&r.dialogueProfile[k].trim()).map(k=>[k,r.dialogueProfile[k].trim().slice(0,2000)]));
  return {id:r.id,index,name:r.name,role:r.role,line:typeof r.line==="string"?r.line:"",dialogueProfile,visualProfile,
   color:visualProfile.fallback.color,skin:visualProfile.fallback.skin,direction:"down",map:outside,floor:0,...(r.race==="dwarf"?{visualProfile:{...visualProfile,appearance:{...visualProfile.appearance,bodyId:"ctl.body.dwarf.broad",preset:"scholar",palette:"earth"}}}:{})};
 });
 const v={actors},q={routines:saved?.positions};
 const kitchen=bundle.manifest.npcKitchen;
 const market=marketFor(rows,kitchen,outside+".market",()=>q);
 if(market){q.market=market.marketState(outside==="city_001"?state.cityEconomy?.market||saved?.market:saved?.market);if(outside==="city_001")state.cityEconomy={...state.cityEconomy,market:q.market};}
 startSchedule(v,bundle,q,state.player,state.clock,profiles);
 return {scheduled:true,actors:()=>actors,save:()=>({positions:q.routines,market:q.market}),localMeals:!!kitchen,
  trade:market&&{info:(state,a)=>market.tradeInfo(state,a),basket:(state,a,lines,str)=>market.exchangeBasket(state,v,a,lines,str),offers:(state,a)=>market.offers(state,a),panel:(panel,make,button,state,a,trade)=>market.marketPanel(panel,make,button,state,v,a,trade),
   exchange:(state,a,o,str)=>market.exchange(state,v,a,o,str)},
  tick:({player,clock,doors},now,focus,path)=>{
   const moved=stepDay(v,q,player,clock,now,focus,path,doors);
   market?.settle(q.market,actors,clock,focus);
   return moved;
  }};
}
// Reuse the same needs, memory, reputation and exchange of news as urban NPCs.
function personalLife(actors,saved,clock,localMeals,social){
 const timer=createCityNeedsClock(),ids=new Set(actors.map(a=>a.id)),now=gameMinute(clock);
 for(const a of actors){
  const row=saved?.[a.id],seed=seedFor(a.id);
  a.vitals=cityNpcVitals("city-bg-"+seed%24,row?.vitals);
  a.personality=personalityFor("npc-"+seed,row?.personality);
  a.playerMemory=restorePlayerMemory(row?.memory,now);
  a.reputation=restoreReputation(row?.reputation,a.id,ids,now);checkDeadline(a,now);
  a.path=a.route||[];a.lastMeal=typeof row?.lastMeal==="string"?row.lastMeal:"";
 }
 const meetings=createMeetings(actors,social,clock);
 return {
  meetings,reset:()=>timer.reset(),
  tick({player,clock},focus){
   for(const a of actors)a.path=a.route||[];
   const dt=timer.sync(actors,clock,{active:true,player});

   for(const a of actors){
    const meal=clock.day+"."+a.phase;
    if(a.sleeping&&dt)a.vitals.rest=Math.min(100,a.vitals.rest+Math.min(dt,60)*.28);
    if((a.justAte||!localMeals&&["śniadanie","obiad","kolacja"].includes(a.activity))&&a.lastMeal!==meal){
     a.lastMeal=meal;a.vitals.satiety=Math.min(100,a.vitals.satiety+30);a.vitals.hydration=Math.min(100,a.vitals.hydration+45);
    }
    a.justAte=false;
   }
   meetings.tick(clock,dt,focus);
  },
  save:()=>Object.fromEntries(actors.map(a=>[a.id,{vitals:a.vitals,personality:a.personality,memory:a.playerMemory,reputation:a.reputation,lastMeal:a.lastMeal}]))
 };
}
export function createNamedPopulation(bundle,rows,saved,state){
 const api=fromData(bundle,rows,saved?.data,state),life=personalLife(api.actors(),saved?.people,state.clock,!!api.localMeals,saved?.social);
 for(const a of api.actors())a.important=true;
 return {...api,reset:()=>life.reset(),interrupt:a=>life.meetings.interrupt(a),tick(s,now,focus,path,others=[]){const moved=api.tick(s,now,focus,path,others);life.tick(s,focus);return moved;},save:()=>({data:api.save(),people:life.save(),social:life.meetings.save()})};
}
export function createNpcWorld(){
 const maps=new Map(),entries=new Map();
 let previous=null,archive={};
 function register(bundle,adapter){
  const {mapId:id,npcs:rows,npcDistrict:count}=bundle.manifest;
  if(!adapter&&rows==null&&count==null)return;
  if(entries.has(id)||[...bundle.scenes.keys()].some(k=>maps.has(k)))throw Error("Powtórzona lokacja NPC "+id);
  const e={id,bundle,adapter,rows,count};
  entries.set(id,e);for(const scene of bundle.scenes.keys())maps.set(scene,e);
 }
 function get(state,map=state.player.map){
  const e=maps.get(map);if(!e||e.instance||e.error)return e?.instance;
  const raw=archive[e.id],saved=raw?.revision===e.bundle.manifest.mapRevision?raw:null;
  try{
   if(!e.adapter){
    if(e.count!=null){
     if(e.rows!=null||!Number.isInteger(e.count)||e.count<1||e.count>24)throw Error("Błędny profil miejski "+e.id);
    }else if(!Array.isArray(e.rows))throw Error("Błędna lista NPC "+e.id);
   }
   const api=e.adapter?e.adapter(state,saved?.data):e.count?district(e.bundle,e.count,saved?.data,state):fromData(e.bundle,e.rows,saved?.data,state);
   const life=!e.count&&!api.urban?personalLife(api.residents?.()||api.actors(),saved?.people,state.clock,!!api.localMeals,saved?.social):null;
   e.instance={api,life};
   return e.instance;
  }catch(error){e.error=error;console.error("NPC",e.id,error);}
 }
 function actors(state,map=state.player.map){return get(state,map)?.api.actors()||[];}
 return {register,actors,cadence:state=>get(state)?.api.scheduled?40:220,crime:(state,a,confirm=false)=>get(state)?.api.crime?.(state,a,confirm),interrupt:(state,a)=>get(state)?.life?.meetings.interrupt(a)??get(state)?.api.interrupt?.(a),canContact:state=>get(state)?.api.available?.(state)??true,trade:state=>get(state)?.api.trade,error:map=>maps.get(map)?.error,
  at(state,p,x,y){return !p.floor&&actors(state,p.map).find(n=>n.map===p.map&&n.x===x&&n.y===y);},
  adjacent(state){return actors(state).filter(n=>near(state.player,n));},
  tick(state,now,focus,path=[]){
   const current=get(state);
   if(previous!==current){previous?.life?.reset();previous?.api.reset?.();previous=current;}
   if(!current)return null;
   if(state.paused||state.worldMode)return false;
   const moved=current.api.tick(state,now,focus,path);current.life?.tick(state,focus);
   return Boolean(moved);
  },
  restore(raw){
   archive=raw?.version===1&&raw.maps&&typeof raw.maps==="object"?structuredClone(raw.maps):{};
   previous=null;for(const e of entries.values()){delete e.instance;delete e.error;}
  },
  save(){
   const maps={...archive};
   for(const {id,instance,bundle} of entries.values()){
    if(!instance)continue;
    const {api,life}=instance;
    if(api.save||life)maps[id]={revision:bundle.manifest.mapRevision,data:api.save?.()??null,people:life?.save()??null,social:life?.meetings.save()??null};
   }
   return structuredClone({version:1,maps});
  }};
}
export function residentOptions(state,a){
 if(!a.vitals||a.sleeping||a.home?.sleep||!near(state.player,a))return [];
 return [{label:"Porozmawiaj"},...cityNpcSupplies(state,a)];
}
export function contact(world,state,a,uid){
 if(!world.adjacent(state).includes(a)||!world.canContact(state)||!residentOptions(state,a).some(r=>r.uid===uid))return "Rozmowa niedostępna.";
 const result=uid?offerSupply(state,a,uid):greetResident(state,a);
 return result.reply||result.message;
}
export function residentInfo(a,clock){
 return a.vitals?"Sytość "+Math.round(a.vitals.satiety)+" · Nawodnienie "+Math.round(a.vitals.hydration)+" · Wypoczęcie "+Math.round(a.vitals.rest)+" · Reputacja "+reputation(a,gameMinute(clock)):"";
}
