import {chooseVariant,visualRect} from "../../engine/asset-overrides.js?v=0.3.50";
import {rasterize,portalEndpointCells} from "../../engine/mfs/core.js?v=0.3.29";
import {drawInteriorTile,drawInteriorFurniture,drawDecoration,drawSurfaceProp} from "../../engine/mfs/interior-renderer.js?v=0.3.39";
import {setupArchitecture} from "./architecture.js?v=1.1.0";
import {setupObjects} from "./objects.js?v=1.3.0";
const read=async (base,p)=>{const r=await fetch(new URL(p,base));if(!r.ok)throw Error(p);return r.json();};
export async function setupRoomPreview(base,ftl){
 const $=id=>document.getElementById(id),[data,portals]=await Promise.all([read(base,"assets/catalogs/furniture/room-previews-v1.json"),read(base,"maps/city_001_r2/portals.json")]);
 const entries=new Map(ftl.entries.map(e=>[e.sourceRef.id+"@"+e.sourceRef.version,e])),floors=new Map(),images=new Map(),overrides=new Map();
 let serial=0,activeFloor=null,selected=null,architecture=null,archRoom=null,objects=null,objectRoom=null;
 for(const room of data.rooms){const o=document.createElement("option");o.value=room.id;o.textContent=room.name;$("roomSelect").append(o);}
 const image=path=>{if(!images.has(path))images.set(path,new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=new URL(path,base);}));return images.get(path);};
 const variant=(o,style)=>{const e=entries.get(o.templateRef?.id+"@"+o.templateRef?.version);if(!e)return null;return overrides.has(o.id)?e.variants.find(v=>v.id===overrides.get(o.id))||null:chooseVariant("FTL",e,style);};
 async function render(){
  const rev=++serial,room=data.rooms.find(x=>x.id===$("roomSelect").value)||data.rooms[0],style=$("roomStyle").value,zoom=Number($("roomZoom").value);
  $("roomStatus").textContent="Wczytywanie podglądu…";
  try{
   if(!floors.has(room.id))floors.set(room.id,read(base,room.path));const f=await floors.get(room.id);
   if(architecture&&archRoom!==room.id){architecture.select(room.id,f.floorTile);archRoom=room.id;}
   const materials=architecture?await architecture.load(f.floorTile,style==="legacy"):null;
   if(objects&&objectRoom!==room.id){objects.show(f);objectRoom=room.id;}
   const decorations=objects?await objects.load(f,style):new Map();
   const sprites=await Promise.all(f.objects.map(async o=>{const v=style==="legacy"?null:variant(o,style);return v?image(v.sprite):null;}));
   if(rev!==serial)return;activeFloor=f;
   const canvas=$("roomCanvas"),c=canvas.getContext("2d");canvas.width=f.width*32;canvas.height=f.height*32;canvas.style.width=zoom+"%";canvas.style.height="auto";c.setTransform(32,0,0,32,0,0);
   const mask=rasterize(f.geometry,f.width,f.height),wall=new Set(f.walls.flatMap(w=>[...rasterize(w.geometry,f.width,f.height)])),doors=new Map();
   for(const p of portals)for(const [a,b] of [[p.a,p.b],[p.b,p.a]])if(a.sceneId===f.id)for(const lane of portalEndpointCells(a)){const {x,y}=lane.trigger;doors.set(y*f.width+x,{tile:p.type==="door"?"door":Number(b.sceneId.split(".f").pop())>f.level?"stairs-up":"stairs-down",dx:lane.arrival.x-x,dy:lane.arrival.y-y});}
   let materialTiles=0;
   for(let y=0;y<f.height;y++)for(let x=0;x<f.width;x++){const k=y*f.width+x,portal=doors.get(k),tile=portal?.tile||(!mask.has(k)?"void":wall.has(k)?"wall":f.floorTile);if(tile==="door"&&materials?.door){if(!architecture.draw(c,materials,f.floorTile,x,y,null))drawInteriorTile(c,f.floorTile,x,y,f.floorTile);}if(architecture?.draw(c,materials,tile,x,y,portal))materialTiles++;else drawInteriorTile(c,tile,x,y,f.floorTile);}
   canvas.dataset.materialTiles=String(materialTiles);
   let decorationCount=0;const paintDecoration=o=>{if(objects?.draw(c,o,decorations))decorationCount++;else if(o.mount==="surface")drawSurfaceProp(c,o);else drawDecoration(c,o);};
   for(const o of f.decorations||[])if(o.mount==="floor")paintDecoration(o);
   let count=0;
   for(const [i,o] of f.objects.entries()){const g=o.geometry,img=sprites[i],rotation=o.rotation||0,e=entries.get(o.templateRef?.id+"@"+o.templateRef?.version);
    if(!img||!e||g.type!=="rect"||(rotation%180?g.w!==e.footprint.h||g.h!==e.footprint.w:g.w!==e.footprint.w||g.h!==e.footprint.h)){drawInteriorFurniture(c,o);continue;}
    c.save();c.translate(g.x+g.w/2,g.y+g.h/2);c.rotate(rotation*Math.PI/180);const [dx,dy,w,h]=visualRect(e.footprint.w,e.footprint.h,e.visualLayout);c.drawImage(img,dx-e.footprint.w/2,dy-e.footprint.h/2,w,h);c.restore();count++;
   }
   for(const o of f.decorations||[])if(o.mount==="surface")paintDecoration(o);
   for(const o of f.decorations||[])if(o.mount==="wall")paintDecoration(o);
   if(selected){const g=selected.geometry;c.strokeStyle="#ffe19a";c.lineWidth=.07;c.strokeRect(g.x+.04,g.y+.04,g.w-.08,g.h-.08);}
   $("roomStatus").textContent=room.name+" · "+f.width+"×"+f.height+" · "+count+"/"+f.objects.length+" obiektów z FTL; pozostałe: istniejący renderer. Dekoracje: "+decorationCount+"/"+(f.decorations||[]).length+" z OTL.";
   canvas.dataset.decorations=String(decorationCount);$("otlStatus").textContent=decorationCount+"/"+(f.decorations||[]).length+" dekoracji z OTL.";
   canvas.dataset.rendered=String(count);canvas.dataset.scene=room.id;$("atlStatus").textContent=materialTiles+" kafli z ATL (podłogi, ściany, przejścia); podgląd bez zmian mapy." ;
  }catch(e){if(rev===serial)$("roomStatus").textContent="Błąd podglądu: "+e.message;}
 }
 $("roomSelect").onchange=()=>{selected=null;$("objectChoice").hidden=true;$("roomStyle").value=data.rooms.find(r=>r.id===$("roomSelect").value).style;render();};
 $("roomStyle").onchange=render;$("roomZoom").onchange=render;
 $("roomCanvas").onclick=e=>{if(!activeFloor)return;const r=e.currentTarget.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*activeFloor.width),y=Math.floor((e.clientY-r.top)/r.height*activeFloor.height);selected=activeFloor.objects.find(o=>{const g=o.geometry;return x>=g.x&&y>=g.y&&x<g.x+g.w&&y<g.y+g.h;})||null;$("objectChoice").hidden=!selected;if(selected){$("objectName").textContent=selected.name;$("objectStyle").value=overrides.get(selected.id)||"";}render();};
 $("objectStyle").onchange=()=>{if(!selected)return;const v=$("objectStyle").value;v?overrides.set(selected.id,v):overrides.delete(selected.id);render();};
 $("resetRoom").onclick=()=>{overrides.clear();objects?.reset();archRoom=null;objectRoom=null;selected=null;$("objectChoice").hidden=true;render();};
 architecture=await setupArchitecture(base,image,render);
 objects=await setupObjects(base,image,render);
 $("roomStyle").value=data.rooms[0].style;await render();
}
