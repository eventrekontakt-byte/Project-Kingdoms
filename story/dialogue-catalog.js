// Offline dialogue examples; no task flags, rewards, combat or recruitment.
const end={id:"leave",label:"Zakończ rozmowę",next:null};
const back={id:"back",label:"Mam jeszcze pytanie.",next:"hello"};
const graph=nodes=>({start:"hello",nodes});
const jason=graph({
 hello:{text:"Spokojnie. Jesteś już przytomny. Jak się czujesz?",choices:[{id:"name",label:"Kim jesteś?",next:"name"},{id:"place",label:"Gdzie jesteśmy?",next:"place"},end]},
 name:{text:"Jason Woolf. Podróżuję przez Minarol.",choices:[back,end]},
 place:{text:"W skalistym przesmyku. Odpocznij chwilę przy ognisku.",choices:[back,end]}
});
const civilian=graph({
 hello:{text:"Nie wiem, czy jest tu bezpiecznie.",choices:[{id:"wellbeing",label:"Jak się czujesz?",next:"wellbeing"},end]},
 wellbeing:{text:"Potrzebuję chwili spokoju.",choices:[back,end]}
});
export function graphForActor(actor){
 if(actor.id==="prologue_001.obj.jason")return jason;
 if(actor.storyRole==="civilian")return civilian;
 return null;
}
export const authoredDialogues=Object.freeze([jason,civilian]);
