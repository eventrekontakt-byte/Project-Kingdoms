// Local canvas units, depth and movement interpolation supplied by fauna-artwork.
export function drawRegional(c,a,x,y,tile,time,def){
 const id=a.species,facing=a.direction==="west"?-1:1,dead=a.hp<=0;
 const stride=!dead&&a.mode==="walk"?Math.sin(time/94)*2:0;
 c.save();c.translate(x,y);c.scale(facing*tile*def.scale/32,tile*def.scale/32);
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();}
 function stroke(x,y,u,v,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
 const ink="#29252a",ivory="#eddfb9",fur=def.color;
 oval(0,9,13,3,"#100e1266");
 if(dead){c.translate(0,5);c.rotate(-1.48);c.scale(.7,.7);c.globalAlpha=.73;}
 if(a.hurtTicks)c.globalAlpha=.56;
 if(["wolf","fox","boar"].includes(id)){
  const boar=id==="boar";
  if(!boar){stroke(-9,0,-18,4,fur,5);stroke(-17,4,-20,3,ivory,3);}
  for(const [i,l] of [-9,-5,5,9].entries())stroke(l,1,l+(i%2?stride:-stride),9,i%2?fur:ink,3);
  oval(0,-1,12,boar?8:6,fur);oval(-1,-4,9,2,boar?"#412e29":"#433f425e");
  oval(9,-4,6,6,fur);stroke(7,-7,6,-12,fur,3);stroke(12,-7,13,-11,fur,3);
  oval(14,-2,5,2.6,boar?"#af7960":ivory);oval(18,-3,1.6,1.6,ink);oval(11,-5,1.1,1.1,"#ffcf68");
  if(boar)stroke(15,0,17,-4,ivory,1.4);
 }else{
  const bone=id==="skeleton",skin=bone?ivory:"#c68658";
  for(const sign of [-1,1]){stroke(sign*3,0,sign*4+stride*sign,9,bone?ivory:ink,3);stroke(sign*5,-8,sign*8,-1,skin,3);}
  oval(0,-5,6,9,ink);oval(0,-6,5.3,7,fur);
  if(bone)for(let i=-9;i<0;i+=3)stroke(-4,i,4,i,ink,1);
  stroke(-5,-1,5,-1,"#56361e",2);oval(0,-1,1.4,1.4,"#e2af55");
  oval(0,-15,6.6,7,fur);oval(0,-14,5,4.7,skin);
  for(const sign of [-1,1])oval(sign*2,-15,bone?1.6:.9,1.2,ink);
  stroke(-3,-11,3,-11,bone?"#554e44":ink,1.6);
  stroke(8,3,11,-14,"#7f5638",2);stroke(11,-9,12,-16,"#ced5ce",2.5);
  if(id==="raider")stroke(9,-14,15,-13,"#b6b9b6",5);
  if(id==="brigand"){oval(-7,-3,5,7,"#adb3af");oval(-7,-3,4,6,"#624b37");oval(-7,-3,2,2,ivory);}
 }
 if(!dead&&def.damage){c.fillStyle=ink;c.fillRect(-10,-26,20,2);c.fillStyle="#e46145";c.fillRect(-10,-26,20*a.hp/def.hp,2);}
 c.restore();return true;
}
