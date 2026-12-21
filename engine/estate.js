import {validWorkshop,workshopChange,syncEstateProduction,WORKSHOP_LIMIT} from "../systems/estate-production.js?v=1.0.0";
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {advanceEncounterClock,restParty,combatActive} from "../systems/party-combat.js?v=1.8.30";

export const plans=[
 {name:"Chata",w:4,h:3,stock:8,steps:[[2,0,45],[3,1,90],[0,3,60]]},
 {name:"Spichlerz",w:3,h:3,stock:32,steps:[[1,0,30],[2,1,60],[0,2,45]]},
 {name:"Dwór",w:6,h:5,stock:20,steps:[[4,2,90],[6,3,150],[2,6,120]]}
];
export const roofs=["#a34831","#47665a","#445375"];
export const stages=["Projekt","Fundamenty","Konstrukcja","Gotowy"];
export const grant="brzezina_001.p012";
const check=(ok,msg="Nieprawidłowe dane posiadłości.")=>{if(!ok)throw Error(msg);};
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
export function shape(b){
 const {w,h}=plans[b.type],W=b.side%2?h:w,H=b.side%2?w:h;
 const dx=[0,1,0,-1][b.side],dy=[-1,0,1,0][b.side];
 const x=b.x+(dx<0?0:dx?W-1:Math.floor(W/2)),y=b.y+(dy<0?0:dy?H-1:Math.floor(H/2));
 return {W,H,x,y,entryX:x+dx,entryY:y+dy};
}
export function fits(b,x,y){const {W,H}=shape(b);return x>=b.x&&x<b.x+W&&y>=b.y&&y<b.y+H;}
export const capacity=b=>b?.stage===3?plans[b.type].stock+(b.chest!=null?16:0):0;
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
 function legal(p,b){
  if(!integer(b.type,plans.length-1)||!integer(b.side,3)||!integer(b.x,w-1)||!integer(b.y,s.height-1))return false;
  const {W,H,entryX,entryY}=shape(b);
  if(b.x+W>w||b.y+H>s.height)return false;
  for(let y=b.y;y<b.y+H;y++)for(let x=b.x;x<b.x+W;x++){
   const k=key(x,y);
   if(!p.cells.has(k)||base.get(k)!=="meadow"||s.objects.has(k)||s.portals.has(k)||s.doors.has(k)||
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
 function suggest(p,type,side){
  for(let y=p.top;y<=p.bottom;y++)for(let x=p.left;x<=p.right;x++){
   const b={x,y,type,side};
   if(legal(p,b)&&!busy(b))return b;
  }
 }
 const busy=b=>[state.player,...actors()].some(a=>a.map===s.id&&fits(b,a.x,a.y));
 function sync(records=get()){
  const walls=[];
  for(const [id,r] of Object.entries(records)){
   const p=plots.get(id),b=r?.building;
   check(p&&r.owner==="gracz"&&typeof r.name==="string"&&r.name.length<=30&&integer(r.wood,48)&&integer(r.plank,48)&&r.wood+r.plank<=capacity(b)&&
    integer(r.logs,id===grant?5:0)&&integer(r.boards,id===grant?6:0));
   if(!b)continue;
   check(legal(p,b)&&integer(b.stage,3)&&integer(b.roof,2));
   const {W,H}=shape(b);
   for(const pos of [b.bed,b.chest])if(pos!=null)check(b.stage===3&&integer(pos,W*H*4-1));
   check(b.bed==null||b.bed!==b.chest);
   if(b.workshops!=null){
    check(b.stage===3&&typeof b.workshops==="object"&&!Array.isArray(b.workshops)&&Object.keys(b.workshops).length<=WORKSHOP_LIMIT);
    for(const [pos,workshop] of Object.entries(b.workshops))check(String(Number(pos))===pos&&integer(Number(pos),W*H*4-1)&&Number(pos)!==b.bed&&Number(pos)!==b.chest&&validWorkshop(workshop),"Nieprawidłowy zapis stanowiska warsztatu.");
   }
   if(b.stage)for(const k of p.cells)if(fits(b,k%w,Math.floor(k/w)))walls.push(k);
  }
  for(const [k,t] of base)s.tiles[k]=t;
  for(const k of walls)s.tiles[k]="wall";
 }
 function change(id,op,args={}){
  syncEstateProduction(state);
  const p=plots.get(id),old=get()[id],r=structuredClone(old),b=r?.building;
  check(p&&state.player.map===s.id&&!state.paused&&!combatActive(state)&&!state.brzezina?.fight,"Wróć na zewnątrz, zakończ walkę i wznów grę.");
  if(op==="buy"){
   check(!old,"Działka jest już zajęta.");
   pay(state,"coins",p.price);
   (state.buildingEdits.estatesV1??={})[id]={owner:"gracz",name:"Działka "+id.split(".").pop(),wood:0,plank:0,logs:id===grant?5:0,boards:id===grant?6:0};
   return;
  }
  check(r?.owner==="gracz","Najpierw nabądź działkę.");
  const f=p.fronts[0],player=state.player;
  const near=()=>check(p.cells.has(key(player.x,player.y))||Math.abs(player.x-f.x)+Math.abs(player.y-f.y)<=1,"Podejdź na działkę lub do jej wjazdu.");
  let cost=[0,0,0];
  if(op==="name"){check(typeof args.name==="string"&&args.name.trim().length>0);r.name=args.name.trim().slice(0,30);}
  else if(op==="plan"){
   check(!b||b.stage===0,"Po rozpoczęciu budowy nie można przesunąć fundamentów.");
   const {type,side,x,y}=args;
   check(legal(p,{type,side,x,y}),"Projekt wychodzi poza granice lub odcina wejście.");
   r.building={type,side,x,y,roof:b?.roof??0,stage:0};
  }else{
   check(b,"Brak projektu.");
   if(op==="build"){
    check(b.stage<3&&args.stage===b.stage,"Nieaktualny etap.");
    check(!busy(b),"Ktoś stoi na placu budowy.");
    cost=plans[b.type].steps[b.stage++];
   }else if(op==="roof"){check(integer(args.roof,2));b.roof=args.roof;}
   else if(op==="remove"){
    check(args.confirm===true&&!(r.wood+r.plank)&&!Object.keys(b.workshops||{}).length,"Opróżnij magazyn, usuń stanowiska i potwierdź rozbiórkę.");
    if(b.stage)cost=[0,0,30];
    delete r.building;
   }else{
    check(b.stage===3,"Najpierw ukończ budowę.");
    const {item,pos}=args;
    if(op.startsWith("workshop_")){
     near();const {W,H}=shape(b);
     check(integer(args.pos,W*H*4-1)&&args.pos!==b.bed&&args.pos!==b.chest,"Wybierz wolne pole wnętrza.");
     workshopChange(state,b,id,op,args);
    }else if(op==="furnish"){
     const {W,H}=shape(b);
     check(["bed","chest"].includes(item)&&integer(pos,W*H*4-1)&&pos!==b.bed&&pos!==b.chest&&!b.workshops?.[pos],"Wybierz wolne pole.");
     if(b[item]==null)cost=[0,item==="bed"?2:1,15];
     b[item]=pos;
    }else if(op==="rest"){
     near();check(b.bed!=null&&[60,480].includes(args.minutes));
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
  get()[id]=r;sync();syncEstateProduction(state);
 }
 return {get,plots,sync,change,suggest,legal,key};
}
