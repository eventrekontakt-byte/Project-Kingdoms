// AUDIO-003: original procedural SFX; no network or asset dependency.
export const DEFAULTS=Object.freeze({master:0.8,ui:0.6,hero:0.7,npc:0.45,ambient:0.6});
const KEY="kingdoms-sfx-v1";
export const clamp=(n)=>Math.max(0,Math.min(1,n));
export function normalizePrefs(p={}){return Object.fromEntries(Object.entries(DEFAULTS).map(([k,v])=>[k,typeof p?.[k]==="number"&&Number.isFinite(p[k])?clamp(p[k]):v]));}
export function surfaceFor(tile){return ({grass:"grass",meadow:"grass",hill:"grass","forest-floor":"grass",road:"gravel",gravel:"gravel",wood:"wood",stone:"stone",marble:"stone",rock:"stone",rampart:"stone",sand:"sand",snow:"snow",water:"water"})[tile]||"earth";}
export function spatialGain(hero,actor){if(hero.map!==actor.map||hero.floor!==actor.floor)return 0;const d=Math.hypot(hero.x-actor.x,hero.y-actor.y);return .65*Math.max(0,1-d/12)**1.5;}
export function stepChanged(a,b){return !!a&&a.map===b.map&&a.floor===b.floor&&(a.x!==b.x||a.y!==b.y)&&Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=1;}
const tones={click:[.065,950,180,.45],open:[.32,1800,230,.38],close:[.23,1200,180,.38],page:[.22,2300,160,.35],grass:[.16,1900,110,.48],earth:[.13,400,95,.65],gravel:[.16,2400,140,.55],wood:[.12,620,155,.55],stone:[.10,1250,180,.55],sand:[.17,850,95,.45],snow:[.18,2700,110,.5],water:[.22,700,210,.5]};
let prefs=normalizePrefs(),ctx=null,bus=null,buffers=new Map(),voices=new Set(),lastScan=0,tracks=new Map(),uiStamp=0;
try{prefs=normalizePrefs(JSON.parse(globalThis.localStorage?.getItem(KEY)||"{}"));}catch{}
function unlock(){try{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;if(!ctx){ctx=new C();bus=ctx.createGain();const limiter=ctx.createDynamicsCompressor();bus.connect(limiter);limiter.connect(ctx.destination);}if(ctx.state==="suspended")ctx.resume().catch(()=>{});}catch{}}
function sample(kind,variant){const key=kind+":"+variant;if(buffers.has(key))return buffers.get(key);const [duration,cutoff,freq,mix]=tones[kind],rate=ctx.sampleRate,n=Math.ceil(duration*rate),b=ctx.createBuffer(1,n,rate),out=b.getChannelData(0);let low=0,seed=1234567+variant*9811+kind.charCodeAt(0)*997;const a=1-Math.exp(-2*Math.PI*cutoff/rate);
for(let i=0;i<n;i++){const t=i/rate,q=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=a*(noise-low);const paper=["open","close","page"].includes(kind),env=paper?Math.sin(Math.PI*q)**1.2*(.55+.45*Math.sin(85*t+variant)**2):Math.min(1,t/.004)*Math.exp(-5*q);const knock=Math.sin(2*Math.PI*freq*t*(1-.18*q))*Math.exp(-12*q);out[i]=paper?env*(.53*low+.16*(noise-low)*Math.sin(36*q)**4+.08*knock):env*(mix*low+(1-mix)*knock)*.75;}
buffers.set(key,b);return b;}
function play(kind,channel,level=1,pan=0){if(!ctx||ctx.state!=="running"||document.hidden||!prefs.master||!prefs[channel]||level<=0||voices.size>=16||(channel==="npc"&&voices.size>=10))return;
try{const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=sample(kind,Math.floor(Math.random()*6));source.playbackRate.value=.93+Math.random()*.14;gain.gain.value=prefs.master*prefs[channel]*level*(.9+Math.random()*.1);source.connect(gain);let tail=gain;if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(p);tail=p;}tail.connect(bus);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect();if(tail!==gain)tail.disconnect();};source.start();}catch{}}
export function heroStep(tile){play(surfaceFor(tile),"hero",.72);}
export function resetSteps(){tracks.clear();lastScan=0;}
export function scanNPCs(now,hero,actors,tileAt,allowed){if(!allowed){resetSteps();return;}if(now-lastScan<80)return;lastScan=now;const next=new Map(),events=[];for(const actor of (typeof actors==="function"?actors():actors)){if(!actor||actor.id==null||actor.vitals?.hp===0||actor.map!==hero.map||actor.floor!==hero.floor)continue;const gain=spatialGain(hero,actor);if(gain<=0)continue;const key=actor.id,old=tracks.get(key);next.set(key,{map:actor.map,floor:actor.floor,x:actor.x,y:actor.y});if(stepChanged(old,actor))events.push({actor,gain});}tracks=next;events.sort((a,b)=>b.gain-a.gain);for(const {actor,gain} of events.slice(0,4))play(surfaceFor(tileAt(actor.map,actor.floor,actor.x,actor.y)),"npc",gain*.72,(actor.x-hero.x)/8);}
function ui(kind){const now=performance.now();if(now-uiStamp<35&&kind==="click")return;uiStamp=now;play(kind,"ui",kind==="click"?.46:.7);}
function setup(){document.addEventListener("pointerdown",unlock,true);document.addEventListener("keydown",unlock,true);document.addEventListener("click",e=>{
 const b=e.target?.closest?.('button,[role="button"],input[type="submit"],input[type="button"],summary,[role="tab"]');
 if(!b||b.disabled||b.closest('[inert],[aria-disabled="true"]'))return;
 unlock();ui("click");
 if(b.matches("[data-ui-tab],[data-journal-tab],[role=tab],summary,[id^=inventoryOwner]"))ui("page");
},true);
// Catch dynamic dialogs, including those created and opened during the same click.
const windows='dialog,[role="dialog"],#objectPanel,#worldMapOverlay,#partyFlyout';
const opened=new Set();
function scan(silent=false){
 const next=new Set([...document.querySelectorAll(windows)].filter(el=>el.isConnected&&!el.hidden&&!el.inert&&(el.tagName!=="DIALOG"||el.open)));
 if(!silent){
  if([...next].some(el=>!opened.has(el)))ui("open");
  else if([...opened].some(el=>!next.has(el)))ui("close");
 }
 opened.clear();for(const el of next)opened.add(el);
}
scan(true);
new MutationObserver(records=>{
 for(const r of records){
  if(r.type==="attributes"?r.target.matches(windows):[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(windows)||n.querySelector(windows)))){scan();break;}
 }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["open","hidden","inert"]});
