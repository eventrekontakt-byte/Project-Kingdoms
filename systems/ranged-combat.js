// COMBAT-001G R1: assisted shortbow, conservative grid ray, real ammunition.
export const SHORTBOW=Object.freeze({base:18,type:"pierce",range:6,lightTicks:4,heavyTicks:6,ammo:"arrow"});
export const RANGED_PROFILES=Object.freeze({shortbow:SHORTBOW,longbow:Object.freeze({base:23,type:"pierce",range:9,lightTicks:5,heavyTicks:7,ammo:"arrow"}),crossbow:Object.freeze({base:30,type:"pierce",range:8,lightTicks:9,heavyTicks:11,ammo:"bolt"})});
export const shotRange=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function arrowCount(inventory,ammo="arrow"){return (inventory||[]).reduce((n,r)=>n+(r.itemId===ammo&&r.condition>0?r.quantity:0),0);}
export function takeArrow(inventory,ammo="arrow"){const row=inventory.find(r=>r.itemId===ammo&&r.condition>0&&r.quantity>0);if(!row)return null;const arrow={...row,quantity:1};if(--row.quantity===0)inventory.splice(inventory.indexOf(row),1);return arrow;}
export function shotChance(dex=10,skill=0,distance=1,aimed=false){return Math.max(.15,Math.min(.95,.83+.01*(dex-10)+.002*skill-.035*Math.max(0,distance-1)+(aimed?.15:0)));}
// Bresenham with both corner shoulders checked.
export function traceShot(scene,from,to,allies=[]){
 const valid=(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.blocked(x,y);
 let x=from.x,y=from.y;const dx=Math.abs(to.x-x),dy=Math.abs(to.y-y),sx=Math.sign(to.x-x),sy=Math.sign(to.y-y);let err=dx-dy;
 while(x!==to.x||y!==to.y){const oldX=x,oldY=y,e=2*err;if(e>-dy){err-=dy;x+=sx;}if(e<dx){err+=dx;y+=sy;}
  if(x!==oldX&&y!==oldY&&(!valid(x,oldY)||!valid(oldX,y))||!valid(x,y))return {clear:false,reason:"obstacle",x:oldX,y:oldY};
  if(allies.some(a=>a&&a.vitals?.hp>0&&a.x===x&&a.y===y))return {clear:false,reason:"ally",x:oldX,y:oldY};
 }
 return {clear:true,x,y};
}
