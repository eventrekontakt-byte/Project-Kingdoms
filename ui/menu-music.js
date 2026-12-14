// AUDIO-001 R1: one approved original recording; never block the game shell.
export const TRACK_PATH="assets/audio/Kingdoms_Main_Theme_v3_Strings_of_the_Crown.mp3";
export const AUDIO_CACHE="project-kingdoms-audio-v3";
const EXPECTED_BYTES=4171275;
const PREF_KEY="kingdoms-menu-music-v1";
export function shouldPlayMenuMusic({enabled,activated,menu,narrative,loading,visible,startup="menu"}){
 return enabled&&activated&&menu&&!loading&&visible&&(startup==="intro"||(startup==="menu"&&!narrative));
}
export function normalizeVolume(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):.45;}
let musicController=null;
export function prepareStartupMusic(){return musicController?.prepare()??Promise.resolve();}
export function startStartupMusic(){musicController?.start();}
function setup(){
 const button=document.getElementById("mainMusicToggle"),slider=document.getElementById("mainMusicVolume"),status=document.getElementById("mainMusicStatus"),loading=document.getElementById("campaignLoading");
 if(!button||!slider||!status||!loading)return;
 let prefs={enabled:true,volume:.45};try{const p=JSON.parse(localStorage.getItem(PREF_KEY));if(p)prefs={enabled:p.enabled!==false,volume:normalizeVolume(p.volume??.45)};}catch{}
 const audio=new Audio();audio.loop=true;audio.preload="auto";audio.volume=prefs.volume;slider.value=String(Math.round(prefs.volume*100));
 let activated=false,ready=false,fetching=false,failed=false,starting=false,blocked=false,objectURL="";
 const save=()=>{try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs));}catch{}};
 const allowed=()=>shouldPlayMenuMusic({enabled:prefs.enabled,activated,menu:document.body.dataset.mainMenu==="true",narrative:document.body.dataset.narrative==="true",loading:!loading.hidden,visible:!document.hidden,startup:document.body.dataset.startup||"menu"});
 function render(){
  button.textContent=!prefs.enabled?"Włącz muzykę":failed?"Ponów muzykę":blocked||!activated?"Odtwórz muzykę":"Muzyka: wł.";
  button.setAttribute("aria-pressed",String(prefs.enabled));
  status.textContent=!prefs.enabled?"Muzyka wyciszona.":failed?"Motyw chwilowo niedostępny. Gra działa bez muzyki.":fetching?"Ładowanie motywu…":blocked?"Dotknij przycisku, aby uruchomić muzykę.":ready?"Strings of the Crown · motyw główny":"Muzyka uruchomi się po pierwszej interakcji.";
 }
 async function load(){
  if(fetching||ready||failed)return;fetching=true;render();
  try{
   const url=new URL("../"+TRACK_PATH,import.meta.url).href;
   let cache=null;try{cache=await globalThis.caches?.open(AUDIO_CACHE);}catch{}
   let response;try{response=await cache?.match(url);}catch{}
   if(!response){response=await fetch(url,{cache:"no-cache"});if(!response.ok)throw Error("Brak nagrania");}
   if(!response.ok)throw Error("Brak nagrania");
   const blob=await response.blob();
   if(blob.size!==EXPECTED_BYTES||!/^(audio\/|application\/octet-stream)/i.test(blob.type))throw Error("Niepoprawny plik audio");
   if(cache)try{await cache.put(url,new Response(blob,{headers:{"Content-Type":"audio/mpeg"}}));}catch{}
   objectURL=URL.createObjectURL(blob);audio.src=objectURL;ready=true;blocked=false;
  }catch{failed=true;}finally{fetching=false;render();sync();}
 }
 function sync(){
  if(!allowed()){audio.pause();return;}
  if(!ready){if(!failed&&!fetching)void load();return;}
  if(blocked||starting||!audio.paused)return;
  starting=true;
  try{Promise.resolve(audio.play()).then(()=>{if(!allowed())audio.pause();}).catch(()=>{blocked=true;}).finally(()=>{starting=false;render();});}
  catch{starting=false;blocked=true;render();}
 }
 function unlock(event){
  if(!event.isTrusted||event.target===button||document.body.dataset.startup!=="menu"||!prefs.enabled)return;
  activated=true;blocked=false;sync();render();
 }
 button.addEventListener("click",()=>{
  const first=!activated;activated=true;
  if(failed){failed=false;prefs.enabled=true;blocked=false;}
  else if(first||blocked||!prefs.enabled){prefs.enabled=true;blocked=false;}
  else prefs.enabled=false;
  save();render();sync();
 });
 slider.addEventListener("input",()=>{prefs.volume=normalizeVolume(Number(slider.value)/100);audio.volume=prefs.volume;save();});
 document.addEventListener("click",unlock,true);document.addEventListener("keydown",unlock,true);
 document.addEventListener("visibilitychange",sync);
 const observer=new MutationObserver(sync);
 observer.observe(document.body,{attributes:true,attributeFilter:["data-main-menu","data-narrative","data-startup"]});
 observer.observe(loading,{attributes:true,attributeFilter:["hidden"]});
 audio.addEventListener("error",()=>{failed=true;ready=false;audio.pause();if(objectURL){URL.revokeObjectURL(objectURL);objectURL="";}render();});
 musicController={prepare:()=>load(),start:()=>{activated=true;blocked=false;sync();render();}};
 render();
}
if(typeof document!=="undefined")setup();
