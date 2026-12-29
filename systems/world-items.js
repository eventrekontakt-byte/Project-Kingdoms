import {addItems,definition,itemName,NATURAL_ORIGIN} from "./inventory.js?v=1.2.0";
import {perkBonus} from "./progression.js?v=1.0.0";
import {skillThreshold} from "./combat-skills.js?v=1.0.0";
// State uses existing campaign-local objects delta. Tile coordinates and resource IDs are stable.
// R1C provisional balance: no offline time, no per-node tick or wall-clock timestamp.
export const GATHERING_SKILLS=Object.freeze({herbalism:"Zielarstwo",foraging:"Zbieractwo",forestry:"Drwalstwo",farming:"Rolnictwo",fishing:"Rybołówstwo",mining:"Górnictwo"});
export function gatheringRows(player){
 return Object.entries(GATHERING_SKILLS).map(([id,label])=>{
  const r=player?.gatheringSkills?.[id],level=Number.isSafeInteger(r?.level)?Math.max(0,Math.min(100,r.level)):0,next=skillThreshold(level);
  const xp=next&&Number.isSafeInteger(r?.xp)?Math.max(0,Math.min(next-1,r.xp)):0;
  return {id,label,level,xp,next};
 });
}
export function normalizeGatheringSkills(player){return Object.fromEntries(gatheringRows(player).map(({id,level,xp})=>[id,{level,xp}]));}
export function grantGathering(player,id){
 const skills=normalizeGatheringSkills(player),s=skills[id];if(!s)return null;let xpEarned=0;
 for(let i=0;i<1+perkBonus(player,"gatherPractice")&&s.level<100;i++){s.xp++;xpEarned++;if(s.xp>=skillThreshold(s.level)){s.level++;s.xp=0;}}
 player.gatheringSkills=skills;return {...s,earned:xpEarned>0,xpEarned};
}
export function campaignMinute(c){
 if(!Number.isSafeInteger(c?.day)||c.day<1||!Number.isInteger(c.hour)||c.hour<0||c.hour>23||!Number.isInteger(c.minute)||c.minute<0||c.minute>59)return null;
 const n=(c.day-1)*1440+c.hour*60+c.minute;return Number.isSafeInteger(n)?n:null;
}
export function regrowthMinutes(assetId){
 if(typeof assetId!=="string")return 0;
 return (assetId.startsWith("herb_")||["gather_reed","gather_wild_flax"].includes(assetId))?2880:assetId==="gather_mushrooms"?1440:(assetId.startsWith("berry_bush_")||assetId==="gather_blueberries")?4320:0;
}
const isRenewable=(p,e)=>["brzezina_001","forest_crown_001", "forest_south_001", "forest_city_001", "river_nyra_west_001", "farm_001", "crossing_001","forest_west_001","river_nyra_east_001"].includes(p.map)&&p.floor===0&&e.resource===true&&regrowthMinutes(e.assetId)>0;
// Old R1A records had no harvest time. Conservatively start one cooldown at load,
// once only, on the campaign clock (never infer elapsed real time).
export function initializeBrzezinaRegrowth(state){
 const now=campaignMinute(state.clock);if(now===null)return;
 for(const [id,rec] of Object.entries(state.objects||{})){
  const m=/^worlditem:gather:brzezina_001:0:\d+:\d+:([^:]+)$/.exec(id);
  const delay=m&&regrowthMinutes(m[1]);
  if(delay&&rec?.taken===true&&!Number.isSafeInteger(rec.readyAt))rec.readyAt=now+delay;
 }
}

