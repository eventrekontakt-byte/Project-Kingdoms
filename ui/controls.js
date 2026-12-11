// Touch input: stable eight-way joystick, dead-zone hysteresis and one repeat loop.
import {joystickDirection} from "../engine/movement.js?v=1.1.0";
export function setupControls(onMove,onMode,delay=()=>125){
 const dpad=document.getElementById("dpad"),joystick=document.getElementById("joystick"),modeSelect=document.getElementById("controlMode"),base=document.getElementById("stickBase"),knob=document.getElementById("stickKnob");
 let held=null,repeat=null,joyPointer=null,buttonPointer=null;
 function clearHeld(){held=null;if(repeat!==null)clearTimeout(repeat);repeat=null;}
 function stop(){clearHeld();joyPointer=null;buttonPointer=null;knob.style.transform="translate(0,0)";base.dataset.direction="";}
 function tick(){repeat=null;if(!held)return;onMove(held);if(held)repeat=setTimeout(tick,Math.max(8,delay(held)));}
 function steerTo(dir){if(!dir){clearHeld();return;}const was=held;held=dir;if(!was&&repeat===null)tick();}
 dpad.querySelectorAll("[data-dir]").forEach(button=>{
  button.addEventListener("pointerdown",e=>{if(buttonPointer!==null||joyPointer!==null)return;e.preventDefault();buttonPointer=e.pointerId;button.setPointerCapture(e.pointerId);steerTo(button.dataset.dir);});
  for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,e=>{if(e.pointerId===buttonPointer)stop();});
 });
 function steer(e){const rect=base.getBoundingClientRect(),dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2),max=Math.max(16,(rect.width-knob.offsetWidth)/2-4),mag=Math.hypot(dx,dy),ratio=mag?Math.min(1,max/mag):0;
  knob.style.transform=`translate(${dx*ratio}px,${dy*ratio}px)`;const dir=joystickDirection(dx,dy,held);base.dataset.direction=dir||"";steerTo(dir);
 }
 base.addEventListener("pointerdown",e=>{if(joyPointer!==null||buttonPointer!==null)return;e.preventDefault();joyPointer=e.pointerId;base.setPointerCapture(e.pointerId);steer(e);});
 base.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer)steer(e);});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])base.addEventListener(type,e=>{if(e.pointerId===joyPointer)stop();});
 function setMode(mode){const joy=mode!=="dpad";stop();dpad.hidden=joy;joystick.hidden=!joy;modeSelect.value=joy?"joystick":"dpad";onMode(modeSelect.value);}
 modeSelect.addEventListener("change",()=>setMode(modeSelect.value));
 window.addEventListener("blur",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 return {setMode,stop};
}
