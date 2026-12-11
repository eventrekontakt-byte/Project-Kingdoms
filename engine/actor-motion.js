// PARTY-001B: visual-only interpolation. Integer world coordinates remain authoritative.
const lerp=(a,b,t)=>a+(b-a)*t;
export function createActorMotion({duration=235}={}){
 const tracks=new Map();
 function sample(track,now){
  const t=Math.max(0,Math.min(1,(now-track.started)/track.duration));
  // Linear motion between tile centers; continuous even when another step starts early.
  return {x:lerp(track.fromX,track.toX,t),y:lerp(track.fromY,track.toY,t),moving:t<1&&(track.fromX!==track.toX||track.fromY!==track.toY)};
 }
 function update(actor,now){
  const key=actor.id,old=tracks.get(key),same=old&&old.map===actor.map&&old.floor===actor.floor;
  if(!same||Math.max(Math.abs(old.toX-actor.x),Math.abs(old.toY-actor.y))>1){const fresh={map:actor.map,floor:actor.floor,fromX:actor.x,fromY:actor.y,toX:actor.x,toY:actor.y,started:now,duration};tracks.set(key,fresh);return sample(fresh,now);}
  if(old.toX!==actor.x||old.toY!==actor.y){const pos=sample(old,now),next={map:actor.map,floor:actor.floor,fromX:pos.x,fromY:pos.y,toX:actor.x,toY:actor.y,started:now,duration:Number.isFinite(actor.moveDurationMs)?Math.max(1,actor.moveDurationMs):duration};tracks.set(key,next);return sample(next,now);}
  return sample(old,now);
 }
 function moving(actors,now){let active=false;for(const a of actors)if(update(a,now).moving)active=true;return active;}
 return {update,moving,reset:()=>tracks.clear()};
}
