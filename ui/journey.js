import {atlasRoute} from "../engine/world-atlas.js?v=2.0.0";
import {regionalPolyline} from "../engine/atlas-projection.js?v=1.0.0";

const stories=[
 {id:"wagon",title:"Koło w koleinie",body:"Wóz utknął w błocie. Woźnica obiecuje zapłatę, jeśli pomożesz podnieść oś.",action:"Pomóż wyciągnąć wóz",cost:20,reward:"8 monet",item:"coins",qty:8},
 {id:"hunter",terrain:"forest",title:"Ślad na mchu",body:"Między korzeniami widać odciski racic. Za grzbietem wzgórza leży myśliwski szałas. Dym wciąż unosi się nad paleniskiem.",action:"Wymień wieści z myśliwym",cost:12,reward:"racja podróżna",item:"road-ration",qty:1},
 {id:"marks",title:"Znaki na korze",body:"Na pniu ktoś wyciął strzałkę. Ścieżka skręca za skalną półkę i wraca na trakt daleko za zakrętem.",action:"Skorzystaj ze skrótu",cost:-15},
 {id:"healer",when:"day",title:"Wędrowna zielarka",body:"Starsza kobieta zbiera krwawnik na skraju drogi. Brakuje jej kilku pęczków do wieczornej dostawy.",action:"Pomóż w zbiorach",cost:15,reward:"2 bandaże",item:"bandage",qty:2},
 {id:"net",terrain:"water",title:"Ławica przy brzegu",body:"Rybak próbuje wyciągnąć sieć zaplątaną w przybrzeżne korzenie. Zawołał cię z pomostu.",action:"Uwolnij sieć",cost:10,reward:"2 ryby",item:"river-fish",qty:2},
 {id:"lantern",terrain:"rock",title:"Zgaszona latarnia",body:"Górnicy szukają rozsypanych bryłek wśród kamieni na drodze. Brygadzista proponuje podział znaleziska.",action:"Przeszukaj pobocze",cost:18,reward:"2 sztuki rudy żelaza",item:"iron-ore",qty:2},
 {id:"bees",terrain:"forest",when:"day",title:"Rój na rozstaju",body:"Bartnik rozłożył płótno pod bukiem. Potrzebuje drugiej pary rąk, żeby strząsnąć rój do kosza.",action:"Przytrzymaj kosz",cost:14,reward:"6 monet",item:"coins",qty:6},
 {id:"archer",terrain:"forest",title:"Pióra w paprociach",body:"Łuczniczka zgubiła kołczan, gdy spłoszony koń zrzucił ją w paprocie. Za pomoc odda ci część strzał.",action:"Przeczesz zarośla",cost:12,reward:"4 strzały",item:"arrow",qty:4},
 {id:"basket",terrain:"forest",when:"day",title:"Grzybiarz bez okularów",body:"Staruszek na kolanach rozgarnia igliwie. Zgubił okulary przy kępie borowików. Proponuje podzielić się zbiorem.",action:"Poszukaj okularów",cost:9,reward:"3 grzyby",item:"nature.gather_mushrooms",qty:3},
 {id:"charcoal",terrain:"forest",title:"Dym nad polaną",body:"Węglarz pilnuje tlącego się kopca. Kijem rysuje w popiele krótszą drogę między wypalonymi pniami.",action:"Idź ścieżką węglarzy",cost:-12},
 {id:"ferry",terrain:"water",title:"Ostatnia łódź",body:"Przewoźniczka odbija od brzegu. Ma wolne miejsce i może wysadzić cię za zakolem Nyry.",action:"Wsiądź do łodzi",cost:-20},
 {id:"rafts",terrain:"water",when:"day",title:"Tratwy na mieliźnie",body:"Pień zaklinował się między kamieniami. Flisacy proszą, żebyś na ich znak pociągnął za linę z brzegu.",action:"Pomóż flisakom",cost:22,reward:"10 monet",item:"coins",qty:10},
 {id:"mint",terrain:"water",title:"Zalany ogródek",body:"Woda podmyła grządki przy chacie. Gospodyni rozdaje miętę każdemu, kto pomoże przenieść sadzonki wyżej.",action:"Uratuj sadzonki",cost:8,reward:"3 porcje mięty",item:"nature.herb_mint",qty:3},
 {id:"mule",terrain:"rock",title:"Uparty muł",body:"Muł handlarza stanął w poprzek ścieżki. Zwierzę boi się stukotu garnków obijających się o skałę.",action:"Przenieś garnki za zakręt",cost:11,reward:"suszone mięso",item:"dried-meat",qty:1},
 {id:"cairn",terrain:"rock",when:"day",title:"Kamienne kopczyki",body:"Pasterka wskazuje rząd kamiennych kopczyków. Dawny szlak omija długie serpentyny.",action:"Podążaj za znakami",cost:-18},
 {id:"rope",terrain:"rock",title:"Lina nad urwiskiem",body:"Zbieracz ziół utknął na półce skalnej. Jego siostra trzyma linę, ale sama nie zdoła go wciągnąć.",action:"Chwyć za linę",cost:17,reward:"3 bandaże",item:"bandage",qty:3},
 {id:"oven",terrain:"land",when:"day",title:"Chleb na drogę",body:"Piekarka wyjmuje bochny z pieca. Wóz na targ zaraz odjedzie, a kosze wciąż stoją pod ścianą.",action:"Zanieś kosze na wóz",cost:10,reward:"2 bochenki chleba",item:"bread",qty:2},
 {id:"sack",terrain:"land",title:"Dziurawy worek",body:"Za wozem ciągnie się smuga ziarna. Woźnica nie słyszy twojego wołania. Na poboczu leży porzucona płachta.",action:"Zbierz rozsypane ziarno",cost:7,reward:"4 porcje ziarna",item:"grain",qty:4},
 {id:"bell",when:"night",title:"Dzwonek w ciemności",body:"Z mgły dobiega brzęk dzwonka. Chłopiec z latarnią szuka kozy, która uciekła z zagrody.",action:"Pomóż zagonić kozę",cost:15,reward:"5 monet",item:"coins",qty:5},
 {id:"watch",when:"night",title:"Warta przy ognisku",body:"Kupcy podzielą się kolacją, jeśli zastąpisz wartownika na czas naprawy jego przemoczonych butów.",action:"Obejmij wartę",cost:25,reward:"2 racje podróżne",item:"road-ration",qty:2},
 {id:"lights",when:"night",title:"Latarnie straży",body:"Na zboczu migają trzy światła. Dowódca patrolu proponuje wspólny marsz drogą służbową.",action:"Dołącz do patrolu",cost:-14},
 {id:"scribe",when:"day",title:"Listy na wietrze",body:"Podmuch zerwał rzemień torby posłańca. Zapieczętowane listy wirują nad rowem.",action:"Pozbieraj listy",cost:8,reward:"4 monety",item:"coins",qty:4},
 {id:"pilgrims",title:"Pęknięte nosidła",body:"Pielgrzymi niosą chorego na prowizorycznych noszach. Jeden z drążków pękł. W pobliżu rośnie młoda leszczyna.",action:"Napraw nosze",cost:16,reward:"chleb i podziękowanie",item:"bread",qty:1},
 {id:"scout",title:"Zwiadowczyni na trakcie",body:"Zwiadowczyni zawraca podróżnych sprzed osuwiska. Zna przejście, którego jeszcze nie ma na mapach.",action:"Rusz za zwiadowczynią",cost:-10}
];
export function rollRoadEvent(minutes,terrain,random=Math.random,clock={hour:12,minute:0},recent=[]){
 if(random()>=Math.min(.72,.26+minutes/360))return null;
 const at=.32+.32*random(),time=(clock.hour*60+clock.minute+Math.floor(minutes*at))%1440;
 const period=time<360||time>=1200?"night":"day";
 const pool=stories.filter(e=>(!e.terrain||e.terrain===terrain)&&(!e.when||e.when===period)&&!recent.includes(e.id));
 const weighted=pool.concat(pool.filter(e=>e.terrain));
 const event=weighted[Math.floor(random()*weighted.length)];
 return {...event,cost:Math.max(event.cost,-Math.floor(minutes*.25)),at};
}
export function rememberRoadEvent(recent,id){
 return [...recent.filter(x=>x!==id),id].slice(-4);
}
export function journeyPath(atlas,from,to,route){
 const site=id=>atlas.locations.find(l=>l.mapId===id||id.startsWith(l.mapId+"."));
 const start=site(from),end=site(to);
 if([from,to].some(id=>id.startsWith("old_mill_001"))){
  const reverse=!!end,points=[[0,0],[24,-9],[42,4],[66,-5],[83,4],[100,0]].map(([x,y])=>({x,y}));
  return {start:start?.name||"Stary Młyn",end:end?.name||"Stary Młyn",points:reverse?points.reverse():points,sketch:true,terrain:"water"};
 }
 const trip=route||atlasRoute(atlas,start.id,end.id);
 const points=[];
 for(const leg of trip.legs){
  const c=leg.connection,segment=regionalPolyline(atlas,c.points);
  if(c.to!==leg.to)segment.reverse();
  points.push(...segment.slice(points.length?1:0));
 }
 const kinds=[start,end,...trip.legs.map(l=>atlas.locations.find(s=>s.id===l.to))].map(l=>l.kind);
 const terrain=kinds.some(k=>["river","crossing"].includes(k))?"water":kinds.some(k=>["mine","cave"].includes(k))?"rock":kinds.includes("forest")?"forest":"land";
 return {start:start.name,end:end.name,points,terrain};
}
export function measurePath(points){
 let length=0;
 const segments=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d){segments.push({a,dx,dy,d,offset:length});length+=d;}
 }
 if(!length)throw Error("Brak przebiegu drogi.");
 return fraction=>{
  const distance=length*Math.min(1,Math.max(0,fraction));
  const s=segments.find(v=>v.offset+v.d>=distance)||segments.at(-1),t=(distance-s.offset)/s.d;
  return {x:s.a.x+s.dx*t,y:s.a.y+s.dy*t,dir:Math.abs(s.dx)>Math.abs(s.dy)?s.dx>0?"east":"west":s.dy>0?"south":"north"};
 };
}
function drawMap(c,w,h,path,image,position,drawHero,elapsed){
 const xs=path.points.map(p=>p.x),ys=path.points.map(p=>p.y);
 const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
 const z=Math.min(w*.74/Math.max(12,width),h*.58/Math.max(12,height));
 const ox=(w-width*z)/2-left*z,oy=(h-height*z)/2-top*z+6;
 const X=p=>ox+p.x*z,Y=p=>oy+p.y*z;
 c.fillStyle="#bca578";c.fillRect(0,0,w,h);
 if(image&&!path.sketch)c.drawImage(image,ox,oy,image.width*z,image.height*z);
 else if(path.sketch){
  c.strokeStyle="#527e80";c.lineWidth=9;c.beginPath();c.moveTo(0,h*.65);c.bezierCurveTo(w*.37,h*.38,w*.6,h*.94,w,h*.66);c.stroke();
  c.fillStyle="#213937";c.font="italic 17px Georgia";c.fillText("Nyra",w*.62,h*.8);
 }
 const shade=c.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,Math.max(w,h)*.6);
 shade.addColorStop(0,"#37220908");shade.addColorStop(1,"#170e06aa");c.fillStyle=shade;c.fillRect(0,0,w,h);
 c.lineJoin="round";c.lineCap="round";
 c.beginPath();for(const p of path.points)c.lineTo(X(p),Y(p));
 c.strokeStyle="#3b241d";c.lineWidth=6;c.stroke();c.setLineDash([3,6]);c.lineWidth=2;c.strokeStyle="#f1d9a2";c.stroke();c.setLineDash([]);
 c.beginPath();for(let i=0;i<position.progress*160;i++){const p=position.sample(i/160);c.lineTo(X(p),Y(p));}
 c.lineTo(X(position),Y(position));c.strokeStyle="#ffcc57";c.lineWidth=4;c.stroke();
 for(const p of [path.points[0],path.points.at(-1)]){
  c.beginPath();c.arc(X(p),Y(p),7,0,Math.PI*2);c.fillStyle="#501d15";c.fill();c.strokeStyle="#ffe7a4";c.lineWidth=2;c.stroke();
 }
 const x=X(position),y=Y(position),size=Math.min(46,h*.2);
 c.fillStyle="#1e130a85";c.beginPath();c.ellipse(x,y,15,5,0,0,Math.PI*2);c.fill();
 c.imageSmoothingEnabled=false;
 const frame=drawHero(c,position.dir,x,y-size*.38,size,elapsed);
 c.imageSmoothingEnabled=true;
 if(!frame){c.fillStyle="#fff1ba";c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill();}
 return frame;
}
export async function playJourney({atlas,from,to,route,minutes,drawHero,clock,recent,onEncounter,random=Math.random}){
 const path=journeyPath(atlas,from,to,route),sample=measurePath(path.points);
 const event=rollRoadEvent(minutes,path.terrain,random,clock,recent);
 const image=new Image();
 image.src=new URL("../"+atlas.worldViews.geographic.image,import.meta.url);
 const panel=document.createElement("dialog");panel.id="roadJourney";panel.setAttribute("aria-label","Podróż");
 panel.innerHTML='<header><small></small><strong></strong></header><canvas></canvas><footer><span></span><progress max="1"></progress><button type="button">Pomiń marsz</button></footer><section hidden aria-live="polite"><small>SPOTKANIE NA SZLAKU</small><h2></h2><p></p><button id="roadAccept" type="button"></button><button id="roadPass" type="button">Idź dalej bez postoju</button></section>';
 const el=s=>panel.querySelector(s),canvas=el("canvas"),ctx=canvas.getContext("2d"),box=el("section"),skip=el("footer button");
 el("header small").textContent=path.sketch?"NYRA  /  SZKIC DROGI":"DOLINA KORONNA";
 el("strong").textContent=path.start+"  →  "+path.end;
 document.body.append(panel);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const duration=reduced?650:Math.min(8500,2800+minutes*23);
 let previous,elapsed=0,choice=null,answered=false,fast=false,frame;
 skip.onclick=()=>{fast=true;};
 panel.oncancel=e=>{e.preventDefault();if(box.hidden)fast=true;};
 panel.onkeydown=e=>e.stopPropagation();
 try{
  panel.showModal();
  return await new Promise((resolve,reject)=>{
   function tick(now){
    try{
     if(!document.hidden)elapsed+=Math.min(80,now-(previous??now));
     previous=now;
     const waiting=event&&!answered;
     const progress=Math.min(fast?1:elapsed/duration,waiting?event.at:1);
     const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
     if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
     ctx.setTransform(dpr,0,0,dpr,0,0);
     const position=sample(reduced&&progress<1?0:progress);
     const sprite=drawMap(ctx,w,h,path,image.naturalWidth?image:null,{...position,sample,progress},drawHero,elapsed);
     panel.dataset.clip=sprite?.clip||"marker";
     el("progress").value=progress;
     el("footer span").textContent=Math.round(progress*minutes)+(choice?.cost||0)+" / "+(minutes+(choice?.cost||0))+" min";
     if(waiting&&progress>=event.at){
      box.hidden=false;skip.disabled=true;el("h2").textContent=event.title;el("p").textContent=event.body;
      const accept=el("#roadAccept"),pass=el("#roadPass");
      accept.textContent=event.action+" · "+(event.cost>0?"+":"")+event.cost+" min"+(event.reward?" · "+event.reward:"");
      const resume=selected=>{
       if(answered)return;answered=true;choice=selected;box.hidden=true;skip.disabled=false;previous=null;elapsed=duration*event.at;
       skip.focus();frame=requestAnimationFrame(tick);
      };
      accept.onclick=()=>resume(event);pass.onclick=()=>resume(null);pass.focus();return;
     }
     if(progress>=1){if(event)onEncounter?.(event.id);resolve(choice);return;}
     frame=requestAnimationFrame(tick);
    }catch(error){reject(error);}
   }
   frame=requestAnimationFrame(tick);
  });
 }finally{cancelAnimationFrame(frame);panel.close();panel.remove();}
}
