// Versioned narrative sequence. No race, profession or player appearance assumptions.
export const PROLOGUE_ID="prl-caravan-v1";
export const PROLOGUE_SLIDES=Object.freeze([
 {id:"journey",title:"Podróż",scene:"road",duration:14000,text:"Był rok 427 Czwartej Ery. Przemierzałeś drogi Minarolu wraz z kupiecką karawaną. Przed tobą rozciągał się świat rozbitych królestw, dawnych imperiów i niepewnych granic."},
 {id:"silence",title:"Niepokój",scene:"pass",duration:12000,text:"Podróż przez pogranicze miała być jedynie kolejnym etapem twojej wędrówki. Gdy karawana dotarła do skalistego przesmyku, las wokół nagle ucichł."},
 {id:"ambush",title:"Zasadzka",scene:"ambush",duration:14000,text:"Nie zdążyłeś zrozumieć, co się dzieje. Spomiędzy drzew wyłonili się orkowie. Krzyki strażników zagłuszył szczęk stali, a uporządkowana karawana pogrążyła się w chaosie."},
 {id:"fall",title:"Upadek",scene:"wreck",duration:11000,text:"W jednej chwili wszystko, co wydawało się pewne, przestało mieć znaczenie. Poczułeś silne uderzenie. Ziemia usunęła ci się spod nóg."},
 {id:"stranger",title:"Nieznajomy",scene:"rider",duration:11000,text:"Ostatnim, co zdołałeś dostrzec, była niewyraźna sylwetka nadjeżdżającego podróżnika. Potem nastała ciemność."},
 {id:"darkness",title:"Ciemność",scene:"dark",duration:5000,text:""}
]);
export function newPrologue(){return {id:PROLOGUE_ID,intro:"pending"};}
export function normalizePrologue(value){return value&&value.id===PROLOGUE_ID&&["pending","complete"].includes(value.intro)?{id:PROLOGUE_ID,intro:value.intro}:null;}
export function needsPrologue(value){return normalizePrologue(value)?.intro==="pending";}
export function completePrologue(value){return normalizePrologue(value)?{id:PROLOGUE_ID,intro:"complete"}:null;}
