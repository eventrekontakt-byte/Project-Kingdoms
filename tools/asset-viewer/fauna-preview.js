import {FAUNA_ART,FAUNA_DIRECTIONS,FAUNA_CLIPS,faunaFrame} from "../../assets/catalogs/fauna/fauna-art-v1.js?v=1.0.0";
const $=id=>document.getElementById(id),species=$("faunaSpecies"),direction=$("faunaDirection"),clip=$("faunaClip"),canvas=$("faunaCanvas"),ctx=canvas.getContext("2d");
for(const [id,a] of Object.entries(FAUNA_ART))species.add(new Option(a.name,id));
for(const id of FAUNA_DIRECTIONS)direction.add(new Option(({south:"Przód",north:"Tył",east:"Prawo",west:"Lewo"})[id],id));
for(const id of Object.keys(FAUNA_CLIPS))clip.add(new Option(({idle:"Spoczynek",walk:"Chód",flee:"Ucieczka / lot",hit:"Trafienie",death:"Śmierć"})[id],id));
let image=null,elapsed=0,playing=true,last=performance.now(),seq=0,painted=-1;
function load(){const a=FAUNA_ART[species.value],id=++seq,im=new Image();image=null;elapsed=0;painted=-1;$("faunaStatus").textContent="Wczytywanie atlasu…";im.onload=()=>{if(id===seq){image=im;paint(true);}};im.onerror=()=>{if(id===seq)$("faunaStatus").textContent="Nie udało się odczytać atlasu.";};im.src=new URL("../../"+a.atlas,import.meta.url).href;$("faunaAtlas").href=im.src;}
function paint(force=false){if(!image)return;const f=faunaFrame(clip.value,direction.value,elapsed);if(!force&&painted===f.frame)return;painted=f.frame;ctx.clearRect(0,0,192,192);ctx.drawImage(image,f.x,f.y,f.w,f.h,0,0,192,192);$("faunaStatus").textContent=FAUNA_ART[species.value].id+" · klatka "+(f.frame+1)+"/4 · review";}
function setPlaying(v){playing=v;$("faunaPlay").textContent=v?"Pauza":"Odtwórz";}
function tick(now){const dt=Math.min(100,now-last);last=now;if(playing&&!document.hidden&&canvas.getClientRects().length){elapsed+=dt;paint();if(!FAUNA_CLIPS[clip.value].loop&&elapsed>=FAUNA_CLIPS[clip.value].frames*FAUNA_CLIPS[clip.value].ms)setPlaying(false);}requestAnimationFrame(tick);}
species.onchange=load;direction.onchange=()=>{elapsed=0;paint(true);};clip.onchange=()=>{elapsed=0;paint(true);};
$("faunaPlay").onclick=()=>{if(!playing&&!FAUNA_CLIPS[clip.value].loop&&faunaFrame(clip.value,direction.value,elapsed).frame===3)elapsed=0;setPlaying(!playing);};
function step(delta){setPlaying(false);const def=FAUNA_CLIPS[clip.value],f=faunaFrame(clip.value,direction.value,elapsed).frame;elapsed=((f+delta+4)%4)*def.ms;paint(true);}
$("faunaPrev").onclick=()=>step(-1);$("faunaNext").onclick=()=>step(1);load();requestAnimationFrame(tick);
