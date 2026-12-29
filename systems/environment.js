// ENVIRONMENT-001 R1 — GMS M15/M24/M28, one campaign clock.
const seasons=["spring","summer","autumn","winter"];
const names={spring:"Wiosna",summer:"Lato",autumn:"Jesień",winter:"Zima",clear:"Pogodnie",cloudy:"Pochmurno",rain:"Deszcz",storm:"Burza",fog:"Mgła",snow:"Śnieg"};
const climates={
 spring:[12,["clear","cloudy","rain","rain","fog","clear","cloudy"]],
 summer:[23,["clear","clear","cloudy","storm","rain","clear","clear"]],
 autumn:[9,["cloudy","rain","fog","rain","clear","fog","storm"]],
 winter:[-3,["snow","cloudy","clear","snow","fog","snow","cloudy"]]
};
const dayOf=c=>Number.isSafeInteger(c?.day)&&c.day>0?c.day:1;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);return (h^(h>>>15))>>>0;}
export function calendarAt(clock){
 const d=dayOf(clock)-1,yearDay=d%360,season=seasons[Math.floor(yearDay/90)];
 return {year:Math.floor(d/360)+1,yearDay:yearDay+1,month:Math.floor(yearDay/30)+1,monthDay:yearDay%30+1,season,seasonLabel:names[season],seasonDay:yearDay%90+1};
}
export function weatherAt(clock,region="pogranicze"){
 const date=calendarAt(clock),day=dayOf(clock),[temp,choices]=climates[date.season],key=String(region||"pogranicze").slice(0,80)+":"+day;
 const kind=day===1?"clear":choices[hash(key)%choices.length];
 return {...date,kind,label:names[kind],temperature:temp+hash(key+":temperature")%11-5,visibility:({clear:1,cloudy:.9,rain:.75,storm:.58,fog:.42,snow:.67})[kind]};
}
export function outdoorMap(map){return typeof map==="string"&&(/^(?:site-|region-|region_)/.test(map)||["brzezina_001","ages_test_001","ages_test_002","forest_crown_001", "forest_south_001", "forest_city_001", "river_nyra_west_001", "farm_001", "crossing_001","forest_west_001","river_nyra_east_001","watchtower_001","hideout_approach_001","iron_ridge_approach_001","spring_cave_approach_001","city_001","prologue_001","overworld","ruins_001","old_mill_001","brzezina_001.poligon","brzezina_001.lowy"].includes(map));}
export function observationRadius(clock,weather,outside=true){
 const hour=Number.isFinite(clock?.hour)?clock.hour:8;
 return outside?Math.max(3,Math.floor((hour<6||hour>=20?8:12)*(weather?.visibility??1))):7;
}
const MAX_DIM=1024,MAX_RECORDS=64;
function validDimensions(w,h){return Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=MAX_DIM&&h<=MAX_DIM;}
export function explorationKey(map,floor){return String(map)+":"+String(floor);}
function validRecord(v){return v&&validDimensions(v.w,v.h)&&typeof v.bits==="string"&&v.bits.length===Math.ceil(v.w*v.h/4)&&/^[0-9a-f]+$/.test(v.bits);}
export function normalizeExploration(value){
 const result={};if(!value||typeof value!=="object"||Array.isArray(value))return result;
 for(const [k,v] of Object.entries(value).slice(0,MAX_RECORDS))if(/^[a-zA-Z0-9_.-]{1,100}:[0-9]{1,2}$/.test(k)&&validRecord(v))result[k]={w:v.w,h:v.h,bits:v.bits};
 return result;
}
function decode(record,w,h){
 const b=new Uint8Array(w*h);if(validRecord(record)&&record.w===w&&record.h===h)for(let i=0;i<b.length;i+=4){const n=parseInt(record.bits[i>>2],16);for(let j=0;j<4&&i+j<b.length;j++)b[i+j]=(n>>j)&1;}return b;
}
function patchBits(bits,changes){
 if(!changes.size)return bits;
 let at=0,out="";for(const [i,n] of [...changes].sort((a,b)=>a[0]-b[0])){out+=bits.slice(at,i)+n.toString(16);at=i+1;}return out+bits.slice(at);
}
// An opaque endpoint is visible, but blocks tiles behind it. No diagonal
// leakage through two touching opaque tiles.
export function lineVisible(x,y,tx,ty,opaque=()=>false){
 let dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1,err=dx+dy;
 while(x!==tx||y!==ty){const e=2*err,px=x,py=y;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}
  if(x!==px&&y!==py&&opaque(x,py)&&opaque(px,y))return false;
  if(x===tx&&y===ty)return true;if(opaque(x,y))return false;
 }return true;
}
export function observeMap(record,w,h,x,y,radius,opaque=()=>false,previous=null,settled=false){
 if(!validDimensions(w,h)||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return null;
 const r=Math.max(1,Math.min(32,Math.floor(Number.isFinite(radius)?radius:1))),same=!!previous&&previous.record===record&&previous.w===w&&previous.h===h&&!!previous.settled===settled;
 const valid=same||validRecord(record)&&record.w===w&&record.h===h;
 const seen=same?previous.seen.slice():settled?new Uint8Array(w*h).fill(1):decode(valid?record:null,w,h),visible=new Uint8Array(w*h);
 const bits=settled?"f".repeat(Math.ceil(w*h/4)):valid?record.bits:"0".repeat(Math.ceil(w*h/4)),changes=new Map();
 if(!settled&&(w*h)%4){const j=bits.length-1,n=parseInt(bits[j],16),masked=n&((1<<((w*h)%4))-1);if(masked!==n)changes.set(j,masked);}
 let explored=same?previous.exploredCount:settled?w*h:seen.reduce((sum,n)=>sum+n,0),visibleCount=0;
 const bounds={l:Math.max(0,x-r),t:Math.max(0,y-r),r:Math.min(w-1,x+r),b:Math.min(h-1,y+r)};
 for(let yy=bounds.t;yy<=bounds.b;yy++)for(let xx=bounds.l;xx<=bounds.r;xx++){
  if((xx-x)**2+(yy-y)**2>r*r||!lineVisible(x,y,xx,yy,opaque))continue;
  const i=yy*w+xx;visible[i]=1;visibleCount++;
  if(!seen[i]){seen[i]=1;explored++;const j=i>>2;changes.set(j,(changes.get(j)??parseInt(bits[j],16))|(1<<(i&3)));}
 }
 const status=(xx,yy)=>Number.isInteger(xx)&&Number.isInteger(yy)&&xx>=0&&yy>=0&&xx<w&&yy<h?(visible[yy*w+xx]?2:seen[yy*w+xx]?1:0):0;
 return {w,h,seen,visible,status,record:{w,h,bits:patchBits(bits,changes)},...(settled?{settled:true}:{}),bounds,token:{},previousToken:same?previous.token:null,visibleCount,exploredCount:explored};
}
export function createExplorer(){
 let prior=null,key="",source=null,idBefore="",recordRef=null;
 return {reset(){prior=null;key="";source=null;idBefore="";recordRef=null;},observe({memory,map,floor,w,h,x,y,radius,revision="",opaque}){
  if(!memory||typeof memory!=="object")return null;
  const id=explorationKey(map,floor),k=[id,w,h,x,y,radius,revision].join("|"),record=memory[id];
  if(source===memory&&key===k&&recordRef===record)return prior;
  const previous=source===memory&&idBefore===id?prior:null,settled=map==="brzezina_001"||map==="city_001"||map==="site-city1";
  source=memory;key=k;idBefore=id;prior=observeMap(record,w,h,x,y,radius,opaque,previous,settled);
  if(prior&&(Object.hasOwn(memory,id)||Object.keys(memory).length<MAX_RECORDS))memory[id]=prior.record;
  recordRef=memory[id];return prior;
 }};
}
const seasonal={spring:null,summer:"rgba(220,169,74,.045)",autumn:"rgba(154,93,37,.11)",winter:"rgba(165,195,220,.15)"};
const atmospheric={clear:null,cloudy:"rgba(95,110,129,.08)",rain:"rgba(69,91,116,.15)",storm:"rgba(38,54,76,.23)",fog:"rgba(191,203,201,.24)",snow:"rgba(218,231,242,.12)"};
export function nightLevel(minute,season){
 const shift=({summer:-75,winter:75,autumn:30,spring:0})[season]||0;
 return Math.min(1,Math.max(0,(420+shift-minute)/90,(minute-1110+shift)/90));
}
export function drawAtmosphere(ctx,w,h,weather,minute=0,elapsed=0,hero=null){
 if(!weather||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return;
 ctx.save();
 for(const fill of [seasonal[weather.season],atmospheric[weather.kind]])if(fill){ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);}
 if(["rain","storm","snow"].includes(weather.kind)){
  const snow=weather.kind==="snow",n=Math.min(64,Math.max(16,Math.floor(w*h/16000))),phase=(Math.floor(minute)||0)+elapsed/(snow?165:48);
  ctx.strokeStyle=snow?"rgba(243,248,255,.52)":"rgba(190,213,233,.34)";ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<n;i++){const x=((i*193+phase*7)%Math.max(1,Math.floor(w))+w)%w,y=((i*109+phase*11)%Math.max(1,Math.floor(h))+h)%h;if(snow)ctx.fillRect(x,y,2,2);else{ctx.moveTo(x,y);ctx.lineTo(x-3,y+10);}}
  if(!snow)ctx.stroke();
 }
 const darkness=nightLevel(minute,weather.season);
 if(darkness){
  const level=darkness*.72;
  ctx.fillStyle="rgba(5,12,34,"+level+")";
  if(hero&&ctx.createRadialGradient){
   const glow=ctx.createRadialGradient(hero.x,hero.y,0,hero.x,hero.y,Math.max(64,hero.size*5));
   glow.addColorStop(0,"rgba(4,9,27,"+level*.24+")");glow.addColorStop(1,ctx.fillStyle);ctx.fillStyle=glow;
  }
  ctx.fillRect(0,0,w,h);
 }
 ctx.restore();
}
