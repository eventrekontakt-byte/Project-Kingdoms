// MOVEMENT-001: eight-way local input, equal geometric speed, corner clearance.
export const MOVE_VECTORS=Object.freeze({right:[1,0],downRight:[1,1],down:[0,1],downLeft:[-1,1],left:[-1,0],upLeft:[-1,-1],up:[0,-1],upRight:[1,-1]});
export const WALK_STEP_MS=250;
export const KEY_DIRECTIONS=Object.freeze({ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"});
export function keyboardMove(keys){const dirs=new Set([...keys].map(k=>KEY_DIRECTIONS[k]));const dx=Number(dirs.has("right"))-Number(dirs.has("left")),dy=Number(dirs.has("down"))-Number(dirs.has("up"));return Object.keys(MOVE_VECTORS).find(k=>MOVE_VECTORS[k][0]===dx&&MOVE_VECTORS[k][1]===dy)||null;}
const sectors=Object.keys(MOVE_VECTORS),sectorSize=Math.PI/4;
export function joystickDirection(dx,dy,previous=null){
 if(!Number.isFinite(dx)||!Number.isFinite(dy))return null;
 const mag=Math.hypot(dx,dy),old=sectors.indexOf(previous);
 if(mag<(old<0?18:12))return null;
 const angle=Math.atan2(dy,dx),index=(Math.round(angle/sectorSize)+8)%8;
 if(old>=0){const difference=Math.atan2(Math.sin(angle-old*sectorSize),Math.cos(angle-old*sectorSize));if(Math.abs(difference)<=Math.PI/8+Math.PI/30)return previous;}
 return sectors[index];
}
export function localStepDuration(dx,dy,speed=1,base=WALK_STEP_MS){return Math.ceil(base*Math.hypot(dx,dy)/Math.max(.1,Number.isFinite(speed)?speed:1));}
export function diagonalClear(x,y,dx,dy,passable){return !dx||!dy||passable(x+dx,y)&&passable(x,y+dy)&&passable(x+dx,y+dy);}
export function stepProgress(start,duration,now){return Math.max(0,Math.min(1,(now-start)/Math.max(1,duration)));}
