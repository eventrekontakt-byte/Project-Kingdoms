// GMS M04: general XP is independent of skill practice. The creation profile is immutable.
import {ATTRIBUTE_KEYS,balancedAttributes,effectiveAttributes} from "./hero-profile.js?v=1.2.0";
export const MAX_LEVEL=100, MAX_XP=252450;
export const xpToNext=level=>Number.isInteger(level)&&level>=1&&level<MAX_LEVEL?50*(level+1):0;
export const attributeCost=target=>!Number.isInteger(target)||target<2||target>20?0:target<=5?1:target<=10?2:target<=15?3:target<=18?5:8;
const whole=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
const safeKey=k=>typeof k==="string"&&/^[a-zA-Z0-9_.:-]{1,120}$/.test(k)&&!["__proto__","constructor","prototype"].includes(k);
const base=p=>p?.heroProfile?.attributes||balancedAttributes();
function rank(xp){let level=1,remaining=xp;while(level<MAX_LEVEL&&remaining>=xpToNext(level)){remaining-=xpToNext(level);level++;}return {level,xp:remaining,next:xpToNext(level)};}
export function normalizeProgression(raw,player){
 const totalXP=whole(raw?.totalXP,MAX_XP),{level}=rank(totalXP),increases={},attributes=base(player);
 let available=level-1;
 for(const id of ATTRIBUTE_KEYS){let n=0;const start=attributes[id];if(!Number.isInteger(start)||start<1||start>20)continue;
  const requested=whole(raw?.increases?.[id],20-start);
  while(n<requested&&attributeCost(start+n+1)<=available){available-=attributeCost(start+n+1);n++;}if(n)increases[id]=n;
 }
 const day=whole(raw?.day,Number.MAX_SAFE_INTEGER),repetitions=Object.fromEntries(Object.entries(raw?.repetitions&&typeof raw.repetitions==="object"?raw.repetitions:{}).filter(([k,v])=>safeKey(k)&&whole(v,10000)>0).slice(0,256).map(([k,v])=>[k,whole(v,10000)]));
 return {version:1,totalXP,increases,day,repetitions,remainder:totalXP===MAX_XP?0:whole(raw?.remainder,99)};
}
export function progressionView(player){
 const p=normalizeProgression(player?.progression,player),r=rank(p.totalXP),attributes=base(player);
 let spent=0;for(const [id,n] of Object.entries(p.increases))for(let i=1;i<=n;i++)spent+=attributeCost(attributes[id]+i);
 return {...r,totalXP:p.totalXP,attributePoints:r.level-1-spent,perkPoints:Math.floor(r.level/5),increases:p.increases};
}
export function developedBase(player){const a=base(player),{increases}=normalizeProgression(player?.progression,player);return Object.fromEntries(ATTRIBUTE_KEYS.map(id=>[id,(a[id]??10)+(increases[id]||0)]));}
export function developedAttributes(player){return effectiveAttributes(developedBase(player),player?.heroProfile?.modifiers||{});}
export function awardGeneralXP(state,key,xp,{count=1,repeatable=true}={}){
 const player=state?.player;if(!player||!safeKey(key)||!Number.isSafeInteger(xp)||xp<=0||xp>1000||!Number.isSafeInteger(count)||count<=0||count>100)return null;
 const p=normalizeProgression(player.progression,player),before=rank(p.totalXP).level,day=whole(state.clock?.day,Number.MAX_SAFE_INTEGER);
 if(day>p.day){p.day=day;p.repetitions={};}
 let earned=0,previous=p.repetitions[key]||0;
 for(let i=1;i<=count;i++){const n=previous+i,rate=!repeatable||n<=5?100:n<=10?75:n<=20?50:n<=50?25:10;earned+=xp*rate;}
 if(repeatable){if(!Object.hasOwn(p.repetitions,key)&&Object.keys(p.repetitions).length>=256){earned=xp*10*count;}else p.repetitions[key]=Math.min(10000,previous+count);}
 const hundredths=earned+p.remainder,actual=Math.min(MAX_XP-p.totalXP,Math.floor(hundredths/100));p.totalXP+=actual;p.remainder=p.totalXP===MAX_XP?0:hundredths%100;player.progression=p;
 return {earned:actual,before,level:rank(p.totalXP).level};
}
export function spendAttribute(player,id){
 if(!player||!ATTRIBUTE_KEYS.includes(id))return false;
 const p=normalizeProgression(player.progression,player),target=base(player)[id]+(p.increases[id]||0)+1,cost=attributeCost(target);
 if(!cost||progressionView({...player,progression:p}).attributePoints<cost)return false;
 p.increases[id]=(p.increases[id]||0)+1;player.progression=p;return true;
}
