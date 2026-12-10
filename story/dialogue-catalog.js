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
export const authoredDialogues=Object.freeze([jason,civilian]);
