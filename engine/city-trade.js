import {laborRecord,hire,closeShift} from "./city-labor.js?v=1.0.0";
import {restoreGoals} from "./city-goals.js?v=1.0.0";
// R14. Local courier contracts and fixed-price household deliveries (L0).
import {definition} from "../systems/inventory.js?v=1.2.0";
export const prices=Object.freeze({food:definition("bread").baseValue,water:1});
// Fixed specialties. Every shipment requires both physical stops.
// Farm deliveries and water imports originate at the city warehouses (L0 boundary).
const roles=[
 ["Kurier"],["Dostawca zboża","warehouse","granary",null,"grain"],
 ["Młynarz","granary","mill","grain","flour"],["Piekarz","mill","bakery","flour","loaves"],
 ["Handlarz","bakery","market_hall","loaves","food"],["Woziwoda","warehouse","market_hall",null,"water"]
];
const role=n=>Number(n.id.slice(8))%roles.length;
export const profession=n=>roles[role(n)][0];
const titles=["Początkujący","Uczeń","Czeladnik","Specjalista","Mistrz","Arcymistrz"];
export function career(n){
 const id=Number(n.id.slice(8)),a=n.account;
 const initial=20+(id*7+3)%20;
 const score=Math.min(100,initial+Math.floor(a.practice/3));
 const tier=Math.floor(score/20);
 const urgent=a.cash<24;
 const aim=a.goals?.kind;
 const start=urgent||aim==="savings"||aim==="family"?8:8+id%4;
 const wait=role(n)!==0&&!urgent&&(aim==="career"||(!aim&&n.personality.ambition+n.personality.patience>=110));
 return {score,title:titles[tier],start,urgent,wait,limit:32+4*Math.max(0,tier-1),bonus:Math.max(0,tier-1)};
}
const wage=m=>m.cash>=3000?16:14;
const capacity=item=>["food","water"].includes(item)?3000:256;
const batch=(m,input,out,limit=32)=>Math.min(limit,input?m[input]:limit,capacity(out)-m[out]);
function route(n,points,day,actors){
 const id=role(n),[,src,dst,input,out]=roles[id];
 if(!src||batch(n.market,input,out)<=0)return null;
 // Avoid sending another specialist for a batch already covered by active orders.
 if(actors&&(id===2||id===3)){
  let pending=0;
  for(const other of actors){
   const p=other.account.parcel;
   if(other!==n&&p?.day===day&&p.kind===id)pending+=career(other).limit;
  }
  if(Math.min(n.market[input],capacity(out)-n.market[out])<=pending)return null;
 }
 const origins=points.filter(p=>p.type===src);
 const from=origins[(day+Math.floor(Number(n.id.slice(8))/6))%origins.length],to=points.find(p=>p.type===dst);
 return from&&to?{from,to,id}:null;
}
const amount=(v,max=10000000)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
export function market(raw){
 if(raw===undefined)raw={cash:6000,food:3000,water:3000};
 return {cash:amount(raw?.cash),food:amount(raw?.food,3000),water:amount(raw?.water,3000),
  grain:amount(raw?.grain,256),flour:amount(raw?.flour,256),loaves:amount(raw?.loaves,256),
  harvested:amount(raw?.harvested),imported:amount(raw?.imported),sold:amount(raw?.sold),drawn:amount(raw?.drawn)};
}
const routes=new WeakMap();
export function depots(city,g){
 if(routes.has(city))return routes.get(city);
 const points=[],w=g.scene.width;
 for(const b of city.buildings.values()){
  if(!["bakery","granary","warehouse","mill","market_hall","merchant_house"].includes(b.type))continue;
  const door=[...city.scenes.get(b.floorIds[0]).portals.values()].find(p=>p.map===g.scene.id);
  if(!door)continue;
  const cell=g.pool.find(k=>Math.abs(k%w-door.x)+Math.abs(Math.floor(k/w)-door.y)===1&&!points.some(p=>p.cell===k));
  if(cell===undefined)continue;
  const distances=new Int32Array(g.legal.length).fill(-1),q=[cell];distances[cell]=0;
  for(let i=0;i<q.length;i++)for(const n of g.neighbors(q[i]))if(distances[n]<0){distances[n]=distances[q[i]]+1;q.push(n);}
  points.push({type:b.type,id:b.id,name:b.name,cell,distances});
 }
 routes.set(city,points);return points;
}
export function account(raw,day,points){
 const a={labor:laborRecord(raw?.labor,day),goals:restoreGoals(raw?.goals),reserve:amount(raw?.reserve,12),practice:Math.min(amount(raw?.practice),amount(raw?.jobs)),cash:raw===undefined?40:amount(raw?.cash),paid:amount(raw?.paid),ordered:amount(raw?.ordered),jobs:amount(raw?.jobs),earned:raw?.earned===undefined?amount(raw?.jobs)*16:amount(raw?.earned),spent:amount(raw?.spent),parcel:null};
 const p=raw?.parcel;
 if(p&&Number.isSafeInteger(p.day)&&p.day>a.paid&&(day==null||p.day===day)&&p.from!==p.to&&[p.from,p.to].every(id=>points.some(s=>s.id===id)))
  a.parcel={day:p.day,from:p.from,to:p.to,kind:amount(p.kind,5)};
 return a;
}
export function updateLabor(actors,clock,minute,points){
 if(!actors.length||!points?.length)return;
 hire(actors,clock,minute,wage(actors[0].market),n=>!!route(n,points,clock.day,actors));
}
export function courier(n,day,hour,points,k,actors=null){
 const a=n.account;
 if(a.parcel&&(a.parcel.day!==day||hour>=18))a.parcel=null;
 if(!n.home.nights||n.market.cash<wage(n.market)||hour>=18||a.paid>=day||n.routine||points.length<2||Math.min(n.vitals.hydration,n.vitals.satiety,n.vitals.rest)<25)return null;
 if(a.labor?.applied===day&&!a.labor.permit)return null;
 if(a.parcel)return points.find(p=>p.id===a.parcel.to);
 const profile=career(n);
 if(hour<profile.start)return null;
 const job=route(n,points,day,actors);
 if(!job&&profile.wait&&hour<12)return null;
 return job?.from??points[(Number(n.id.slice(8))+day)%points.length];
}
export function deliver(n,day,hour,points,k,m,actors=null){
 const stop=courier(n,day,hour,points,k,actors),a=n.account;
 if(!stop||stop.cell!==k)return false;
 if(!a.parcel){
  const job=route(n,points,day,actors);
  const to=job?.to??points[(points.indexOf(stop)+Math.ceil(points.length/2))%points.length];
  a.parcel={day,from:stop.id,to:to.id,kind:job?.id||0};return true;
 }
 const skilled=a.parcel.kind===role(n),profile=career(n);
 const pay=wage(m)+(skilled&&m.cash>4000?profile.bonus:0);
 if(m!==n.market||m.cash<pay)return false;
 if(a.parcel.kind){
  const [,src,dst,input,out]=roles[a.parcel.kind];
  if(a.parcel.kind!==role(n)||stop.type!==dst||!points.some(p=>p.id===a.parcel.from&&p.type===src)){
   a.parcel=null;return false;
  }
  // Other deliveries may have used the remaining capacity since pickup.
  const quantity=batch(m,input,out,profile.limit);
  if(quantity<=0){a.parcel=null;return false;}
  if(input)m[input]-=quantity;
  else if(out==="grain")m.harvested+=quantity;
  else m.imported+=quantity;
  m[out]+=quantity;
 }
 if(skilled)a.practice++;
 a.paid=day;closeShift(a);a.jobs++;a.parcel=null;m.cash-=pay;a.cash+=pay;a.earned+=pay;return true;
}
// Standing order paid on delivery at home. Alternate units to cover both needs.
export function order(n,day,m,fund=[]){
 const a=n.account,h=n.home;
 if(day<=a.ordered)return;
 a.ordered=day;
 const lines=[["food","pantry"],["water","cistern"]];
 for(let i=0;i<12;i++)for(const [item,store] of lines){
  const price=prices[item];
  if(h[store]+h[item]>=12||m[item]<=0)continue;
  if(a.cash<price&&a.cash+fund.reduce((sum,p)=>sum+p.reserve,0)<price)continue;
  const paid=Math.min(a.cash,price);
  a.cash-=paid;a.spent+=paid;
  let due=price-paid;
  for(const payer of fund){
   if(!due)break;
   const part=Math.min(due,payer.reserve);
   payer.reserve-=part;payer.spent+=part;due-=part;
  }
  m.cash+=price;m[item]--;m[item==="food"?"sold":"drawn"]++;h[store]++;
 }
}
