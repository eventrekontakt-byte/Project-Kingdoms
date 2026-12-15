// TUTORIAL-001 R1. Device-local help preferences, never changes campaign data.
export const TOPICS=Object.freeze({
 movement:{title:"Poruszanie się",text:"Użyj WASD, strzałek lub joysticka. Dotknij dostępnego pola na mapie, aby wyznaczyć trasę. Przesuwaj mapę, przeciągając palcem lub myszą."},
 interaction:{title:"Badanie otoczenia",text:"Podejdź do obiektu i wybierz Zbadaj lub naciśnij E. Dostępne czynności zależą od obiektu i odległości. Wybierz cel z listy, jeśli w pobliżu jest kilka obiektów."},
 inventory:{title:"Ekwipunek",text:"Otwórz plecak przyciskiem lub klawiszem I. Wybierz przedmiot, aby zobaczyć jego właściwości i dostępne czynności. Masa dobytku wpływa na sprawność poruszania się."},
 character:{title:"Karta postaci",text:"Klawisz C otwiera kartę bohatera. Sprawdzisz tu atrybuty, stan zdrowia i pochodzenie. Atrybuty i stan fizyczny wpływają na możliwości postaci."},
 journal:{title:"Dziennik i zadania",text:"Klawisz J otwiera dziennik. Wybierz zadanie do śledzenia. Złoty romb oznacza cel główny, błękitny — osobisty lub poboczny. Znaczniki pojawiają się w odkrytym obszarze."},
 party:{title:"Drużyna",text:"Dotknij portretu Jasona, aby rozwinąć polecenia. Możesz rozmawiać z nim w pobliżu, zarządzać jego wyposażeniem i wybierać dostępne rozkazy."},
 map:{title:"Minimapa",text:"Minimapa pokazuje położenie bohatera i odkryte otoczenie. Możesz ją powiększyć, wybrać punkt i wyznaczyć trasę. Mgła wojny zasłania nieodkryte miejsca."},
 combat:{title:"Walka",text:"Wybierz cel i odpowiednią akcję bojową. Lekki i ciężki atak, blok, parowanie i unik zależą od wyposażenia, kondycji i sytuacji. Obserwuj zdrowie, energię i zachowanie przeciwnika."},
 dialogue:{title:"Rozmowy",text:"Wybierz odpowiedź z listy. Niektóre wypowiedzi mają kilka części — użyj Kontynuuj. Rozmowy mogą zmieniać cele zadań i ujawniać informacje."},
 travel:{title:"Mapa świata",text:"Mapa świata służy do podróży między lokacjami. Wybierz dostępny cel i podejdź do znacznika wejścia. Nie wszystkie przejścia są jeszcze odblokowane."},
});
const KEY="kingdoms-tutorial-v1";
export function normalizeTutorial(raw){return {enabled:raw?.enabled!==false,seen:[...new Set(Array.isArray(raw?.seen)?raw.seen.filter(id=>Object.hasOwn(TOPICS,id)):[])]};}
let prefs=normalizeTutorial(),pending=[],card=null,activeId=null,auto=false,eligible=()=>false;
try{prefs=normalizeTutorial(JSON.parse(globalThis.localStorage?.getItem(KEY)||"{}"));}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}}
export function enqueueTutorial(id){if(prefs.enabled&&eligible()&&Object.hasOwn(TOPICS,id)&&!prefs.seen.includes(id)&&!pending.includes(id)&&activeId!==id)pending.push(id);}
export function resetTutorialQueue(){pending=[];dismiss(false);}
export function tutorialActive(){return !!card?.open;}
function dismiss(mark=true){if(mark&&auto&&activeId&&!prefs.seen.includes(activeId)){prefs.seen.push(activeId);save();}if(card?.open)card.close();activeId=null;auto=false;}
function show(id,automatic=false){if(!Object.hasOwn(TOPICS,id)||tutorialActive())return false;const topic=TOPICS[id];activeId=id;auto=automatic;card.querySelector("h2").textContent=topic.title;card.querySelector("p").textContent=topic.text;card.querySelector("[data-tutorial-mode]").textContent=automatic?"SAMOUCZEK":"POMOC · MECHANIKA";card.showModal();return true;}
export function pumpTutorial(){if(!prefs.enabled||!eligible()||tutorialActive())return;while(pending.length){const id=pending.shift();if(!prefs.seen.includes(id)){show(id,true);return;}}}
export function setupTutorial({canAuto=()=>false}={}){eligible=canAuto;card=document.createElement("dialog");card.id="tutorialCard";card.setAttribute("aria-labelledby","tutorialHeading");card.innerHTML='<small data-tutorial-mode></small><h2 id="tutorialHeading"></h2><p></p><div class="tutorial-actions"><button type="button" data-tutorial-ok>Rozumiem</button><button type="button" data-tutorial-disable>Wyłącz samouczki</button></div>';document.body.append(card);
card.querySelector("[data-tutorial-ok]").onclick=()=>dismiss();card.querySelector("[data-tutorial-disable]").onclick=()=>{prefs.enabled=false;pending=[];save();dismiss();sync();};card.addEventListener("cancel",e=>{e.preventDefault();dismiss();});
function sync(){for(const el of document.querySelectorAll("[data-tutorial-enabled]"))el.checked=prefs.enabled;}
for(const root of document.querySelectorAll("[data-tutorial-settings]")){const label=document.createElement("label"),check=document.createElement("input"),reset=document.createElement("button");check.type="checkbox";check.dataset.tutorialEnabled="";check.onchange=()=>{prefs.enabled=check.checked;if(!prefs.enabled)pending=[];save();sync();};label.append(check," Samouczki automatyczne");reset.type="button";reset.textContent="Pokaż samouczki ponownie";reset.onclick=()=>{prefs.seen=[];prefs.enabled=true;pending=[];save();sync();};root.append(label,reset);}sync();
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-help-topic]");if(b){e.preventDefault();e.stopPropagation();show(b.dataset.helpTopic);}},true);
for(const [id,topic] of Object.entries({inventoryPanel:"inventory",journalPanel:"journal",characterPanel:"character",worldMapOverlay:"travel"})){const el=document.getElementById(id);if(!el)continue;const visible=()=>el.tagName==="DIALOG"?el.open:!el.hidden;new MutationObserver(()=>{if(visible()){enqueueTutorial(topic);pumpTutorial();}}).observe(el,{attributes:true,attributeFilter:["open","hidden"]});}
}
