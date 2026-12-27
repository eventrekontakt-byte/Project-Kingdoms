import {stationAccess} from "./station-access.js?v=1.0.0";
// R1B: player use of authored MFS seating stations. Transient session state;
// collision and save coordinates remain on the legal approach tile.
import {mfsScene} from "../engine/mfs/core.js?v=0.3.29";
const allowedMap=id=>typeof id==="string"&&id.length>0;
const types=new Set(["chair","bench","stool","armchair","throne","rocking_chair","sofa"]);
const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?"east":"west":dy<0?"north":"south";
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function seatOptions(scene,object){
 if(!scene||!allowedMap(scene.id)||!types.has(object?.type))return [];
 const g=object.geometry;if(g?.type!=="rect"||!Number.isInteger(g.w)||!Number.isInteger(g.h)||g.w<1||g.h<1)return [];
 const related=scene.records.get(object.relatedObjectId)?.geometry;
 return (object.stations||[]).filter(s=>(s.action==="sit"||object.type==="rocking_chair"&&s.action==="rest")&&s.capacity===1&&s.approach&&Number.isInteger(s.approach.x)&&Number.isInteger(s.approach.y)&&!scene.blocked(s.approach.x,s.approach.y)&&!scene.portals.has(s.approach.y*scene.width+s.approach.x)).flatMap(s=>{
  const a=s.approach,x=clamp(a.x,g.x,g.x+g.w-1),y=clamp(a.y,g.y,g.y+g.h-1);
  if(Math.abs(x-a.x)+Math.abs(y-a.y)!==1||scene.objects.get(y*scene.width+x)?.id!==object.id)return [];
  const direction=related?.type==="rect"?facing(related.x+related.w/2-x-.5,related.y+related.h/2-y-.5):facing(a.x-x,a.y-y);
  return [{objectId:object.id,stationId:s.id,map:scene.id,floor:0,approach:{x:a.x,y:a.y},x:x+.5,y:y+.5,direction}];
 });
}
export function activeSeat(state,scene=state.player?mfsScene(state.player.map):null){
 const r=state.seating,p=state.player;
 if(!r||!p)return null;
 if(!scene||r.map!==p.map||r.floor!==p.floor||p.x!==r.approach.x||p.y!==r.approach.y||!allowedMap(p.map)||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.knockdown||p.vitals?.statusEffects?.stun)return null;
 const object=scene.records.get(r.objectId),owner=object?.owner??object?.ownerId;
 if(!object||owner&&!["publiczny","gracz"].includes(owner)||!owner&&!scene.id.startsWith("brzezina_001"))return null;
 const door=scene.doors?.get(p.y*scene.width+p.x);if(door&&(state.doors?.[door.id]||door.initial)!=="open")return null;
 return seatOptions(scene,object).find(s=>s.stationId===r.stationId&&s.approach.x===p.x&&s.approach.y===p.y)||null;
}
export function standUp(state){const had=!!state.seating;delete state.seating;return had;}
export function takeSeat(state,object,scene=mfsScene(state.player.map)){
 const p=state.player;
 if(!scene||scene.id!==p.map||p.floor!==0||state.paused||state.worldMode||state.encounter?.active||p.vitals?.hp===0||p.vitals?.statusEffects?.knockdown||p.vitals?.statusEffects?.stun)return {ok:false,message:"Nie możesz teraz usiąść."};
 const actual=scene.records.get(object?.id);
 if(!actual)return {ok:false,message:"Nie ma tu miejsca do siedzenia."};
 const owner=actual.owner??actual.ownerId;if(owner&&!["publiczny","gracz"].includes(owner)||!owner&&!scene.id.startsWith("brzezina_001"))return {ok:false,message:"Nie masz uprawnień do tego miejsca."};
 const choices=seatOptions(scene,actual).filter(s=>s.approach.x===p.x&&s.approach.y===p.y);
 if(!choices.length)return {ok:false,message:"Podejdź do wolnego stanowiska przy siedzisku."};
 if(activeSeat(state,scene))return {ok:false,message:"Najpierw wstań."};
 const options=choices.map(seat=>({seat,access:stationAccess(state,actual,["sit","rest"],scene,seat.stationId)})),free=options.find(r=>r.access.ok);if(!free)return {ok:false,message:options[0].access.message};const seat=free.seat;
 state.seating=seat;return {ok:true,message:"Siadasz. Użyj interakcji lub ruchu, aby wstać."};
}
