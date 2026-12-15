// Versioned narrative sequence. No race, profession or player appearance assumptions.
export const PROLOGUE_ID="prl-caravan-v1";
export const PROLOGUE_SLIDES=Object.freeze([
 {
  "id": "journey",
  "title": "Podróż",
  "scene": "road",
  "duration": 25000,
  "text": "Był rok 427 Czwartej Ery.\n\nMinarol pozostawał krainą podzielonych królestw, niespokojnych granic i dawnych tajemnic. Pomimo licznych konfliktów kupieckie karawany wciąż przemierzały jego drogi, łącząc odległe miasta i osady.\n\nPodróżowałeś z jedną z nich. Niezależnie od tego, co pozostawiłeś za sobą i czego poszukiwałeś na końcu drogi, przez kilka dni dzieliłeś los pozostałych podróżnych.",
  "art": "assets/cinematics/v2/journey.webp"
 },
 {
  "id": "silence",
  "title": "Cisza przed burzą",
  "scene": "pass",
  "duration": 20000,
  "text": "Podróż przebiegała spokojnie, aż pewnego dnia karawana dotarła do skalistego przesmyku.\n\nWąska droga wiła się pomiędzy wysokimi skałami i gęstym lasem. Strażnicy stali się niespokojni, a rozmowy podróżnych stopniowo ucichły.\n\nNawet ptaki przestały śpiewać.\n\nCoś było nie tak.",
  "art": "assets/cinematics/v2/silence.webp"
 },
 {
  "id": "ambush",
  "title": "Zasadzka",
  "scene": "ambush",
  "duration": 20000,
  "text": "Pierwszy krzyk dobiegł z przodu karawany.\n\nChwilę później spomiędzy drzew wyłonili się orkowie. Strażnicy dobyli broni, konie wpadły w panikę, a podróżni rozpaczliwie szukali schronienia.\n\nW ciągu kilku chwil spokojna podróż zamieniła się w walkę o przetrwanie.\n\nDroga, która miała prowadzić cię ku przyszłości, mogła okazać się twoją ostatnią.",
  "art": "assets/cinematics/v2/ambush.webp"
 },
 {
  "id": "fall",
  "title": "Upadek",
  "scene": "wreck",
  "duration": 15000,
  "text": "Pośród wszechobecnego chaosu poczułeś potężne uderzenie.\n\nUpadłeś na ziemię.\n\nOdgłosy walki stawały się coraz bardziej odległe. Próbowałeś zachować przytomność, lecz świat wokół ciebie powoli tracił swoje kształty.",
  "art": "assets/cinematics/v2/fall.webp"
 },
 {
  "id": "stranger",
  "title": "Nieznajomy",
  "scene": "rider",
  "duration": 15000,
  "text": "Ostatnim, co zdołałeś dostrzec, była sylwetka samotnego jeźdźca nadjeżdżającego drogą.\n\nNie wiedziałeś, kim był ani jakie miał zamiary.\n\nNie miałeś już siły, by się tego dowiedzieć.\n\nPotem nastała ciemność.",
  "art": "assets/cinematics/v2/stranger.webp"
 },
 {
  "id": "darkness",
  "title": "Na rozdrożu",
  "scene": "dark",
  "duration": 10000,
  "text": "Skalisty Przesmyk · 427 rok IV Ery",
  "art": "assets/cinematics/v2/darkness.webp"
 }
]);
export function newPrologue(){return {id:PROLOGUE_ID,intro:"pending",awakening:"pending"};}
export function normalizePrologue(value){return value&&value.id===PROLOGUE_ID&&["pending","complete"].includes(value.intro)&&(value.awakening===undefined||["pending","complete"].includes(value.awakening))?{id:PROLOGUE_ID,intro:value.intro,...(value.awakening===undefined?{}:{awakening:value.awakening})}:null;}
export function needsPrologue(value){return normalizePrologue(value)?.intro==="pending";}
export function completePrologue(value){const p=normalizePrologue(value);return p?{...p,intro:"complete"}:null;}

export function needsAwakening(value){return normalizePrologue(value)?.awakening==="pending";}
export function completeAwakening(value){const p=normalizePrologue(value);return p?.intro==="complete"&&p.awakening==="pending"?{...p,awakening:"complete"}:p;}
