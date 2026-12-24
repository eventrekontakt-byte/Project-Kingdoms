import assert from "node:assert/strict";
import {setupNarrative,preloadNarrativeArt} from "../ui/narrative.js";
const images=new Map(),elements=new Map();
class MockImage{
 set src(value){this._src=value;assert.ok(!images.has(value),"Art should be requested only once");images.set(value,this);}
 get src(){return this._src;}
 decode(){return new Promise(r=>{this.complete=r;});}
}
globalThis.Image=MockImage;
globalThis.matchMedia=()=>({matches:false});
class Node{
 constructor(){this.children=[];this.dataset={};this.style={setProperty:(name,value)=>this.style[name]=value,removeProperty:name=>delete this.style[name]};this.offsetWidth=120;this.isConnected=true;}
 append(n){n.parent=this;this.children.push(n);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
 replaceChildren(){this.children=[];}
 setAttribute(name,value){this[name]=value;}
 removeAttribute(name){if(name.startsWith("data-"))delete this.dataset[name.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())];else delete this[name];}
 focus(){}
 querySelector(s){return get(s);}
}
function get(s){if(!elements.has(s))elements.set(s,new Node());return elements.get(s);}
globalThis.document={getElementById:get,createElement:()=>new Node(),body:get("body"),addEventListener(){},activeElement:null};
const slide=(n)=>({art:"assets/test-"+n+".webp",scene:n,title:n,text:n,duration:60000});
const slides=["a","b","c"].map(slide),art=get(".narrative-art"),overlay=get("narrativeScreen");
const ready=preloadNarrativeArt(slides);const narrative=setupNarrative(),result=narrative.play(slides);
const complete=n=>[...images.entries()].find(([k])=>k.endsWith("test-"+n+".webp"))[1].complete();
const flush=()=>new Promise(r=>setImmediate(r));
assert.equal(images.size,3);
complete("a");await flush();assert.equal(overlay.dataset.art,slides[0].art);assert.equal(art.children.length,1);
get("narrativeNext").onclick();await flush();assert.equal(overlay.dataset.art,slides[0].art);assert.equal(art.children.length,1);
complete("b");await flush();assert.equal(overlay.dataset.art,slides[1].art);assert.equal(art.children.length,2);
get("narrativeNext").onclick();await flush();assert.equal(overlay.dataset.art,slides[1].art);
get("narrativeSkip").onclick();assert.equal(await result,"skipped");
complete("c");await ready;await flush();assert.equal(overlay.hidden,true);assert.equal(art.children.length,0);
const repeat=narrative.play(slides);await flush();assert.equal(images.size,3);assert.equal(art.children.length,1);
get("narrativeNext").onclick();await flush();assert.equal(art.children.length,2);await new Promise(r=>setTimeout(r,560));assert.equal(art.children.length,1);
get("narrativeSkip").onclick();await repeat;console.log("PASS decoded preloading, retained image on delayed decode, crossfade layers, cleanup, skip race and cache reuse");