const labels={master:"Głośność główna",ui:"Interfejs",hero:"Kroki bohatera",npc:"Kroki innych postaci",ambient:"Otoczenie (rezerwa)"};
function refresh(){for(const el of document.querySelectorAll("[data-sfx-volume]"))el.value=String(Math.round(prefs[el.dataset.sfxVolume]*100));document.dispatchEvent(new CustomEvent("kingdoms-sfx-master",{detail:prefs.master}));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}refresh();}
for(const root of document.querySelectorAll("[data-sfx-settings]")){for(const [key,label] of Object.entries(labels)){if(key==="ambient")continue;const l=document.createElement("label"),input=document.createElement("input");l.textContent=label+" ";input.type="range";input.min="0";input.max="100";input.step="5";input.dataset.sfxVolume=key;input.setAttribute("aria-label",label);input.disabled=key==="ambient";input.addEventListener("input",()=>{prefs[key]=Number(input.value)/100;save();});l.append(input);root.append(l);}const reset=document.createElement("button");reset.type="button";reset.textContent="Przywróć ustawienia dźwięku";reset.onclick=()=>{prefs=normalizePrefs();save();};root.append(reset);}
refresh();document.addEventListener("visibilitychange",()=>{if(document.hidden){resetSteps();for(const voice of voices)try{voice.stop();}catch{}}});}
export function masterVolume(){return prefs.master;}
if(typeof document!=="undefined")setup();
