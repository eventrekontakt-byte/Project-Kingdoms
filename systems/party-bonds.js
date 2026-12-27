import {awardCompanionXP} from "./party-progression.js?v=1.0.0";
// M11: durable trust and transient morale. Event rules are alpha balance.
export const LOYALTY_TIERS=Object.freeze([{min:0,label:"Ryzyko odejścia"},{min:20,label:"Niezadowolony"},{min:40,label:"Neutralny"},{min:60,label:"Lojalny"},{min:80,label:"Przywiązany"},{min:100,label:"Oddany"}]);
const rules=Object.freeze({reconcile:{label:"Rozmowa i odbudowa zaufania",loyalty:6,morale:12,cap:1},personal_success:{label:"Spełniono osobistą prośbę",loyalty:8,morale:10},personal_abandon:{label:"Porzucono osobistą prośbę",loyalty:-5,morale:-6},supply:{label:"Podzielono się zapasami",loyalty:0,morale:3,cap:2},rally:{label:"Wsparcie dowódcy",loyalty:0,morale:8,cap:2},care:{label:"Pomoc bohatera",loyalty:2,morale:8,cap:2},rest:{label:"Wspólny odpoczynek",loyalty:1,morale:5,cap:1},victory:{label:"Wspólnie pokonany przeciwnik",loyalty:1,morale:6,cap:3},medic:{label:"Udzielona pomoc medyczna",loyalty:1,morale:3,cap:1},neglect:{label:"Niezaspokojone potrzeby",loyalty:-1,morale:0},wound:{label:"Odniesione obrażenia",loyalty:0,morale:0},loss:{label:"Towarzysz padł w walce",loyalty:0,morale:-15},recovery:{label:"Odzyskiwanie morale",loyalty:0,morale:3}});
const finite=(n,min,max,fallback=0)=>Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
const integer=(n,max)=>Number.isSafeInteger(n)?finite(n,0,max):0;
const dayValid=d=>Number.isSafeInteger(d)&&d>0;
const keyValid=k=>typeof k==="string"&&k.length<=150&&/^[a-z0-9_.-]+$/i.test(k);
const round=n=>Math.round(n*100)/100;
export function normalizeBond(raw){
 const b={version:1,day:0,counts:{},stress:0,neglect:0,recovery:0,conflict:false,conflictMinutes:0,contributions:[],events:[]};
 if(raw?.version!==1)return b;
 b.day=dayValid(raw.day)?raw.day:0;
 b.conflict=raw.conflict===true;b.conflictMinutes=b.conflict?finite(raw.conflictMinutes,0,120):0;
 for(const [id,r] of Object.entries(rules))if(r.cap){const count=integer(raw.counts?.[id],r.cap);if(count)b.counts[id]=count;}
 b.stress=finite(raw.stress,0,59.999);b.neglect=finite(raw.neglect,0,179.999);b.recovery=finite(raw.recovery,0,59.999);
 if(Array.isArray(raw.contributions))b.contributions=raw.contributions.filter(c=>c&&keyValid(c.id)&&keyValid(c.map)&&dayValid(c.day)).slice(-12).map(c=>({id:c.id,map:c.map,day:c.day}));
 if(Array.isArray(raw.events))b.events=raw.events.filter(e=>e&&Object.hasOwn(rules,e.kind)&&dayValid(e.day)&&Number.isFinite(e.loyalty)&&Number.isFinite(e.morale)).slice(-6).map(e=>({kind:e.kind,day:e.day,loyalty:finite(e.loyalty,-100,100),morale:finite(e.morale,-100,100)}));
 return b;
}
export function bondView(actor){
 const b=normalizeBond(actor?.bond),loyalty=finite(actor?.loyalty,0,100),morale=finite(actor?.vitals?.morale,0,100,100);
 return {loyalty,morale,tier:LOYALTY_TIERS.reduce((a,r)=>r.min<=loyalty?r:a).label,events:b.events.map(e=>({...e,label:rules[e.kind].label}))};
}
function liveBond(actor,day){
 const b=normalizeBond(actor.bond);if(b.day!==day){b.day=day;b.counts={};}
 actor.bond=b;return b;
}
function apply(actor,b,day,kind,loyalty,morale){
 const oldL=finite(actor.loyalty,0,100),oldM=finite(actor.vitals.morale,0,100,100);
 actor.loyalty=round(finite(oldL+loyalty,0,100));actor.vitals.morale=round(finite(oldM+morale,0,100));
 const l=round(actor.loyalty-oldL),m=round(actor.vitals.morale-oldM);
 if(l||m){b.events.push({kind,day,loyalty:l,morale:m});b.events=b.events.slice(-6);}return !!(l||m);
}
export function bondEvent(actor,day,kind){
 const rule=Object.hasOwn(rules,kind)?rules[kind]:null;if(!rule||!dayValid(day)||!actor?.vitals||actor.vitals.hp<=0)return false;
 const b=liveBond(actor,day);if(rule.cap&&(b.counts[kind]||0)>=rule.cap)return false;
 if(rule.cap)b.counts[kind]=(b.counts[kind]||0)+1;
 return apply(actor,b,day,kind,rule.loyalty,rule.morale);
}
const isMember=(state,id)=>state?.encounter?.members?.includes(id);
const nearby=(a,b)=>a?.map===b?.map&&a?.floor===b?.floor&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=8;
export function bondDamage(state,target,loss,max){
 if(!isMember(state,target?.id)||!Number.isFinite(loss)||loss<=0||!Number.isFinite(max)||max<=0||!dayValid(state.clock?.day))return;
 const day=state.clock.day,b=liveBond(target,day);
 apply(target,b,day,"wound",0,-20*loss/max);
 if(target.vitals.hp===0)for(const id of state.encounter.members){const a=state.encounter.actors[id];if(a?.vitals.hp>0&&nearby(a,target))bondEvent(a,day,"loss");}
}
export function recordBondStrike(state,attackerId,targetId,actual,map){
 if(!isMember(state,attackerId)||!keyValid(targetId)||!keyValid(map)||!dayValid(state.clock?.day)||!Number.isFinite(actual)||actual<=0)return;
 const a=state.encounter.actors[attackerId];if(!a||a.vitals.hp<=0||a.map!==map)return;
 const b=liveBond(a,state.clock.day);b.contributions=b.contributions.filter(c=>c.day===b.day&&c.map===map&&c.id!==targetId);b.contributions.push({id:targetId,map,day:b.day});b.contributions=b.contributions.slice(-12);
}
export function resolveBondOpponent(state,targetId,map){
 if(!dayValid(state?.clock?.day)||!keyValid(targetId)||!keyValid(map))return [];
 const gained=[];
 for(const id of state.encounter?.members||[]){const a=state.encounter.actors[id];if(!a)continue;const b=liveBond(a,state.clock.day),found=b.contributions.some(c=>c.id===targetId&&c.map===map&&c.day===b.day);b.contributions=b.contributions.filter(c=>c.id!==targetId||c.map!==map);
  if(found&&a.vitals.hp>0&&nearby(a,state.player)&&a.map===map){awardCompanionXP(state,a,"victory",25);if(bondEvent(a,b.day,"victory"))gained.push(id);}
 }return gained;
}
// Need exposure is measured in campaign minutes, not rendered frames. Linear
// interpolation avoids charging a full travel interval for a just-crossed threshold.
export function advanceBondNeeds(actor,day,minutes,before,after,combat=false){
 if(!dayValid(day)||!Number.isFinite(minutes)||minutes<=0||actor?.vitals.hp<=0)return;
 const b=liveBond(actor,day),keys=["satiety","hydration","rest"];
 const below=(k,t)=>before[k]<=t?1:after[k]>=t?0:finite((t-after[k])/(before[k]-after[k]),0,1);
 const stress=minutes*Math.max(...keys.map(k=>below(k,25))),safe=combat?0:minutes*(1-Math.max(...keys.map(k=>below(k,50))));
 if(stress>0){
  b.stress+=stress;b.neglect+=stress;b.recovery=0;
  const st=Math.floor((b.stress+1e-8)/60),ng=Math.floor((b.neglect+1e-8)/180);b.stress=Math.max(0,b.stress-st*60);b.neglect=Math.max(0,b.neglect-ng*180);
  if(st||ng)apply(actor,b,day,"neglect",-ng,-4*st);
 }else{
  b.stress=0;b.neglect=0;
  if(safe>0&&actor.vitals.hp>0){b.recovery+=safe;const n=Math.floor((b.recovery+1e-8)/60);b.recovery=Math.max(0,b.recovery-n*60);if(n)apply(actor,b,day,"recovery",0,3*n);}
  else b.recovery=0;
 }
}

// Grace period is measured in safe campaign minutes, not rendered frames.
export const CONFLICT_GRACE=120;
export const refusesSupport=a=>a?.loyalty<20&&a?.vitals?.morale<40;
export function advanceBondConflict(a,minutes){
 const b=normalizeBond(a.bond);
 if(!refusesSupport(a)){if(b.conflict){b.conflict=false;b.conflictMinutes=0;a.bond=b;}return false;}
 if(!b.conflict){if(minutes>0){b.conflict=true;b.conflictMinutes=0;a.bond=b;}return false;}
 if(Number.isFinite(minutes)&&minutes>0){b.conflictMinutes=Math.min(CONFLICT_GRACE,b.conflictMinutes+minutes);a.bond=b;}
 return b.conflictMinutes>=CONFLICT_GRACE;
}
