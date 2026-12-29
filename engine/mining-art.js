import {miningNodes,remainingOre} from "../systems/mining.js?v=1.0.0";
// Same world-space geometry on both renderers, including the excavated rubble.
export function enqueueMining(ctx,state,scene,view,depth){
 const {cx,cy,w,h,size,left,right,top,bottom}=view;let count=0;
 for(const node of miningNodes(scene)){
  const {x,y}=node;if(x<left||x>right||y<top||y>bottom)continue;const leftOre=remainingOre(state,node),sx=(x+.5-cx)*size+w/2,sy=(y+.9-cy)*size+h/2;
  const near=Math.abs(state.player.x-x)+Math.abs(state.player.y-y)<=2;
  depth.push({id:node.id,kind:"mining",depth:y+.88,priority:1,draw:()=>{
   ctx.save();ctx.translate(sx,sy);ctx.scale(size,size);
   ctx.beginPath();ctx.ellipse(0,0,.43,.13,0,0,Math.PI*2);ctx.fillStyle="#221d1855";ctx.fill();
   const poly=(ps,fill,stroke="#4c403a")=>{ctx.beginPath();ps.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=.025;ctx.strokeStyle=stroke;ctx.stroke();}};
   if(leftOre){
    const vein=node.itemId==="copper-ore"?["#79a58a","#559074","#c38753"]:node.itemId==="silver-ore"?["#e2e4e6","#9eaebe","#cad8e0"]:["#a65e41","#ba7852","#a56948"];
    poly([[-.43,-.1],[-.32,-.49],[-.08,-.66],[.22,-.58],[.39,-.31],[.43,-.08],[.13,.04],[-.24,.03]],"#77746d");
    poly([[-.32,-.49],[-.08,-.66],[.22,-.58],[.11,-.36],[-.17,-.37]],"#bab0a1");
    poly([[.11,-.36],[.22,-.58],[.39,-.31],[.43,-.08],[.13,.04]],"#4c514e");
    poly([[-.33,-.28],[-.13,-.37],[.02,-.26],[-.08,-.14],[-.29,-.13]],vein[0]);
    poly([[.06,-.49],[.15,-.44],[.12,-.36],[-.01,-.37]],vein[1]);
    poly([[.17,-.23],[.29,-.32],[.34,-.16],[.27,-.11]],vein[2]);
   }else{
    poly([[-.43,-.07],[-.31,-.23],[-.14,-.25],[-.08,-.06],[-.18,.02]],"#69635b");
    poly([[.02,.01],[.13,-.21],[.33,-.17],[.4,-.01],[.19,.04]],"#82786e");
   }
   if(near&&size>=18){ctx.strokeStyle=leftOre?"#f2cd84":"#7f7970";ctx.lineWidth=.035;ctx.beginPath();ctx.ellipse(0,.01,.46,.15,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#1d211cdb";ctx.fillRect(-.32,.19,.64,.065);ctx.fillStyle="#d2a16a";ctx.fillRect(-.32,.19,.64*leftOre/node.capacity,.065);}
   ctx.restore();
  }});count++;
 }
 return count;
}
