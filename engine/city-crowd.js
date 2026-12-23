// Local, disposable passers-by. Never spawn/disappear in the observation mask.
// Named/working residents are simulated separately and never recycled.
import {cityNpcProfile} from "./city-npc-appearance.js?v=1.0.0";
import {localStepDuration,diagonalClear} from "./movement.js?v=1.1.0";
const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const key=(x,y)=>x+","+y;
const steps=[[1,0,"right"],[0,1,"down"],[-1,0,"left"],[0,-1,"up"],[1,1,"right"],[-1,1,"left"],[1,-1,"right"],[-1,-1,"left"]];
const roles=["Przechodzień","Robotnik","Podróżny","Posłaniec","Mieszkaniec","Tragarz"];
export function createCityCrowd(){return {actors:[],serial:0,last:-Infinity,map:null,seed:1931};}
function roll(c){c.seed=(Math.imul(c.seed,1664525)+1013904223)>>>0;return c.seed;}
function visible(fog,x,y){return !fog||fog.status(x,y)===2;}
function occupied(residents,player){return new Set([key(player.x,player.y),...residents.filter(a=>a.map===player.map&&!a.floor).map(a=>key(a.x,a.y))]);}
function move(a,x,y,now,pace=1){a.fromX=a.x;a.fromY=a.y;const dx=x-a.x,dy=y-a.y;a.x=x;a.y=y;a.direction=steps.find(s=>s[0]===dx&&s[1]===dy)?.[2]||a.direction;a.started=now;a.duration=localStepDuration(dx,dy,pace);a.nextMove=now+a.duration+100+(a.index%3)*45;a.movePace=pace>1?"jog":"walk";}
export function stepCityCrowd(c,graph,player,clock,fog,residents,now){
 if(!graph||player.map!==graph.scene.id||player.floor){const changed=c.actors.length>0;c.actors=[];c.map=null;return changed;}
 if(c.map!==player.map){c.map=player.map;c.actors=[];c.last=-Infinity;}
 if(!fog||now-c.last<125)return false;c.last=now;
 const night=clock.hour<6||clock.hour>=21,max=night?5:18,used=occupied(residents,player),keep=[],before=c.actors.length;
 for(const a of c.actors){if((dist(a,player)>25||keep.length>=max)&&!visible(fog,a.x,a.y))continue;keep.push(a);used.add(key(a.x,a.y));}
 c.actors=keep;let changed=before!==keep.length;
 // Generate only on legal public sidewalks in the unobserved, near fringe.
 const missing=Math.min(3,max-c.actors.length);
 for(let i=0;i<missing;i++){
  const candidates=[];for(let y=Math.max(0,player.y-22);y<=Math.min(graph.scene.height-1,player.y+22);y++)
  for(let x=Math.max(0,player.x-22);x<=Math.min(graph.scene.width-1,player.x+22);x++){
   const d=dist({x,y},player);if(d<7||!graph.allowed(x,y)||visible(fog,x,y)||used.has(key(x,y)))continue;
   if(graph.neighbors(y*graph.scene.width+x).length)candidates.push({x,y});
  }
  if(!candidates.length)break;
  // Favor the nearest unseen streets; use the seeded roll rather than screen geometry.
  candidates.sort((a,b)=>dist(a,player)-dist(b,player));const pos=candidates[roll(c)%Math.min(32,candidates.length)],index=c.serial++,profile=cityNpcProfile("city-bg-"+(index%24)),role=roles[index%roles.length];
  const a={id:"city-crowd-"+index,index,map:player.map,floor:0,...pos,fromX:pos.x,fromY:pos.y,direction:"down",name:role,role,visualProfile:profile,color:profile.fallback.color,skin:profile.fallback.skin,simulationClass:"ambient",started:-1,duration:250,nextMove:now+150+roll(c)%250,met:0};
  c.actors.push(a);used.add(key(a.x,a.y));changed=true;
 }
 for(const a of c.actors){
  if(now<a.nextMove||dist(a,player)>25)continue;
  const free=(x,y)=>graph.allowed(x,y)&&!used.has(key(x,y));
  const options=steps.map(([dx,dy])=>({x:a.x+dx,y:a.y+dy,dx,dy})).filter(q=>free(q.x,q.y)&&diagonalClear(a.x,a.y,q.dx,q.dy,free)&&Math.abs(graph.scene.elevation[q.y*graph.scene.width+q.x]-graph.scene.elevation[a.y*graph.scene.width+a.x])<=1);
  if(options.length){options.sort((x,y)=>Math.abs(dist(x,player)-9)-Math.abs(dist(y,player)-9));const q=options[roll(c)%Math.min(3,options.length)];used.delete(key(a.x,a.y));move(a,q.x,q.y,now,a.index%7===0?1.35:1);used.add(key(a.x,a.y));changed=true;}else a.nextMove=now+400;
 }
 return changed;
}
// The player has priority, but nobody is teleported through walls or other residents.
export function yieldCityCrowd(c,graph,p,nx,ny,residents,now){
 if(!graph||p.map!==graph.scene.id)return true;
 const a=c.actors.find(v=>v.x===nx&&v.y===ny);if(!a)return true;
 const used=occupied([...residents,...c.actors.filter(v=>v!==a)],p);used.delete(key(p.x,p.y));
 const free=(x,y)=>graph.allowed(x,y)&&!used.has(key(x,y));
 const q=steps.map(([dx,dy])=>({x:nx+dx,y:ny+dy,dx,dy})).filter(v=>free(v.x,v.y)&&diagonalClear(nx,ny,v.dx,v.dy,free)&&Math.abs(graph.scene.elevation[v.y*graph.scene.width+v.x]-graph.scene.elevation[ny*graph.scene.width+nx])<=1).sort((x,y)=>Number(x.x===p.x&&x.y===p.y)-Number(y.x===p.x&&y.y===p.y))[0];
 if(!q)return false;move(a,q.x,q.y,now);return true;
}
