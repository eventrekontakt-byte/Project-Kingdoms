// CTL 1.3 review animation rig; pure, deterministic, no game state or DOM.
import {bodyRig,selectedLayers} from "./layer-art.mjs?v=1.2.0";
const fmt=n=>String(Math.round(n*1000)/1000);
const trans=(x,y)=>"translate("+fmt(x)+" "+fmt(y)+")";
const rotate=(a,x,y)=>"rotate("+fmt(a)+" "+fmt(x)+" "+fmt(y)+")";
const scaleAt=(x,y,sx,sy)=>trans(x,y)+" scale("+fmt(sx)+" "+fmt(sy)+") "+trans(-x,-y);
const group=(s,t="")=>s?'<g'+(t?' transform="'+t+'"':'')+'>'+s+'</g>':"";
export function splitBody(source){
 const g=source.match(/<g(?:\s[^>]*)?>([\s\S]*)<\/g>/),defs=source.match(/<defs>[\s\S]*?<\/defs>/)?.[0]||"";
 if(!g)throw Error("CTL body group missing");
 const a=g[1].match(/<(?:ellipse|rect|path)\b[^>]*\/>/g)||[];
 if(a.join("")!==g[1]||a.length<20||!a[0].includes("#19191455")||!a[10].includes('url(#shirt)'))throw Error("CTL body structure changed");
 const arm=a.findIndex((v,i)=>i>10&&v.startsWith("<path")&&v.includes('fill="url(#skin)"'));
 if(arm<13||!a[arm+1]?.startsWith("<ellipse")||!a[arm+2]?.startsWith("<rect")||!a[arm+3]?.startsWith("<rect"))throw Error("CTL arm/head structure changed");
 return {defs,shadow:a[0],leftLeg:a.slice(1,4).join(""),rightLeg:a.slice(4,7).join(""),leftArm:a.slice(7,10).join(""),torso:a.slice(10,arm).join(""),rightArm:a.slice(arm,arm+3).join(""),head:a.slice(arm+3).join("")};
}
function overlayInner(svg){
 const g=svg.match(/<g(?:\s[^>]*)?>([\s\S]*)<\/g>/);
 if(!g)throw Error("CTL overlay group missing");
 return g[1]; // outer west mirror applied once after composition
}
export function framePose(clip,index,rig){
 if(!Number.isInteger(index)||index<0||index>=clip.frames)throw Error("Invalid CTL frame");
 const t=index/clip.frames*Math.PI*2,s=Math.sin(t),q=Math.cos(t),k=rig.k;
 const p={bob:0,leftLeg:0,rightLeg:0,leftArm:0,rightArm:0,head:0,lean:0,legScale:1,rest:false};
 switch(clip.id){
 case "idle":p.bob=-.32*k*(1-q);p.head=1.5*s;break;
 case "walk":p.bob=-.75*k*Math.abs(s);p.leftLeg=(rig.side?27:9)*s;p.rightLeg=-p.leftLeg;p.leftArm=-p.leftLeg*.65;p.rightArm=-p.leftArm;p.head=1.5*s;break;
 case "run":p.bob=-1.2*k*Math.abs(s);p.leftLeg=(rig.side?41:15)*s;p.rightLeg=-p.leftLeg;p.leftArm=-p.leftLeg*.85;p.rightArm=-p.leftArm;p.lean=rig.side?-6:0;p.head=2*s;break;
 case "work":p.rightArm=[0,-32,-65,-18,18,0][index];p.leftArm=[0,5,12,8,-5,0][index];p.bob=[0,-.5,-.9,.45,.6,0][index]*k;p.head=[0,-3,-5,4,3,0][index];break;
 case "combat":p.rightArm=[0,40,65,-80,-30,0][index];p.leftArm=[0,-8,-15,12,5,0][index];p.lean=[0,4,7,-8,-4,0][index];p.bob=[0,-.3,-.6,.4,.3,0][index]*k;break;
 case "sit":p.legScale=.45;p.bob=(rig.f-rig.hip)*(1-p.legScale);p.leftLeg=rig.side?-26:-9;p.rightLeg=rig.side?-36:9;p.leftArm=-8;p.rightArm=8;break;
 case "sleep":p.rest=true;p.bob=.22*k*(1-q);break;
 case "rise":{const a=index/(clip.frames-1),up=Math.min(1,a*2),stand=Math.max(0,a*2-1),bend=up*(1-stand);p.rest=true;p.restAngle=90*(1-up);p.legScale=1-.55*bend;p.bob=(rig.f-rig.hip)*(1-p.legScale);p.leftLeg=(rig.side?-26:-9)*bend;p.rightLeg=(rig.side?-36:9)*bend;p.leftArm=-8*bend;p.rightArm=8*bend;p.lean=-5*bend;break;}
 default:throw Error("Unknown CTL clip "+clip.id);
 }
 return p;
}
// Replace only the skin gradient, preserving race geometry and original shading for legacy saves.
export function skinGradient(defs,color){
 if(typeof color!=="string"||!/^#[0-9a-f]{6}$/i.test(color))return defs;
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),shade=(target,t)=>"#"+rgb.map(v=>Math.round(v+(target-v)*t).toString(16).padStart(2,"0")).join("");
 const colors=[shade(255,.24),color,shade(0,.35)];
 return defs.replace(/<linearGradient\b[^>]*\bid="skin"[^>]*>[\s\S]*?<\/linearGradient>/,g=>{let i=0;return g.replace(/stop-color="#[0-9a-f]{6}"/gi,m=>i<3?'stop-color="'+colors[i++]+'"':m);});
}
export function renderAnimationFrame(lib,body,direction,source,selection,paletteId,clipId,index,parts=null,held=null){
 const clip=lib.animationCatalog.clips.find(x=>x.id===clipId);if(!clip)throw Error("Unknown animation");
 const r=bodyRig(body,direction),{S,c,f,k,hip,shoulder,neck,torsoW,waist,armW,side,flip}=r,p=framePose(clip,index,r),b=parts||splitBody(source);
 if(clip.id==="combat"&&held){const shape=held.main;if(["shortbow","longbow","crossbow"].includes(shape)){p.rightArm=[-35,-45,-55,-55,-35,-15][index];p.leftArm=[-12,-24,-48,-48,-20,0][index];p.lean=[0,2,4,0,-2,0][index];}else if(["spear","dagger"].includes(shape)){p.rightArm=[0,25,40,-45,-15,0][index];p.leftArm=[0,-5,-10,8,2,0][index];p.lean=[0,4,8,-10,-4,0][index];}else if(["greatsword","greataxe","warhammer","halberd"].includes(shape)){p.rightArm=[0,55,90,-95,-40,0][index];p.leftArm=[0,30,55,-55,-20,0][index];}}
 const leftHip=c-(side?torsoW*.27*.20:waist*.28),rightHip=c+(side?torsoW*.27*.20:waist*.28);
 const leftShoulder=side?c-2.1*k:c-(torsoW/2-armW*.25),rightShoulder=side?c+2.6*k:c+(torsoW/2-armW*.25);
 const upper=trans(0,p.bob)+" "+rotate(p.lean,c,hip),head=upper+" "+rotate(p.head,c,neck);
 const armL=upper+" "+rotate(p.leftArm,leftShoulder,shoulder+k),armR=upper+" "+rotate(p.rightArm,rightShoulder,shoulder+k);
 function leg(x,angle){
  // Feet rise with the upper body during gait; sit shortens the leg span before offset.
  const dy=clip.id==="sit"||clip.id==="rise"?p.bob: p.bob*.55;
  return trans(0,dy)+" "+rotate(angle,x,hip)+" "+scaleAt(x,hip,1,p.legScale);
 }
 const layers=Object.fromEntries(selectedLayers(lib,body,direction,selection,paletteId).map(l=>[l.layer,overlayInner(l.svg)]));
 let figure=group(b.leftLeg,leg(leftHip,p.leftLeg))+group(b.rightLeg,leg(rightHip,p.rightLeg))+group(b.leftArm,armL)+group(b.torso,upper)+group(layers.clothing,upper)+group(layers.armor,upper)+group(b.rightArm,armR)+group(b.head,head)+group(layers.hair,head)+group(layers.beard,head)+group(layers.headgear,head)+group(layers.accessories,upper);
 if(!p.rest){
  if(held===null)figure+=group(layers.heldEquipment,armR);
  else{
   const hand=(shape,left)=>{
    if(!shape)return "";
    if(shape==="shortbow"||shape==="longbow"){const x=r.handX,y=r.handY,a=(shape==="longbow"?11:9)*k,b=(shape==="longbow"?23:14)*k;return '<g data-ctl-hand="main" data-ctl-item="'+shape+'">'+group('<path d="M '+(x-a)+' '+(y-b)+' Q '+(x+a)+' '+y+' '+(x-a)+' '+(y+b)+'" stroke="#9a7145" stroke-width="'+(2.2*k)+'" stroke-linecap="round" fill="none"/><path d="M '+(x-a)+' '+(y-b)+' L '+(x-a)+' '+(y+b)+'" stroke="#dbcfaa" stroke-width="'+(.7*k)+'" fill="none"/>',armR)+'</g>';}
    if(shape==="crossbow"){const x=r.handX,y=r.handY;return '<g data-ctl-hand="main" data-ctl-item="crossbow">'+group('<path d="M '+x+' '+(y+8*k)+' V '+(y-16*k)+'" stroke="#745139" stroke-width="'+(3*k)+'" stroke-linecap="round"/><path d="M '+(x-12*k)+' '+(y-8*k)+' Q '+x+' '+(y-24*k)+' '+(x+12*k)+' '+(y-8*k)+'" fill="none" stroke="#a9b5b6" stroke-width="'+(2*k)+'"/><path d="M '+(x-12*k)+' '+(y-8*k)+' H '+(x+12*k)+'" stroke="#ded0ac" stroke-width="'+(.7*k)+'"/>',armR)+'</g>';}
    if(shape==="spear"||shape==="halberd"){
     const x=r.handX,y=r.handY,halberd=shape==="halberd",top=y-(halberd?27:30)*k;
     const shaft='<path d="M '+x+' '+(y+14*k)+' L '+x+' '+top+'" stroke="#745139" stroke-width="'+(2*k)+'" stroke-linecap="round"/>';
     const point='<path d="M '+x+' '+(top-9*k)+' L '+(x+2.7*k)+' '+(top-2*k)+' L '+x+' '+(top+3*k)+' L '+(x-2.7*k)+' '+(top-2*k)+' Z" fill="#b9c3c4" stroke="#424c50" stroke-width="'+(.8*k)+'"/>';
     const blade=halberd?'<path d="M '+x+' '+top+' L '+(x+9*k)+' '+(top-2*k)+' Q '+(x+13*k)+' '+(top+5*k)+' '+(x+9*k)+' '+(top+11*k)+' L '+x+' '+(top+5*k)+' Z M '+x+' '+(top+1*k)+' L '+(x-7*k)+' '+(top+3*k)+' L '+x+' '+(top+5*k)+' Z" fill="#9ea9aa" stroke="#424c50" stroke-width="'+(.8*k)+'"/>':'';
     return '<g data-ctl-hand="main" data-ctl-item="'+shape+'">'+group(shaft+point+blade,armR)+'</g>';
    }
    if(["dagger","axe","greataxe"].includes(shape)){
     const x=r.handX,y=r.handY,big=shape==="greataxe",top=y-(big?24:15)*k;
     const shaft='<path d="M '+x+' '+(y+5*k)+' L '+x+' '+top+'" stroke="#745139" stroke-width="'+(2.4*k)+'" stroke-linecap="round"/>';
     const blade=shape==="dagger"?'<path d="M '+(x-2.6*k)+' '+(y-2*k)+' L '+x+' '+top+' L '+(x+2.6*k)+' '+(y-2*k)+' Z" fill="#b9c3c4" stroke="#424c50" stroke-width="'+(.8*k)+'"/><path d="M '+(x-5*k)+' '+(y-2*k)+' h '+(10*k)+'" stroke="#997b43" stroke-width="'+(1.6*k)+'"/>':'<path d="M '+x+' '+top+' Q '+(x+7*k)+' '+(top-5*k)+' '+(x+(big?12:9)*k)+' '+(top-3*k)+' Q '+(x+(big?14:11)*k)+' '+(top+4*k)+' '+(x+(big?10:7)*k)+' '+(top+9*k)+' L '+x+' '+(top+3*k)+' Z" fill="#a5afb0" stroke="#424c50" stroke-width="'+k+'"/>';
     return '<g data-ctl-hand="main" data-ctl-item="'+shape+'">'+group(shaft+blade,armR)+'</g>';
    }
    if(shape==="pickaxe"){
     const x=r.handX,y=r.handY,top=y-19*k;
     const shaft='<path d="M '+x+' '+(y+8*k)+' V '+top+'" stroke="#745139" stroke-width="'+(2.4*k)+'" stroke-linecap="round"/>';
     const head='<path d="M '+(x-12*k)+' '+(top+6*k)+' Q '+(x-10*k)+' '+(top-5*k)+' '+x+' '+(top-5*k)+' Q '+(x+10*k)+' '+(top-5*k)+' '+(x+12*k)+' '+(top+6*k)+' L '+(x+5*k)+' '+top+' Q '+x+' '+(top-1*k)+' '+(x-5*k)+' '+top+' Z" fill="#a5afb0" stroke="#424c50" stroke-width="'+(.8*k)+'"/>';
     return '<g data-ctl-hand="main" data-ctl-item="pickaxe">'+group(shaft+head,armR)+'</g>';
    }
    if(shape==="mace"||shape==="warhammer"){
     const x=r.handX,y=r.handY,hammer=shape==="warhammer",length=(hammer?23:15)*k,top=y-length;
     const shaft='<path d="M '+x+' '+(y+5*k)+' L '+x+' '+top+'" stroke="#745139" stroke-width="'+(2.5*k)+'" stroke-linecap="round"/>';
     const head=hammer?'<path d="M '+(x-8*k)+' '+(top-4*k)+' h '+(16*k)+' v '+(8*k)+' h '+(-16*k)+' Z" fill="#929d9e" stroke="#424c50" stroke-width="'+k+'"/><path d="M '+(x-7*k)+' '+(top-3*k)+' h '+(14*k)+'" stroke="#c7cfd0" stroke-width="'+k+'"/>':'<circle cx="'+x+'" cy="'+top+'" r="'+(5*k)+'" fill="#929d9e" stroke="#424c50" stroke-width="'+k+'"/><path d="M '+(x-4*k)+' '+top+' h '+(8*k)+' M '+x+' '+(top-4*k)+' v '+(8*k)+'" stroke="#d0d5d4" stroke-width="'+k+'"/>';
     return '<g data-ctl-hand="main" data-ctl-item="'+shape+'">'+group(shaft+head,armR)+'</g>';
    }
    const id=shape==="greatsword"?"sword":shape;
    const layer=selectedLayers(lib,body,direction,{heldEquipment:id},paletteId).find(l=>l.layer==="heldEquipment");
    if(!layer)return "";
    let art=overlayInner(layer.svg);
    if(shape==="greatsword")art=group(art,scaleAt(r.handX,r.handY,1.12,1.22));
    if(left)art=group(art,trans(2*c,0)+" scale(-1 1)");
    return '<g data-ctl-hand="'+(left?"off":"main")+'" data-ctl-item="'+shape+'">'+group(art,left?armL:armR)+'</g>';
   };
   figure+=hand(held.off,true)+hand(held.main,false);
  }
 }
 let shadow=b.shadow;
 if(clip.id==="rise"){const centerY=(r.H-r.ry+f)/2,weight=p.restAngle/90;figure=group(figure,trans(c,centerY+(S/2-centerY)*weight)+" rotate("+fmt(p.restAngle)+") "+trans(-c,-centerY));if(weight>.5)shadow='<ellipse cx="'+c+'" cy="'+fmt(S/2+3*k)+'" rx="'+fmt(S*.43)+'" ry="'+fmt(torsoW*.55)+'" fill="#19191455"/>';}
 else if(p.rest){const centerY=(r.H-r.ry+f)/2;figure=group(figure,trans(c, S/2)+" rotate(90) "+trans(-c,-centerY));shadow='<ellipse cx="'+c+'" cy="'+fmt(S/2+3*k)+'" rx="'+fmt(S*.43)+'" ry="'+fmt(torsoW*.55)+'" fill="#19191455"/>';}
 const mirror=flip?trans(S,0)+" scale(-1 1)":"";
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">'+skinGradient(b.defs,selection?.skinColor)+group(shadow+figure,mirror)+'</svg>';
}
