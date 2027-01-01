// Plan a migrant's replenishment against real people and public stations.
// This is transient navigation, never an additional ledger or resident.
// S1 and S2 may supply current or projected scheduled seller views.
import {openShop} from "./brzezina-market.js?v=1.3.0";
import {villageWaterProspect,villageSupplyProspect,drawVillageWater,buyVillageSupply} from "./migration-village-economy.js?v=1.0.0";
const same=(a,b)=>a?.map===b?.map&&a?.x===b?.x&&a?.y===b?.y;
function legal(bundle,point,others){
 const sc=bundle.scenes.get(point?.map);
 if(!sc||!Number.isInteger(point.x)||!Number.isInteger(point.y)||point.x<0||point.y<0||point.x>=sc.width||point.y>=sc.height)return false;
 const k=point.y*sc.width+point.x;
 return !sc.blocked(point.x,point.y)&&!sc.portals.has(k)&&!sc.doors.has(k)&&!sc.objects.has(k)&&!others.some(a=>same(a,point));
}
const approach=(seller)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>({map:seller.map,x:seller.x+dx,y:seller.y+dy}));
export function planVillageSupply(bundle,n,market,minute,clock,sellers,external=[]){
 if(!n.settlement||n.settlement.cargo)return null;
 const blocked=[...external.filter(a=>a&&a!==n&&a.id!==n.id),...sellers.filter(a=>a&&a.id!==n.id)];
 const well=villageWaterProspect(n,bundle,minute);
 if(well&&legal(bundle,well,blocked))return {kind:"water",target:well};
 const eligible=sellers.filter(a=>a&&a!==n&&!a.escaped&&!a.departed&&!a.danger&&!a.hostile&&(a.vitals?.hp??1)>0&&openShop(a,clock))
  .flatMap(a=>{
   const spots=approach(a).filter(p=>legal(bundle,p,blocked));
   const target=spots.find(p=>same(p,n.supplyTarget))??spots.find(p=>same(p,n))??spots[0];
   return target?[{seller:a,target}]:[];
  });
 const offer=villageSupplyProspect(n,market,minute,eligible.map(row=>row.seller.id));
 const pick=offer&&eligible.find(row=>row.seller.id===offer.seller);
 return pick?{kind:offer.kind,target:pick.target,seller:pick.seller.id}:null;
}
export function approachVillageSupply(n,plan){
 const changed=!same(n.supplyTarget,plan?.target);
 if(changed)n.route=[];
 n.supplyTarget=plan?.target??null;
 return changed;
}
export function finishVillageSupply(n,plan,market,minute,clock,sellers){
 // The shared scheduler's arrived flag incorporates movement time. Validate
 // the current tile and on-duty merchant again; a stale plan cannot debit.
 if(!plan||n.phase!=="supply"||!n.arrived||!same(n,plan.target)||n.waiting)return false;
 return plan.kind==="water"?drawVillageWater(n,minute):buyVillageSupply(n,market,sellers.find(a=>a.id===plan.seller),clock);
}
