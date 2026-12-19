// R12. Local courier contracts and fixed-price household deliveries (L0).
import {definition} from "../systems/inventory.js?v=1.2.0";
export const prices=Object.freeze({food:definition("bread").baseValue,water:1});
const wage=16;
const amount=(v,max=10000000)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
export function market(raw){
 if(raw===undefined)return {cash:6000,food:3000,water:3000};
 return {cash:amount(raw?.cash),food:amount(raw?.food,3000),water:amount(raw?.water,3000)};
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
  points.push({id:b.id,name:b.name,cell,distances});
 }
 routes.set(city,points);return points;
}
export function account(raw,day,points){
 const a={cash:raw===undefined?40:amount(raw?.cash),paid:amount(raw?.paid),ordered:amount(raw?.ordered),jobs:amount(raw?.jobs),spent:amount(raw?.spent),parcel:null};
 const p=raw?.parcel;
 if(p&&Number.isSafeInteger(p.day)&&p.day>a.paid&&(day==null||p.day===day)&&p.from!==p.to&&[p.from,p.to].every(id=>points.some(s=>s.id===id)))
  a.parcel={day:p.day,from:p.from,to:p.to};
 return a;
}
export function courier(n,day,hour,points,k){
 const a=n.account;
 if(a.parcel&&(a.parcel.day!==day||hour>=18))a.parcel=null;
 if(!n.home.nights||n.market.cash<wage||hour<8+Number(n.id.slice(8))%4||hour>=18||a.paid>=day||n.routine||points.length<2||Math.min(n.vitals.hydration,n.vitals.satiety,n.vitals.rest)<25)return null;
 if(a.parcel)return points.find(p=>p.id===a.parcel.to);
 return points[(Number(n.id.slice(8))+day)%points.length];
}
export function deliver(n,day,hour,points,k,m){
 const stop=courier(n,day,hour,points,k),a=n.account;
 if(!stop||stop.cell!==k)return false;
 if(!a.parcel){
  const to=points[(points.indexOf(stop)+Math.ceil(points.length/2))%points.length];
  a.parcel={day,from:stop.id,to:to.id};return true;
 }
 if(m.cash<wage)return false;
 a.paid=day;a.jobs++;a.parcel=null;m.cash-=wage;a.cash+=wage;return true;
}
// Standing order paid on delivery at home. Alternate units to cover both needs.
export function order(n,day,m){
 const a=n.account,h=n.home;
 if(day<=a.ordered)return;
 a.ordered=day;
 const lines=[["food","pantry"],["water","cistern"]];
 for(let i=0;i<12;i++)for(const [item,store] of lines){
  const price=prices[item];
  if(h[store]+h[item]>=12||m[item]<=0||a.cash<price)continue;
  a.cash-=price;m.cash+=price;a.spent+=price;m[item]--;h[store]++;
 }
}
