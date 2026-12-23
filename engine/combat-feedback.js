// Presentation-only transient effects; caller supplies a paused game clock.
const clamp=v=>Math.max(0,Math.min(1,v));
const vectors={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]};
export function createCombatFeedback(){
 const poses=new Map(),hits=new Map(),labels=[],falls=new Map(),shots=[];
 const swingMs=action=>action==="heavy"?750:action==="counter"?350:450;
 function add(events,now){
  for(const e of events||[]){
   if(e.kind==="attack")poses.set(e.actor,{...e,at:now,duration:swingMs(e.action)});
   if(e.kind==="projectile"){shots.push({...e,at:now});if(shots.length>12)shots.shift();}
   if(e.kind==="hit"){hits.set(e.target,{...e,at:now});labels.push({target:e.target,text:(e.critical?"KRYTYK ":"")+(e.rear?"OD TYŁU ":"")+"−"+Math.round(e.amount*10)/10,kind:e.critical?"critical":"hit",at:now});}
   if(["block","parry","miss","dodge"].includes(e.kind))labels.push({target:e.target,text:{block:"BLOK",parry:"PARADA",miss:"CHYBIONO",dodge:"UNIK"}[e.kind],kind:e.kind,at:now});
   if(e.kind==="defeat")falls.set(e.target,now);
  }
  if(labels.length>18)labels.splice(0,labels.length-18);
 }
 function prune(now){for(let i=shots.length-1;i>=0;i--)if(now-shots[i].at>=shots[i].duration)shots.splice(i,1);for(const [id,p] of poses)if(now-p.at>=p.duration)poses.delete(id);for(const [id,p] of hits)if(now-p.at>=220)hits.delete(id);for(const [id,t] of falls)if(now-t>=450)falls.delete(id);while(labels.length&&now-labels[0].at>=850)labels.shift();}
 function sample(id,now,dead=false){
  const pose=poses.get(id),hit=hits.get(id),age=pose?Math.max(0,now-pose.at):600,duration=pose?.duration||600,t=clamp(age/duration),impact=hit?1-clamp((now-hit.at)/220):0,fall=dead?clamp((now-(falls.get(id)??now-450))/450):0;
  const [dx,dy]=vectors[pose?.direction]||[0,0],recoil=vectors[hit?.direction]||[0,0],lunge=pose&&age<duration?Math.sin(t*Math.PI)*(pose.action==="heavy"?.19:.12):0;
  return {pose:!dead&&age<duration?"combat":null,elapsed:t*600,direction:!dead&&age<duration?pose.direction:null,offsetX:dx*lunge+recoil[0]*impact*.10,offsetY:dy*lunge+recoil[1]*impact*.10,impact,fall};
 }
 function floating(now){prune(now);return labels.map(e=>({...e,t:clamp((now-e.at)/850)}));}
 function active(now){prune(now);return !!(poses.size||hits.size||labels.length||falls.size||shots.length);}
 return {add,sample,floating,active,projectiles(now){prune(now);return shots.map(s=>({...s,t:clamp((now-s.at)/s.duration)}));},reset(){poses.clear();hits.clear();labels.length=0;falls.clear();shots.length=0;}};
}
export function drawCombatActor(ctx,sprite,x,y,tile,fx){
 ctx.save();
 try{
  ctx.translate(x+fx.offsetX*tile,y+fx.offsetY*tile);
  if(fx.fall){ctx.translate(0,tile*.25);ctx.rotate(fx.fall*Math.PI*.48);ctx.translate(0,-tile*.25);}
  if(fx.impact)ctx.filter="brightness("+(1+fx.impact*.65).toFixed(2)+")";
  return sprite(0,0);
 }finally{ctx.restore();}
}
