import {normalizeMagic,spendMana,SPELLS} from "./magic.js?v=1.0.0";
import {vitalLimits,normalizeVitals,combatActionBlocked} from "./vitals.js?v=1.3.4";
import {developedAttributes,awardGeneralXP} from "./progression.js?v=1.0.0";
import {faunaActors,hitFauna,FAUNA_SPECIES} from "./fauna.js?v=1.2.0";
const fail=message=>({ok:false,message});
const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
export function clearSpellRay(scene,a,b,doors={}){
 if(!scene||scene.id!==a.map)return false;
 const free=(x,y)=>{const d=scene.doors?.get(y*scene.width+x);return !scene.blocked(x,y)&&(!d||(doors[d.id]||d.initial)==="open");};
 const dx=b.x-a.x,dy=b.y-a.y,steps=Math.max(Math.abs(dx),Math.abs(dy));let x=a.x,y=a.y;
 for(let i=1;i<=steps;i++){const nx=Math.round(a.x+dx*i/steps),ny=Math.round(a.y+dy*i/steps);if(!free(nx,ny)||nx!==x&&ny!==y&&(!free(nx,y)||!free(x,ny)))return false;x=nx;y=ny;}return true;
}
export function spellTargets(state,scene){
 const p=state.player;if(!scene||scene.id!==p.map||p.floor!==0)return [];
 return faunaActors(state).filter(a=>a.hp>0&&FAUNA_SPECIES[a.species]?.damage&&distance(p,a)<=SPELLS.spark.range&&distance(p,a)>0&&clearSpellRay(scene,p,a,state.doors)).sort((a,b)=>distance(a,p)-distance(b,p));
}
export function castSpell(state,id,scene,targetId=null){
 const p=state.player,m=normalizeMagic(p.magic,p),spec=SPELLS[id];if(!spec||!m?.known.includes(id))return fail("Nie znasz tego zaklęcia.");
 if(state.paused||state.worldMode||!(p.vitals?.hp>0)||scene?.id!==p.map||combatActionBlocked(p.vitals,"heavy")||p.vitals?.statusEffects?.panic)return fail("Nie możesz teraz rzucić zaklęcia.");
 if(m.mp<spec.cost)return fail("Za mało many.");
 const attributes=developedAttributes(p),factor=.75*(1+.025*(attributes.INT-10));
 if(id==="heal"){
  const v=normalizeVitals(p.vitals,p),limit=vitalLimits(p).hp;if(v.hp>=limit)return fail("Masz pełne zdrowie.");
  const before=v.hp,amount=Math.max(1,Math.round(14*factor));spendMana(p,spec.cost);v.hp=Math.min(limit,v.hp+amount);p.vitals=v;
  return {ok:true,id,message:"Opatrzenie: +"+Math.round(v.hp-before)+" HP.",target:{x:p.x,y:p.y},color:"#b2f3b1"};
 }
 const target=spellTargets(state,scene).find(a=>a.id===targetId);if(!target)return fail("Nie ma wrogiego celu w zasięgu lub linia czaru jest zasłonięta.");
 spendMana(p,spec.cost);const damage=hitFauna(target,Math.max(1,Math.round(16*factor)));if(target.hp<=0)awardGeneralXP(state,"enemy:"+target.id,25);
 return {ok:true,id,message:"Iskra: "+Math.round(damage)+" obrażeń.",target:{x:target.x,y:target.y},color:"#ffd582"};
}
