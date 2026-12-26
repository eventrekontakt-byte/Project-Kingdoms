// M06: professions reflect existing competence; they are not character classes.
import {combatSkillRows} from "./combat-skills.js?v=1.0.0";
import {craftingRows} from "./brzezina-crafting.js?v=1.0.0";
import {gatheringRows} from "./world-items.js?v=1.6.0";
import {socialRows} from "./social-checks.js?v=1.0.0";
import {TEACHERS,getTeacher,trainingAccess} from "./training.js?v=1.0.0";
import {RECIPES} from "./crafting-catalog.js?v=1.0.0";
import {advanceEncounterClock} from "./party-combat.js?v=1.8.30";
export const CAREER_KEY="career:personal:v1";
const entry=(id,label,group,skills,formal=false)=>Object.freeze({id,label,group,skills:Object.freeze(skills),formal});
export const PROFESSIONS=Object.freeze([
 entry("carpenter","Stolarz","craft",["carpentry"],true),
 entry("miller","Młynarz","craft",["milling"]),
 entry("cook","Kucharz","craft",["cooking"]),
 entry("smith","Kowal","craft",["smithing"],true),
 entry("smelter","Hutnik","craft",["smelting"],true),
 entry("apothecary","Zielarz – wytwórca","craft",["herbalism"],true),
 entry("tailor","Krawiec i kaletnik","craft",["tailoring"],true),
 entry("herbalist","Zbieracz ziół","gather",["herbalism"]),
 entry("forager","Zbieracz","gather",["foraging"]),
 entry("woodcutter","Drwal","gather",["forestry"]),
 entry("farmer","Rolnik","gather",["farming"]),
 entry("fisher","Rybak","gather",["fishing"]),
 entry("miner","Górnik","gather",["mining"]),
 entry("guard","Strażnik","combat",["oneHanded","shields"],true),
 entry("archer","Łucznik","combat",["archery"]),
 entry("swordfighter","Szermierz","combat",["oneHanded"]),
 entry("speaker","Mówca","social",["rhetoric"]),
 entry("supplier","Pośrednik handlowy","social",["persuasion"])
]);
export const CAREER_RANKS=Object.freeze([
 {min:0,label:"Początkujący",factor:.75},{min:20,label:"Uczeń",factor:1},
 {min:40,label:"Czeladnik",factor:1.5},{min:60,label:"Specjalista",factor:2},
 {min:80,label:"Mistrz",factor:3},{min:100,label:"Arcymistrz",factor:4}
].map(Object.freeze));
const byId=new Map(PROFESSIONS.map(p=>[p.id,p]));
const towns=["brzezina_001","city_001"];
const groups={combat:combatSkillRows,craft:craftingRows,gather:gatheringRows,social:socialRows};
const rank=v=>CAREER_RANKS.reduce((a,r)=>r.min<=v?r:a);
const bounded=(n,max)=>Number.isSafeInteger(n)?Math.max(0,Math.min(max,n)):0;
export function careerState(state){
 const raw=state?.objects?.[CAREER_KEY];
 const result={version:1,focus:null,certificates:{},reputation:{}};
 if(raw?.version!==1)return result;
 if(byId.has(raw.focus))result.focus=raw.focus;
 for(const p of PROFESSIONS){
  const c=raw.certificates?.[p.id];if(p.formal&&CAREER_RANKS.some(r=>r.min>0&&r.min===c?.rank)&&TEACHERS.some(t=>t.id===c.teacher&&p.skills.every(id=>t.courses.some(course=>course.group===p.group&&course.id===id&&course.cap>=c.rank)))&&Number.isSafeInteger(c.day)&&c.day>0)result.certificates[p.id]={rank:c.rank,teacher:c.teacher,day:c.day};
 }
 for(const town of towns){result.reputation[town]={};for(const p of PROFESSIONS){const n=bounded(raw.reputation?.[town]?.[p.id],100);if(n)result.reputation[town][p.id]=n;}}
 return result;
}
const persist=(state,c)=>{state.objects||={};state.objects[CAREER_KEY]=c;};
export function professionRows(state){
 const c=careerState(state),levels=Object.fromEntries(Object.entries(groups).map(([id,f])=>[id,new Map(f(state?.player).map(r=>[r.id,r]))]));
 return PROFESSIONS.map(p=>{
  const skills=p.skills.map(id=>levels[p.group].get(id)),competence=Math.min(...skills.map(r=>r.level)),r=rank(competence);
  const certificate=c.certificates[p.id]||null,recognized=p.formal?rank(Math.min(competence,certificate?.rank||0)):r;
  return {...p,skills:skills.map(({id,label,level})=>({id,label,level})),competence,title:r.label,rank:r.min,factor:r.factor,recognized:recognized.label,recognizedFactor:recognized.factor,certificate,focused:c.focus===p.id,reputation:Object.fromEntries(towns.map(t=>[t,c.reputation[t]?.[p.id]||0]))};
 });
}
export function selectProfession(state,id){
 if(!state?.player||id!==null&&!byId.has(id))return false;
 const c=careerState(state);c.focus=id;persist(state,c);return true;
}
// Reference wage only; the negotiated contract remains authoritative (GMS M06/M19).
export function referenceWage(base,qualification,market=1,conditions=1){
 if(!Number.isFinite(base)||base<0||base>1000000||!CAREER_RANKS.some(r=>r.factor===qualification)||!Number.isFinite(market)||market<.5||market>2||!Number.isFinite(conditions)||conditions<.75||conditions>2)return null;
 return Math.round(base*qualification*market*conditions*100)/100;
}
export function professionExams(state,n){
 const teacher=getTeacher(n);if(!teacher||!state?.player)return [];
 const unavailable=trainingAccess(state,n);
 return professionRows(state).filter(p=>p.formal&&p.skills.every(sk=>teacher.courses.some(c=>c.group===p.group&&c.id===sk.id))).map(p=>{
  const cap=Math.min(...p.skills.map(sk=>teacher.courses.find(c=>c.group===p.group&&c.id===sk.id).cap)),target=rank(Math.min(p.competence,cap)),reason=unavailable?"Egzamin jest teraz niedostępny.":target.min<20?"Wymagane co najmniej 20 kompetencji.":(p.certificate?.rank||0)>=target.min?"Posiadasz już potwierdzenie tego stopnia lub wyższego.":"";
  return {id:p.id,label:p.label,title:target.label,rank:target.min,available:!reason,reason,teacher:teacher.id};
 });
}
export function certifyProfession(state,n,id){
 const exam=professionExams(state,n).find(v=>v.id===id);
 if(!exam?.available)return {ok:false,message:exam?.reason||"Ten nauczyciel nie potwierdza tej profesji."};
 if(!advanceEncounterClock(state,30,"low"))return {ok:false,message:"Nie można przeprowadzić egzaminu."};
 const c=careerState(state);c.certificates[id]={rank:exam.rank,teacher:exam.teacher,day:state.clock.day};persist(state,c);
 state.player.vitals.energy=Math.max(0,Math.round((state.player.vitals.energy-5)*100)/100);
 return {ok:true,message:"Potwierdzono kwalifikacje: "+exam.label+" – "+exam.title+"."};
}
// Only a fulfilled, already paid delivery calls this hook. Purchased stock earns
// supplier reputation, but artisan reputation requires actual player-made lots.
export function recordProfessionDelivery(state,town,item,lots){
 if(!towns.includes(town)||!Array.isArray(lots)||!lots.length)return [];
 const c=careerState(state),rep=c.reputation[town]||={},ids=["supplier"];
 if(lots.every(l=>l.itemId===item&&l.creator==="gracz")){
  const skills=[...new Set(RECIPES.filter(r=>r.output===item).map(r=>r.skill))];
  if(skills.length===1){const p=PROFESSIONS.find(p=>p.group==="craft"&&p.skills[0]===skills[0]);if(p)ids.push(p.id);}
 }
 const gained=[];for(const id of ids){const before=rep[id]||0;rep[id]=Math.min(100,before+1);if(rep[id]>before)gained.push(byId.get(id).label);}
 c.reputation[town]=rep;persist(state,c);return gained;
}

// An accepted and completed paid work order earns reputation in its own trade.
export function recordProfessionWork(state,town,id){
 if(!towns.includes(town)||!byId.has(id))return false;
 const c=careerState(state),rep=c.reputation[town]||={},before=rep[id]||0;
 rep[id]=Math.min(100,before+1);c.reputation[town]=rep;persist(state,c);return rep[id]>before;
}
