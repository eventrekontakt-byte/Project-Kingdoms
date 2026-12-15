import {getNarrative} from "./narrative.js?v=1.2.0";
import {INTRO_SLIDES,INTRO_SEEN_KEY} from "../story/intro.js?v=1.1.0";
import {prepareStartupMusic,startStartupMusic} from "./menu-music.js?v=1.2.0";
export async function playWorldIntro(){const menu=document.getElementById("mainMenu");const wasInert=menu.inert;menu.inert=true;try{const result=await getNarrative().play(INTRO_SLIDES,{chapter:"Wielkie Kroniki · The Great Chronicles",skipLabel:"Pomiń intro",finale:true});if(result==="complete"&&document.body.dataset.startup==="menu"){menu.classList.add("startup-arrival");setTimeout(()=>menu.classList.remove("startup-arrival"),1100);}return result;}finally{menu.inert=wasInert;}}
const bounded=(promise,ms)=>new Promise(resolve=>{const t=setTimeout(()=>resolve(false),ms);Promise.resolve(promise).then(v=>{clearTimeout(t);resolve(v);},()=>{clearTimeout(t);resolve(false);});});
async function prepareOffline(){
 if(!window.kingdomsOfflineRegistration)return false;
 const registration=await bounded(window.kingdomsOfflineRegistration,20000);
 if(!registration)return false;
 if(navigator.serviceWorker.controller)return true;
 return !!await bounded(navigator.serviceWorker.ready,40000);
}
async function prepareIntroArt(){
 await Promise.allSettled([...INTRO_SLIDES,{art:"assets/cinematics/v1/kingdoms.svg"}].map(s=>{const img=new Image();img.src=new URL("../"+s.art,import.meta.url).href;return img.decode();}));
}
let session;
export function startStartup(){
 if(session)return session;
 const $=id=>document.getElementById(id),body=document.body,menu=$("mainMenu"),loading=$("bootLoading"),gate=$("bootContinue"),button=$("bootContinueButton");
 const progress=$("bootProgress");
 session=(async()=>{
  progress.value=1;$("bootDetail").textContent="Przygotowywanie podstawowej zawartości…";
  const stage=p=>Promise.resolve(p).finally(()=>{progress.value+=1;});
  await Promise.all([stage(bounded(prepareStartupMusic(),20000)),stage(bounded(prepareIntroArt(),15000)),stage(prepareOffline())]);
  progress.value=4;loading.hidden=true;body.dataset.startup="gate";gate.hidden=false;button.focus({preventScroll:true});
  await new Promise(resolve=>button.addEventListener("click",()=>{
   button.disabled=true;body.dataset.startup="intro";
   startStartupMusic();gate.dataset.leaving="true";
   const intro=playWorldIntro();intro.then(resolve,resolve);
   setTimeout(()=>{gate.hidden=true;if(body.dataset.startup==="intro")$("narrativeNext").focus({preventScroll:true});},matchMedia("(prefers-reduced-motion: reduce)").matches?0:450);
  },{once:true}));
  gate.hidden=true;try{localStorage.setItem(INTRO_SEEN_KEY,"1");}catch{}
  body.dataset.startup="menu";menu.inert=false;menu.classList.add("startup-arrival");
  menu.addEventListener("animationend",()=>menu.classList.remove("startup-arrival"),{once:true});setTimeout(()=>menu.classList.remove("startup-arrival"),1100);
 })();
 return session;
}
