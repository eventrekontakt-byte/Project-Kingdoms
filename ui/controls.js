// Touch input: stable eight-way joystick, dead-zone hysteresis and one repeat loop.
import {joystickDirection} from "../engine/movement.js?v=1.1.0";
export function setupControls(onMove,onMode,delay=()=>125,onCancel=()=>{}){
 const dpad=document.getElementById("dpad"),joystick=document.getElementById("joystick"),modeSelect=document.getElementById("controlMode"),base=document.getElementById("stickBase"),knob=document.getElementById("stickKnob");
 let held=null,repeat=null,joyPointer=null,buttonPointer=null,captureTarget=null;
 function clearHeld(){held=null;if(repeat!==null)clearTimeout(repeat);repeat=null;}
 function stop(cancel=true){
  if(cancel)onCancel();const id=joyPointer??buttonPointer,target=captureTarget;
  clearHeld();joyPointer=null;buttonPointer=null;captureTarget=null;
  if(id!==null&&target?.hasPointerCapture?.(id))target.releasePointerCapture(id);
  knob.style.transform="translate(0,0)";base.dataset.direction="";
 }
 function tick(initial=false){repeat=null;if(!held)return;onMove(held,initial);if(held)repeat=setTimeout(tick,Math.max(8,delay(held)));}
 function steerTo(dir){if(!dir){clearHeld();return;}const was=held;held=dir;if(!was&&repeat===null)tick(true);}
 dpad.querySelectorAll("[data-dir]").forEach(button=>{
  button.addEventListener("pointerdown",e=>{if(e.button!==0||buttonPointer!==null||joyPointer!==null)return;e.preventDefault();buttonPointer=e.pointerId;captureTarget=button;button.setPointerCapture(e.pointerId);steerTo(button.dataset.dir);});
  for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,e=>{if(e.pointerId===buttonPointer)stop(type!=="pointerup");});
 });
 function steer(e){const rect=base.getBoundingClientRect(),dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2),max=Math.max(16,(rect.width-knob.offsetWidth)/2-4),mag=Math.hypot(dx,dy),ratio=mag?Math.min(1,max/mag):0;
  knob.style.transform=`translate(${dx*ratio}px,${dy*ratio}px)`;const dir=joystickDirection(dx,dy,held);base.dataset.direction=dir||"";steerTo(dir);
 }
 base.addEventListener("pointerdown",e=>{if(e.button!==0||joyPointer!==null||buttonPointer!==null)return;e.preventDefault();joyPointer=e.pointerId;captureTarget=base;base.setPointerCapture(e.pointerId);steer(e);});
 base.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer)steer(e);});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])base.addEventListener(type,e=>{if(e.pointerId===joyPointer)stop(type!=="pointerup");});
 function setMode(mode){const joy=mode!=="dpad";stop();dpad.hidden=joy;joystick.hidden=!joy;modeSelect.value=joy?"joystick":"dpad";onMode(modeSelect.value);}
 modeSelect.addEventListener("change",()=>setMode(modeSelect.value));
 window.addEventListener("blur",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 return {setMode,stop};
}
