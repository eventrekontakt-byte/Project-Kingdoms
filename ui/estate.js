import {workshopTools,renderEstateWorkshop} from "./estate-workshop.js?v=1.0.0";
import {grant,plans,roofs,capacity,stages,amount,shape,fits} from "../engine/estate.js?v=1.0.0";

const directions=["północ","wschód","południe","zachód"];
const price=([w,p,m])=>w+" drewna · "+p+" desek · "+m+" min";
export function openEstate(m,state,save,close,route){
 const dialog=document.createElement("dialog");
 dialog.id="estatePanel";dialog.setAttribute("aria-label","Posiadłość");
 document.body.append(dialog);
 let id=[...m.plots.values()].find(p=>p.cells.has(m.key(state.player.x,state.player.y)))?.id||grant;
 let tool="bed",confirm=false,notice="",failed=false,workshopPos=null;
 const productionSettings={recipe:null,method:"standard",batches:1};
 const selected=Object.keys(m.get()).find(k=>m.plots.has(k));
 if(!m.plots.get(id).cells.has(m.key(state.player.x,state.player.y))&&selected)id=selected;
 function render(){
  const top=dialog.scrollTop;
  dialog.replaceChildren();
  function el(tag,text,parent=dialog){
   const a=document.createElement(tag);a.textContent=text;parent.append(a);return a;
  }
  el("style",`
 #estatePanel{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,630px);max-height:90dvh;overflow:auto;overscroll-behavior:contain;color:#efe9d4;background:#152523;border:1px solid #b69a61;border-radius:14px;padding:14px;font:15px/1.45 system-ui;text-align:left;touch-action:pan-y}
 #estatePanel::backdrop{background:#020a10bb}
 #estatePanel header{position:sticky;top:-14px;background:#152523;z-index:2;padding:7px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center;justify-content:stretch;min-width:0;width:100%;height:auto}
 #estatePanel header>strong{grid-column:1;grid-row:1;min-width:0;font:700 18px/1.2 Georgia,serif;overflow-wrap:anywhere}
 #estatePanel header>button:first-child{grid-column:2;grid-row:1;justify-self:end;float:none!important;margin:0;padding:5px 8px;min-height:32px;font-size:13px}
 #estatePanel header>div{grid-column:1/-1;min-width:0;font-size:12px;line-height:1.25;overflow-wrap:anywhere}
 #estatePanel header>button:not(:first-child){grid-column:1/-1;justify-self:start}
 #estatePanel header::before,#estatePanel header::after{display:none}
 #estatePanel strong{color:#f3cd85;font-size:18px}
 #estatePanel p{margin:8px 0}
 #estatePanel :is(button,input,select){box-sizing:border-box;min-height:38px;padding:7px;margin:2px;border:1px solid #658276;background:#233c36;color:inherit;font:inherit;width:auto;border-radius:6px;cursor:pointer;max-width:98%}
 #estatePanel button:hover,#estatePanel .chosen{background:#95672e;color:white}
 #estatePanel select{width:98%}
 #estatePanel .land{display:grid;gap:2px;max-width:100%;margin:12px auto}
 #estatePanel .land button{border:0;min-width:0;width:100%;min-height:0;aspect-ratio:1;margin:0;padding:0;border-radius:3px;font-size:13px;font-weight:bold}
 #estatePanel .land button:enabled:hover{outline:2px solid #efd392}
 #estatePanel .land button:disabled{opacity:1;cursor:default}
 #estatePanel section{border-top:1px solid #51635b;margin-top:12px;padding-top:10px}
 #estatePanel [data-workshop-position]{scroll-margin-top:80px}
 #estatePanel .estate-workshop{background:#1b2c26;border:1px solid #586b56;border-radius:8px;padding:8px;margin:9px 0}
 #estatePanel .estate-workshop h4{margin:12px 0 4px;color:#e9d4a0}
 #estatePanel .estate-workshop-metrics,#estatePanel .estate-workshop-settings,#estatePanel .estate-workshop-preview,#estatePanel .estate-workshop-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 #estatePanel .estate-workshop-metrics span,#estatePanel .estate-workshop-plan,#estatePanel .estate-workshop-order{border:1px solid #53675a;background:#243831;border-radius:5px;padding:6px;min-width:0}
 #estatePanel .estate-workshop-plan{font-size:12px;line-height:1.35;overflow-wrap:anywhere}
 #estatePanel .estate-workshop-plan span{display:block;margin-top:3px}
 #estatePanel .estate-workshop .available{color:#b4d8a1}#estatePanel .estate-workshop .missing{color:#edab96}
 #estatePanel .estate-workshop-settings input{width:98%}
 #estatePanel .estate-workshop button:disabled{opacity:.42;cursor:not-allowed}
 #estatePanel .estate-workshop-order{margin:5px 0;font-size:13px}
 #estatePanel .estate-workshop-order progress{display:block;width:100%;accent-color:#c5b066}
 #estatePanel .estate-workshop-stock{display:grid;grid-template-columns:36px minmax(0,1fr) 60px auto;align-items:center;gap:3px;font-size:12px;padding:4px 0;border-bottom:1px solid #42554a}
 #estatePanel .estate-workshop-stock img{width:36px;height:36px;object-fit:contain}
 #estatePanel .estate-workshop-stock input{width:58px;padding:3px}
 #estatePanel .estate-workshop-stock button{font-size:12px;padding:5px}
 #estatePanel .estate-workshop input[type=checkbox]{min-height:0;width:18px}
 `);
  const btn=(title,fn,parent,selected=false)=>{
   const a=el("button",title,parent);a.type="button";if(selected)a.className="chosen";
   a.onclick=()=>{if(a.isConnected)fn();};return a;
  };
  function action(op,args){
   try{m.change(id,op,args);if(op==="workshop_install")workshopPos=args.pos;else if(op==="workshop_remove")workshopPos=null;confirm=false;failed=!save();notice=failed?"Zmiany tylko w pamięci. Ponów zapis.":"Zapisano w DEV.";}
   catch(e){notice=e.message;}
   render();
   if(op==="workshop_install"&&!failed)dialog.querySelector?.("[data-workshop-position]")?.scrollIntoView?.({block:"start"});
  }
  const p=m.plots.get(id),f=p.fronts[0],r=m.get()[id],b=r?.building;
  const header=el("header","");
  btn("Zamknij",()=>dialog.close(),header).style.float="right";
  el("strong","Posiadłość · Brzezina",header);
  el("div",amount(state,"coins")+" monet · "+amount(state,"wood")+" drewna · "+amount(state,"plank")+" desek",header);
  if(notice)el("div",notice,header).style.color="#ffcc87";
  if(failed)btn("Ponów zapis",()=>{failed=!save();if(!failed)notice="Zapisano.";render();},header);
  const select=el("select","");select.setAttribute("aria-label","Wybór działki");
  for(const q of m.plots.values()){
   const owner=m.get()[q.id];
   const option=el("option",q.id.split(".").pop()+" · "+q.cells.size+" pól · "+(owner?"Twoja · "+owner.name:q.price?q.price+" monet":"Nadanie DEV"),select);
   option.value=q.id;option.selected=q.id===id;
  }
  select.onchange=()=>{id=select.value;notice="";confirm=false;workshopPos=null;render();dialog.scrollTop=0;};
  el("p","Wjazd ("+f.x+", "+f.y+") · Twoja pozycja ("+state.player.x+", "+state.player.y+")");
  if(route)btn("Idź do wjazdu",()=>{const result=route(f);if(result===true)dialog.close();else{notice=result;render();}});
  if(!r){
   el("p",p.price?"Po zakupie możesz zaprojektować jeden budynek.":"Nadanie startowe obejmuje 5 sztuk drewna i 6 desek tylko do prac na tej działce.");
   btn(p.price?"Kup za "+p.price+" monet":"Odbierz działkę",()=>action("buy"));
  }else{
   const name=el("input","");name.value=r.name;name.maxLength=30;name.setAttribute("aria-label","Nazwa posiadłości");
   btn("Zmień nazwę",()=>action("name",{name:name.value}));
   if(r.logs||r.boards)el("p","Pozostało z nadania · "+r.logs+" drewna · "+r.boards+" desek");
   if(!b?.stage){
    el("p","Wybierz projekt. Dotknij pola, by ustawić lewy górny róg.");
    function suggest(type,side,fallback=false){
     const a=m.suggest(p,type,side)||(fallback?[0,1,2,3].map(d=>m.suggest(p,type,d)).find(Boolean):null);
     if(a)action("plan",a);else{notice="Brak miejsca w tym ustawieniu.";render();}
    }
    plans.forEach((v,i)=>btn(v.name+" "+v.w+"×"+v.h,()=>suggest(i,b?.side??Math.max(0,["north","east","south","west"].indexOf(f.direction)),true),dialog,b?.type===i));
    if(b)btn("Obróć ↻",()=>{
     const side=(b.side+1)%4,next={...b,side};
     if(m.legal(p,next))action("plan",next);else suggest(b.type,side);
    });
   }
  }
  function grid(cols,rows,cell){
   const g=el("div","");g.className="land";g.style.width=cols*38+"px";g.style.gridTemplateColumns="repeat("+cols+",minmax(0,1fr))";
   for(let i=0;i<cols*rows;i++){
    const c=cell(i%cols,Math.floor(i/cols),i);
    if(!c){el("span","",g);continue;}
    const [label,color,fn,title]=c,a=btn(label,fn,g);a.style.background=color;a.disabled=!fn;a.setAttribute("aria-label",title);a.title=title;
   }
  }
  const d=b&&shape(b);
  grid(p.right-p.left+1,p.bottom-p.top+1,(u,v)=>{
   const x=p.left+u,y=p.top+v;
   if(!p.cells.has(m.key(x,y)))return;
   const house=b&&fits(b,x,y),door=d&&x===d.x&&y===d.y,front=x===f.x&&y===f.y;
   return [door?"◆":front?"W":x===state.player.x&&y===state.player.y?"●":"",house?roofs[b.roof]:front?"#a57836":"#42624a",
    b&&!b.stage?()=>action("plan",{...b,x,y}):null,"Pole "+x+", "+y];
  });
  el("p","W · wjazd     ◆ · drzwi     ● · gracz");
  if(b){
   const plan=plans[b.type];el("strong",plan.name+" · "+stages[b.stage]+" · wejście na "+directions[b.side]);
   if(b.stage<3){
    el("p","Do ukończenia · "+price(plan.steps.slice(b.stage).reduce((a,c)=>a.map((n,i)=>n+c[i]),[0,0,0])));
    btn(["Połóż fundamenty","Wznieś konstrukcję","Wykończ budynek"][b.stage]+" · "+price(plan.steps[b.stage]),()=>action("build",{stage:b.stage}));
   }
   el("p","Pokrycie dachu");
   ["Cegła","Mech","Łupek"].forEach((label,roof)=>btn(label,()=>action("roof",{roof}),dialog,b.roof===roof));
   if(b.stage===3){
    el("section","Wyposażenie · wybierz mebel, potem wolne pole. Przenoszenie jest bezpłatne.");
    for(const [item,label,n] of [["bed","Łóżko",2],["chest","Skrzynia +16",1]])
     btn(label+(b[item]==null?" · deski ×"+n+" · 15 min":" · przenieś"),()=>{tool=item;render();},dialog,tool===item);
    workshopTools({el,btn,dialog,tool,choose:value=>{tool=value;render();}});
    grid(d.W*2,d.H*2,(x,y,pos)=>[pos===b.bed?"Ł":pos===b.chest?"S":b.workshops?.[pos]?"W":"",b.workshops?.[pos]?pos===workshopPos?"#b38b46":"#58745d":"#775639",()=>{
     if(b.workshops?.[pos]){workshopPos=pos;render();dialog.querySelector?.("[data-workshop-position]")?.scrollIntoView?.({block:"start"});return;}
     if(tool.startsWith("workshop:"))action("workshop_install",{kind:tool.split(":")[1],pos});
     else action("furnish",{item:tool,pos});
    },"Wnętrze "+(pos+1)+(b.workshops?.[pos]?" · warsztat":"")]);
    if(workshopPos!==null&&b.workshops?.[workshopPos])renderEstateWorkshop({el,btn,dialog,state,b,pos:workshopPos,action,settings:productionSettings});
    el("section","Na działce lub przy wjeździe · magazyn "+(r.wood+r.plank)+"/"+capacity(b));
    for(const item of ["wood","plank"]){
     const line=el("div",(item==="wood"?"Drewno":"Deski")+" × "+r[item]+" ");
     btn("Odłóż",()=>action("store",{item}),line);btn("Zabierz",()=>action("take",{item}),line);
    }
    if(b.bed!=null)for(const minutes of [60,480])btn("Odpocznij "+minutes/60+" godz.",()=>action("rest",{minutes}));
   }
   el("section","Do prac i magazynu użyjesz legalnych, niezałożonych przedmiotów zwykłej jakości w pełnym stanie.");
   if(confirm){
    el("p","Stracisz budynek, wyposażenie i zużyte materiały. Działka pozostanie twoja.");
    btn("Potwierdź",()=>action("remove",{confirm:true}));btn("Wróć",()=>{confirm=false;render();});
   }else btn(b.stage?"Rozbierz · 30 min":"Usuń projekt",()=>{confirm=true;render();dialog.scrollTop=dialog.scrollHeight;});
  }
  dialog.scrollTop=top;
 }
 dialog.onclose=()=>{dialog.remove();close();};render();dialog.showModal();
}

