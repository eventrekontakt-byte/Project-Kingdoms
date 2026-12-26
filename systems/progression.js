// GMS M04: general XP is independent of skill practice. The creation profile is immutable.
import {ATTRIBUTE_KEYS,ATTRIBUTES,balancedAttributes,effectiveAttributes} from "./hero-profile.js?v=1.2.0";
export const MAX_LEVEL=100, MAX_XP=252450;
export const xpToNext=level=>Number.isInteger(level)&&level>=1&&level<MAX_LEVEL?50*(level+1):0;
export const attributeCost=target=>!Number.isInteger(target)||target<2||target>20?0:target<=5?1:target<=10?2:target<=15?3:target<=18?5:8;
// M05: initial, extensible catalog. All effects are applied by the same runtime
// systems used by the character sheet; these alpha balance values are not lore.
export const PERKS=Object.freeze([
 {id:"resilient",label:"Odporność",group:"Zdrowie",cost:1,level:5,attribute:"END",minimum:10,effect:"hp",bonus:8,description:"+8 maksymalnych HP"},
 {id:"iron-resilience",label:"Żelazny hart",group:"Zdrowie",cost:2,level:15,attribute:"END",minimum:12,requires:"resilient",effect:"hp",bonus:12,description:"Dodatkowe +12 maksymalnych HP"},
 {id:"fit",label:"Dobra kondycja",group:"Energia",cost:1,level:5,attribute:"END",minimum:10,effect:"energy",bonus:8,description:"+8 maksymalnej energii"},
 {id:"enduring",label:"Niestrudzony",group:"Energia",cost:2,level:15,attribute:"END",minimum:12,requires:"fit",effect:"energy",bonus:12,description:"Dodatkowe +12 maksymalnej energii"},
 {id:"wanderer",label:"Wytrwały wędrowiec",group:"Przetrwanie",cost:1,level:5,attribute:"WIL",minimum:10,effect:"fatigue",bonus:10,description:"Zużycie wypoczęcia mniejsze o 10%"},
 {id:"iron-discipline",label:"Żelazna dyscyplina",group:"Przetrwanie",cost:3,level:25,attribute:"WIL",minimum:14,requires:"wanderer",effect:"fatigue",bonus:15,description:"Zużycie wypoczęcia mniejsze łącznie o 25%"},
 {id:"careful-craft",label:"Pewna ręka",group:"Rzemiosło",cost:1,level:5,attribute:"DEX",minimum:10,effect:"craftQuality",bonus:3,description:"+3 do oceny jakości wyrobów przy osobistej pracy"},
 {id:"precise-craft",label:"Rzemieślnicza precyzja",group:"Rzemiosło",cost:2,level:15,attribute:"DEX",minimum:12,requires:"careful-craft",effect:"craftQuality",bonus:5,description:"Dodatkowe +5 do oceny jakości wyrobów przy osobistej pracy"},
 {id:"melee-focus",label:"Pewny cios",group:"Walka wręcz",cost:1,level:5,attribute:"STR",minimum:10,effect:"meleeDamage",bonus:5,description:"+5% bazowych obrażeń własnych ataków wręcz"},
 {id:"melee-mastery",label:"Siła uderzenia",group:"Walka wręcz",cost:2,level:15,attribute:"STR",minimum:12,requires:"melee-focus",effect:"meleeDamage",bonus:5,description:"+5% bazowych obrażeń wręcz (łącznie +10%)"},
 {id:"steady-aim",label:"Spokojny cel",group:"Strzelectwo",cost:1,level:5,attribute:"DEX",minimum:10,effect:"rangedAccuracy",bonus:5,description:"+5 pkt proc. do szansy trafienia pociskiem"},
 {id:"marksman",label:"Wyborny strzelec",group:"Strzelectwo",cost:2,level:15,attribute:"DEX",minimum:12,requires:"steady-aim",effect:"rangedAccuracy",bonus:5,description:"+5 pkt proc. do trafienia pociskiem (łącznie +10)"},
 {id:"convincing",label:"Dar przekonywania",group:"Dialog",cost:1,level:5,attribute:"CHA",minimum:10,effect:"socialCheck",bonus:5,description:"+5 pkt proc. do wykonalnych testów społecznych"},
 {id:"diplomat",label:"Sztuka rozmowy",group:"Dialog",cost:2,level:15,attribute:"CHA",minimum:12,requires:"convincing",effect:"socialCheck",bonus:5,description:"+5 pkt proc. do testów społecznych (łącznie +10)"},
 {id:"resourceful",label:"Spostrzegawczy zbieracz",group:"Surowce",cost:1,level:5,attribute:"PER",minimum:10,effect:"gatherPractice",bonus:1,description:"+1 XP umiejętności za udane pozyskanie surowca"},
 {id:"field-expert",label:"Praktyk terenowy",group:"Surowce",cost:2,level:15,attribute:"PER",minimum:12,requires:"resourceful",effect:"gatherPractice",bonus:1,description:"+1 XP praktyki pozyskiwania (łącznie +2)"},
 {id:"bargainer",label:"Targowanie",group:"Handel",cost:1,level:5,attribute:"CHA",minimum:10,effect:"buyDiscount",bonus:5,description:"5% rabatu na zakup towarów u kupców"},
 {id:"trade-savvy",label:"Kupiecki spryt",group:"Handel",cost:2,level:15,attribute:"CHA",minimum:12,requires:"bargainer",effect:"buyDiscount",bonus:5,description:"Dodatkowe 5% rabatu na zakup (łącznie 10%)"}
].map(Object.freeze));
const perkById=id=>PERKS.find(x=>x.id===id);
function qualifies(perk,level,attributes,owned){return level>=perk.level&&attributes[perk.attribute]>=perk.minimum&&(!perk.requires||owned.includes(perk.requires));}
function normalizePerks(raw,level,attributes){
 // Canonical topological order; discard unknown/duplicate/unaffordable IDs.
 const requested=new Set(Array.isArray(raw)?raw.filter(id=>typeof id==="string").slice(0,PERKS.length*2):[]),owned=[];let remaining=Math.floor(level/5);
 for(const perk of PERKS)if(requested.has(perk.id)&&remaining>=perk.cost&&qualifies(perk,level,attributes,owned)){owned.push(perk.id);remaining-=perk.cost;}
 return owned;
}
const perkSpent=ids=>ids.reduce((sum,id)=>sum+(perkById(id)?.cost||0),0);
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
 const permanent=effectiveAttributes(Object.fromEntries(ATTRIBUTE_KEYS.map(id=>[id,(attributes[id]??10)+(increases[id]||0)])),player?.heroProfile?.modifiers||{});
 const perks=normalizePerks(raw?.perks,level,permanent);
 return {version:1,totalXP,increases,perks,day,repetitions,remainder:totalXP===MAX_XP?0:whole(raw?.remainder,99)};
}
export function progressionView(player){
 const p=normalizeProgression(player?.progression,player),r=rank(p.totalXP),attributes=base(player);
 let spent=0;for(const [id,n] of Object.entries(p.increases))for(let i=1;i<=n;i++)spent+=attributeCost(attributes[id]+i);
 return {...r,totalXP:p.totalXP,attributePoints:r.level-1-spent,perkPoints:Math.floor(r.level/5)-perkSpent(p.perks),perkPointsEarned:Math.floor(r.level/5),perkPointsSpent:perkSpent(p.perks),perks:p.perks,increases:p.increases};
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

// Requirements use permanent (not injury/need-modified) attributes. Unlocking
// never mutates health, energy, general XP, skill XP or the creation profile.
export function perkRows(player){
 const p=progressionView(player),a=developedAttributes(player);
 return PERKS.map(perk=>{const owned=p.perks.includes(perk.id),requirements=[`Poziom ${perk.level}`,`${ATTRIBUTES[perk.attribute]} ${perk.minimum}`,...(perk.requires?[perkById(perk.requires).label]:[])];
 const missing=[];if(p.level<perk.level)missing.push(requirements[0]);if(a[perk.attribute]<perk.minimum)missing.push(requirements[1]);if(perk.requires&&!p.perks.includes(perk.requires))missing.push(requirements[2]);if(p.perkPoints<perk.cost)missing.push("punkty atutów");
 return {...perk,owned,available:!owned&&!missing.length,requirements,missing:owned?[]:missing};});
}
export function spendPerk(player,id){
 if(!player)return false;
 const perk=perkRows(player).find(x=>x.id===id);if(!perk?.available)return false;
 const p=normalizeProgression(player.progression,player);p.perks.push(id);player.progression=normalizeProgression(p,player);return true;
}
export function perkBonus(player,effect){
 if(!Array.isArray(player?.progression?.perks)||!player.progression.perks.length)return 0;
 const {perks}=normalizeProgression(player?.progression,player);return PERKS.reduce((sum,p)=>sum+(p.effect===effect&&perks.includes(p.id)?p.bonus:0),0);
}
