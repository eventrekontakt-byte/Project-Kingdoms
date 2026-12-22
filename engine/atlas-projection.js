// Display-only registration between the strategic illustration and local route
// graph. Distances and saved map IDs are deliberately not recalculated.
const finite=Number.isFinite;
export function validateDetailView(atlas,artWidth=1536,artHeight=1152){
 const v=atlas.detailView;
 if(!v||v.layer!=="geographic"||!Array.isArray(v.source)||v.source.length!==4||!v.source.every(finite))throw Error("Atlas: brak rejestracji mapy regionu");
 const [x,y,w,h]=v.source;
 if(x<0||y<0||w<=0||h<=0||x+w>artWidth||y+h>artHeight)throw Error("Atlas: wycinek poza mapą świata");
 if(!finite(v.pixelsPerUnit)||v.pixelsPerUnit<=0||!Array.isArray(v.riverTrace)||v.riverTrace.length<2)throw Error("Atlas: rejestracja Nyry");
 for(let i=0;i<v.riverTrace.length;i++){
  const p=v.riverTrace[i],prev=v.riverTrace[i-1];
  if(!Array.isArray(p)||p.length!==2||!p.every(finite)||p[0]<x||p[0]>x+w||p[1]<y||p[1]>y+h||(prev&&p[1]<=prev[1]))throw Error("Atlas: nieprawidłowy przebieg Nyry");
 }
 for(const p of [...atlas.locations.map(l=>[l.x,l.y]),...atlas.connections.flatMap(e=>e.points)]){
  const q=projectRegional(atlas,...p);
  if(q.x<x||q.x>x+w||q.y<y||q.y>y+h)throw Error("Atlas: lokacja lub trakt poza wycinkiem");
 }
 return v;
}
export function lineXAtY(points,y){
 if(y<=points[0][1])return points[0][0];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  if(y<=b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
 }
 return points.at(-1)[0];
}
export function projectRegional(atlas,x,y){
 const v=atlas.detailView,t=v.riverTrace,top=t[0][1],bottom=t.at(-1)[1];
 const py=top+(bottom-top)*y/atlas.height;
 // Preserve the side of the Nyra and distances from its local centerline.
 return {x:lineXAtY(t,py)+(x-lineXAtY(atlas.river,y))*v.pixelsPerUnit,y:py};
}
export function regionalPolyline(atlas,points){
 const output=[projectRegional(atlas,...points[0])];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.25));
  for(let j=1;j<=n;j++){const t=j/n;output.push(projectRegional(atlas,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));}
 }
 return output;
}
export function cameraPose(camera,view,detailView){
 const p=camera.point(camera.w/2,camera.h/2),[x,y]=view==="region"?detailView.source:[0,0];
 return {cx:p.x+x,cy:p.y+y,scale:camera.scale};
}
export function interpolatePose(from,to,t){
 t=Math.max(0,Math.min(1,t));
 const k=t*t*(3-2*t);
 return {cx:from.cx+(to.cx-from.cx)*k,cy:from.cy+(to.cy-from.cy)*k,scale:Math.exp(Math.log(from.scale)+(Math.log(to.scale)-Math.log(from.scale))*k)};
}
export const screenProjection=(pose,w,h)=>({scale:pose.scale,x:w/2-pose.cx*pose.scale,y:h/2-pose.cy*pose.scale});
