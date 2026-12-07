// Review-only architecture. No modification of MFS tiles, portals or collision.
export async function setupArchitecture(base,image,render){
 const $=id=>document.getElementById(id),r=await fetch(new URL("assets/catalogs/architecture/ATL_1.0.json",base));if(!r.ok)throw Error("ATL unavailable");
 const lib=await r.json(),byId=new Map(lib.entries.map(e=>[e.id,e]));
 const controls={floor:"atlFloor",wall:"atlWall",door:"atlDoor",stairs:"atlStairs"};
 const option=(id,name)=>{const o=document.createElement("option");o.value=id;o.textContent=name;return o;};
 function select(room,floor){
  for(const [category,id] of Object.entries(controls)){const s=$(id);s.replaceChildren(option("legacy","Dotychczasowy renderer"));if(category==="floor")s.append(option("auto","Zgodnie z materiałem mapy"));for(const e of lib.entries.filter(e=>e.category===category&&(category!=="floor"||e.logicalTile===floor)))s.append(option(e.id,e.name));s.value=lib.roomPresets[room]?.[category]||"legacy";}
 }
 function values(){return Object.fromEntries(Object.entries(controls).map(([k,id])=>[k,$(id).value]));}
 for(const id of Object.values(controls))$(id).onchange=render;
 const gallery=$("atlGallery");
 for(const e of lib.entries){const a=document.createElement("article"),h=document.createElement("h2");h.textContent=e.name;a.append(h);const small=document.createElement("small");small.textContent=e.id;a.append(small);
  for(const v of e.variants){const f=document.createElement("figure"),img=new Image(),label=document.createElement("figcaption");img.src=new URL(v.sprite,base);img.alt=e.name+" "+v.id;img.loading="lazy";label.textContent=v.id;f.append(img,label);a.append(f);}gallery.append(a);}
 async function load(floor,legacy){
  const v=values();if(legacy)return null;
  const ids={floor:v.floor==="auto"?lib.defaultsByTile[floor]:v.floor,wall:v.wall,door:v.door,stairs:v.stairs},loaded={};
  await Promise.all(Object.entries(ids).map(async ([category,id])=>{const e=byId.get(id);if(!e||(category==="floor"&&e.logicalTile!==floor))return;loaded[category]={e,images:new Map(await Promise.all(e.variants.map(async v=>[v.id,await image(v.sprite)])))};}));
  return loaded;
 }
 function draw(c,loaded,t,x,y,portal){
  if(!loaded)return false;const key=t==="wall"?"wall":t==="door"?"door":t.startsWith("stairs-")?"stairs":["wood","stone","marble"].includes(t)?"floor":null,a=loaded[key];if(!a)return false;
  const id=key==="door"?"open":key==="stairs"?t.slice(7):"v"+(1+((x*37+y*19+x*y*7)>>>0)%3),img=a.images.get(id);if(!img)return false;
  c.save();
  if(key==="door"&&portal){c.translate(x+.5,y+.5);if(portal.dx)c.rotate(Math.PI/2);c.drawImage(img,-.5,-.5,1,1);}
  else c.drawImage(img,x,y,1,1);
  c.restore();return true;
 }
 return {select,load,draw,values};
}
