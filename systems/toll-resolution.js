import {awardCompanionXP} from "./party-progression.js?v=1.0.0";
import {partyNegotiationSupport} from "./party-support.js?v=1.0.0";
// Local Brzezina conflict state. One outcome per actual opponent, no repeat awards.
import {socialChance,resolveSocialCheck} from "./social-checks.js?v=1.0.0";
const routes=new Set(["combat","persuasion","intimidation","evidence"]);
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const actors=["thug","chief"],names={thug:"Kruk",chief:"Sęk"};
const routeLabels={combat:"Starcie",persuasion:"Perswazja",intimidation:"Zastraszenie",evidence:"Dowód fałszerstwa"};
const impact={combat:1,persuasion:3,intimidation:-3,evidence:5};
const specs={
 persuade:{attribute:"CHA",skill:"persuasion",route:"persuasion",label:"Perswazja",text:"Przekonaj, że dalszy spór mu się nie opłaca."},
 intimidate:{attribute:"STR",skill:"intimidation",route:"intimidation",label:"Zastraszenie",text:"Zażądaj ustąpienia, powołując się na swoją siłę."},
 reason:{attribute:"INT",skill:"rhetoric",route:"evidence",label:"Argumentacja",text:"Podważ rozkaz, przedstawiając dowód fałszerstwa."}
};
const known=(q,actor)=>q.stage>=(actor==="thug"?3:4);
const evidence=q=>(q.letter===3?1:0)+(q.fish===2?2:0);
export function normalizeToll(q,raw=q){
 const resolved={};
 for(const actor of actors)if(known(q,actor)){
  const r=raw?.tollRoutes?.[actor];
  // Old saves only had one route for Kruk and either fight or proof for Sęk.
  const route=routes.has(r?.route)?r.route:actor==="chief"&&q.ending==="peace"?"evidence":"combat";
  resolved[actor]={route,delta:Number.isInteger(r?.delta)&&r.delta===impact[route]?r.delta:0};
 }
 const checks={};
 for(const [id,r] of Object.entries(raw?.tollChecks||{})){
  if(!/^(thug|chief):(persuade|intimidate|reason):[0-3]$/.test(id)||typeof r?.success!=="boolean"||!Number.isFinite(r.chance)||r.chance<5||r.chance>95||!Number.isFinite(r.roll)||r.roll<0||r.roll>=100)continue;
  checks[id]={success:r.success,chance:r.chance,roll:r.roll};
 }
 return {tollRoutes:resolved,tollChecks:checks,localReputation:Number.isInteger(raw?.localReputation)?clamp(raw.localReputation,-100,100):0};
}
export function finishTollOpponent(q,actor,route){
 if(!actors.includes(actor)||!routes.has(route)||q.stage!==(actor==="thug"?2:3)||q.tollRoutes?.[actor])return false;
 q.tollRoutes??={};q.tollRoutes[actor]={route,delta:impact[route]};q.localReputation=clamp((q.localReputation||0)+impact[route],-100,100);
 q.stage++;q.fight=null;if(actor==="chief")q.ending=route==="combat"?"fight":"peace";return true;
}
function context(state,actor,id){
 const q=state.brzezina,s=specs[id];if(!q||!s||!actors.includes(actor)||q.stage!==(actor==="thug"?2:3)||q.fight||q.tollRoutes?.[actor]||id==="reason"&&q.letter!==3)return null;
 // After combat exists, only the combat resolution may retire that live actor.
 const hostile=state.encounter?.actors?.[actor==="thug"?"brzezina.bandit.kruk":"brzezina.bandit.sek"];if(hostile)return null;
 const key=actor+":"+id+":"+evidence(q);
 if(q.tollChecks?.[key])return null;
 const difficulty=(actor==="thug"?{persuade:23,intimidate:26,reason:18}:{persuade:34,intimidate:38,reason:24})[id];
 const modifier=(q.letter===3?14:0)+(q.fish===2?10:0)+clamp(q.localReputation||0,-10,10);
 const helper=partyNegotiationSupport(state,s.skill),support=helper?.bonus||0;return {key,...s,difficulty,modifier:modifier+support,support,helper};
}
export function tollChoices(state,actor){
 return Object.keys(specs).flatMap(id=>{const c=context(state,actor,id);const p=c&&socialChance(state.player,c);return p?[["social-"+id,"["+c.label+" · "+c.attribute+" "+Number(p.value.toFixed(1))+" · "+p.chance+"%"+(c.support?" · negocjator +"+c.support+" pkt proc.":"")+"] "+c.text]]:[];});
}
export function attemptToll(state,actor,id,roll){
 const c=context(state,actor,id);if(!c)return {ok:false,message:"Ta próba nie jest już dostępna. Zdobądź nowe dowody lub wybierz inne rozwiązanie."};
 const result=resolveSocialCheck(state.player,c,roll);if(!result)return {ok:false,message:"Nie można rozstrzygnąć próby."};
 const q=state.brzezina;q.tollChecks??={};q.tollChecks[c.key]={success:result.success,chance:result.chance,roll:result.roll};
 if(c.helper)awardCompanionXP(state,state.encounter?.actors?.[c.helper.actorId],"negotiation",12);
 const prefix=c.label+" — "+(result.success?"sukces":"niepowodzenie")+" ("+result.chance+"%"+(c.support?", wsparcie negocjatora +"+c.support+" pkt proc.":"")+"). ";
 if(result.success){finishTollOpponent(q,actor,c.route);return {ok:true,success:true,message:prefix+names[actor]+" ustępuje. "+(actor==="thug"?"Zdradza kryjówkę Sęka.":"Trakt jest wolny.")};}
 return {ok:true,success:false,message:prefix+names[actor]+" odmawia. Możesz spróbować innego podejścia lub wrócić z nowym dowodem albo wsparciem warty."};
}
export function tollJournal(q){
 if(!q)return [];
 return actors.flatMap(actor=>{const r=q.tollRoutes?.[actor];return r&&routes.has(r.route)?[{label:names[actor]+" — "+routeLabels[r.route],detail:r.delta?"Reputacja w Brzezinie: "+(r.delta>0?"+":"")+r.delta:"Rozwiązanie ze starszego zapisu."}]:[];});
}
export function tollAttemptJournal(q){
 return Object.entries(q?.tollChecks||{}).flatMap(([key,r])=>{const [actor,id]=key.split(":");return names[actor]&&specs[id]?[{label:names[actor]+" — "+specs[id].label,detail:(r.success?"Sukces":"Niepowodzenie")+" · szansa "+r.chance+"%"}]:[];});
}
