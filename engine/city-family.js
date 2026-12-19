// Fixed adult households for City 1. Household membership is independent of sympathy.
// Each row lists the residents, followed by each resident's relationship to the others.
const groups=[
 [[0,5,6],[["","żona","syn"],["mąż","","syn"],["ojciec","matka",""]]],
 [[3,9],[["","siostra"],["siostra",""]]],
 [[12,19,14],[["","żona","syn"],["mąż","","syn"],["ojciec","matka",""]]],
 [[16,23],[["","żona"],["mąż",""]]]
];
// Secondary beds belong only to the matching household on this map.
export function recoverHomes(rows,homes,limit){
 const recovered=new Map();
 for(const [ids] of groups){
  if(ids[0]>=limit||rows.get("city-bg-"+ids[0])?.home)continue;
  for(let j=1;j<ids.length;j++){
   if(ids[j]>=limit)continue;
   const h=rows.get("city-bg-"+ids[j])?.home;
   const house=homes.find(v=>v.id===h?.id&&v.beds[j]===h.bed);
   if(!house||[...rows.values()].some(r=>r.home?.bed===house.bed)||[...recovered.values()].includes(house))continue;
   recovered.set(ids[0],house);break;
  }
 }
 return recovered;
}
export function validBed(i,house,bed,rows,recovered){
 if(bed===house.bed)return true;
 const ids=groups.find(([list])=>list.includes(i))?.[0];
 if(!ids||ids[0]===i||bed!==house.beds[ids.indexOf(i)])return false;
 const primary=rows.get("city-bg-"+ids[0])?.home;
 return recovered.get(ids[0])===house||primary?.id===house.id&&primary.bed===house.bed;
}
export function bindFamilies(actors,homes,fresh){
 for(const [ids,labels] of groups){
  const members=ids.map(i=>actors.find(n=>n.id==="city-bg-"+i));
  if(!members[0]||members.filter(Boolean).length<2)continue;
  const house=homes.find(h=>h.id===members[0].home.id);
  if(!house||house.beds.length<ids.length)continue;
  members.forEach((n,i)=>{
   if(!n)return;
   n.family={house:house.id,bed:house.beds[i],kin:members.flatMap((p,j)=>p&&i!==j?[{id:p.id,relation:labels[i][j]}]:[])};
   if(fresh)joinHouse(n);
  });
 }
}
export function joinHouse(n){
 if(!n.family||n.home.sleep)return;
 n.home.id=n.family.house;n.home.bed=n.family.bed;
}
export function residents(n,actors){
 if(!n.family||n.home.id!==n.family.house)return [];
 return actors.filter(p=>p.home.id===n.home.id&&n.family.kin.some(k=>k.id===p.id));
}
export function prepareHouse(n,actors,day){
 if(day<=n.account.ordered)return [];
 const others=residents(n,actors);
 if(!others.length)return [];
 const a=n.account;
 // Separate earmarked shares keep contributions and spending attributable.
 const focus=a.goals?.kind==="family";
 const deposit=Math.min(focus?6:4,12-a.reserve,Math.max(0,a.cash-(focus?48:60)));
 a.cash-=deposit;a.reserve+=deposit;
 for(const [bag,store] of [["food","pantry"],["water","cistern"]]){
  const h=n.home;
  for(const p of others){
   const amount=Math.max(0,Math.min(5-h[bag]-h[store],p.home[store]-5));
   if(amount){p.home[store]-=amount;h[store]+=amount;}
  }
 }
 return [a,...others.map(p=>p.account)];
}
export function familyView(n,actors,dev){
 if(!n.family||!dev)return "";
 const names=n.family.kin.map(k=>k.relation+" · "+actors.find(p=>p.id===k.id)?.name);
 const total=residents(n,actors).reduce((s,p)=>s+p.account.reserve,n.account.reserve);
 return "\nRodzina · "+names.join(", ")+"\nRezerwa domowa "+total+" · własny wkład "+n.account.reserve;
}
