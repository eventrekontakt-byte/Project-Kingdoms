// R1A vector preview art: independent fauna silhouettes and procedural clips.
// Final directional sprite sheets and asset-manager registration are an R1B+ art task.
import {FAUNA_SPECIES} from "../assets/catalogs/fauna/fauna-catalog.js?v=1.0.0";
const ellipse=(c,x,y,rx,ry,color,rot=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fill();};
const line=(c,x,y,x2,y2,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
const poly=(c,pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
export function drawFaunaActor(c,a,x,y,tile,time){
 const def=FAUNA_SPECIES[a.species];if(!def)return false;
 const dead=a.hp<=0,move=["walk","flee","flight"].includes(a.mode),phase=time/(a.mode==="flee"||a.mode==="flight"?65:125)+a.turn;
 const wave=move&&!dead?Math.sin(phase):0,idle=dead||move?0:Math.sin(time/460+a.turn)*.025,scale=tile*def.scale,face=a.direction==="west"?-1:1;
 c.save();c.translate(x,y);c.scale(scale,scale);
 ellipse(c,0,.26,.42,.13,"#10201965");
 const lift=a.species==="raven"&&a.mode==="flight"?.22: a.species==="rabbit"?Math.abs(wave)*.13:Math.abs(wave)*.04;
 c.translate(0,-lift+idle);if(a.hurtTicks>0&&!dead)c.globalAlpha=.72+.28*Math.abs(Math.sin(time/40));c.scale(face,1);if(dead)c.rotate(-Math.PI/2);
 // A slight directional rotation gives a distinct north/south silhouette.
 if(a.direction==="north")c.rotate(-.30);else if(a.direction==="south")c.rotate(.30);
 if(a.species==="rabbit"){
  ellipse(c,-.10,.10,.30,.23,"#8d7b64");ellipse(c,-.26,.24,.17,.10,"#6e5f4f");ellipse(c,.16,-.02,.16,.17,"#aa957b");
  ellipse(c,.08,-.24,.06,.22,"#8d7b64",-.20);ellipse(c,.21,-.24,.06,.23,"#aa957b",.12);ellipse(c,.21,-.24,.023,.14,"#d1ac9c",.12);
  ellipse(c,-.39,.06,.10,.10,"#ded2ba");ellipse(c,.22,.0,.025,.025,"#201e1a");ellipse(c,.12,.27,.11,.05,"#6b5d4d");
 }else if(a.species==="roe"){
  const stride=wave*.12;
  for(const [leg,offset] of [[-.26,stride],[-.12,-stride],[.16,-stride],[.28,stride]])line(c,leg,.05,leg+offset,.36,"#594738",.075);
  ellipse(c,-.08,-.04,.43,.22,"#a7794f");ellipse(c,-.18,.03,.31,.14,"#c19a72");
  line(c,.22,-.09,.37,-.34,"#a7794f",.19);ellipse(c,.42,-.34,.19,.12,"#aa805a");ellipse(c,.32,-.46,.06,.13,"#93714e",-.45);ellipse(c,.42,-.46,.06,.13,"#ad8864",.35);
  ellipse(c,-.47,-.02,.08,.105,"#ece2cf");ellipse(c,.49,-.35,.025,.025,"#211f1a");ellipse(c,.58,-.32,.04,.035,"#493c32");
 }else{
  const flap=a.mode==="flight"?wave*.25:0;
  poly(c,[[-.39,.15],[-.11,.03],[-.22,.25]],"#1b2529");
  ellipse(c,-.08,.04,.26,.18,"#202b30");ellipse(c,.12,-.08,.15,.13,"#303d42");
  poly(c,[[.20,-.11],[.39,-.06],[.20,-.015]],"#4b5352");
  if(a.mode==="flight"){poly(c,[[-.15,.03],[-.45,-.18-flap],[-.54,-.04],[-.19,.15]],"#35464e");poly(c,[[-.03,.04],[.06,-.33+flap],[.21,-.14],[.10,.12]],"#40515a");}
  else{ellipse(c,-.12,.025,.22,.095,"#35434a",-.23);line(c,-.04,.16,-.08,.26,"#68716c",.035);line(c,.04,.15,.08,.24,"#68716c",.035);}
  ellipse(c,.16,-.10,.018,.018,"#dad6b1");
 }
 c.restore();return true;
}
export function enqueueFauna(c,actors,view,depth,time){
 const {cx,cy,w,h,size,left,right,top,bottom,overview}=view;let count=0;
 for(const a of actors){if(a.x<left-1||a.x>right+1||a.y<top-1||a.y>bottom+1)continue;const x=(a.x+.5-cx)*size+w/2,y=(a.y+.5-cy)*size+h/2;
  if(overview){if(a.hp<=0)continue;ellipse(c,x,y,1.8,1.8,"#a8b69b");}
  else depth.push({id:a.id,kind:"fauna",depth:a.y+.7,priority:1,draw:()=>drawFaunaActor(c,a,x,y,size,time)});
  count++;
 }return count;
}
