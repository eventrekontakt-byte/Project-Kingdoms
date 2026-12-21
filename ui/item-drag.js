// Shared pointer gesture for item cards. No native HTML drag/drop, so touch,
// mouse and stylus all move the same visual card and the same logical payload.
// Short touch swipes can scroll; holding a card arms dragging in any direction.
const HOLD=190,TOLERANCE=7;
const scrollParent=(el,root,axis)=>{for(let node=el;node&&root.contains(node);node=node.parentElement){
 const style=getComputedStyle(node),vertical=axis==="y";
 if(/auto|scroll/.test(vertical?style.overflowY:style.overflowX)&&(vertical?node.scrollHeight>node.clientHeight+1:node.scrollWidth>node.clientWidth+1))return node;
 }return null;};
export function createItemDrag(root,{readSource,readTarget,onDrop,onInvalid=()=>{}}){
 let gesture=null,blockedClick=false;
 function hit(x,y){const el=document.elementFromPoint(x,y);return el&&root.contains(el)?el:null;}
 function target(g){const el=hit(g.x,g.y),next=el?readTarget(g.payload,el):null;
  if(g.target?.el!==next?.el){g.target?.el.classList.remove("item-drop-target");next?.el.classList.add("item-drop-target");}
  g.target=next;
 }
 function position(g){if(g.ghost){g.ghost.style.left=(g.x-g.ox)+"px";g.ghost.style.top=(g.y-g.oy)+"px";}}
 function tick(g){if(gesture!==g||!g.dragging)return;
  if(!root.isConnected||!root.open){clear();return;}
  const el=hit(g.x,g.y);
  if(el)for(const axis of ["y","x"]){const scroller=scrollParent(el,root,axis);if(!scroller)continue;
   const box=scroller.getBoundingClientRect(),at=axis==="y"?g.y:g.x,start=axis==="y"?box.top:box.left,end=axis==="y"?box.bottom:box.right;
   const edge=Math.min(25,(end-start)/4);let delta=0;
   if(at>=start&&at<start+edge)delta=-Math.max(2,Math.round((start+edge-at)/2));
   else if(at<=end&&at>end-edge)delta=Math.max(2,Math.round((at-(end-edge))/2));
   if(delta){if(axis==="y")scroller.scrollTop+=delta;else scroller.scrollLeft+=delta;}
  }
  target(g);g.frame=requestAnimationFrame(()=>tick(g));
 }
 function activate(g){if(gesture!==g||g.dragging||g.scrolling||!g.el.isConnected||!root.open)return;
  clearTimeout(g.timer);g.dragging=true;blockedClick=true;
  const r=g.el.getBoundingClientRect();g.ox=Math.min(r.width,Math.max(0,g.startX-r.left));g.oy=Math.min(r.height,Math.max(0,g.startY-r.top));
  const ghost=document.createElement("div"),copy=g.el.cloneNode(true);ghost.className="item-drag-ghost";
  ghost.setAttribute("aria-hidden","true");ghost.inert=true;ghost.style.width=r.width+"px";ghost.style.height=r.height+"px";
  copy.removeAttribute("id");for(const child of copy.querySelectorAll("[id]"))child.removeAttribute("id");copy.style.width="100%";copy.style.height="100%";copy.style.minHeight="0";copy.style.margin="0";
  ghost.append(copy);root.append(ghost);g.ghost=ghost;g.el.classList.add("item-drag-origin");root.classList.add("item-drag-active");
  try{root.setPointerCapture(g.id);}catch{}
  position(g);target(g);g.frame=requestAnimationFrame(()=>tick(g));
 }
 function clear(){const g=gesture;if(!g)return;gesture=null;clearTimeout(g.timer);cancelAnimationFrame(g.frame);
  g.el.classList.remove("item-drag-origin");g.target?.el.classList.remove("item-drop-target");g.ghost?.remove();root.classList.remove("item-drag-active");
  try{if(root.hasPointerCapture(g.id))root.releasePointerCapture(g.id);}catch{}
  window.removeEventListener("pointermove",move,true);window.removeEventListener("pointerup",up,true);window.removeEventListener("pointercancel",cancelPointer,true);window.removeEventListener("blur",clear);
 }
 function move(e){const g=gesture;if(!g||e.pointerId!==g.id)return;
  const dx=e.clientX-g.startX,dy=e.clientY-g.startY;g.x=e.clientX;g.y=e.clientY;
  if(!g.dragging&&!g.scrolling&&Math.hypot(dx,dy)>=TOLERANCE){
   const axis=Math.abs(dy)>=Math.abs(dx)?"y":"x",scroller=g.touch&&performance.now()-g.started<HOLD?scrollParent(g.el,root,axis):null;
   if(scroller){clearTimeout(g.timer);g.scrolling={axis,scroller,last:axis==="y"?g.startY:g.startX};blockedClick=true;}
   else activate(g);
  }
  if(g.scrolling){const {axis,scroller,last}=g.scrolling,now=axis==="y"?g.y:g.x;if(axis==="y")scroller.scrollTop+=last-now;else scroller.scrollLeft+=last-now;g.scrolling.last=now;e.preventDefault();}
  else if(g.dragging){position(g);target(g);e.preventDefault();}
 }
 function up(e){const g=gesture;if(!g||e.pointerId!==g.id)return;
  g.x=e.clientX;g.y=e.clientY;
  if(g.dragging){target(g);const destination=g.target;clear();e.preventDefault();if(destination&&root.open&&root.isConnected)onDrop(g.payload,destination);else onInvalid(g.payload);}
  else {if(g.scrolling)e.preventDefault();clear();}
 }
 function cancelPointer(e){if(gesture?.id===e.pointerId)clear();}
 function down(e){if(gesture||!e.isPrimary||e.button!==0||!root.open)return;blockedClick=false;
  const el=e.target.closest?.("[data-item-drag]");if(!el||!root.contains(el)||e.target.closest?.("input,select,textarea,.trade-quantity"))return;
  const payload=readSource(el);if(!payload)return;
  gesture={el,payload,id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,started:performance.now(),touch:e.pointerType!=="mouse"};
  if(gesture.touch){const g=gesture;g.timer=setTimeout(()=>activate(g),HOLD);}
  window.addEventListener("pointermove",move,{capture:true,passive:false});window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",cancelPointer,true);window.addEventListener("blur",clear);
 }
 function click(e){if(blockedClick&&e.detail!==0){blockedClick=false;e.preventDefault();e.stopImmediatePropagation();}}
 function nativeDrag(e){if(e.target.closest?.("[data-item-drag]"))e.preventDefault();}
 function cancelDialog(e){if(gesture?.dragging||gesture?.scrolling){clear();e.preventDefault();e.stopImmediatePropagation();}}
 root.addEventListener("pointerdown",down);root.addEventListener("click",click,true);root.addEventListener("dragstart",nativeDrag);root.addEventListener("cancel",cancelDialog,true);root.addEventListener("close",clear);
 return {cancel:clear,destroy(){clear();root.removeEventListener("pointerdown",down);root.removeEventListener("click",click,true);root.removeEventListener("dragstart",nativeDrag);root.removeEventListener("cancel",cancelDialog,true);root.removeEventListener("close",clear);}};
}
