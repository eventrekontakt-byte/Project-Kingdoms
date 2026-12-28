// Device-independent single-pointer tap/pan state. The threshold is measured
// from the initial press, not from individual high-frequency motion events.
export function beginPointerDrag(id,x,y){return {id,startX:x,startY:y,x,y,moved:false};}
export function dragMoved(d,x,y,threshold=5){return d.moved||Math.abs(x-d.startX)+Math.abs(y-d.startY)>threshold;}
export function updatePointerDrag(d,x,y,threshold=5){
 if(!dragMoved(d,x,y,threshold))return null;
 const dx=x-d.x,dy=y-d.y;
 d.moved=true;d.x=x;d.y=y;return {dx,dy};
}
