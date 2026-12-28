import assert from "node:assert/strict";
import {beginPointerDrag,dragMoved,updatePointerDrag} from "../ui/pointer-gesture.js";
import {setupControls} from "../ui/controls.js";
const drag=beginPointerDrag(1,10,10);
for(let x=11;x<=15;x++)assert.equal(updatePointerDrag(drag,x,10),null);
assert.deepEqual(updatePointerDrag(drag,16,10),{dx:6,dy:0});
assert.deepEqual(updatePointerDrag(drag,17,11),{dx:1,dy:1});
assert.ok(dragMoved(drag,10,10));assert.ok(dragMoved(beginPointerDrag(2,0,0),7,0));
assert.ok(!dragMoved(beginPointerDrag(3,0,0),2,1));
class Element{
 constructor(){this.handlers={};this.style={};this.dataset={};this.captures=new Set();this.offsetWidth=40;}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
 fire(type,id=0,button=0,x=100,y=50){const e={pointerId:id,button,clientX:x,clientY:y,preventDefault(){}};for(const f of this.handlers[type]||[])f(e);}
 setPointerCapture(id){this.captures.add(id);}
 hasPointerCapture(id){return this.captures.has(id);}
 releasePointerCapture(id){this.captures.delete(id);this.fire("lostpointercapture",id);}
 getBoundingClientRect(){return {left:0,top:0,width:100,height:100};}
}
const ids=Object.fromEntries(["dpad","joystick","controlMode","stickBase","stickKnob"].map(id=>[id,new Element()])),button=new Element();
button.dataset.dir="right";ids.dpad.querySelectorAll=()=>[button];
const doc=new Element(),win=new Element();doc.getElementById=id=>ids[id];globalThis.document=doc;globalThis.window=win;
const moves=[],modes=[];let cancels=0;const controls=setupControls((dir,initial)=>moves.push([dir,initial]),m=>modes.push(m),()=>100000,()=>cancels++);
controls.setMode("dpad");assert.equal(ids.dpad.hidden,false);
button.fire("pointerdown",1,2);assert.equal(moves.length,0);
button.fire("pointerdown",1);assert.deepEqual(moves,[["right",true]]);
ids.stickBase.fire("pointerdown",2);assert.equal(moves.length,1);
button.fire("pointercancel",9);assert.ok(button.hasPointerCapture(1));
let before=cancels;controls.setMode("joystick");assert.equal(cancels,before+1);assert.ok(!button.hasPointerCapture(1));
ids.stickBase.fire("pointerdown",3);assert.equal(moves.length,2);
ids.stickBase.fire("pointerup",4);assert.ok(ids.stickBase.hasPointerCapture(3));
before=cancels;ids.stickBase.fire("pointerup",3);assert.ok(!ids.stickBase.hasPointerCapture(3));assert.equal(cancels,before,"normal tap retains queued step");
ids.stickBase.fire("pointerdown",5);before=cancels;win.fire("blur");assert.equal(cancels,before+1);assert.ok(!ids.stickBase.hasPointerCapture(5));
ids.stickBase.fire("pointerdown",6);doc.hidden=true;doc.fire("visibilitychange");assert.ok(!ids.stickBase.hasPointerCapture(6));assert.equal(ids.stickBase.dataset.direction,"");
ids.stickBase.fire("pointerdown",7);ids.stickBase.fire("lostpointercapture",7);assert.equal(ids.stickBase.dataset.direction,"");
controls.stop();assert.deepEqual(modes,["dpad","joystick"]);
console.log("PASS cumulative map gestures, single touch ownership, release on mode/blur/visibility, cancellation and normal tap preservation");
