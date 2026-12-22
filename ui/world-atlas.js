import {validateAtlas,validateAtlasRegistry,atlasRoute} from "../engine/world-atlas.js?v=1.0.0";
const button=document.getElementById("mainAtlas");
if(button)button.addEventListener("click",openAtlas);
let loading=null,atlas=null,dialog=null,observer=null;
const status={campaign:"Kampania",review:"Mapa DEV / odbiór",planned:"Planowana"};
const kind={story:"Przesmyk",village:"Wieś",city:"Miasto",farm:"Gospodarstwo",crossing:"Przeprawa",ruin:"Ruiny"};
const color={campaign:"#a8552b",review:"#446c52",planned:"#9a784a"};
const $=(id)=>document.getElementById(id);
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text)a.textContent=text;return a;};
async function getAtlas(){
 const base=new URL("../maps/",import.meta.url),resp=await fetch(new URL("world.json",base));if(!resp.ok)throw Error("Brak rejestru świata");
 const world=await resp.json();if(world.atlas?.source!=="atlas-region-v1.json")throw Error("Nieobsługiwany atlas");
 const r=await fetch(new URL(world.atlas.source,base));if(!r.ok)throw Error("Nie można wczytać atlasu");const data=validateAtlas(await r.json());validateAtlasRegistry(data,world);return data;
}
async function openAtlas(){
 if(dialog?.open||loading)return;
 button.disabled=true;const original=button.textContent;button.textContent="Wczytywanie atlasu…";
 try{loading=getAtlas();atlas=await loading;build();dialog.showModal();render();}
 catch(error){const status=$("mainStatus");status.textContent="Atlas: "+error.message;}
 finally{loading=null;button.textContent=original;button.disabled=false;}
}
let selected="brzezina",origin="rocky-pass",project=null,canvas=null,mapWrap=null;
function build(){
 if(dialog){dialog.remove();observer?.disconnect();}
 dialog=el("dialog","atlas-dialog");dialog.setAttribute("aria-label","Atlas Minarolu");dialog.id="worldAtlas";
 const header=el("header","atlas-header");const heading=el("div");heading.append(el("small","atlas-era",atlas.era+" · PROJEKT REGIONALNY"),el("h2","","Minarol — "+atlas.region));const close=el("button","atlas-close","Zamknij ×");close.type="button";close.onclick=()=>dialog.close();header.append(heading,close);dialog.append(header);
 const content=el("div","atlas-content");mapWrap=el("div","atlas-mapwrap");
 canvas=el("canvas","atlas-map");canvas.setAttribute("aria-label","Projekt mapy regionalnej Minarolu: sześć lokacji i siedem traktów");mapWrap.append(canvas);const routeSummary=el("section","atlas-route-summary");routeSummary.id="atlasRoute";routeSummary.setAttribute("aria-live","polite");mapWrap.append(routeSummary);
 const legend=el("div","atlas-legend");for(const [state,label] of Object.entries(status)){const line=el("span");const dot=el("i");dot.style.background=color[state];line.append(dot,document.createTextNode(label));legend.append(line);}mapWrap.append(legend);
 const details=el("aside","atlas-details");details.append(el("p","atlas-note","Geografia robocza. Traktów i planowanych miejsc nie można jeszcze używać w kampanii."));
 const field=el("label","atlas-label","Początek trasy");const from=el("select","atlas-select");from.id="atlasOrigin";for(const l of atlas.locations){const o=el("option","",l.name);o.value=l.id;from.append(o);}from.value=origin;from.onchange=()=>{origin=from.value;render();};field.append(from);details.append(field,el("h3","","Cel trasy"));
 const list=el("div","atlas-list");list.id="atlasLocations";
 for(const l of atlas.locations){const b=el("button","atlas-location");b.type="button";b.dataset.loc=l.id;const n=el("strong","",l.name),desc=el("small","",kind[l.kind]+" · "+status[l.status]);b.append(n,desc);b.onclick=()=>{selected=l.id;render();};list.append(b);}
 const info=el("section","atlas-info");info.id="atlasInfo";info.setAttribute("aria-live","polite");details.append(list,info);content.append(mapWrap,details);dialog.append(content);document.body.append(dialog);
 canvas.addEventListener("click",event=>{if(!project)return;const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;const candidates=atlas.locations.map(l=>({l,d:Math.hypot(project.x(l.x)-x,project.y(l.y)-y)})).sort((a,b)=>a.d-b.d);if(candidates[0]?.d<=23){selected=candidates[0].l.id;render();}});
 observer=new ResizeObserver(()=>{if(dialog?.open)paint();});observer.observe(mapWrap);
 dialog.addEventListener("close",()=>{observer?.disconnect();button.focus();});
}
function render(){
 const l=atlas.locations.find(l=>l.id===selected),route=atlasRoute(atlas,origin,selected),src=atlas.locations.find(l=>l.id===origin);
 for(const b of dialog.querySelectorAll("[data-loc]"))b.setAttribute("aria-pressed",String(b.dataset.loc===selected));
 const info=$("atlasInfo"),summary=$("atlasRoute");summary.replaceChildren();info.replaceChildren(el("h3","",l.name),el("p","atlas-note",l.description));
 if(l.size)info.append(el("p","atlas-note","Proponowana mapa lokalna: "+l.size.join(" × ")+" pól."));
 if(route){const via=route.legs.map(e=>atlas.locations.find(l=>l.id===e.to).name);summary.append(el("strong","atlas-route-value",(route.meters/1000).toLocaleString("pl-PL",{maximumFractionDigits:1})+" km · "+Math.floor(route.minutes/60)+" h "+route.minutes%60+" min"),el("p","atlas-route-path",[src.name,...via].join(" → ")));}
 paint();
}
function paint(){
 const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(w<1||h<1)return;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);
 c.fillStyle="#d8c49a";c.fillRect(0,0,w,h);
 const margin=20,scale=Math.max(.5,Math.min((w-2*margin)/atlas.width,(h-2*margin)/atlas.height)),ox=(w-atlas.width*scale)/2,oy=(h-atlas.height*scale)/2;
 const x=v=>ox+v*scale,y=v=>oy+v*scale;project={x,y};
 const stroke=(pts,close=false)=>{c.beginPath();for(let i=0;i<pts.length;i++){const [a,b]=pts[i];if(i)c.lineTo(x(a),y(b));else c.moveTo(x(a),y(b));}if(close)c.closePath();};
 c.save();c.beginPath();c.rect(ox,oy,atlas.width*scale,atlas.height*scale);c.clip();
 c.fillStyle="#e1cf9f";c.fillRect(ox,oy,atlas.width*scale,atlas.height*scale);
 for(let i=0;i<700;i++){const px=(i*67%997)/997*atlas.width,py=(i*137%887)/887*atlas.height;c.fillStyle=i%2?"#72512a0b":"#fff6d420";c.fillRect(x(px),y(py),1+scale*.25,1);}
 for(const t of atlas.terrain){
  stroke(t.points,true);c.fillStyle={forests:"#9fa77c",mountains:"#b8a88a",hills:"#c8b58c"}[t.type];c.fill();c.strokeStyle="#5e664551";c.lineWidth=.8;c.stroke();c.save();c.clip();
  const spacing=t.type==="forests"?5:8;
  for(let a=1;a<atlas.width;a+=spacing)for(let b=1;b<atlas.height;b+=spacing){
   const px=x(a+(b%3)),py=y(b),s=Math.max(2,scale*.65);c.strokeStyle=t.type==="forests"?"#52684d":t.type==="mountains"?"#776650":"#907d56";c.lineWidth=.8;
   if(t.type==="forests"){c.beginPath();c.moveTo(px-s*.65,py+s*.4);c.lineTo(px,py-s);c.lineTo(px+s*.65,py+s*.4);c.lineTo(px,py+s*.16);c.closePath();c.stroke();c.beginPath();c.moveTo(px,py+s*.25);c.lineTo(px,py+s*.8);c.stroke();}
   else {c.beginPath();c.moveTo(px-s,py+s*.55);c.lineTo(px,py-s);c.lineTo(px+s,py+s*.55);c.moveTo(px,py-s);c.lineTo(px-s*.15,py+.15*s);c.stroke();}
  }c.restore();
 }
 c.lineJoin="round";c.lineCap="round";stroke(atlas.river);c.strokeStyle="#6a8f93";c.lineWidth=Math.max(3,scale*1.6);c.stroke();c.lineWidth=Math.max(1,scale*.58);c.strokeStyle="#a9c2b9";c.stroke();
 for(const e of atlas.connections){stroke(e.points);c.strokeStyle="#826c51";c.lineWidth=e.kind==="dirt"?Math.max(1.5,scale*.55):Math.max(1,scale*.3);c.setLineDash(e.kind==="trail"?[3,3]:[]);c.stroke();}
 c.setLineDash([]);
 const route=atlasRoute(atlas,origin,selected);for(const leg of route?.legs||[]){stroke(leg.connection.points);c.strokeStyle="#f8e6ac";c.lineWidth=Math.max(5,scale*1.2);c.stroke();c.strokeStyle="#a05c31";c.lineWidth=Math.max(2,scale*.55);c.stroke();}
 c.restore();c.strokeStyle="#8c784c";c.lineWidth=1;c.strokeRect(ox,oy,atlas.width*scale,atlas.height*scale);
 c.font="italic "+Math.max(11,Math.min(16,scale*2.7))+"px Georgia";c.fillStyle="#655c40";c.textAlign="center";if(scale>=3){c.fillText("Góry pogranicza",x(15),y(5));c.fillText("Puszcza",x(84),y(10));c.fillText("Dolina rzeczna",x(40),y(55));}
 for(const l of atlas.locations){
  const px=x(l.x),py=y(l.y),radius=l.kind==="city"?8:6;
  if(l.id===selected||l.id===origin){c.strokeStyle=l.id===selected?"#9c4a26":"#355c4b";c.lineWidth=2;c.beginPath();c.arc(px,py,radius+5,0,Math.PI*2);c.stroke();}
  c.fillStyle=color[l.status];c.strokeStyle="#f3e5b9";c.lineWidth=1.5;
  c.beginPath();if(l.kind==="city"){c.rect(px-radius,py-radius,radius*2,radius*2);}else if(l.kind==="ruin"||l.kind==="story"){c.moveTo(px,py-radius-1);c.lineTo(px+radius+2,py+radius);c.lineTo(px-radius-2,py+radius);c.closePath();}else c.arc(px,py,radius,0,Math.PI*2);c.fill();c.stroke();
  const fs=Math.max(10,Math.min(14,scale*2.3));c.font="bold "+fs+"px Georgia";c.fillStyle="#3d3326";c.strokeStyle="#e1cf9f";c.lineWidth=3;const left=l.id==="city"||l.id==="farm";c.textAlign=left?"right":"left";const tx=px+(left?-10:10),ty=py+(l.id==="farm"?14:-9);c.strokeText(l.name,tx,ty);c.fillText(l.name,tx,ty);
 }
 c.fillStyle="#665536";c.font="bold 12px Georgia";c.textAlign="center";c.fillText("N",ox+atlas.width*scale-15,oy+14);c.beginPath();c.moveTo(ox+atlas.width*scale-15,oy+19);c.lineTo(ox+atlas.width*scale-20,oy+31);c.lineTo(ox+atlas.width*scale-10,oy+31);c.closePath();c.fill();
 const length=5000/atlas.metersPerUnit*scale,bx=ox+8,by=oy+atlas.height*scale-12;c.strokeStyle="#665536";c.lineWidth=2;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+length,by);c.stroke();c.font="10px Georgia";c.textAlign="left";c.fillText("5 km",bx,by-4);
}
