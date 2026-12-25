import {drawInteriorTile,drawInteriorFurniture} from "../engine/mfs/interior-renderer.js?v=1.0.0";
import {workshopTools,renderEstateWorkshop} from "./estate-workshop.js?v=1.0.0";
import {roomLayout,crops,quote,percent,footprint,yardTypes,stains,flooring,grant,plans,roofs,capacity,stages,amount,shape,fits,condition,repairLabels,availableTargets,maintenanceJob,salvage,abandoned,furnished} from "../engine/estate.js?v=1.0.0";

const directions=["północ","wschód","południe","zachód"];
const price=([w,p,m])=>w+" drewna · "+p+" desek · "+m+" min";
function surface(f,x,y){
 const angle=f.style===2?((x+y)%2?45:135):f.style===1?90:0;
 const width=[8,13,6][f.style];
 return "repeating-linear-gradient("+angle+"deg,#21150970 0 1px,transparent 1px "+width+"px),"+stains[f.tint];
}
export function openEstate(m,state,save,close,route){
 const indoors=m.indoors();
 const dialog=document.createElement("dialog");
 dialog.id="estatePanel";dialog.setAttribute("aria-label","Posiadłość");
 document.body.append(dialog);
 let id=indoors||[...m.plots.values()].find(p=>p.cells.has(m.key(state.player.x,state.player.y)))?.id||grant;
 let outside="",size=0,style=0,tint=0,tool="bed",confirm=false,notice="",failed=false,workshopPos=null,removeTarget=null;
 const productionSettings={recipe:null,method:"standard",batches:1};
 const selected=Object.keys(m.get()).find(k=>m.plots.has(k));
 if(!indoors&&!m.plots.get(id).cells.has(m.key(state.player.x,state.player.y))&&selected)id=selected;
 function render(){
  const top=dialog.scrollTop;
  dialog.onkeydown=null;dialog.replaceChildren();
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
   try{m.change(id,op,args);if(op==="workshop_install")workshopPos=args.pos;else if(op==="workshop_remove")workshopPos=null;confirm=false;removeTarget=null;failed=!save();notice=failed?"Zmiany tylko w pamięci. Ponów zapis.":"Zapisano.";}
   catch(e){notice=e.message;}
   render();
   if(op==="workshop_install"&&!failed)dialog.querySelector?.("[data-workshop-position]")?.scrollIntoView?.({block:"start"});
  }
  const p=m.plots.get(id),f=p.fronts[0],r=m.get()[id],b=r?.building,offer=m.offer(id),cost=m.priceFor(id);
  const header=el("header","");
  btn("Zamknij",()=>dialog.close(),header).style.float="right";
  el("strong","Posiadłość · Brzezina",header);
  el("div",amount(state,"coins")+" monet · "+amount(state,"wood")+" drewna · "+amount(state,"plank")+" desek",header);
  if(notice)el("div",notice,header).style.color="#ffcc87";
  if(failed)btn("Ponów zapis",()=>{failed=!save();if(!failed)notice="Zapisano.";render();},header);
  if(!indoors){
  const select=el("select","");select.setAttribute("aria-label","Wybór działki");
  for(const q of m.plots.values()){
   const owner=m.get()[q.id];
   const option=el("option",q.id.split(".").pop()+" · "+(owner?"Twoja · "+owner.name:(m.offer(q.id)?.name||"Pusta działka")+" · "+(m.priceFor(q.id)?m.priceFor(q.id)+" monet":"Bezpłatne nadanie")),select);
   option.value=q.id;option.selected=q.id===id;
  }
  select.onchange=()=>{id=select.value;outside="";notice="";confirm=false;removeTarget=null;workshopPos=null;render();dialog.scrollTop=0;};
  el("p","Wjazd ("+f.x+", "+f.y+") · Twoja pozycja ("+state.player.x+", "+state.player.y+")");
  if(route)btn("Idź do wjazdu",()=>{const result=route(f);if(result===true)dialog.close();else{notice=result;render();}});
  }
  const here=m.inside(p),job=r?.job;
  const estimate=(kind,a={})=>{
   const [wood,plank,n]=quote(kind,b,a);
   return wood+" drewna · "+plank+" desek · "+n+" × F";
  };
  if(r&&!here)el("p","Wejdź na działkę, by budować. Wybierz trasę do wjazdu.");
  if(!r){
   el("strong",offer?.name||"Pusta działka");
   el("p",id===abandoned?"Darmowe nadanie od sołtysa. Ściany, podłoga i stare meble wymagają remontu.":id===furnished?"Gotowy dom z podłogą, łóżkiem i skrzynią. Wszystkie elementy sprawne.":id===grant?"Pusta działka z 5 szt. drewna i 6 deskami na budowę.":"Po zakupie możesz sam zaprojektować budynek i ogród.");
   if(offer)for(const t of availableTargets(offer.plan))el("p",repairLabels[t]+" · "+condition(offer.plan,t)+"%");
   if(!m.unlocked())el("p","Nadania i sprzedaż otworzy sołtys po zakończeniu sprawy starego młyna.");
   else btn(cost?"Kup za "+cost+" monet":offer?"Przyjmij opuszczony dom":"Odbierz działkę",()=>action("buy")).disabled=amount(state,"coins")<cost;
  }else{
   if(!here){dialog.scrollTop=0;return;}
   if(!indoors){
   if(m.atDoor(r))el("p","Przejdź przez otwarte drzwi. E obsługuje zamek i skrzydło drzwi.");
   else if(b?.stage===3){
    const d=shape(b);
    el("p","Drzwi ("+d.entryX+", "+d.entryY+") · przejdź przez próg");
    if(route)btn("Podejdź do drzwi",()=>{const result=route({x:d.entryX,y:d.entryY});if(result===true)dialog.close();else{notice=result;render();}});
   }
   for(const [index,a] of (r.yard||[]).entries())if(a.kind==="field"){
    const info=m.status(a),n=info.seeds;
    const row=el("section","Pole "+(a.size+2)+"×"+(a.size+2)+" ("+a.x+", "+a.y+") • "+info.label);
    if(!m.onField(a)){
     if(route)btn("Idź na pole",()=>{const result=route({x:a.x,y:a.y});if(result===true)dialog.close();else{notice=result;render();}},row);
     continue;
    }
    const farm=(task,crop)=>action("farm",{task,crop,index});
    if(!a.tilled)btn("Przekop • "+10*n+" min"+(id===grant&&!r.seedGrant?" · +3 ziarna":""),()=>farm("till"),row);
    else if(!a.crop){
     el("p","Siew • zużyjesz "+n+" szt. • "+5*n+" min",row);
     for(const [crop,[name,hours]] of Object.entries(crops))
      btn(name+" · "+hours+" h · masz "+amount(state,crop),()=>farm("sow",crop),row).disabled=amount(state,crop)<n;
    }else if(info.left){
     el("p","Przewidywany zbiór ×"+info.yieldCount+(a.watered?" • podlano":""),row);
     if(!a.watered)btn("Podlej • 1 porcja wody • +"+n+" plonu",()=>farm("water"),row);
    }else btn("Zbierz ×"+info.yieldCount,()=>farm("harvest"),row);
   }
   }
   if(!amount(state,"builder_kit"))btn(id===grant&&!r.kitClaimed?"Odbierz narzędzia budowlane":"Kup narzędzia · 8 monet",()=>action("kit"));
   else el("p","✓ Narzędzia w plecaku · 10 minut pracy za każde F");
   if(job){
    const [wood,plank]=quote(job.kind,b,job);
    const label=maintenanceJob(job)?(job.kind==="repair"?"Naprawa · "+repairLabels[job.target]:job.kind==="demolish"?"Rozbiórka domu":"Demontaż · "+repairLabels[job.target]):yardTypes[job.kind]||({house:plans[b?.type]?.name,bed:"Łóżko",chest:"Skrzynia",floor:"Podłoga · "+flooring[job.style]})[job.kind];
    el("strong",label+" · "+percent(job)+"% · "+job.done+"/"+job.total);
    const bar=el("progress","");bar.max=job.total;bar.value=job.done;bar.style.cssText="width:100%;accent-color:#dbab5d";
    el("p","Na placu · drewno "+job.wood+"/"+wood+" · deski "+job.plank+"/"+plank+" • Nadanie "+r.logs+" / "+r.boards);
    if(job.wood<wood||job.plank<plank)btn("Dostarcz materiały",()=>action("deliver"));
    else {
     const d=b&&shape(b);
     el("p",m.nearby(r)?"Pracuj klawiszem F lub przyciskiem.":maintenanceJob(job)?"Podejdź do wybranego elementu. Ściany i drzwi można również naprawić z zewnątrz.":yardTypes[job.kind]?"Podejdź do zaznaczonego miejsca.":job.kind==="house"?"Stań obok fundamentów.":"Stań przed drzwiami ("+d.entryX+", "+d.entryY+").");
     btn("F · Pracuj",()=>action("work")).disabled=!m.nearby(r);
    }
    if(!job.done&&!job.wood&&!job.plank)btn("Anuluj prace",()=>action("cancel"));
   }else{
   const name=el("input","");name.value=r.name;name.maxLength=30;name.setAttribute("aria-label","Nazwa posiadłości");
   btn("Zmień nazwę",()=>action("name",{name:name.value}));
   if(r.logs||r.boards)el("p","Pozostało z nadania · "+r.logs+" drewna · "+r.boards+" desek");
   if(!indoors){
   el("section","Ogród · wybierz obiekt, potem wskaż miejsce na planie");
   for(const [kind,label] of Object.entries(yardTypes))btn(label,()=>{outside=outside===kind?"":kind;render();},dialog,outside===kind);
   if(outside==="field")for(let i=0;i<3;i++)btn((i+2)+"×"+(i+2),()=>{size=i;render();},dialog,size===i);
   if(outside)el("p",estimate(outside,{size})+" · kliknij lewy górny róg, aby założyć plac.");
   if(!b?.stage){
    el("section","Budynek · wielkość i ustawienie");
    el("p","Wybierz projekt. Dotknij pola, by ustawić lewy górny róg.");
    function suggest(type,side,fallback=false){
     outside="";const a=m.suggest(p,type,side)||(fallback?[0,1,2,3].map(d=>m.suggest(p,type,d)).find(Boolean):null);
     if(a)action("plan",a);else{notice="Brak miejsca w tym ustawieniu.";render();}
    }
    plans.forEach((v,i)=>btn(v.name+" "+v.w+"×"+v.h,()=>suggest(i,b?.side??Math.max(0,["north","east","south","west"].indexOf(f.direction)),true),dialog,b?.type===i));
    if(b)btn("Obróć ↻",()=>{
     const side=(b.side+1)%4,next={...b,side};
     if(m.legal(p,next))action("plan",next);else suggest(b.type,side);
    });
   }
  }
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
  if(!indoors)grid(p.right-p.left+1,p.bottom-p.top+1,(u,v)=>{
   const x=p.left+u,y=p.top+v;
   if(!p.cells.has(m.key(x,y)))return;
   const shown=b||offer?.plan,sd=shown&&shape(shown),house=shown&&fits(shown,x,y),door=sd&&x===sd.x&&y===sd.y,front=x===f.x&&y===f.y;
   const obj=[...(r?.yard||[]),...(yardTypes[job?.kind]?[job]:[])].find(a=>footprint(a).some(([u,v])=>x===u&&y===v));
   if(obj)return [obj===job?"⚒":obj.kind==="field"?"≋":obj.kind==="table"?"T":"Ł",obj===job?"#bc873f":"#745133",null,yardTypes[obj.kind]];
   return [door?"◆":front?"W":x===state.player.x&&y===state.player.y?"●":"",house?roofs[shown.roof]:front?"#a57836":"#42624a",
    job?null:outside?()=>{const kind=outside;outside="";action("start",{kind,x,y,size});}:b&&!b.stage?()=>action("plan",{...b,x,y}):null,"Pole "+x+", "+y];
  });
  if(!indoors)el("p","W · wjazd     ◆ · drzwi     ● · gracz");
  if(job&&b?.stage===3&&!yardTypes[job.kind]){
   el("section","Wnętrze · prace w toku");
   grid(d.W*2,d.H*2,(x,y,pos)=>{
    const laid=job.kind==="floor"&&pos<Math.floor(d.W*d.H*4*job.done/job.total);
    return [pos===job.pos?"⚒":pos===b.bed?"Ł":pos===b.chest?"S":b.workshops?.[pos]?"W":"",
      pos===job.pos?"#bc873f":laid?stains[job.tint]:b.flooring?stains[b.flooring.tint]:"#77726a",null,"Wnętrze "+(pos+1)];
   });
  }
  if(b&&!job){
   const plan=plans[b.type];el("strong",plan.name+" · "+stages[b.stage]+" · wejście na "+directions[b.side]);
   if(b.stage<3){
    el("p","Kolor dachu · koszt zależy od pokrycia");
    ["Cegła","Mech","Łupek"].forEach((label,roof)=>btn(label,()=>action("roof",{roof}),dialog,b.roof===roof));
    el("p",estimate("house"));
    btn("Zatwierdź plac budowy",()=>action("start",{kind:"house"}));
   }
   if(b.stage===3){
    const maintenance=el("section","Stan techniczny i remont");
    maintenance.id="estateMaintenance";
    el("p","Wybierz element. Dostarcz drewno i deski, podejdź do niego i wykonaj pracę klawiszem F. Poniżej 25% łóżko i dodatkowy magazyn skrzyni są niedostępne.",maintenance);
    for(const target of availableTargets(b)){
     const hp=condition(b,target),row=el("div","",maintenance);
     row.style.cssText="padding:8px 0;border-bottom:1px solid #51635b";
     el("strong",repairLabels[target]+" · "+hp+"%",row).style.color=hp<25?"#eb997f":hp<70?"#e7c077":"#aed695";
     const bar=el("progress","",row);bar.max=100;bar.value=hp;bar.style.cssText="width:100%;accent-color:"+(hp<25?"#b65d48":hp<70?"#b58b44":"#67985d");
     if(hp<100){const args={kind:"repair",target,initial:hp};btn("Napraw · "+estimate("repair",args),()=>action("start",args),row);}
     if(["floor","bed","chest"].includes(target)){
      const reclaimed=salvage("dismantle",b,target,hp),args={kind:"dismantle",target,confirm:true};
      if(removeTarget===target){
       el("p","Odzyskasz "+reclaimed.wood+" drewna i "+reclaimed.plank+" desek. "+(target==="chest"?"Opróżnij dodatkowy magazyn.":""),row);
       btn("Potwierdź demontaż · "+estimate("dismantle",args),()=>action("start",args),row);btn("Anuluj",()=>{removeTarget=null;render();},row);
      }else btn("Rozmontuj",()=>{removeTarget=target;render();},row);
     }
    }
    el("section","Wnętrze · "+(b.flooring?flooring[b.flooring.style]:"stan deweloperski"));
    flooring.forEach((v,i)=>btn(v,()=>{style=i;render();},dialog,i===style));
    el("p","Wybarwienie");
    ["Miód","Kasztan","Orzech","Popiół"].forEach((v,i)=>btn(v,()=>{tint=i;render();},dialog,i===tint).style.borderBottom="6px solid "+stains[i]);
    const sample=el("div","");
    sample.style.cssText="height:42px;border-radius:4px;margin:6px;background:"+surface({style,tint},0,0);
    el("p",estimate("floor",{style}));
    btn("Zaplanuj podłogę",()=>action("start",{kind:"floor",style,tint}));
    el("section","Wyposażenie · wybierz mebel i wskaż miejsce na planie wnętrza.");
    for(const [item,label] of [["bed","Łóżko"],["chest","Skrzynia +16"]])
     btn(label+" · "+estimate(item),()=>{tool=item;render();},dialog,tool===item);
    workshopTools({el,btn,dialog,tool,choose:value=>{tool=value;render();}});
    const layout=roomLayout(b);
    el("p","◆ · wejście  Ł · łóżko  S · skrzynia  W · warsztat");
    grid(d.W*2,d.H*2,(x,y,pos)=>[pos===layout.start?"◆":pos===b.bed?"Ł":pos===b.chest?"S":b.workshops?.[pos]?"W":"",b.workshops?.[pos]?pos===workshopPos?"#b38b46":"#58745d":b.flooring?surface(b.flooring,x,y):"#77726a",()=>{
     if(pos===layout.start)return;
     if(b.workshops?.[pos]){workshopPos=pos;render();dialog.querySelector?.("[data-workshop-position]")?.scrollIntoView?.({block:"start"});return;}
     if(tool.startsWith("workshop:"))action("workshop_install",{kind:tool.split(":")[1],pos});
     else action("start",{kind:tool,pos});
    },"Wnętrze "+(pos+1)+(b.workshops?.[pos]?" · warsztat":"")]);
    if(workshopPos!==null&&b.workshops?.[workshopPos])renderEstateWorkshop({el,btn,dialog,state,b,pos:workshopPos,action,settings:productionSettings});
    el("section","Na działce lub przy wjeździe · magazyn "+(r.wood+r.plank)+"/"+capacity(b));
    for(const item of ["wood","plank"]){
     const line=el("div",(item==="wood"?"Drewno":"Deski")+" × "+r[item]+" ");
     btn("Odłóż",()=>action("store",{item}),line);btn("Zabierz",()=>action("take",{item}),line);
    }
    if(b.bed!=null&&condition(b,"bed")>=25)for(const minutes of [60,480])btn("Odpocznij "+minutes/60+" godz.",()=>action("rest",{minutes}));
   }
   el("section","Do prac i magazynu użyjesz legalnych, niezałożonych przedmiotów zwykłej jakości w pełnym stanie.");
   if(!indoors)if(confirm){
    if(b.stage===3){const recovered=salvage("demolish",b,"house",100);el("p","Działka pozostanie twoja. Opróżnij magazyn i usuń warsztaty. Odzysk z konstrukcji: "+recovered.wood+" drewna, "+recovered.plank+" desek.");
     btn("Potwierdź rozbiórkę · "+estimate("demolish"),()=>action("start",{kind:"demolish",confirm:true}));}
    else {el("p","Usuń projekt lub niedokończoną konstrukcję.");btn("Potwierdź",()=>action("remove",{confirm:true}));}btn("Wróć",()=>{confirm=false;render();});
   }else btn(b.stage===3?"Rozbierz budynek":b.stage?"Usuń konstrukcję":"Usuń projekt",()=>{confirm=true;render();dialog.scrollTop=dialog.scrollHeight;});
  }
  dialog.onkeydown=e=>{
   if(e.code==="KeyF"&&job){e.preventDefault();e.stopPropagation();if(!e.repeat)action("work");}
  };
  dialog.scrollTop=job?0:top;
 }
 const keyboard=e=>{
  if(dialog.open&&dialog.onkeydown&&e.code==="KeyF"&&!e.target?.matches?.("input,textarea,select")){
   e.stopImmediatePropagation();dialog.onkeydown(e);
  }
 };
 globalThis.addEventListener?.("keydown",keyboard,true);
 dialog.onclose=()=>{globalThis.removeEventListener?.("keydown",keyboard,true);dialog.remove();close();};render();dialog.showModal();
}

function damage(ctx,x,y,hp){
 if(hp>=100)return;
 ctx.save();ctx.translate(x,y);ctx.fillStyle="rgba(37,25,19,"+((100-hp)*.003)+")";ctx.fillRect(0,0,1,1);
 ctx.strokeStyle="#392b24";ctx.lineWidth=.035+(100-hp)*.0004;ctx.beginPath();ctx.moveTo(.25,.06);ctx.lineTo(.43,.34);ctx.lineTo(.30,.48);ctx.lineTo(.65,.94);ctx.stroke();
 if(hp<38){ctx.fillStyle="#281d17b0";ctx.fillRect(.12,.72,.23,.17);ctx.fillRect(.74,.16,.14,.21);}
 ctx.restore();
}
export function drawEstateRoom(ctx,scene,r,doors){
 const b=r.building,L=roomLayout(b);
 for(let y=0;y<scene.height;y++)for(let x=0;x<scene.width;x++){
  const t=scene.tile(x,y),i=(y-1)*L.cols+x-1;
  if(t==="wall"||t==="door"){
   drawInteriorTile(ctx,t,x,y);
   if(t==="door"){
    const d=scene.doors.get(y*scene.width+x);
    drawThreshold(ctx,x,y,doors?.[d.id]||d.initial);damage(ctx,x,y,condition(b,"door"));
   }else damage(ctx,x,y,condition(b,y===0?"wall0":x===scene.width-1?"wall1":y===scene.height-1?"wall2":"wall3"));
   continue;
  }
  const f=r.job?.kind==="floor"&&i<Math.floor(L.cols*L.rows*r.job.done/r.job.total)?r.job:b.flooring;
  drawInteriorTile(ctx,f?"wood":"stone",x,y);
  if(f){
   ctx.fillStyle=stains[f.tint]+"cd";ctx.fillRect(x,y,1,1);
   ctx.save();ctx.translate(x+.5,y+.5);ctx.rotate(f.style===1?Math.PI/2:f.style===2?(x+y)%2*Math.PI/2:0);
   ctx.fillStyle="#29180755";
   for(let j=0;j<(f.style===2?5:3);j++)ctx.fillRect(-.5,j/(f.style===2?5:3)-.5,1,.028);
   ctx.restore();
  }
  if(f)damage(ctx,x,y,condition(b,"floor"));
  if(t==="object"){
   const type=b.bed===i?"bed_single":b.chest===i?"crate":"workbench";
   drawInteriorFurniture(ctx,{type,geometry:{type:"rect",x,y,w:1,h:1},rotation:0});
   if(b.bed===i||b.chest===i)damage(ctx,x,y,condition(b,b.bed===i?"bed":"chest"));
  }else if(r.job?.pos===i){ctx.fillStyle="#ffca6975";ctx.fillRect(x+.09,y+.09,.82,.82);}
 }
}
function drawThreshold(ctx,x,y,status){
 ctx.fillStyle=status==="open"?"#241c16":status==="locked"?"#802d21":"#73462c";
 ctx.fillRect(x+.08,y+.04,.84,.92);
 ctx.fillStyle=status==="open"?"#f7cf80":"#deb864";
 if(status==="open")ctx.fillRect(x+.08,y+.82,.84,.12);
 else {ctx.fillRect(x+.12,y+.23,.76,.07);ctx.fillRect(x+.12,y+.72,.76,.07);ctx.fillRect(x+.65,y+.46,.12,.12);}
}
export function drawEstate(ctx,m,cx,cy,w,h,size,doors){
 ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);
 for(const [id,r] of Object.entries(m.display())){
  const p=m.plots.get(id),f=p.fronts[0],b=r.building;
  ctx.fillStyle=r.unowned?"#8b7b68":"#f1cc7d";ctx.fillRect(f.x+.4,f.y+.15,.2,.8);ctx.fillRect(f.x+.45,f.y+.15,.47,.3);
  ctx.save();ctx.strokeStyle="#f1cc7d99";ctx.lineWidth=.055;ctx.setLineDash([.2,.15]);
  ctx.strokeRect(p.left,p.top,p.right-p.left+1,p.bottom-p.top+1);ctx.restore();
  for(const a of [...(r.yard||[]),...(yardTypes[r.job?.kind]?[r.job]:[])]){
   const field=a.kind==="field"&&a!==r.job?m.status(a):null;
   for(const [u,v] of footprint(a)){
    ctx.fillStyle=a===r.job?"#b8834188":a.kind==="field"?"#6e482f":"#493323";
    ctx.fillRect(u,v+.08,1,.84);
    ctx.fillStyle=a===r.job?"#eac382":a.kind==="field"?"#956445":"#be8954";
    for(let i=0;i<3;i++)ctx.fillRect(u+.03,v+.15+i*.23,.94,a.kind==="bench"?.12:.18);
    if(field&&a.tilled){
     ctx.fillStyle=a.watered?"#422d20":"#613c26";
     ctx.fillRect(u,v,.99,.99);
     for(const dx of [.22,.5,.78]){
      ctx.fillStyle="#291a1377";ctx.fillRect(u+dx-.06,v,.12,.98);
      if(!a.crop)continue;
      for(const dy of [.4,.85]){
       const h=.09+field.progress*.0036;
       ctx.fillStyle="#70933d";ctx.fillRect(u+dx-.035,v+dy-h,.07,h);
       ctx.fillStyle=field.left?"#a7c456":field.color;
       ctx.fillRect(u+dx-.09,v+dy-h,.18,.12);
      }
     }
    }
   }
  }
  if(r.job){
   const a=r.job,t=yardTypes[a.kind]?a:b;
   ctx.fillStyle="#1b1916";ctx.fillRect(t.x,t.y-.22,2,.19);
   ctx.fillStyle="#e5b459";ctx.fillRect(t.x,t.y-.22,2*a.done/a.total,.19);
  }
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
  if(b.stage===3){
   drawThreshold(ctx,x-b.x,y-b.y,r.unowned?"locked":doors?.[id+".drzwi"]||"open");
   for(let i=0;i<W;i++){damage(ctx,i,0,condition(b,"wall0"));damage(ctx,i,H-1,condition(b,"wall2"));}
   for(let i=1;i<H-1;i++){damage(ctx,0,i,condition(b,"wall3"));damage(ctx,W-1,i,condition(b,"wall1"));}
   damage(ctx,x-b.x,y-b.y,condition(b,"door"));
  }
  ctx.restore();
 }
 ctx.restore();
}
