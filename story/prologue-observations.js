// PROLOGUE_001, INTERACTION-001D R1. Authored local observations, not quest flags.
const prefix="prologue_001.obj.";
const entries={
 tracks1:["Ślady prowadzą od rejonu wraków w głąb lasu.","Wśród odcisków widać ślady nierównego kroku; ktoś mógł iść z trudem."],
 tracks2:["Na ziemi widać dalsze ślady przemieszczania się ludzi.","Przy śladach są drobne zaburzenia podłoża, jak po zatrzymaniu się w pośpiechu."],
 tracks3:["W pobliżu przejścia widać kolejne ślady.","Odciski nakładają się na siebie; tędy mogła przechodzić więcej niż jedna osoba."],
 wreck1:["Wóz karawany jest rozbity; część ładunku leży w pobliżu.","Uszkodzenia wskazują na gwałtowne przerwanie podróży, nie zwykły postój."],
 wreck2:["Porzucony wóz i rozproszone towary świadczą o ucieczce podróżnych.","Nie wszystkie rzeczy zabrano; okolica może nadal skrywać dobytek karawany."],
 weapon:["Na ziemi pozostał porzucony fragment uzbrojenia.","Stan znaleziska wskazuje na gwałtowne starcie; na razie nie jest to przedmiot do podniesienia."],
 shelter:["Miejsce osłonięte przed wzrokiem z drogi. Warto sprawdzić, czy ktoś się tu schronił.","Położenie daje osłonę przed obserwacją z drogi, lecz nie gwarantuje bezpieczeństwa."],
 cage:["To miejsce mogło służyć do przetrzymywania jeńców.","Konstrukcja ogranicza swobodę wyjścia; otwarcie lub uwolnienie wymaga późniejszej mechaniki."]
};
for(let i=1;i<=8;i++)entries["corpse"+i]=[([1,4,6].includes(i)?"Poległy ork. W pobliżu doszło do starcia.":"Poległy podróżny z karawany. Nie daje oznak życia."),"Nie da się na tej podstawie ustalić pełnego przebiegu zasadzki."];
export const PROLOGUE_OBSERVATIONS=Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,[basic,detail]])=>[prefix+id,Object.freeze({basic,detail})])));
