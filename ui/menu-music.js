import {masterVolume} from "../engine/sfx.js?v=1.0.0";
// AUDIO-002 R1: original OST, context selection, bounded crossfade, optional offline cache.
export const TRACK_PATH="assets/audio/Kingdoms_Main_Theme_v3_Strings_of_the_Crown.mp3";
export const AUDIO_CACHE="project-kingdoms-audio-v3";
export const TRACKS=Object.freeze({
 main:Object.freeze({path:TRACK_PATH,bytes:4171275,blob:"70e11a07814b209e9f3c3c674068a1ff5b2dd9c2",title:"Strings of the Crown"}),
 peaceful:Object.freeze({path:"assets/audio/Kingdoms_OST_002_Where_the_Meadows_Sleep_v1.mp3",bytes:3498361,blob:"18732ae88647540d57709f68a6db3efe343881e8",title:"Where the Meadows Sleep"}),
 mystery:Object.freeze({path:"assets/audio/Kingdoms_OST_003_Whispers_Beneath_the_Stone_v1.mp3",bytes:5115113,blob:"09b76d75bccd944080362e817994d3d273a96bb6",title:"Whispers Beneath the Stone"}),
 battle:Object.freeze({path:"assets/audio/Kingdoms_OST_004_The_Broken_Standard_v2.mp3",bytes:3250177,blob:"53a7f19f09b66f208ab335f644ca3ef4da2c37d6",title:"The Broken Standard"})
});
const PREF_KEY="kingdoms-menu-music-v1";
export const BATTLE_HOLD_MS=5000;
export function shouldPlayMenuMusic({enabled,activated,menu,narrative,loading,visible,startup="menu"}){
 return enabled&&activated&&menu&&!loading&&visible&&(startup==="intro"||(startup==="menu"&&!narrative));
}
export function normalizeVolume(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):.45;}
export function selectMusic({enabled=true,activated=true,visible=true,startup="menu",menu=false,narrative=false,loading=false,map="",combat=false,battleUntil=0,now=0}={}){
 if(!enabled||!activated||!visible||loading||!["intro","menu"].includes(startup))return null;
 if(startup==="intro")return "main";
 if(narrative)return null;
 if(menu)return "main";
 if(combat||now<battleUntil)return "battle";
 if(!map)return null;
 return /^(prologue_001|underground[_-]|ruins?[_-]|catacomb[_-]|cave[_-]|dungeon[_-])/i.test(map)?"mystery":"peaceful";
}
let musicController=null;
export function prepareStartupMusic(){return musicController?.prepare()??Promise.resolve();}
export function startStartupMusic(){musicController?.start();}
function setup(){
 const button=document.getElementById("mainMusicToggle"),slider=document.getElementById("mainMusicVolume"),status=document.getElementById("mainMusicStatus"),loading=document.getElementById("campaignLoading"),body=document.body;
 if(!button||!slider||!status||!loading)return;
 let prefs={enabled:true,volume:.45};try{const p=JSON.parse(localStorage.getItem(PREF_KEY));if(p)prefs={enabled:p.enabled!==false,volume:normalizeVolume(p.volume??.45)};}catch{}
 slider.value=String(Math.round(prefs.volume*100));
 let activated=false,desired=null,active=null,battleUntil=0,wasCombat=false,fadeTimer=0,fadeAt=0,fadeMs=2600,holdTimer=0,warming=false;
 const slots=Object.fromEntries(Object.keys(TRACKS).map(key=>[key,{key,audio:null,objectURL:"",gain:0,ready:false,promise:null,failed:false,blocked:false,starting:false}]));
 const save=()=>{try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs));}catch{}};
 const getSlot=key=>slots[key];
 function volume(s){if(s.audio)s.audio.volume=normalizeVolume(prefs.volume*s.gain*masterVolume());}
 function makeAudio(s){
  if(s.audio)return s.audio;
  const a=s.audio=new Audio();a.loop=true;a.preload="auto";volume(s);
  a.addEventListener("error",()=>{s.failed=true;s.ready=false;a.pause();if(s.objectURL){URL.revokeObjectURL(s.objectURL);s.objectURL="";}if(active===s.key){active=null;delete body.dataset.musicTrack;}render();});
  return a;
 }
 // Preserve the main element across the trusted startup gesture and intro/menu.
 makeAudio(slots.main);
 function render(){
  const s=desired?slots[desired]:null,playing=active?slots[active]:null;
  button.textContent=!prefs.enabled?"Włącz muzykę":s?.failed?"Ponów muzykę":s?.blocked||!activated?"Odtwórz muzykę":"Muzyka: wł.";
  button.setAttribute("aria-pressed",String(prefs.enabled));
  status.textContent=!prefs.enabled?"Muzyka wyciszona.":s?.failed?"Nagranie chwilowo niedostępne. Gra działa dalej.":s?.blocked?"Dotknij przycisku, aby uruchomić muzykę.":s?.promise?"Ładowanie motywu…":playing?TRACKS[playing.key].title+" · soundtrack":"Muzyka uruchomi się po pierwszej interakcji.";
 }
 async function load(key){
  const s=getSlot(key),track=TRACKS[key];if(s.ready||s.failed)return s.ready;if(s.promise)return s.promise;
  s.promise=(async()=>{
   try{
    const url=new URL("../"+track.path,import.meta.url).href;
    let cache=null;try{cache=await globalThis.caches?.open(AUDIO_CACHE);}catch{}
    const valid=b=>b?.size===track.bytes&&/^(audio\/|application\/octet-stream)/i.test(b.type);
    let response,blob;try{response=await cache?.match(url);if(response?.ok)blob=await response.blob();}catch{}
    if(!valid(blob)){
     try{await cache?.delete(url);}catch{}
     const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),20000);
     try{response=await fetch(url,{cache:"no-cache",signal:ctl.signal});if(!response.ok)throw Error("Brak nagrania");blob=await response.blob();}finally{clearTimeout(timeout);}
    }
    if(!valid(blob))throw Error("Niepoprawny plik audio");
    if(cache)try{await cache.put(url,new Response(blob,{headers:{"Content-Type":"audio/mpeg"}}));}catch{}
    const a=makeAudio(s);if(s.objectURL)URL.revokeObjectURL(s.objectURL);s.objectURL=URL.createObjectURL(blob);a.src=s.objectURL;s.ready=true;s.blocked=false;return true;
   }catch{s.failed=true;return false;}
   finally{s.promise=null;render();reconcile();}
  })();
  return s.promise;
 }
 function prepareRest(){
  if(warming)return;warming=true;
  // Sequential optional warm-up, no effect on the boot progress or art pack.
  void (async()=>{for(const key of ["battle","peaceful","mystery"])await load(key);})().finally(()=>{warming=false;});
 }
 function stopFade(){if(fadeTimer)clearInterval(fadeTimer);fadeTimer=0;}
 function silence(){
  stopFade();active=null;delete body.dataset.musicTrack;
  for(const s of Object.values(slots)){s.gain=0;if(s.audio)s.audio.pause();volume(s);}
 }
 function fadeTo(key){
  active=key;body.dataset.musicTrack=key;
  fadeMs=key==="battle"?1400:2600;
  if(!Object.values(slots).some(s=>s.key!==key&&s.audio&&!s.audio.paused&&s.gain>0)){
   const s=slots[key];s.gain=1;volume(s);for(const other of Object.values(slots))if(other!==s){other.gain=0;other.audio?.pause();volume(other);}
   stopFade();render();return;
  }
  fadeAt=performance.now();
  if(!fadeTimer)fadeTimer=setInterval(()=>{
   const now=performance.now(),delta=Math.max(0,Math.min(250,now-fadeAt))/fadeMs;fadeAt=now;let done=true;
   for(const s of Object.values(slots)){
    const target=s.key===active?1:0;
    s.gain=target?Math.min(1,s.gain+delta):Math.max(0,s.gain-delta);volume(s);
    if(!target&&s.gain===0)s.audio?.pause();if(s.gain!==target)done=false;
   }
   if(done)stopFade();
  },50);
  render();
 }
 function reconcile(){
  if(!desired){silence();render();return;}
  const s=slots[desired];
  if(!s.ready){if(!s.failed&&!s.promise)void load(s.key);return;}
  if(s.blocked||s.starting)return;
  if(!s.audio.paused){if(active!==s.key)fadeTo(s.key);return;}
  s.gain=active&&active!==s.key?0:1;volume(s);s.starting=true;
  try{
   Promise.resolve(s.audio.play()).then(()=>{
    if(desired===s.key)fadeTo(s.key);else if(active!==s.key){s.audio.pause();s.gain=0;volume(s);}
   }).catch(()=>{if(desired===s.key)s.blocked=true;}).finally(()=>{s.starting=false;render();if(desired!==s.key)reconcile();});
  }catch{s.starting=false;s.blocked=true;render();}
 }
 function sync(){
  const d=body.dataset,menu=d.mainMenu==="true",narrative=d.narrative==="true",startup=d.startup||"menu",now=performance.now();
  const combat=d.combat==="true"&&!menu&&startup==="menu"&&!narrative&&loading.hidden;
  if(menu||narrative||startup!=="menu"){battleUntil=0;wasCombat=false;}
  else if(wasCombat&&!combat)battleUntil=now+BATTLE_HOLD_MS;
  wasCombat=combat;clearTimeout(holdTimer);
  if(!combat&&battleUntil>now)holdTimer=setTimeout(sync,battleUntil-now+10);
  const next=selectMusic({enabled:prefs.enabled,activated,visible:!document.hidden,startup,menu,narrative,loading:!loading.hidden,map:d.musicMap||"",combat,battleUntil,now});
  desired=next;body.dataset.musicRequest=next||"";reconcile();render();
 }
 function retry(){for(const s of Object.values(slots)){s.blocked=false;s.failed=false;}}
 function unlock(event){
  if(!event.isTrusted||event.target===button||body.dataset.startup!=="menu"||!prefs.enabled)return;
  activated=true;for(const s of Object.values(slots))s.blocked=false;sync();
 }
 button.addEventListener("click",()=>{
  const s=desired?slots[desired]:null;
  if(!activated||!prefs.enabled||s?.failed||s?.blocked){activated=true;prefs.enabled=true;retry();}
  else prefs.enabled=false;
  save();sync();
 });
 slider.addEventListener("input",()=>{prefs.volume=normalizeVolume(Number(slider.value)/100);for(const s of Object.values(slots))volume(s);save();});
 document.addEventListener("click",unlock,true);document.addEventListener("keydown",unlock,true);
 document.addEventListener("kingdoms-sfx-master",()=>{for(const s of Object.values(slots))volume(s);});
 document.addEventListener("visibilitychange",sync);window.addEventListener("online",()=>{retry();sync();if(activated)prepareRest();});
 const observer=new MutationObserver(sync);
 observer.observe(body,{attributes:true,attributeFilter:["data-main-menu","data-narrative","data-startup","data-combat","data-music-map"]});
 observer.observe(loading,{attributes:true,attributeFilter:["hidden"]});
 musicController={prepare:()=>load("main"),start:()=>{activated=true;retry();sync();prepareRest();}};
 render();
}
if(typeof document!=="undefined")setup();
