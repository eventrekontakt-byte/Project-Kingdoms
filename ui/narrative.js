import {PROLOGUE_SLIDES} from "../story/prologue.js?v=1.0.0";
// Generic single-instance slideshow; authored text is always available without speech support.
export function setupNarrative(){
 const $=id=>document.getElementById(id),overlay=$("narrativeScreen");
 let slides=[],index=0,paused=false,voice=false,timer=0,resolvePlay=null,remaining=0,started=0,priorFocus=null;
 const synth=globalThis.speechSynthesis;
 function stopSpeech(){if(synth)try{synth.cancel();}catch{}}
 function speak(){if(!voice||paused||!synth||!slides[index]?.text)return;try{const u=new SpeechSynthesisUtterance(slides[index].text);u.lang="pl-PL";u.rate=.95;const v=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith("pl"));if(v)u.voice=v;synth.speak(u);}catch{}}
 function clear(){clearTimeout(timer);timer=0;}
 function schedule(){clear();if(paused||!resolvePlay)return;started=performance.now();timer=setTimeout(()=>advance(1),Math.max(0,remaining));}
 function render(){clear();stopSpeech();const s=slides[index];remaining=s.duration;overlay.dataset.scene=s.scene;$("narrativeChapter").textContent="Prolog · Na rozdrożu";$("narrativeTitle").textContent=s.title;$("narrativeText").textContent=s.text;$("narrativeCount").textContent=(index+1)+" / "+slides.length;$("narrativeProgress").max=slides.length;$("narrativeProgress").value=index+1;$("narrativePrev").disabled=index===0;$("narrativeNext").textContent=index===slides.length-1?"Zakończ":"Dalej";speak();schedule();}
 function finish(reason){if(!resolvePlay)return;clear();stopSpeech();const resolve=resolvePlay;resolvePlay=null;overlay.hidden=true;overlay.removeAttribute("data-scene");document.body.dataset.narrative="false";if(priorFocus?.isConnected)priorFocus.focus();resolve(reason);}
 function advance(delta){if(!resolvePlay)return;const next=index+delta;if(next>=slides.length){finish("complete");return;}if(next<0)return;index=next;render();}
 function togglePause(){if(!resolvePlay)return;paused=!paused;$("narrativePause").textContent=paused?"Wznów":"Pauza";$("narrativePause").setAttribute("aria-pressed",String(paused));if(paused){remaining=Math.max(0,remaining-(performance.now()-started));clear();if(voice&&synth)try{synth.pause();}catch{}}else{if(voice&&synth)try{synth.resume();}catch{}schedule();}}
 $("narrativePrev").onclick=()=>advance(-1);$("narrativeNext").onclick=()=>advance(1);$("narrativeSkip").onclick=()=>finish("skipped");$("narrativePause").onclick=togglePause;
 $("narrativeVoice").disabled=!synth||typeof SpeechSynthesisUtterance==="undefined";
 $("narrativeVoice").onclick=()=>{voice=!voice;stopSpeech();$("narrativeVoice").textContent=voice?"Głos: wł.":"Głos: wył.";$("narrativeVoice").setAttribute("aria-pressed",String(voice));if(voice)speak();};
 document.addEventListener("keydown",e=>{if(!resolvePlay)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();advance(e.key==="ArrowRight"?1:-1);}if(e.key==="Tab"){const buttons=[...overlay.querySelectorAll("button:not(:disabled)")];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}else if(!overlay.contains(document.activeElement)){e.preventDefault();(e.shiftKey?buttons.at(-1):buttons[0]).focus();}}},true);
 return {play(sequence=PROLOGUE_SLIDES){if(resolvePlay)throw Error("Scena już trwa.");if(!sequence.length)return Promise.resolve("complete");slides=sequence;index=0;paused=false;voice=false;priorFocus=document.activeElement;document.body.dataset.narrative="true";overlay.hidden=false;$("narrativePause").textContent="Pauza";$("narrativePause").setAttribute("aria-pressed","false");$("narrativeVoice").textContent="Głos: wył.";$("narrativeVoice").setAttribute("aria-pressed","false");return new Promise(resolve=>{resolvePlay=resolve;render();$("narrativeNext").focus();});},active:()=>!!resolvePlay};
}
