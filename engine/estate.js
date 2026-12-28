import {registerMfs,mfsScene} from "./mfs/core.js?v=0.3.29";
import {validWorkshop,workshopChange,syncEstateProduction,WORKSHOP_LIMIT} from "../systems/estate-production.js?v=1.0.0";
import {campaignMinute} from "../systems/world-items.js?v=1.6.0";
import {addItems,waterPortions} from "../systems/inventory.js?v=1.2.0";
import {advanceEncounterClock,restParty,combatActive} from "../systems/party-combat.js?v=1.8.30";

export const plans=[
 {name:"Chata",w:4,h:3,stock:8,steps:[[2,0,45],[3,1,90],[0,3,60]]},
 {name:"Spichlerz",w:3,h:3,stock:32,steps:[[1,0,30],[2,1,60],[0,2,45]]},
 {name:"Dwór",w:6,h:5,stock:20,steps:[[4,2,90],[6,3,150],[2,6,120]]},
 {name:"Dom",w:5,h:4,stock:14,steps:[[3,1,60],[4,2,120],[1,4,90]]}
];
export const crops={
 grain:["Zboże",48,"#e7b750"],
 "nature.gather_onion_wild":["Cebula",36,"#cf9263"],
 "nature.herb_mint":["Mięta",24,"#84cc96"],
 "nature.herb_chamomile":["Rumianek",30,"#fff4d2"]
};
export function cropStatus(a,clock){
 const seeds=a.size+1;
 if(!a.crop)return {seeds,label:a.tilled?"Gotowe do siewu":"Ugór"};
 const [name,hours,color]=crops[a.crop];
 const left=Math.max(0,a.sown+hours*60-campaignMinute(clock));
 const progress=Math.max(0,Math.floor(100*(1-left/(hours*60))));
 const yieldCount=seeds*(a.watered?4:3);
 return {seeds,name,color,left,progress,yieldCount,label:name+" · "+(left?progress+"% · "+Math.floor(left/60)+" h "+left%60+" min":"do zbioru ×"+yieldCount)};
}
export function roomLayout(b){
 const {W,H}=shape(b),cols=W*2,rows=H*2;
 const exit=[W,(H+1)*cols-1,(rows-1)*cols+W,H*cols][b.side];
 const cells=Array.from({length:cols*rows},(_,i)=>i);
 const free=i=>i>=0&&i<cells.length&&i!==b.bed&&i!==b.chest&&!b.workshops?.[i];
 const distance=(i,k)=>Math.abs(i%cols-k%cols)+Math.abs(Math.floor(i/cols)-Math.floor(k/cols));
 const start=cells.filter(free).sort((a,c)=>distance(a,exit)-distance(c,exit))[0];
 return {cols,rows,exit,start,free,distance};
}
function checkPassage(b,pos){
 const {start,cols,rows,free,distance}=roomLayout(b);
 check(pos!==start,"Zostaw wolne wejście.");
 const seen=new Set([start]);
 for(const i of seen)for(const k of [i-1,i+1,i-cols,i+cols])
  if(k!==pos&&free(k)&&distance(i,k)===1)seen.add(k);
 for(let i=0;i<cols*rows;i++)if(i!==pos&&free(i))
  check(seen.has(i),"To ustawienie odcina przejście. Wybierz inne miejsce.");
}
export const yardTypes={field:"Pole",bench:"Ławka",table:"Stół"};
export const flooring=["Sosna","Dąb","Parkiet"];
export const stains=["#c69760","#83512e","#624635","#a39c89"];
export const percent=j=>Math.floor(100*j.done/j.total);
export function quote(kind,b,a={}){
 if(kind==="repair"){
  const missing=100-a.initial,side=a.target.startsWith("wall"),{W,H}=shape(b);
  const span=a.target==="wall0"||a.target==="wall2"?W:H;
  return [side?Math.ceil(span*missing/150):0,Math.ceil(missing*(side?span:a.target==="floor"?W*H/2:2)/100),Math.max(1,Math.ceil(missing*(side?span:a.target==="floor"?W*H/2:2)/50))];
 }
 if(kind==="dismantle")return [0,0,a.target==="floor"?Math.max(3,shape(b).W*shape(b).H):3];
 if(kind==="demolish")return [0,0,Math.max(4,Math.ceil(shape(b).W*shape(b).H/2))];
 if(kind==="house"){
  const {W,H}=shape(b);
  return [Math.ceil((W+H)*.7),Math.ceil(W*H/3)+b.roof,Math.ceil(W*H/2)+b.roof];
 }
 if(kind==="floor"){
  const {W,H}=shape(b),n=Math.ceil(W*H*(3+a.style)/10);
  return [0,n,n+2];
 }
 if(kind==="field")return [a.size+1,0,(a.size+1)*2];
 return kind==="bed"?[0,2,4]:kind==="chest"?[0,1,2]:kind==="table"?[1,2,4]:[1,1,3];
}
export function footprint(a){
 const w=a.kind==="field"?a.size+2:2,h=a.kind==="field"?a.size+2:a.kind==="table"?2:1;
 return Array.from({length:w*h},(_,i)=>[a.x+i%w,a.y+Math.floor(i/w)]);
}
export const roofs=["#a34831","#47665a","#445375"];
export const stages=["Projekt","Fundamenty","Konstrukcja","Gotowy"];
export const grant="brzezina_001.p012";
export const abandoned="brzezina_001.p030", furnished="brzezina_001.p031";
export const repairLabels={wall0:"Ściana północna",wall1:"Ściana wschodnia",wall2:"Ściana południowa",wall3:"Ściana zachodnia",door:"Drzwi",floor:"Podłoga",bed:"Łóżko",chest:"Skrzynia"};
export const condition=(b,target)=>b?.condition?.[target]??100;
export const availableTargets=b=>b?.stage!==3?[]:Object.keys(repairLabels).filter(t=>t!=="floor"||b.flooring).filter(t=>!["bed","chest"].includes(t)||b[t]!=null);
const repairJobs=["repair","dismantle","demolish"];
export const maintenanceJob=j=>repairJobs.includes(j?.kind);
const validCondition=(b,v)=>v===undefined||v&&!Array.isArray(v)&&typeof v==="object"&&Object.entries(v).every(([k,n])=>availableTargets(b).includes(k)&&integer(n,100));
export function salvage(kind,b,target,initial){
 const quality=Math.max(0,Math.min(1,initial/100));
 if(kind==="demolish"){
  const [w,p]=quote("house",b);const mean=["wall0","wall1","wall2","wall3","door"].reduce((n,k)=>n+condition(b,k),0)/500;
  return {wood:Math.floor(w*mean*.5),plank:Math.floor(p*mean*.5)};
 }
 const [w,p]=target==="floor"?quote("floor",b,b.flooring):quote(target,b);
 return {wood:Math.floor(w*quality*.5),plank:Math.floor(p*quality*.5)};
}
const campaign=s=>!!s.player?.prologue;
export const canOffer=s=>s.quests?.["ch1.brzezina.mill.v1"]?.status==="success";
export const propertyUnlocked=s=>!campaign(s)||canOffer(s)&&s.buildingEdits?.propertyOfferV1===true;
const offerSpecs={
 [abandoned]:{name:"Opuszczona chata",price:0,plan:{x:37,y:22,type:0,side:2,roof:0,stage:3,bed:0,chest:5,flooring:{style:0,tint:3},condition:{wall0:32,wall1:54,wall2:18,wall3:67,door:45,floor:38,bed:12,chest:0}}},
 [furnished]:{name:"Skromny dom",price:110,plan:{x:79,y:34,type:0,side:2,roof:1,stage:3,bed:0,chest:5,flooring:{style:0,tint:0}}}
};
const check=(ok,msg="Nieprawidłowe dane posiadłości.")=>{if(!ok)throw Error(msg);};
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
export function shape(b){
 const {w,h}=plans[b.type],W=b.side%2?h:w,H=b.side%2?w:h;
 const dx=[0,1,0,-1][b.side],dy=[-1,0,1,0][b.side];
 const x=b.x+(dx<0?0:dx?W-1:Math.floor(W/2)),y=b.y+(dy<0?0:dy?H-1:Math.floor(H/2));
 return {W,H,x,y,entryX:x+dx,entryY:y+dy};
}
export function fits(b,x,y){const {W,H}=shape(b);return x>=b.x&&x<b.x+W&&y>=b.y&&y<b.y+H;}
export const capacity=b=>b?.stage===3?plans[b.type].stock+(b.chest!=null&&condition(b,"chest")>=25?16:0):0;
function usable(state,r,key){
 return r.itemId===key&&r.legal==="legal"&&r.condition===100&&r.quality==="normal"&&!r.customName&&!r.legacy&&
  Number.isSafeInteger(r.quantity)&&r.quantity>0&&!Object.values(state.equipment||{}).includes(r.uid);
}
export const amount=(state,key)=>state.inventory.reduce((sum,r)=>sum+(usable(state,r,key)?r.quantity:0),0);
function pay(state,key,n){
 check(amount(state,key)>=n,"Za mało zasobów.");
 for(const r of state.inventory)if(n&&usable(state,r,key)){const take=Math.min(n,r.quantity);r.quantity-=take;n-=take;}
 state.inventory=state.inventory.filter(r=>r.quantity>0);
}
export const estateMap=id=>id+".dom";
const doorId=id=>id+".drzwi";
function interior(id,r){
 const b=r.building,L=roomLayout(b),{cols,rows,exit,start}=L;
 const width=cols+2,height=rows+2,idx=(x,y)=>y*width+x;
 const room={id:estateMap(id),estate:id,name:r.name+" · "+plans[b.type].name,width,height,level:0,floorTile:b.flooring?"wood":"stone",
  tiles:Array(width*height).fill("wall"),elevation:new Int16Array(width*height),doors:new Map(),portals:new Map(),records:new Map(),objects:new Map(),places:[],
  tile(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<width&&y<height?this.tiles[idx(x,y)]:"void";},
  blocked(x,y){return ["wall","void","object"].includes(this.tile(x,y));}};
 for(let i=0;i<cols*rows;i++)room.tiles[idx(i%cols+1,Math.floor(i/cols)+1)]=L.free(i)?room.floorTile:"object";
 const {x,y,entryX,entryY}=shape(b);
 const dx=[0,1,0,-1][b.side],dy=[-1,0,1,0][b.side];
 const ix=exit%cols+1+dx,iy=Math.floor(exit/cols)+1+dy,k=idx(ix,iy);
 const door={id:doorId(id),name:"Drzwi · "+r.name,initial:"open",owner:"gracz",estate:id};
 room.tiles[k]="door";room.doors.set(k,door);
 room.portals.set(k,{map:"brzezina_001",floor:0,x:entryX,y:entryY});
 const arrival={map:room.id,floor:0,x:start%cols+1,y:Math.floor(start/cols)+1};
 room.places.push({...arrival,id:door.id,kind:"Przejście",name:"Wyjście"});
 return {room,arrival,door,x,y};
}
export function estateManager(bundle,state,actors=()=>[]){
 const s=bundle.scenes.get(bundle.spawn.map),w=s.width,key=(x,y)=>y*w+x;
 const occupied=new Set([...bundle.buildings.values()].map(b=>b.parcelId));
 const plots=new Map(),base=new Map();
 for(const p of bundle.parcels.values()){
  if(p.ownershipMode!=="standard"||p.plannedUse!=="flexible"||occupied.has(p.id))continue;
  const cells=[...p.cells],xs=cells.map(i=>i%w),ys=cells.map(i=>Math.floor(i/w));
  plots.set(p.id,{...p,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys),price:p.id===grant?0:Math.ceil(cells.length/2)});
  for(const k of cells)base.set(k,s.tiles[k]);
 }
 const get=()=>state.buildingEdits.estatesV1||{};
 const offer=id=>offerSpecs[id]||null;
 const priceFor=id=>offer(id)?.price??(campaign(state)&&id===grant?Math.ceil(plots.get(id).cells.size/2):plots.get(id).price);
 function display(records=get()){
  const out={...records};
  for(const [id,o] of Object.entries(offerSpecs))if(plots.has(id)&&!out[id])out[id]={name:o.name,building:o.plan,unowned:true};
  return out;
 }
 function age(){
  const day=state.clock.day;
  for(const r of Object.values(get())){
   const b=r.building;if(b?.stage!==3||r.job)continue;
   if(!Number.isInteger(b.conditionDay)){b.conditionDay=day;continue;}
   const weeks=Math.floor((day-b.conditionDay)/7);
   if(weeks<1)continue;
   // Storage capacity is preserved when a loaded chest gradually wears.
   for(const t of availableTargets(b)){
    const floor=t==="chest"&&r.wood+r.plank>plans[b.type].stock?25:0;
    (b.condition??={})[t]=Math.max(floor,condition(b,t)-weeks);
   }
   b.conditionDay+=weeks*7;
  }
 }
 function legal(p,b){
  if(!integer(b.type,plans.length-1)||!integer(b.side,3)||!integer(b.x,w-1)||!integer(b.y,s.height-1))return false;
  const {W,H,entryX,entryY}=shape(b);
  if(b.x+W>w||b.y+H>s.height)return false;
  for(let y=b.y;y<b.y+H;y++)for(let x=b.x;x<b.x+W;x++){
   const k=key(x,y);
   if(!p.cells.has(k)||base.get(k)!=="meadow"||s.objects.has(k)||((s.portals.has(k)||s.doors.has(k))&&!s.doors.get(k)?.estate)||
    (x===bundle.spawn.x&&y===bundle.spawn.y)||p.fronts.some(f=>f.x===x&&f.y===y))return false;
  }
  // Require a continuous path inside the parcel to its street frontage.
  const queue=[key(entryX,entryY)],seen=new Set(),front=p.fronts[0];
  if(entryX<0||entryX>=w)return false;
  for(let i=0;i<queue.length;i++){
   const k=queue[i],x=k%w,y=Math.floor(k/w);
   if(seen.has(k)||!p.cells.has(k)||fits(b,x,y)||base.get(k)!=="meadow")continue;
   if(x===front.x&&y===front.y)return true;
   seen.add(k);queue.push(k+w,k-w);if(x)queue.push(k-1);if(x<w-1)queue.push(k+1);
  }
  return false;
 }
 function clearYard(r,b){
  const d=shape(b);
  return !(r?.yard||[]).some(t=>footprint(t).some(([x,y])=>fits(b,x,y)||d.entryX===x&&d.entryY===y));
 }
 function suggest(p,type,side){
  for(let y=p.top;y<=p.bottom;y++)for(let x=p.left;x<=p.right;x++){
   const b={x,y,type,side};
   if(legal(p,b)&&!busy(b)&&clearYard(get()[p.id],b))return b;
  }
 }
 const busy=b=>[state.player,...actors()].some(a=>a.map===s.id&&fits(b,a.x,a.y));
 const indoors=()=>mfsScene(state.player.map)?.estate;
 const inside=p=>indoors()===p.id||state.player.map===s.id&&p.cells.has(key(state.player.x,state.player.y));
 const current=()=>[...plots.values()].find(inside);
 function yardValid(p,r,a){
  if(!Object.hasOwn(yardTypes,a.kind)||!integer(a.size,2)||!integer(a.x,w-1)||!integer(a.y,s.height-1))return false;
  const b=r.building,d=b&&shape(b);
  return footprint(a).every(([x,y])=>x<w&&p.cells.has(key(x,y))&&base.get(key(x,y))==="meadow"&&!s.objects.has(key(x,y))&&(!s.portals.has(key(x,y))||s.doors.get(key(x,y))?.estate)&&
   !p.fronts.some(f=>f.x===x&&f.y===y)&&(!b||!fits(b,x,y)&&(d.entryX!==x||d.entryY!==y))&&
   !(r.yard||[]).some(t=>t!==a&&footprint(t).some(([u,v])=>x===u&&y===v)));
 }
 function validateJob(p,r,j){
  const b=r.building;
  if(maintenanceJob(j)){
   check(b?.stage===3);
   if(j.kind==="repair"){
    check(availableTargets(b).includes(j.target)&&integer(j.initial,99));
    check(condition(b,j.target)===Math.floor(j.initial+(100-j.initial)*j.done/j.total));
   }else if(j.kind==="dismantle"){
    check(["floor","bed","chest"].includes(j.target)&&availableTargets(b).includes(j.target)&&integer(j.initial,100)&&condition(b,j.target)===j.initial);
   }else check(j.target==="house");
  }else if(j.kind==="house")check(b&&[1,2].includes(b.stage));
  else if(j.kind==="floor")check(b?.stage===3&&integer(j.style,2)&&integer(j.tint,3));
  else if(["bed","chest"].includes(j.kind)){
   check(b?.stage===3);const {W,H}=shape(b);
   check(integer(j.pos,W*H*4-1)&&j.pos!==b.bed&&j.pos!==b.chest&&!b.workshops?.[j.pos],"Wybierz wolne pole.");
  }else check(yardValid(p,r,j),"Obiekt koliduje z zabudową, wjazdem lub granicą.");
  const [wood,plank,total]=quote(j.kind,b,j);
  check(!j.done||j.wood===wood&&j.plank===plank);
  check(j.total===total&&integer(j.done,total-1)&&integer(j.wood,wood)&&integer(j.plank,plank));
 }
 function nearby(r){
  const j=r?.job;if(!j)return false;
  const {x,y}=state.player,b=r.building;
  if(maintenanceJob(j)){
   const d=shape(b),insideRoom=indoors();
   if(j.kind==="demolish")return !insideRoom&&x>=b.x-1&&x<=b.x+d.W&&y>=b.y-1&&y<=b.y+d.H;
   if(insideRoom){
    const L=roomLayout(b),target=j.target;
    if(target==="floor")return true;
    if(target==="wall0")return y===1;
    if(target==="wall1")return x===L.cols;
    if(target==="wall2")return y===L.rows;
    if(target==="wall3")return x===1;
    if(target==="door")return Math.abs(x-(L.exit%L.cols+1))+Math.abs(y-(Math.floor(L.exit/L.cols)+1))<=1;
    const pos=b[target];return Math.abs(x-(pos%L.cols+1))+Math.abs(y-(Math.floor(pos/L.cols)+1))===1;
   }
   if(j.target==="door")return atDoor(r);
   if(j.target==="wall0")return y===b.y-1&&x>=b.x&&x<b.x+d.W;
   if(j.target==="wall1")return x===b.x+d.W&&y>=b.y&&y<b.y+d.H;
   if(j.target==="wall2")return y===b.y+d.H&&x>=b.x&&x<b.x+d.W;
   if(j.target==="wall3")return x===b.x-1&&y>=b.y&&y<b.y+d.H;
   return false;
  }
  if(indoors())return ["floor","bed","chest"].includes(j.kind);
  if(j.kind==="house"){
   const {W,H}=shape(b);
   return x>=b.x-1&&x<=b.x+W&&y>=b.y-1&&y<=b.y+H;
  }
  if(Object.hasOwn(yardTypes,j.kind))return footprint(j).some(([u,v])=>Math.max(Math.abs(x-u),Math.abs(y-v))<=1);
  const d=shape(b);return x===d.entryX&&y===d.entryY;
 }
 function atDoor(r){
  if(r?.building?.stage!==3||state.player.map!==s.id)return false;
  const d=shape(r.building);
  return state.player.x===d.entryX&&state.player.y===d.entryY;
 }
 const onField=a=>state.player.map===s.id&&a?.kind==="field"&&footprint(a).some(([x,y])=>x===state.player.x&&y===state.player.y);
 function tend(p,r,{index,task,crop}){
  const a=r.yard?.[index];
  check(inside(p)&&integer(index,r.yard?.length-1)&&onField(a),"Stań na wybranym polu.");
  const status=cropStatus(a,state.clock),n=status.seeds;
  const spend=minutes=>check(advanceEncounterClock(state,minutes,"normal",minutes*60),"Zegar jest zatrzymany.");
  if(task==="till"){
   check(!a.tilled&&!a.crop,"Pole jest już przygotowane.");
   spend(10*n);a.tilled=true;
   if(p.id===grant&&!r.seedGrant){
    addItems(state.inventory,[{itemId:"grain",quantity:3}],{origin:"estate",legal:"legal",owner:"gracz"});r.seedGrant=true;
   }
  }else if(task==="sow"){
   check(a.tilled&&!a.crop&&Object.hasOwn(crops,crop),"Przygotuj puste pole.");
   check(amount(state,crop)>=n,"Za mało materiału siewnego w plecaku.");
   spend(5*n);pay(state,crop,n);a.crop=crop;a.sown=campaignMinute(state.clock);a.watered=false;
  }else if(task==="water"){
   check(a.crop&&status.left&&!a.watered,"Nie można teraz podlać pola.");
   const flask=state.inventory.find(row=>waterPortions(row)>0&&row.quantity===1);
   check(flask,"Napełnij bukłak przy źródle wody.");
   spend(5);flask.waterPortions--;a.watered=true;
  }else{
   check(task==="harvest"&&a.crop&&status.left===0,"Plon jeszcze nie dojrzał.");
   spend(10*n);
   addItems(state.inventory,[{itemId:a.crop,quantity:status.yieldCount}],{origin:"estate",legal:"legal",owner:"gracz"});
   delete a.crop;delete a.sown;delete a.watered;a.tilled=false;
  }
 }
 function freeForFurniture(p,b,pos){
  const cols=shape(b).W*2,x=pos%cols+1,y=Math.floor(pos/cols)+1;
  check(![state.player,...actors()].some(a=>a.map===estateMap(p.id)&&a.x===x&&a.y===y),"Ktoś stoi w miejscu mebla.");
 }
 function safeDemolition(p,r,b){
  check(!indoors()&&!busy(b)&&!(r.wood+r.plank)&&!Object.keys(b.workshops||{}).length,"Wyjdź z domu, opróżnij magazyn i usuń warsztaty.");
  check(!actors().some(a=>a.map===estateMap(p.id)),"Najpierw wyprowadź z domu drużynę.");
 }
 function manual(p,r,b,op,a){
  check(inside(p),"Wejdź na swoją działkę.");
  const j=r.job;
  if(op==="kit"){
   check(!amount(state,"builder_kit"),"Masz już narzędzia.");
   if(r.kitClaimed||p.id!==grant)pay(state,"coins",8);
   r.kitClaimed=true;
   addItems(state.inventory,[{itemId:"builder_kit",quantity:1}],{origin:"estate",legal:"legal",owner:"gracz"});
  }else if(op==="start"){
   check(Object.hasOwn(yardTypes,a.kind)||["house","floor","bed","chest",...repairJobs].includes(a.kind),"Nieznany projekt.");
   check(!j,"Dokończ rozpoczęte prace.");
   const {kind,pos,style,tint,x,y,size}=a;
   if(kind==="house"){
    check(b&&b.stage<3&&!busy(b),"Zejdź z obrysu budynku i poczekaj, aż plac będzie wolny.");
    b.stage=1;
   }
   if(["bed","chest"].includes(kind)){check(b?.stage===3,"Ukończ budynek.");checkPassage(b,pos);}
   if(kind==="floor")check(b?.stage===3,"Ukończ budynek.");
   if(maintenanceJob(a)){
    check(b?.stage===3,"Ukończ budynek.");
    if(kind==="demolish"){check(a.confirm===true,"Potwierdź rozbiórkę.");safeDemolition(p,r,b);a={...a,target:"house"};}
    else{
     check(availableTargets(b).includes(a.target),"Nie ma takiego elementu.");
     a={...a,initial:condition(b,a.target)};
     if(kind==="repair")check(a.initial<100,"Element jest sprawny.");
     else {check(["floor","bed","chest"].includes(a.target)&&a.confirm===true,"Potwierdź demontaż wyposażenia.");if(a.target==="chest")check(r.wood+r.plank<=plans[b.type].stock,"Najpierw opróżnij skrzynię.");}
    }
   }
   const total=quote(kind,b,a)[2];
   r.job={kind,total,wood:0,plank:0,done:0};
   if(maintenanceJob(a))Object.assign(r.job,{target:a.target,...(kind==="demolish"?{}:{initial:a.initial})});
   if(kind==="floor")Object.assign(r.job,{style,tint});
   if(kind==="bed"||kind==="chest")r.job.pos=pos;
   if(Object.hasOwn(yardTypes,kind))Object.assign(r.job,{x,y,size});
   validateJob(p,r,r.job);
  }else{
   check(j,"Brak zlecenia.");
   const [wood,plank]=quote(j.kind,b,j);
   if(op==="deliver"){
    let moved=0;
    for(const [item,stock,n] of [["wood","logs",wood],["plank","boards",plank]]){
     const local=Math.min(r[stock],n-j[item]),pack=Math.min(amount(state,item),n-j[item]-local);
     if(pack)pay(state,item,pack);
     r[stock]-=local;j[item]+=local+pack;moved+=local+pack;
    }
    check(moved,"Brak potrzebnych materiałów w plecaku lub nadaniu.");
   }else if(op==="cancel"){
    check(!j.done&&!j.wood&&!j.plank,"Prace już rozpoczęte.");
    if(j.kind==="house")b.stage=0;
    delete r.job;
   }else{
    check(nearby(r),"Podejdź do placu lub stań przed drzwiami.");
    check(amount(state,"builder_kit"),"Odbierz narzędzia w panelu B.");
    check(j.wood===wood&&j.plank===plank,"B · Dostarcz materiały na plac.");
    if(j.pos!=null&&j.done+1===j.total)freeForFurniture(p,b,j.pos);
    if(j.kind==="demolish")safeDemolition(p,r,b);
    if(j.kind==="dismantle"&&j.target==="chest")check(r.wood+r.plank<=plans[b.type].stock,"Najpierw opróżnij skrzynię.");
    check(advanceEncounterClock(state,10,"normal",600),"Zegar jest zatrzymany.");
    j.done++;
    if(j.kind==="house")b.stage=j.done===j.total?3:j.done*2>=j.total?2:1;
    if(j.kind==="repair")(b.condition??={})[j.target]=Math.floor(j.initial+(100-j.initial)*j.done/j.total);
    if(j.done===j.total){
     if(j.kind==="dismantle"||j.kind==="demolish"){
      const recovered=salvage(j.kind,b,j.target,j.initial);
      addItems(state.inventory,Object.entries(recovered).filter(([,n])=>n>0).map(([itemId,quantity])=>({itemId,quantity})),{origin:"estate.salvage",legal:"legal",owner:"gracz"});
      if(j.kind==="demolish"){delete r.building;if(state.doors)delete state.doors[doorId(p.id)];}
      else {delete b[j.target==="floor"?"flooring":j.target];if(b.condition)delete b.condition[j.target];}
     }else if(j.kind==="floor"){b.flooring={style:j.style,tint:j.tint};if(b.condition)delete b.condition.floor;}
     else if(["bed","chest"].includes(j.kind)){b[j.kind]=j.pos;if(b.condition)delete b.condition[j.kind];}
     else if(j.kind!=="house"&&j.kind!=="repair")(r.yard??=[]).push({kind:j.kind,x:j.x,y:j.y,size:j.size});
     if(r.building?.stage===3)r.building.conditionDay=state.clock.day;
     delete r.job;
    }
   }
  }
 }
 function sync(records=get()){
  check(records&&typeof records==="object"&&!Array.isArray(records));
  const walls=[];
  for(const [id,r] of Object.entries(records)){
   const p=plots.get(id),b=r?.building;
   check(p&&r.owner==="gracz"&&typeof r.name==="string"&&r.name.length<=30&&integer(r.wood,48)&&integer(r.plank,48)&&r.wood+r.plank<=capacity(b)&&
    integer(r.logs,id===grant?5:0)&&integer(r.boards,id===grant?6:0));
   check(Array.isArray(r.yard||[])&&(r.yard||[]).length<=p.cells.size);
   for(const a of r.yard||[]){
    check(yardValid(p,r,a));
    if(a.tilled!=null)check(a.kind==="field"&&typeof a.tilled==="boolean");
    if(a.crop==null)check(a.sown==null&&a.watered==null);
    if(a.crop!=null)check(a.kind==="field"&&a.tilled===true&&Object.hasOwn(crops,a.crop)&&integer(a.sown,Number.MAX_SAFE_INTEGER)&&typeof a.watered==="boolean");
   }
   if(r.job)validateJob(p,r,r.job);
   if(b?.flooring)check(b.stage===3&&integer(b.flooring.style,2)&&integer(b.flooring.tint,3));
   if(!b)continue;
   check(legal(p,b)&&integer(b.stage,3)&&integer(b.roof,2)&&validCondition(b,b.condition)&&(b.conditionDay===undefined||integer(b.conditionDay,Number.MAX_SAFE_INTEGER)));
   check(clearYard(r,b),"Obiekt na wejściu do domu.");
   const {W,H}=shape(b);
   for(const pos of [b.bed,b.chest])if(pos!=null)check(b.stage===3&&integer(pos,W*H*4-1));
   check(b.bed==null||b.bed!==b.chest);
   if(b.workshops!=null){
    check(b.stage===3&&typeof b.workshops==="object"&&!Array.isArray(b.workshops)&&Object.keys(b.workshops).length<=WORKSHOP_LIMIT);
    for(const [pos,workshop] of Object.entries(b.workshops))check(String(Number(pos))===pos&&integer(Number(pos),W*H*4-1)&&Number(pos)!==b.bed&&Number(pos)!==b.chest&&validWorkshop(workshop),"Nieprawidłowy zapis stanowiska warsztatu.");
   }
   if(b.stage)for(const k of p.cells)if(fits(b,k%w,Math.floor(k/w)))walls.push(k);
  }
  for(const [id,r] of Object.entries(display(records)))if(r.unowned){
   const b=r.building,p=plots.get(id);if(legal(p,b))for(const k of p.cells)if(fits(b,k%w,Math.floor(k/w)))walls.push(k);
  }
  s.geometryRevision=(s.geometryRevision||0)+1;
  for(const [k,t] of base)s.tiles[k]=t;
  for(const k of walls)s.tiles[k]="wall";
  // Keep the registered scene identity stable for movement and party followers.
  for(const [k,d] of s.doors)if(d.estate){s.doors.delete(k);s.portals.delete(k);}
  s.places=s.places.filter(place=>!place.estate);
  for(const id of plots.keys()){
   const map=estateMap(id),old=mfsScene(map);
   if(records[id]?.building?.stage!==3){
    if(old?.estate===id){old.geometryRevision=(old.geometryRevision||0)+1;old.tiles.fill("void");old.doors.clear();old.portals.clear();old.places=[];}
    continue;
   }
   const {room,arrival,door,x,y}=interior(id,records[id]),k=key(x,y);
   if(old){const geometryRevision=(old.geometryRevision||0)+1;Object.assign(old,room,{geometryRevision});}
   else registerMfs({scenes:new Map([[map,room]])});
   s.tiles[k]="door";s.portals.set(k,arrival);s.doors.set(k,door);
   const d=shape(records[id].building);
   s.places.push({id:door.id,estate:id,name:door.name,kind:"Przejście",x:d.entryX,y:d.entryY,map:s.id,floor:0});
  }

 }
 function change(id,op,args={}){
  syncEstateProduction(state);
  const p=plots.get(id),old=get()[id],r=structuredClone(old),b=r?.building;
  check(p&&(state.player.map===s.id||indoors()===id)&&!state.paused&&!combatActive(state)&&!state.brzezina?.fight,"Wróć na zewnątrz, zakończ walkę i wznów grę.");
  if(indoors()){
   check(!["remove","plan","build","roof","buy","farm"].includes(op)&&!(op==="start"&&Object.hasOwn(yardTypes,args.kind)),"Wyjdź na zewnątrz.");
  }
  if(op==="buy"){
   check(!old,"Działka jest już zajęta.");
   check(propertyUnlocked(state),"Porozmawiaj z sołtysem po zakończeniu sprawy starego młyna.");
   const o=offer(id);if(o)check(legal(p,o.plan)&&!busy(o.plan),"Podejdź poza obrys budynku.");
   pay(state,"coins",priceFor(id));
   (state.buildingEdits.estatesV1??={})[id]={owner:"gracz",name:o?.name||"Działka "+id.split(".").pop(),wood:0,plank:0,logs:id===grant?5:0,boards:id===grant?6:0,...(o?{building:{...structuredClone(o.plan),conditionDay:state.clock.day}}:{})};
   sync();return;
  }
  check(r?.owner==="gracz","Najpierw nabądź działkę.");
  const f=p.fronts[0],player=state.player;
  const near=()=>check(inside(p)||Math.abs(player.x-f.x)+Math.abs(player.y-f.y)<=1,"Podejdź na działkę lub do jej wjazdu.");
  let cost=[0,0,0];
  if(["plan","roof","remove"].includes(op))check(inside(p),"Wejdź na swoją działkę.");
  if(op==="farm")tend(p,r,args);
  else if(["start","deliver","work","cancel","kit"].includes(op))manual(p,r,b,op,args);
  else if(r.job)throw Error("Najpierw ukończ bieżące prace.");
  else if(op==="name"){check(typeof args.name==="string"&&args.name.trim().length>0);r.name=args.name.trim().slice(0,30);}
  else if(op==="plan"){
   check(!b||b.stage===0,"Po rozpoczęciu budowy nie można przesunąć fundamentów.");
   const {type,side,x,y}=args;
   check(legal(p,{type,side,x,y}),"Projekt wychodzi poza granice lub odcina wejście.");
   check(clearYard(r,args),"Przesuń projekt poza pole lub meble.");
   r.building={type,side,x,y,roof:b?.roof??0,stage:0};
  }else{
   check(b,"Brak projektu.");
   if(op==="build"){
    check(b.stage<3&&args.stage===b.stage,"Nieaktualny etap.");
    check(!busy(b),"Ktoś stoi na placu budowy.");
    cost=plans[b.type].steps[b.stage++];
   }else if(op==="roof"){check(b.stage===0&&integer(args.roof,2));b.roof=args.roof;}
   else if(op==="remove"){
    check(args.confirm===true&&!(r.wood+r.plank)&&!Object.keys(b.workshops||{}).length,"Opróżnij magazyn, usuń stanowiska i potwierdź rozbiórkę.");
    check(!actors().some(a=>a.map===estateMap(id)),"Najpierw wyprowadź z domu drużynę.");
    if(b.stage){check(b.stage<3||!campaign(state),"Rozbiórkę gotowego domu wykonaj w trybie remontu.");cost=[0,0,30];}
    delete r.building;
   }else{
    check(b.stage===3,"Najpierw ukończ budowę.");
    const {item,pos}=args;
    if(op.startsWith("workshop_")){
     near();const {W,H}=shape(b);
     check(integer(args.pos,W*H*4-1)&&args.pos!==b.bed&&args.pos!==b.chest,"Wybierz wolne pole wnętrza.");
     if(op==="workshop_install"){checkPassage(b,args.pos);freeForFurniture(p,b,args.pos);}
     workshopChange(state,b,id,op,args);
    }else if(op==="furnish"){
     const {W,H}=shape(b);
     check(["bed","chest"].includes(item)&&integer(pos,W*H*4-1)&&pos!==b.bed&&pos!==b.chest&&!b.workshops?.[pos],"Wybierz wolne pole.");
     checkPassage(b,pos);freeForFurniture(p,b,pos);
     if(b[item]==null)cost=[0,item==="bed"?2:1,15];
     b[item]=pos;
    }else if(op==="rest"){
     near();check(b.bed!=null&&condition(b,"bed")>=25&&[60,480].includes(args.minutes),"Łóżko nie nadaje się do użytku. Napraw je do 25%.");
     const result=restParty(state,args.minutes,{restNearby:false});check(result.ok,result.message);
    }else{
     near();check(["wood","plank"].includes(item));
     if(op==="store"){check(r.wood+r.plank<capacity(b),"Pełny magazyn.");pay(state,item,1);r[item]++;}
     else {check(op==="take"&&r[item]>0,"Brak towaru.");r[item]--;addItems(state.inventory,[{itemId:item,quantity:1}],{origin:"estate",legal:"legal",owner:"gracz"});}
    }
   }
  }
  const [logs,boards,minutes]=cost,wood=Math.max(0,logs-r.logs),plank=Math.max(0,boards-r.boards);
  check(wood<=amount(state,"wood")&&plank<=amount(state,"plank"),"Brakuje drewna lub desek w plecaku.");
  if(minutes)check(advanceEncounterClock(state,minutes,"normal",minutes*60),"Zegar jest zatrzymany.");
  if(wood)pay(state,"wood",wood);if(plank)pay(state,"plank",plank);
  r.logs-=logs-wood;r.boards-=boards-plank;
  if(op==="remove"&&state.doors)delete state.doors[doorId(id)];
  get()[id]=r;sync();syncEstateProduction(state);
 }
 return {get,plots,sync,change,suggest,legal,key,current,inside,indoors,nearby,atDoor,onField,display,offer,priceFor,age,unlocked:()=>propertyUnlocked(state),status:a=>cropStatus(a,state.clock)};
}
