// Offline dialogue examples; no task flags, rewards, combat or recruitment.
const end={id:"leave",label:"Zakończ rozmowę",next:null};
const back={id:"back",label:"Mam jeszcze pytanie.",next:"hello"};
const graph=nodes=>({start:"hello",nodes});
const jason=graph({
 hello:{text:"Spokojnie. Jesteś już przytomny. Jak się czujesz?",variants:[{when:[{type:"visits",min:2}],text:"Znowu się spotykamy. O czym chciałbyś porozmawiać?"}],choices:[{id:"name",label:"Kim jesteś?",next:"name",remember:true,when:[{type:"seen",key:"hello:name",value:false}]},{id:"known",label:"Jasonie, możemy jeszcze porozmawiać?",next:"known",when:[{type:"seen",key:"hello:name"}]},{id:"place",label:"Gdzie jesteśmy?",next:"place",remember:true},{id:"recruit",label:"Ruszmy razem. Dołącz do mojej drużyny.",next:"recruit",when:[{type:"seen",key:"hello:recruit",value:false}],remember:true},end]},
 known:{text:"Oczywiście. O co chciałbyś zapytać?",choices:[back,end]},
 name:{text:"Jason Woolf. Podróżuję przez Minarol.",choices:[back,end]},
 place:{text:"W skalistym przesmyku. Odpocznij chwilę przy ognisku.",choices:[back,end]},
 recruit:{text:"Dobrze. Razem będzie bezpieczniej. Trzymam się blisko ciebie.",choices:[end]}
});
const civilian=graph({
 hello:{text:"Nie wiem, czy jest tu bezpiecznie.",variants:[{when:[{type:"visits",min:2}],text:"Już rozmawialiśmy. Czy coś się zmieniło?"}],choices:[{id:"wellbeing",label:"Jak się czujesz?",next:"wellbeing",remember:true},end]},
 wellbeing:{text:"Potrzebuję chwili spokoju.",choices:[back,end]}
});
export function graphForActor(actor){
 if(actor.id==="prologue_001.obj.jason")return jason;
 if(actor.storyRole==="civilian")return civilian;
 return null;
}
// COMBAT-002F R3 / M12: only established local roles, no invented intelligence.
const captiveGraph=role=>graph({
 hello:{text:"Czego ode mnie chcesz?",variants:[{when:[{type:"seen",key:"hello:ask_ambush"}],text:"Znowu pytania? Już powiedziałem, że nie odpowiem na to pytanie."}],choices:[
  {id:"ask_role",label:"Jaką pełniłeś funkcję?",next:"captive_role",remember:true,when:[{type:"seen",key:"hello:ask_role",value:false}]},
  {id:"ask_ambush",label:"Co wiesz o zasadzce?",next:"captive_ambush",remember:true,when:[{type:"seen",key:"hello:ask_ambush",value:false}]},
  {id:"ask_intent",label:"Czy zamierzasz dalej walczyć?",next:"captive_intent",remember:true},end]},
 captive_role:{text:role,choices:[back,end]},
 captive_ambush:{text:"Nie odpowiem na to pytanie.",choices:[back,end]},
 captive_intent:{text:"Poddałem się. Nie chcę teraz walczyć.",choices:[back,end]}
});
const captiveScout=captiveGraph("Byłem zwiadowcą.");
const captiveDev=captiveGraph("Byłem jednym z walczących.");
export function graphForCaptive(actor){
 if(!actor?.captive||!actor.surrendered||!actor.disarmed||actor.released||actor.escaped||!(actor.vitals?.hp>0))return null;
 if(actor.id==="prologue_001.obj.scout")return captiveScout;
 if(["prologue_001.dev.orc_a","prologue_001.dev.orc_b"].includes(actor.id))return captiveDev;
 return null;
}
export const authoredDialogues=Object.freeze([jason,civilian,captiveScout,captiveDev]);
