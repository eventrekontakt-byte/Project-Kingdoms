// STORY-001A: presentation-only timeline, coordinates never change saved spawn.
export const AWAKENING_MS=5600,BLACK_OUT_MS=800,BLACK_IN_MS=2100;
const clamp=t=>Math.max(0,Math.min(1,t));
export function awakeningFrame(ms,bed,spawn){
 const t=Math.max(0,Math.min(AWAKENING_MS,ms)),p={x:bed.x,y:bed.y,depth:bed.y+1.01,rotation:0,direction:"south",clip:"idle",elapsed:0};
 if(t<2800)return {...p,clip:"sleep",rotation:-Math.PI/2,elapsed:t};
 if(t<4300){const e=t-2800;return {...p,clip:"rise",elapsed:e,rotation:-Math.PI/2*(1-clamp(e/750))};}
 if(t<4700)return {...p,elapsed:t-4300};
 const q=clamp((t-4700)/900),x=bed.x+(spawn.x-bed.x)*q,y=bed.y+(spawn.y-bed.y)*q;
 return {x,y,depth:y+.38,rotation:0,direction:"north",clip:q<1?"walk":"idle",elapsed:t-4700};
}
