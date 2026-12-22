// Vector areas are independent of the illustrated plates and local playable maps.
// Coordinates use the original raster pixels; no labels or point markers are added.
const validId=s=>typeof s==="string"&&/^[a-z0-9-]+$/.test(s);
const nonempty=s=>typeof s==="string"&&s.trim().length>0;
const areaOf=ring=>ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2;
export function validateWorldAreas(data){
 const error=message=>{throw Error("Kontury atlasu: "+message);};
 if(!data||data.schemaVersion!==1||data.width!==1536||data.height!==1152||!Number.isInteger(data.revision))error("nagłówek");
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=data.width&&p[1]>=0&&p[1]<=data.height;
 for(const layer of ["geographic","political"]){
  const areas=data.layers?.[layer],ids=new Set();if(!Array.isArray(areas)||!areas.length)error("brak warstwy "+layer);
  for(const a of areas){
   if(!validId(a.id)||ids.has(a.id)||!nonempty(a.name)||!nonempty(a.kind)||!nonempty(a.description)||!point(a.anchor))error("obszar "+a.id);
   if(!Array.isArray(a.rings)||!a.rings.length||a.rings.some(r=>!Array.isArray(r)||r.length<3||!r.every(point)||Math.abs(areaOf(r))<1))error("kontur "+a.id);
   if(a.facts&&(!Object.entries(a.facts).length||Object.entries(a.facts).some(([k,v])=>!nonempty(k)||!nonempty(v))))error("informacje "+a.id);
   if(a.labelHit&&(!Array.isArray(a.labelHit)||a.labelHit.length!==4||!point(a.labelHit.slice(0,2))||!point(a.labelHit.slice(2))||a.labelHit[0]>=a.labelHit[2]||a.labelHit[1]>=a.labelHit[3]))error("etykieta "+a.id);
   ids.add(a.id);
  }
  if(areas.filter(a=>a.regional===true).length!==1)error("brak dostępu do Doliny Koronnej");
 }
 return data;
}
function inRing(ring,x,y){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [ax,ay]=ring[i],[bx,by]=ring[j];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
export function containsArea(area,x,y){
 // even-odd works for disjoint islands and interior holes
 return area.rings.reduce((inside,ring)=>inRing(ring,x,y)?!inside:inside,false);
}
export function hitWorldArea(areas,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 const land=areas.find(a=>containsArea(a,x,y));
 if(land)return land;
 // The archipelago names are printed at sea; the printed text is also a target.
 return areas.find(a=>a.labelHit&&x>=a.labelHit[0]&&y>=a.labelHit[1]&&x<=a.labelHit[2]&&y<=a.labelHit[3])||null;
}
export function areaBounds(area){
 const vertices=area.rings.flat();
 return {minX:Math.min(...vertices.map(p=>p[0])),maxX:Math.max(...vertices.map(p=>p[0])),minY:Math.min(...vertices.map(p=>p[1])),maxY:Math.max(...vertices.map(p=>p[1]))};
}
