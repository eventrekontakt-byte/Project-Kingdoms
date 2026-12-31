// M21/M22: one weekly housing decision per household, using existing residential
// slots, employers, street reachability and family records. No new property market.
import {layout,open} from "./city-interior.js?v=1.1.0";

export const HOUSING_RULES=Object.freeze({reviewDays:7,minResidenceDays:14,minCashPerAdult:48,minPersonalCash:24,minSavingTiles:16,minSavingRatio:.2,maxIndividualLoss:8});
const byId=(a,b)=>a.id.localeCompare(b.id);
const weekOf=day=>Math.floor(day/HOUSING_RULES.reviewDays);
const dayAt=minute=>minute===null?10000000:Math.floor(minute/1440)+1;

export function restoreRelocation(raw,home,homes,minute){
 const maxDay=dayAt(minute),valid=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 if(!raw||!valid(raw.reviewed,weekOf(maxDay)))return null;
 const from=homes?.find(h=>h.id===raw.from&&h.id!==home.id);
 const day=from&&valid(raw.day,maxDay)&&raw.day>=HOUSING_RULES.reviewDays&&weekOf(raw.day)<=raw.reviewed?raw.day:0;
 return {reviewed:raw.reviewed,day,from:day?from.id:null,pending:!!day&&raw.pending===true};
}

function membersOf(n,actors,old){
 if(!n.family)return [n];
 if(n.family.house!==old.id||n.family.bed!==n.home.bed||!Array.isArray(n.family.kin))return null;
 const members=[n,...n.family.kin.map(k=>actors.find(p=>p.id===k.id))];
 if(members.some(p=>!p||p.home.id!==old.id||p.family?.house!==old.id||p.family.bed!==p.home.bed))return null;
 if(new Set(members).size!==members.length)return null;
 // Preserve bed indices for the existing family migration/restore rules.
 return members.sort((a,b)=>old.beds.indexOf(a.home.bed)-old.beds.indexOf(b.home.bed));
}
function ready(n,street,day){
 return !n.travel?.phase&&n.travel?.excusedDay!==day&&n.map===street.id&&n.home.nights>0&&(n.vitals.hp??1)>0&&!n.departed&&!n.escaped&&!n.home.sleep&&!n.work&&!n.routine&&!n.talk&&!n.danger&&!n.indoor&&!n.delivery&&!n.account.parcel&&!n.account.labor.permit&&
  !n.home.relocation?.pending&&(!n.home.relocation?.day||day-n.home.relocation.day>=HOUSING_RULES.minResidenceDays)&&
  Math.min(n.vitals.hydration,n.vitals.satiety,n.vitals.rest)>=25;
}
function bestHome(bundle,graph,homes,depots,group,old,occupied,doors,external,player,clock){
 const street=graph.scene;
 const workers=group.map(n=>{
  const site=depots.find(p=>p.id===n.account.career?.employer);
  const oldDistance=site?.distances[old.cell];
  return site&&oldDistance>=0&&n.account.paid>0&&clock.day>=n.account.paid&&clock.day-n.account.paid<=7?{site,oldDistance}:null;
 }).filter(Boolean);
 if(!workers.length)return null;
 const before=workers.reduce((s,w)=>s+w.oldDistance,0);
 if(!before)return null;
 const indices=group.map(n=>old.beds.indexOf(n.home.bed));
 if(indices.some(i=>i<0))return null;
 const choices=[];
 for(const h of homes){
  if(occupied.has(h.id)||indices.some(i=>!h.beds[i])||group.some(n=>h.distances[n.y*street.width+n.x]<0))continue;
  const house=layout(bundle,h);
  if(!open(house,doors)||indices.some(i=>!house.beds.has(h.beds[i]))||[...external,player].some(a=>a&&house.floors.includes(a.map)))continue;
  const distances=workers.map(w=>w.site.distances[h.cell]);
  if(distances.some((d,i)=>d<0||d-workers[i].oldDistance>HOUSING_RULES.maxIndividualLoss))continue;
  const total=distances.reduce((a,b)=>a+b,0),saved=before-total;
  if(saved>=HOUSING_RULES.minSavingTiles&&saved>=before*HOUSING_RULES.minSavingRatio)choices.push({home:h,total});
 }
 choices.sort((a,b)=>a.total-b.total||byId(a.home,b.home));
 return choices[0]?.home??null;
}

// The move is an atomic address/bed reservation for all co-resident kin; the
// existing night-return path still has to actually reach the new front door.
export function reviewHousing(bundle,graph,actors,clock,homes,depots,{doors={},external=[],player=null}={}){
 const {day,hour}=clock,week=weekOf(day);
 if(!week||hour<20||hour>=23||!actors.some(n=>(n.home.relocation?.reviewed??0)<week&&ready(n,graph.scene,day)))return 0;
 const visited=new Set(),occupied=new Set(actors.flatMap(n=>[n.home.id,n.family?.house].filter(Boolean)));
 let moved=0;
 for(const n of [...actors].sort(byId)){
  if(visited.has(n.id))continue;
  const old=homes.find(h=>h.id===n.home.id),group=old&&membersOf(n,actors,old);
  if(!group)continue;
  for(const a of group)visited.add(a.id);
  if(group.some(a=>(a.home.relocation?.reviewed??0)>=week||!ready(a,graph.scene,day)))continue;
  // Don't displace somebody in a legacy non-family co-residence.
  if(actors.some(a=>(a.home.id===old.id||a.family?.house===old.id)&&!group.includes(a)))continue;
  // Review once per week once free of current obligations. A later payday
  // can trigger another review next week, not repeatedly on the same evening.
  for(const a of group)a.home.relocation={reviewed:week,day:a.home.relocation?.day??0,from:a.home.relocation?.from??null,pending:false};
  const funds=group.reduce((s,a)=>s+a.account.cash,0);
  if(funds<HOUSING_RULES.minCashPerAdult*group.length||group.some(a=>a.account.cash<HOUSING_RULES.minPersonalCash))continue;
  const target=bestHome(bundle,graph,homes,depots,group,old,occupied,doors,external,player,clock);
  if(!target)continue;
  occupied.delete(old.id);occupied.add(target.id);
  for(const a of group){
   const bed=target.beds[old.beds.indexOf(a.home.bed)];
   a.home.id=target.id;a.home.bed=bed;a.home.relocation={reviewed:week,day,from:old.id,pending:true};
   if(a.family){a.family.house=target.id;a.family.bed=bed;}
   a.returning=true;a.path=[];a.goal=null;a.goalName=null;a.blockedAttempts=0;a.nextMove=0;
  }
  moved+=group.length;
 }
 return moved;
}
