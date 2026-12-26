// M04/M05: paid teaching uses existing skill tracks, not a second progression system.
import {COMBAT_SKILLS,combatSkillRows,skillThreshold} from "./combat-skills.js?v=1.0.0";
import {CRAFT_SKILLS} from "./crafting-catalog.js?v=1.0.0";
import {craftingRows} from "./brzezina-crafting.js?v=1.0.0";
import {gatheringRows,GATHERING_SKILLS} from "./world-items.js?v=1.6.0";
import {socialRows,SOCIAL_SKILLS} from "./social-checks.js?v=1.0.0";
import {combatActive,advanceEncounterClock,LAB} from "./party-combat.js?v=1.8.30";
import {normalizeVitals,combatActionBlocked} from "./vitals.js?v=1.3.4";
import {coinTradable} from "./market-goods.js?v=1.0.0";
export const TRAINING_KEY="training:personal:v1";
const groups={combat:{label:"Walka",field:"combatSkills",catalog:COMBAT_SKILLS,rows:combatSkillRows},craft:{label:"Rzemiosło",field:"craftingSkills",catalog:CRAFT_SKILLS,rows:craftingRows},gather:{label:"Surowce",field:"gatheringSkills",catalog:GATHERING_SKILLS,rows:gatheringRows},social:{label:"Dialog",field:"socialSkills",catalog:SOCIAL_SKILLS,rows:socialRows}};
const course=(group,id,cap)=>({key:group+"."+id,group,id,cap});
const teacher=(id,name,region,courses)=>({id,name,region,courses});
export const TEACHERS=[
 teacher("guard","Radek","Brzezina",[course("combat","oneHanded",30),course("combat","shields",30),course("combat","polearms",25)]),
 teacher("smith","Jaromir","Brzezina",[course("craft","smithing",40),course("craft","smelting",35)]),
 teacher("saw","Olek","Brzezina",[course("craft","carpentry",30)]),
 teacher("local2","Witek","Brzezina",[course("craft","carpentry",40)]),
 teacher("local8","Hanka","Brzezina",[course("craft","tailoring",35)]),
 teacher("local1","Milan","Brzezina",[course("gather","farming",35)]),
 teacher("local9","Jarek","Brzezina",[course("gather","forestry",35)]),
 teacher("local11","Wanda","Brzezina",[course("gather","fishing",35)]),
 teacher("herbal","Nadzieja","Brzezina",[course("craft","herbalism",40),course("gather","herbalism",40)]),
 teacher("inn","Wera","Brzezina",[course("craft","cooking",35)]),
 teacher("local7","Ida","Brzezina",[course("craft","milling",35)]),
 teacher("inn_bard","Mira","Brzezina",[course("social","rhetoric",30),course("social","persuasion",25)]),
 teacher("city_001.oskar","Oskar z Bramy","Koronogród",[course("combat","oneHanded",45),course("combat","polearms",40),course("combat","shields",45)]),
 teacher("city_001.radosz","Radosz Żelaznoręki","Koronogród",[course("craft","smithing",55),course("craft","smelting",50)]),
 teacher("city_001.elwira","Elwira Venn","Koronogród",[course("craft","herbalism",50),course("gather","herbalism",45)]),
 teacher("city_001.dobromir","Dobromir Wąs","Koronogród",[course("craft","cooking",45)]),
 teacher("city_001.hagan","Hagan Młynarz","Koronogród",[course("craft","milling",45)]),
 teacher("city_001.neris","Neris","Koronogród",[course("social","persuasion",40),course("social","rhetoric",35)]),
 teacher("dev.steve","Steve","Poligon DEV",Object.entries(groups).flatMap(([g,group])=>Object.keys(group.catalog).map(id=>course(g,id,100))))
];
const byId=new Map(TEACHERS.map(t=>[t.id,t]));
const keys=new Set(TEACHERS.flatMap(t=>t.courses.map(c=>c.key)));
const dayOf=state=>Number.isSafeInteger(state?.clock?.day)&&state.clock.day>0?state.clock.day:0;
const uint=(n,max)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
function ledger(state){
 const raw=state?.objects?.[TRAINING_KEY],day=dayOf(state),same=raw?.version===1&&raw.day===day;
 return {version:1,day,skills:same&&Array.isArray(raw.skills)?[...new Set(raw.skills.filter(k=>keys.has(k)))].slice(0,3):[],earnings:Object.fromEntries(TEACHERS.map(t=>[t.id,uint(raw?.earnings?.[t.id],1000000)]).filter(([,v])=>v))};
}
export function getTeacher(n){
 if(!n?.map)return null;
 if(n.labSteve&&n.map===LAB)return byId.get("dev.steve");
 const t=byId.get(n.id);if(!t||t.id==="dev.steve")return null;
 return (t.region==="Brzezina"&&/^brzezina_001(?:\.|$)/.test(n.map)||t.region==="Koronogród"&&/^city_001(?:\.|$)/.test(n.map))?t:null;
}
function knownSkill(p,c){return groups[c.group].rows(p).find(r=>r.id===c.id);}
const label=c=>groups[c.group].catalog[c.id]+(c.id==="herbalism"?(c.group==="craft"?" (wyroby)":" (zbiór)"):"");
const amount=state=>(state?.inventory||[]).reduce((sum,r)=>sum+(coinTradable(r,state)?r.quantity:0),0);
export function trainingAccess(state,n){
 const p=state?.player;
 if(!p||!dayOf(state)||!Number.isSafeInteger(state.clock.hour)||state.clock.hour<0||state.clock.hour>23||!Number.isSafeInteger(state.clock.minute)||state.clock.minute<0||state.clock.minute>59)return "Brak aktywnej rozgrywki.";
 if(state.paused||state.worldMode||combatActive(state)||p.vitals?.hp<=0||combatActionBlocked(p.vitals,"light"))return "Nie można teraz się szkolić.";
 if(p.map!==n.map||(p.floor||0)!==(n.floor||0)||Math.abs(p.x-n.x)+Math.abs(p.y-n.y)!==1)return "Podejdź do nauczyciela.";
 if(n.sleeping||n.home?.sleep||n.vitals?.hp===0||n.escaped||n.surrendered)return "Nauczyciel jest niedostępny.";
 if(state.clock.hour<6||state.clock.hour*60+state.clock.minute+30>22*60)return "Lekcje odbywają się między 6:00 a 22:00.";
 const v=normalizeVitals(p.vitals,p);if(v.energy<5||v.satiety<5||v.hydration<5||v.rest<5)return "Odpocznij i uzupełnij potrzeby.";
 return "";
}
export function trainingLessons(state,n){
 const t=getTeacher(n);if(!t||!state?.player)return [];
 const l=ledger(state),blocked=trainingAccess(state,n),wallet=amount(state);
 return t.courses.map(c=>{
  const skill=knownSkill(state.player,c),cost=6+2*Math.floor(skill.level/5);
  const reason=blocked||(skill.level>=c.cap?"Nauczyciel nie może już podnieść twojej umiejętności.":l.skills.includes(c.key)?"Dzisiejsza lekcja tej umiejętności już odbyta.":l.skills.length>=3?"Wykorzystano limit trzech lekcji na dzień.":wallet<cost?"Brakuje monet.":"");
  return {...c,teacher:t.name,label:label(c),level:skill.level,xp:skill.xp,next:skill.next,cost,minutes:30,energy:5,available:!reason,reason};
 });
}
export function grantStudyXP(player,group,id,xp){
 const spec=Object.hasOwn(groups,group)?groups[group]:null;if(!player||!spec||!Object.hasOwn(spec.catalog,id)||!Number.isSafeInteger(xp)||xp<=0||xp>26750)return null;
 const skills=Object.fromEntries(spec.rows(player).map(({id,level,xp})=>[id,{level,xp}])),old=skills[id],before=old.level;let earned=0;
 while(xp>0&&old.level<100){const n=Math.min(xp,skillThreshold(old.level)-old.xp);old.xp+=n;xp-=n;earned+=n;if(old.xp>=skillThreshold(old.level)){old.level++;old.xp=0;}}
 player[spec.field]=skills;return {label:spec.catalog[id],before,level:old.level,xp:old.xp,earned};
}
export function trainSkill(state,n,key){
 const t=getTeacher(n),row=trainingLessons(state,n).find(r=>r.key===key);
 if(!t||!row?.available)return {ok:false,message:row?.reason||"Ta lekcja nie jest dostępna."};
 const group=groups[row.group],l=ledger(state),skills=Object.fromEntries(group.rows(state.player).map(({id,level,xp})=>[id,{level,xp}]));
 // The same threshold is used by practice; a lesson completes exactly one rank, including partial XP.
 if(!advanceEncounterClock(state,row.minutes,"normal"))return {ok:false,message:"Nie można przeprowadzić lekcji."};
 let remaining=row.cost;
 for(const coin of state.inventory)if(remaining&&coinTradable(coin,state)){const take=Math.min(remaining,coin.quantity);coin.quantity-=take;remaining-=take;}
 state.inventory=state.inventory.filter(r=>r.quantity>0);
 const old=skills[row.id];skills[row.id]={level:old.level+1,xp:0};state.player[group.field]=skills;
 state.player.vitals.energy=Math.max(0,Math.round((state.player.vitals.energy-row.energy)*100)/100);
 l.skills.push(key);
 const pay=t.region==="Koronogród"?n.account:t.region==="Brzezina"?state.brzezina?.market?.people?.[n.id]:null;
 if(pay&&Number.isSafeInteger(pay.cash)&&pay.cash>=0&&pay.cash+row.cost<=1000000)pay.cash+=row.cost;
 else l.earnings[t.id]=uint((l.earnings[t.id]||0)+row.cost,1000000);
 state.objects||={};state.objects[TRAINING_KEY]=l;
 return {ok:true,level:old.level+1,xpEarned:row.next-old.xp,cost:row.cost,message:t.name+": "+row.label+" "+old.level+" → "+(old.level+1)+"/100. Zapłacono "+row.cost+" monet; upłynęło 30 minut."};
}
export function trainingDirectory(player,{dev=false}={}){
 return TEACHERS.filter(t=>dev?t.id==="dev.steve":t.id!=="dev.steve").map(t=>({...t,courses:t.courses.map(c=>({label:label(c),level:knownSkill(player,c).level,cap:c.cap}))}));
}
