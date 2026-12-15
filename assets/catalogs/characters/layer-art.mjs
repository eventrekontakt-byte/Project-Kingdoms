// CTL 1.2: standalone vector layer library. All coordinates match ASSET-006 body rig.
// No game state, DOM, network or inventory dependencies.
const profiles={human:[28,15,5,8,9],dwarf:[23,18,5.6,5,8],elf:[29,13,4.7,10,10],goblin:[21,12,5.1,5,8],orc:[29,20,5.7,8,10],troll:[55,31,8.7,15,24],ogre:[55,42,10.1,14,19]};
const factors={slender:.84,balanced:1,broad:1.13},fmt=n=>Math.round(n*100)/100;
export function bodyRig(body,dir){
 const p=profiles[body.raceId],factor=factors[body.build],S=body.canvas.w;if(!p||!factor||![32,64].includes(S)||!["south","west","east","north"].includes(dir))throw Error("Unsupported CTL rig");
 const [height,shoulders,head,legs,arms]=p,c=S/2,f=S-3,k=S===64?1.65:1,side=dir==="east"||dir==="west",back=dir==="north",H=f-height+head+1,neck=H+head*.74,shoulder=neck+1.4*k,hip=f-legs-1.6*k,torsoW=shoulders*factor*(side?.60:1),waist=torsoW*.65,armW=(body.raceId==="ogre"?5.2:body.raceId==="troll"?4:body.raceId==="orc"?3.4:2.5)*factor;
 const handX=side?c+3.1*k:c+torsoW/2+armW*.03,handY=Math.min(f-4*k,shoulder+1*k+arms)-k;
 return {S,c,f,k,side,back,flip:dir==="west",H,neck,shoulder,hip,torsoW,waist,armW,headX:c+(side?1.1*k:0),rx:head*(side?.86:1),ry:head*.91,head,handX,handY};
}
const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
export function renderLayer(body,direction,option,palette={}){
 if(!option||!option.id)return "";const r=bodyRig(body,direction),{S,c,f,k,side,back,flip,H,neck,shoulder,hip,torsoW,waist,armW,headX,rx,ry,head,handX,handY}=r;
 const shape=option.shapeId||option.id;
 const chosen=option.managedColor||palette[option.layer]||option.color;if(!/^#[0-9a-f]{6}$/i.test(chosen))throw Error("Invalid CTL color");
 const color=chosen,dark="#3d332b",gold="#c8aa70",steel="#a6b0aa",leather="#76583c";
 const R=(x,y,w,h,fill,stroke="none",sw=.7*k,rx=0)=>w>0&&h>0?'<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" rx="'+fmt(rx)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+fmt(sw)+'"/>':"";
 const E=(x,y,rx,ry,fill,stroke="none",sw=.7*k)=>'<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+fmt(sw)+'"/>';
 const P=(pts,fill,stroke=dark,sw=.75*k)=>'<path d="'+pts.map(([x,y],i)=>(i?"L":"M")+fmt(x)+" "+fmt(y)).join("")+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+fmt(sw)+'" stroke-linejoin="round"/>';
 const L=(pts,stroke=dark,sw=.7*k)=>'<path d="'+pts.map(([x,y],i)=>(i?"L":"M")+fmt(x)+" "+fmt(y)).join("")+'" fill="none" stroke="'+stroke+'" stroke-width="'+fmt(sw)+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const left=c-torsoW/2,right=c+torsoW/2,hem=Math.min(f-2*k,hip+3*k),torso=(fill,bottom=hip)=>P([[left-.3*k,shoulder-.5*k],[c-head*.5,neck-.3*k],[c+head*.5,neck-.3*k],[right+.3*k,shoulder-.5*k],[c+waist*.54,bottom],[c-waist*.54,bottom]],fill);
 const shoulderPads=()=>E(left+.6*k,shoulder+.9*k,armW*.66,1.8*k,color,dark)+E(right-.6*k,shoulder+.9*k,armW*.66,1.8*k,color,dark);
 const belt=()=>R(c-waist*.56,hip-1.4*k,waist*1.12,1.9*k,leather,dark,.55*k,.4*k)+(!back&&!side?R(c-k,hip-1.6*k,2*k,2*k,gold,dark,.5*k,.25*k):"");
 const seam=()=>L([[c-head*.40,neck],[c,neck+2*k],[c+head*.40,neck]],gold,.75*k)+L([[left+1*k,shoulder+1*k],[c-waist*.36,hip-1.5*k]],"#e6d9bb66",.7*k);
 const boot=Math.min(f-1*k,hip+4*k);
 let a="";
 switch(option.layer+":"+shape){
 case "clothing:tunic":a=torso(color)+seam()+belt();break;
 case "clothing:artisan":a=torso(color)+P([[c-waist*.35,neck+2*k],[c+waist*.35,neck+2*k],[c+waist*.58,hem],[c-waist*.58,hem]],"#a77d50",dark)+L([[c-waist*.3,neck+2*k],[c-waist*.45,hem-1*k]],gold,.55*k)+R(c-waist*.32,hip-.8*k,waist*.64,2*k,leather,dark,.5*k,.3*k);break;
 case "clothing:merchant":a=torso(color,hem)+P([[c,neck],[c+waist*.28,shoulder],[c+waist*.13,hem],[c-waist*.08,hem]],"#d2b88a",dark,.5*k)+seam()+belt();break;
 case "clothing:robe":a=P([[left,shoulder],[c-head*.5,neck],[c+head*.5,neck],[right,shoulder],[c+torsoW*.46,f-2*k],[c-torsoW*.46,f-2*k]],color)+L([[c,neck+2*k],[c,f-3*k]],gold,.9*k)+L([[c-torsoW*.40,f-3*k],[c+torsoW*.40,f-3*k]],gold,.8*k)+belt();break;
 case "clothing:noble":a=torso(color,hem)+seam()+L([[left,shoulder],[c-waist*.5,hem],[c+waist*.5,hem],[right,shoulder]],gold,1.1*k)+(!back?E(c,shoulder+2*k,k,k,gold,dark,.5*k):"")+belt();break;
 case "clothing:traveler":a=torso(color)+P([[left,shoulder],[c,neck],[right,shoulder],[c,Math.min(hip,shoulder+4*k)]],"#777b56")+L([[left,shoulder],[c,neck],[right,shoulder]],"#c5bc8b",.8*k)+belt();break;
 case "armor:leather":a=torso(color)+shoulderPads()+L([[left+1*k,shoulder+1*k],[c+waist*.4,hip-1*k]],gold,.9*k)+L([[right-1*k,shoulder+1*k],[c-waist*.4,hip-1*k]],gold,.9*k)+belt();break;
 case "armor:mail":a=torso(color)+shoulderPads();for(let y=shoulder+1*k;y<hip-.8*k;y+=1.6*k){const width=torsoW/2-(torsoW-waist)/2*((y-shoulder)/Math.max(1,hip-shoulder));for(let x=c-width+1*k;x<c+width-1*k;x+=2*k)a+=E(x,y,.75*k,.55*k,"none","#515b57",.45*k);}a+=belt();break;
 case "armor:plate":a=torso(color)+shoulderPads()+P([[left+1*k,shoulder+1*k],[c,neck+1*k],[right-1*k,shoulder+1*k],[c+waist*.43,hip-1*k],[c-waist*.43,hip-1*k]],"#a9b5b2","#59615e",.6*k)+L([[c,neck+2*k],[c,hip-1.5*k]],"#e7e8d7",.9*k)+L([[c-waist*.4,hip-2*k],[c+waist*.4,hip-2*k]],"#58635f",.9*k)+belt();break;
 case "hair:short":case "hair:long":case "hair:braided":{
 const y=Math.max(.6*k,H-ry-.2*k),edge=H+(back?ry*.85:side?ry*.12:-ry*.25);
 a=P([[headX-rx*.98,H],[headX-rx*.86,y+1*k],[headX-rx*.35,y],[headX+rx*.48,y],[headX+rx*.92,y+1.4*k],[headX+rx,edge],[headX+rx*.47,H-ry*.25],[headX-rx*.33,H-ry*.2]],color);
 if(back)a+=E(headX,H+.3*k,rx*.93,ry*.83,color,dark,.55*k);
 if(shape==="long"||shape==="braided"){const end=Math.min(hip-.5*k,neck+4*k);a+=P([[headX-rx*.96,H-ry*.1],[headX-rx*.48,H],[headX-rx*.55,end],[headX-rx*1.08,end-1*k]],color);if(!side)a+=P([[headX+rx*.96,H-ry*.1],[headX+rx*.48,H],[headX+rx*.55,end],[headX+rx*1.08,end-1*k]],color);if(shape==="braided"){for(let j=0;j<4;j++)a+=E(headX-rx*.73,H+ry*.2+j*k,.7*k,.8*k,color,gold,.4*k);}}
 a+=L([[headX-rx*.55,y+1.4*k],[headX,y+.6*k],[headX+rx*.55,y+1.4*k]],"#e3bd7b55",.65*k);break;}
 case "beard:stubble":case "beard:goatee":case "beard:short":case "beard:full":case "beard:long":case "beard:braided":case "beard:moustache":{
 if(back)break;const x=headX,y=H+ry*.55,tip=Math.min(f-4*k,hip-.4*k,H+ry+(shape==="long"||shape==="braided"?7:shape==="full"?3:1)*k);
 if(shape==="moustache"){a=P([[x-rx*.63,y],[x-rx*.14,y-.7*k],[x,y],[x+rx*.14,y-.7*k],[x+rx*.63,y],[x+rx*.5,y+1*k],[x,y+.45*k],[x-rx*.5,y+1*k]],color,dark,.35*k);}
 else if(shape==="stubble"){a=P([[x-rx*.77,H+ry*.22],[x-rx*.55,y],[x,y+ry*.32],[x+rx*.55,y],[x+rx*.77,H+ry*.22],[x+rx*.58,H+ry*.9],[x,H+ry*1.03],[x-rx*.58,H+ry*.9]],color,"none");}
 else if(shape==="goatee"){a=P([[x-rx*.26,y],[x+rx*.26,y],[x+rx*.35,H+ry*.9],[x,tip],[x-rx*.35,H+ry*.9]],color,dark,.45*k);}
 else {const wide=shape==="short"?.62:.83;a=P([[x-rx*wide,H+ry*.24],[x-rx*.26,y],[x+rx*.26,y],[x+rx*wide,H+ry*.24],[x+rx*wide*.75,H+ry*.96],[x+rx*.33,tip-k*.35],[x,tip],[x-rx*.33,tip-k*.35],[x-rx*wide*.75,H+ry*.96]],color,dark,.55*k);if(shape==="braided"){for(let j=0;j<4;j++){const yy=H+ry*.9+(tip-H-ry*.9)*j/4;a+=E(x,yy,.85*k,.85*k,color,gold,.3*k);}}else if(shape!=="short")a+=L([[x,H+ry*.85],[x,tip-.6*k]],"#ddbd8055",.55*k);}
 break;}
 case "hair:beard":if(!back){a=P([[headX-rx*.72,H+ry*.25],[headX-rx*.25,H+ry*.48],[headX+rx*.25,H+ry*.48],[headX+rx*.72,H+ry*.25],[headX+rx*.45,Math.min(shoulder+1*k,H+ry+2*k)],[headX,Math.min(hip-1*k,H+ry+3*k)],[headX-rx*.45,Math.min(shoulder+1*k,H+ry+2*k)]],color);a+=L([[headX,H+ry*.8],[headX,Math.min(shoulder+1*k,H+ry+1*k)]],"#ddbd8055",.65*k);}break;
 case "headgear:hood":a=P([[headX-rx*1.12,H+ry*.7],[headX-rx*1.12,H-ry*.3],[headX-rx*.6,Math.max(.5*k,H-ry-1*k)],[headX+rx*.6,Math.max(.5*k,H-ry-1*k)],[headX+rx*1.12,H-ry*.3],[headX+rx*1.12,H+ry*.7],[headX+rx*.72,H+ry*.3],[headX+rx*.72,H-ry*.4],[headX-rx*.72,H-ry*.4],[headX-rx*.72,H+ry*.3]],color);if(back)a+=E(headX,H,rx,ry,color,dark,.7*k);break;
 case "headgear:cap":a=E(headX,Math.max(ry*.65+k,H-ry*.45),rx*1.02,ry*.62,color,dark)+R(headX-rx*1.06,H-ry*.25,rx*2.12,1.5*k,leather,dark,.5*k,.4*k);break;
 case "headgear:helmet":a=P([[headX-rx*1.04,H+.15*k],[headX-rx*.83,Math.max(.6*k,H-ry-.5*k)],[headX,Math.max(.5*k,H-ry-1*k)],[headX+rx*.83,Math.max(.6*k,H-ry-.5*k)],[headX+rx*1.04,H+.15*k],[headX+rx*.85,H+ry*.5],[headX+rx*.45,H+ry*.5],[headX+rx*.4,H-ry*.12],[headX-rx*.4,H-ry*.12],[headX-rx*.45,H+ry*.5],[headX-rx*.85,H+ry*.5]],color);if(back)a+=E(headX,H,rx*.92,ry*.92,color,dark);a+=L([[headX,Math.max(.8*k,H-ry)],[headX,H-ry*.18]],"#e8e7d8",.8*k);break;
 case "headgear:crown":{const y=Math.max(.5*k,H-ry-.5*k),b=H-ry*.2;a=P([[headX-rx,y],[headX-rx*.54,b-1*k],[headX-rx*.35,y],[headX,b-1*k],[headX+rx*.35,y],[headX+rx*.54,b-1*k],[headX+rx,y],[headX+rx*.88,b+1*k],[headX-rx*.88,b+1*k]],color);a+=E(headX,b,.8*k,.8*k,"#a34d54",dark,.4*k);break;}
 case "accessories:belt_pouch":a=belt()+R(c+waist*.18,hip-1*k,3.8*k,4*k,color,dark,.65*k,1*k)+L([[c+waist*.25,hip],[c+waist*.25+2*k,hip]],gold,.8*k);break;
 case "accessories:brooch":a=E(c+(side?1.3*k:torsoW*.25),shoulder+1.5*k,1.5*k,1.5*k,color,dark)+E(c+(side?1.3*k:torsoW*.25),shoulder+1.5*k,.55*k,.55*k,"#7da7a0");break;
 case "accessories:satchel":a=L([[left+.8*k,shoulder],[c+waist*.45,hip]],color,1.7*k)+R(c+waist*.14,hip-1*k,4.8*k,4.6*k,color,dark,.7*k,1*k)+L([[c+waist*.14+.7*k,hip+.2*k],[c+waist*.14+4*k,hip+.2*k]],gold,.7*k);break;
 case "heldEquipment:sword":case "heldEquipment:staff":case "heldEquipment:hammer":case "heldEquipment:shield":case "heldEquipment:lantern":case "heldEquipment:book":{
 const x=Math.min(S-3*k,Math.max(3*k,handX)),y=handY,top=Math.max(1*k,y-(shape==="staff"?18:11)*k),bottom=Math.min(S-1*k,y+4*k);
 if(shape==="sword")a=P([[x-1*k,top+2*k],[x,top],[x+1*k,top+2*k],[x+1*k,y-2*k],[x-1*k,y-2*k]],color,dark)+L([[x-2.2*k,y-2*k],[x+2.2*k,y-2*k]],gold,1.5*k)+L([[x,y-1*k],[x,bottom]],leather,1.8*k);
 else if(shape==="staff")a=L([[x,bottom],[x,top]],color,1.8*k)+E(x,top,1.5*k,1.5*k,gold,dark);
 else if(shape==="hammer")a=L([[x,y+2*k],[x,y-7*k]],leather,1.9*k)+R(x-3*k,y-9*k,5.5*k,3*k,color,dark,.8*k,.5*k);
 else if(shape==="shield") {const sx=Math.min(S-4.3*k,x),sy=Math.min(f-4*k,y);a=P([[sx-4*k,sy-5*k],[sx+4*k,sy-5*k],[sx+4*k,sy+1*k],[sx,sy+5*k],[sx-4*k,sy+1*k]],color,steel,1*k)+E(sx,sy,1.5*k,1.5*k,gold,dark);}
 else if(shape==="lantern")a=R(x-2.5*k,y-1*k,5*k,6*k,dark,gold,.6*k,.6*k)+R(x-1.5*k,y,3*k,3.5*k,"#edbc63")+L([[x-1.5*k,y-1*k],[x,y-3*k],[x+1.5*k,y-1*k]],gold,.8*k);
 else a=R(x-3*k,y-3*k,5.5*k,7*k,color,dark,.7*k,.6*k)+R(x-2.3*k,y+2*k,4*k,1*k,"#e4d4ae")+L([[x-1.5*k,y-2*k],[x-1.5*k,y+1*k]],gold,.6*k);break;}
 default:throw Error("Unknown CTL layer "+option.layer+":"+option.id);
 }
 const fit=option.fit;if(fit){
  const px=option.layer==="hair"||option.layer==="headgear"?headX:option.layer==="heldEquipment"?handX:c;
  const py=option.layer==="hair"||option.layer==="headgear"?H:option.layer==="heldEquipment"?handY:hip;
  const factor=S/32;
  a='<g transform="translate('+fmt(fit.x*factor)+' '+fmt(fit.y*factor)+') translate('+fmt(px)+' '+fmt(py)+') scale('+fmt(fit.scale)+') translate('+fmt(-px)+' '+fmt(-py)+')">'+a+'</g>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'"><title>'+escape(option.name+" · "+body.raceId+" · "+direction)+'</title><g'+(flip?' transform="translate('+S+' 0) scale(-1 1)"':'')+'>'+a+'</g></svg>';
}
export function selectedLayers(lib,body,direction,selection,paletteId="default"){
 const catalog=lib.overlayCatalog,palette={...(catalog.palettes.find(p=>p.id===paletteId)?.colors||{})};
 const valid=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);if(valid(selection.hairColor))palette.hair=selection.hairColor;if(valid(selection.beardColor))palette.beard=selection.beardColor;else palette.beard=palette.hair||"#674b39";
 return catalog.layers.flatMap(layer=>{let option=catalog.options.find(x=>x.layer===layer&&x.id===selection[layer]);if(option&&((layer==="hair"&&valid(selection.hairColor))||(layer==="beard"&&valid(selection.beardColor))))option={...option,managedColor:null};return option?[{layer,id:option.id,svg:renderLayer(body,direction,option,palette)}]:[];});
}
