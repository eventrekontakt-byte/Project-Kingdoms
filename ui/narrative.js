import {PROLOGUE_SLIDES} from "../story/prologue.js?v=1.3.0";
// Decode once and retain the decoded image for the following transitions.
const artCache=new Map();
export function preloadNarrativeArt(sequence=PROLOGUE_SLIDES){
 return Promise.allSettled(sequence.filter(s=>s.art).map(s=>loadSceneArt(s.art)));
}
function loadSceneArt(path){
 if(!path)return Promise.resolve(null);
 if(!artCache.has(path)){
  const img=new Image(),url=new URL("../"+path,import.meta.url).href;img.src=url;
  const ready=img.decode().then(()=>({url,img})).catch(e=>{artCache.delete(path);throw e;});
  artCache.set(path,ready);
 }
 return artCache.get(path);
}
// Generic single-instance slideshow; authored text is always available without speech support.
export function setupNarrative(){
 const $=id=>document.getElementById(id),overlay=$("narrativeScreen");
 let slides=[],index=0,requested=0,renderRevision=0,front=null,artTimer=0,paused=false,voice=false,chapter="Prolog · Na rozdrożu",timer=0,resolvePlay=null,remaining=0,started=0,priorFocus=null,ending=false,finale=false,endingTimer=0,handoff=null;
 const synth=globalThis.speechSynthesis;
 function stopSpeech(){if(synth)try{synth.cancel();}catch{}}
 function speak(){if(!voice||paused||!synth||!slides[index]?.text)return;try{const u=new SpeechSynthesisUtterance(slides[index].text);u.lang="pl-PL";u.rate=.95;const v=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith("pl"));if(v)u.voice=v;synth.speak(u);}catch{}}
 function clear(){clearTimeout(timer);timer=0;}
 function schedule(){clear();if(paused||!resolvePlay||requested!==index)return;started=performance.now();timer=setTimeout(()=>advance(1),Math.max(0,remaining));}
 const art=overlay.querySelector(".narrative-art");
 function showArt(image){
  if(!image)return; // On failure retain the last successfully decoded image.
  if(front?.dataset.url===image.url)return;
  clearTimeout(artTimer);for(const layer of [...art.children])if(layer!==front)layer.remove();
  if(front){front.style.transition="none";front.style.opacity="1";}
  const old=front,layer=document.createElement("div");layer.className="narrative-art-layer";layer.dataset.url=image.url;layer.style.setProperty("--scene-image",'url("'+image.url+'")');
  const fade=Boolean(old&&!matchMedia("(prefers-reduced-motion: reduce)").matches);
  layer.style.opacity=fade?"0":"1";art.append(layer);front=layer;
  if(fade){void layer.offsetWidth;layer.style.opacity="1";artTimer=setTimeout(()=>{if(old!==front)old.remove();},540);}
  else old?.remove();
 }
 async function render(target){
  const rev=++renderRevision;requested=target;clear();stopSpeech();
  const s=slides[target];let image=null;
  try {image=await loadSceneArt(s.art);} catch{} // do not blank the previous scene
  if(rev!==renderRevision||!resolvePlay||ending)return;
  index=target;showArt(image);overlay.dataset.textHidden="false";$("narrativeTextToggle").textContent="Ukryj tekst";$("narrativeTextToggle").setAttribute("aria-expanded","true");
  remaining=s.duration;overlay.dataset.scene=s.scene;$("narrativeChapter").textContent=chapter;overlay.scrollTop=0;overlay.querySelector(".narrative-content").scrollTop=0;
  overlay.dataset.art=s.art||"";$("narrativeTitle").textContent=s.title;$("narrativeText").textContent=s.text;$("narrativeText").scrollTop=0;$("narrativeCount").textContent=(index+1)+" / "+slides.length;
  $("narrativeProgress").max=slides.length;$("narrativeProgress").value=index+1;$("narrativePrev").disabled=index===0;$("narrativeNext").textContent=index===slides.length-1?"Zakończ":"Dalej";speak();schedule();
 }
 function close(reason){if(!resolvePlay)return;clear();clearTimeout(endingTimer);clearTimeout(artTimer);renderRevision++;front=null;art.replaceChildren();stopSpeech();ending=false;handoff=null;overlay.removeAttribute("data-finale");overlay.removeAttribute("data-text-hidden");const resolve=resolvePlay;resolvePlay=null;overlay.hidden=true;overlay.removeAttribute("data-scene");overlay.removeAttribute("data-art");overlay.querySelector(".narrative-art").style.removeProperty("--scene-image");document.body.dataset.narrative="false";if(priorFocus?.isConnected)priorFocus.focus();resolve(reason);}
 function finish(reason){if(!resolvePlay)return;if(ending){if(reason==="skipped"&&!handoff)close(reason);return;}if(handoff){clear();stopSpeech();ending=true;Promise.resolve().then(handoff).then(()=>close(reason),()=>close(reason));return;}if(reason!=="complete"||!finale||matchMedia("(prefers-reduced-motion: reduce)").matches){close(reason);return;}clear();stopSpeech();ending=true;overlay.dataset.finale="out";$("narrativeSkip").focus({preventScroll:true});endingTimer=setTimeout(()=>{overlay.dataset.finale="logo";endingTimer=setTimeout(()=>{overlay.dataset.finale="black";endingTimer=setTimeout(()=>close("complete"),650);},2700);},750);}
 function advance(delta){if(!resolvePlay||ending)return;const next=requested+delta;if(next>=slides.length){finish("complete");return;}if(next<0)return;void render(next);}
 function togglePause(){if(!resolvePlay||ending)return;paused=!paused;$("narrativePause").textContent=paused?"Wznów":"Pauza";$("narrativePause").setAttribute("aria-pressed",String(paused));if(paused){remaining=Math.max(0,remaining-(performance.now()-started));clear();if(voice&&synth)try{synth.pause();}catch{}}else{if(voice&&synth)try{synth.resume();}catch{}schedule();}}
 $("narrativePrev").onclick=()=>advance(-1);$("narrativeNext").onclick=()=>advance(1);$("narrativeSkip").onclick=()=>finish("skipped");$("narrativePause").onclick=togglePause;
 $("narrativeTextToggle").onclick=()=>{if(!resolvePlay||ending)return;const hide=overlay.dataset.textHidden!=="true";overlay.dataset.textHidden=String(hide);$("narrativeTextToggle").textContent=hide?"Pokaż tekst":"Ukryj tekst";$("narrativeTextToggle").setAttribute("aria-expanded",String(!hide));};
 $("narrativeVoice").disabled=!synth||typeof SpeechSynthesisUtterance==="undefined";
 $("narrativeVoice").onclick=()=>{voice=!voice;stopSpeech();$("narrativeVoice").textContent=voice?"Głos: wł.":"Głos: wył.";$("narrativeVoice").setAttribute("aria-pressed",String(voice));if(voice)speak();};
 document.addEventListener("keydown",e=>{if(!resolvePlay)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();finish("skipped");return;}if(ending){if(e.key==="Tab"){e.preventDefault();$("narrativeSkip").focus();}return;}if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();advance(e.key==="ArrowRight"?1:-1);}if(e.key==="Tab"){const buttons=[...overlay.querySelectorAll("button:not(:disabled):not([hidden])")].filter(b=>b.getClientRects().length);if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}else if(!overlay.contains(document.activeElement)){e.preventDefault();(e.shiftKey?buttons.at(-1):buttons[0]).focus();}}},true);
 return {play(sequence=PROLOGUE_SLIDES,options={}){if(resolvePlay)throw Error("Scena już trwa.");if(!sequence.length)return Promise.resolve("complete");slides=sequence;ending=false;finale=options.finale===true;handoff=typeof options.handoff==="function"?options.handoff:null;overlay.removeAttribute("data-finale");chapter=options.chapter||"Prolog · Na rozdrożu";$("narrativeSkip").textContent=options.skipLabel||"Pomiń prolog";index=0;requested=0;paused=false;voice=false;priorFocus=document.activeElement;document.body.dataset.narrative="true";overlay.hidden=false;$("narrativeVoice").hidden=true;$("narrativePause").textContent="Pauza";$("narrativePause").setAttribute("aria-pressed","false");$("narrativeVoice").textContent="Głos: wył.";$("narrativeVoice").setAttribute("aria-pressed","false");return new Promise(resolve=>{resolvePlay=resolve;void preloadNarrativeArt(sequence);void render(0);$("narrativeNext").focus();});},active:()=>!!resolvePlay};
}

let sharedNarrative;export function getNarrative(){return sharedNarrative??=setupNarrative();}