const key=(p,kind)=>"worlditem:"+kind+":"+p.map+":"+p.floor+":"+p.x+":"+p.y;
const indexCache=new WeakMap();
export function resourceIndex(art){
 if(!art?.plan)return null;
 if(!indexCache.has(art.plan)){
  const rows=new Map();for(const e of art.plan.instances)if(e.kind==="detail"&&definition("nature."+e.assetId)&&art.images.has(e.path))rows.set(e.x+":"+e.y,e);
  indexCache.set(art.plan,rows);
 }
 return indexCache.get(art.plan);
}
export function groundItems(state,p){const rows=state.objects?.[key(p,"drop")]?.loot;return Array.isArray(rows)?rows:[];}
export function placeGroundItem(state,p,row){state.objects||={};const rows=groundItems(state,p);addItems(rows,[row]);state.objects[key(p,"drop")]={loot:rows};}
export function gathered(state,p,e){
 const rec=state.objects?.[key(p,"gather")+":"+e.assetId];if(!rec?.taken)return false;
 const now=campaignMinute(state.clock);
 return !(isRenewable(p,e)&&now!==null&&Number.isSafeInteger(rec.readyAt)&&now>=rec.readyAt);
}
export function resourceAt(state,p,art){if(p.floor!==0)return null;const e=resourceIndex(art)?.get(p.x+":"+p.y);return e&&!gathered(state,p,e)?e:null;}
const inReach=(a,b)=>a.map===b.map&&a.floor===b.floor&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=1;
export function nearbyWorldItems(state,art,bounds){
 const p=state.player,out=[];
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
  const pos={map:p.map,floor:p.floor,x:p.x+dx,y:p.y+dy};if(pos.x<0||pos.y<0||pos.x>=bounds.w||pos.y>=bounds.h)continue;
  const items=groundItems(state,pos),resource=resourceAt(state,pos,art);
  if(items.length||resource)out.push({pos,items,resource});
 }
 return out;
}
function takeAmount(from,to,uid,amount){
 const row=from.find(r=>r.uid===uid);
 if(!row||!Number.isSafeInteger(amount)||amount<1||amount>row.quantity)return {ok:false,message:"Nieprawidłowa ilość."};
 const moved={...row,quantity:amount};addItems(to,[moved]);row.quantity-=amount;if(!row.quantity)from.splice(from.indexOf(row),1);
 return {ok:true,message:itemName(moved)+" ×"+amount};
}
export function dropItem(state,uid,amount){
 if(Object.values(state.equipment||{}).includes(uid))return {ok:false,message:"Najpierw zdejmij wyposażenie."};
 const p=state.player,k=key(p,"drop");state.objects||={};
 const rows=groundItems(state,p),result=takeAmount(state.inventory,rows,uid,amount);
 if(result.ok){state.objects[k]={loot:rows};result.message="Odłożono na ziemię: "+result.message;}
 return result;
}
export function pickupItem(state,p,uid,amount){
 if(!inReach(state.player,p))return {ok:false,message:"Podejdź bliżej."};
 const rows=groundItems(state,p),result=takeAmount(rows,state.inventory,uid,amount);
 if(result.ok){if(!rows.length)delete state.objects[key(p,"drop")];result.message="Podniesiono: "+result.message;}
 return result;
}
export function gatherResource(state,p,art){
 if(!inReach(state.player,p))return {ok:false,message:"Podejdź bliżej."};
 const e=resourceAt(state,p,art);if(!e)return {ok:false,message:"Nie ma tu dostępnego zasobu."};
 const id="nature."+e.assetId;const renewable=isRenewable(p,e),now=campaignMinute(state.clock);if(renewable&&(now===null||state.paused||state.worldMode||state.encounter?.active||state.player.vitals?.hp===0))return {ok:false,message:"Zbieranie jest teraz niedostępne."};state.objects||={};
 addItems(state.inventory,[{itemId:id}],{owner:"gracz",origin:NATURAL_ORIGIN,legal:"legal"});
 const record={taken:true};let practice=null;
 if(renewable){record.readyAt=now+regrowthMinutes(e.assetId);const skill=e.assetId.startsWith("herb_")?"herbalism":"foraging";practice=grantGathering(state.player,skill);}
 state.objects[key(p,"gather")+":"+e.assetId]=record;
 return {ok:true,message:"Zebrano: "+definition(id).name+(renewable?" · "+(e.assetId.startsWith("herb_")?"Zielarstwo":"Zbieractwo")+(practice?.earned?" +"+practice.xpEarned+" XP":""):"")+(practice?.level===100?" (MAX)":"")};
}