export function drawEstate(ctx,m,cx,cy,w,h,size){
 ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);
 for(const [id,r] of Object.entries(m.get())){
  const p=m.plots.get(id),f=p.fronts[0],b=r.building;
  ctx.fillStyle="#f1cc7d";ctx.fillRect(f.x+.4,f.y+.15,.2,.8);ctx.fillRect(f.x+.45,f.y+.15,.47,.3);
  if(!b)continue;
  const {W,H,x,y}=shape(b);
  ctx.save();ctx.translate(b.x,b.y);
  ctx.fillStyle=b.stage?"#45372c":"#f2df9138";ctx.fillRect(0,0,W,H);
  ctx.lineWidth=.09;ctx.strokeStyle=b.stage?"#bba58c":"#f8d291";
  if(!b.stage)ctx.setLineDash([.2,.12]);
  ctx.strokeRect(.05,.05,W-.1,H-.1);
  if(b.stage){
   ctx.fillStyle="#887868";ctx.fillRect(.18,.18,W-.36,H-.36);
   for(let i=0;i<W;i++){
    ctx.fillStyle="#51331e";ctx.fillRect(i+.08,.1,.16,H-.2);
    if(b.stage>1){
     ctx.fillStyle="#c09367";ctx.fillRect(i+.24,.15,.82,H-.37);
     ctx.fillStyle="#543a27";ctx.fillRect(i+.38,H-.86,.5,.5);
     ctx.fillStyle="#ffda88";ctx.fillRect(i+.45,H-.79,.34,.33);
    }
   }
  }
  if(b.stage===3){
   ctx.fillStyle=roofs[b.roof];ctx.fillRect(0,0,W,H-1);
   ctx.fillStyle="#0003";ctx.fillRect(0,0,W,(H-1)/2);
   for(let j=.1;j<H-1;j+=.25)ctx.fillRect(0,j,W,.045);
   ctx.fillStyle="#f9e1b14d";ctx.fillRect(0,(H-1)/2,W,.12);
   ctx.fillStyle="#53413c";ctx.fillRect(.38,.18,.48,.7);ctx.fillStyle="#b49e88";ctx.fillRect(.32,.13,.6,.23);
  }
  ctx.fillStyle="#40291c";ctx.fillRect(x-b.x+.16,y-b.y+.12,.68,.86);
  ctx.fillStyle="#f4c368";ctx.fillRect(x-b.x+.28,y-b.y+.28,.44,.28);
  ctx.restore();
 }
 ctx.restore();
}
