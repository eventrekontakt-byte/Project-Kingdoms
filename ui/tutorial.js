// TUTORIAL-001 R1. Device-local help preferences, never changes campaign data.
export const TOPICS=Object.freeze({
 estate:{title:"Posiadłość",text:"Wybierz działkę i sprawdź zapas drewna, desek i monet. Po ustawieniu warsztatu wybierz recepturę i dodaj zlecenie do kolejki. Gotowe wyroby odbierzesz przy stanowisku."},
 weather:{title:"Widoczność i pory roku",text:"W osadzie znasz teren od początku. Ciemniejsze pola są poza zasięgiem wzroku. W dziczy odkrywasz je podczas wędrówki. Noc i opady skracają widoczność. Każda pora roku trwa 90 dni."},
 workshop:{title:"Pierwszy wyrób",text:"Wybierz recepturę i liczbę partii. Porównaj czas, koszt oraz jakość dla różnych metod. Przy piecu sprawdź, czy żaru wystarczy na całą pracę. Potwierdź przyciskiem Wytwórz."},
 trading:{title:"Zakupy i sprzedaż",text:"Dotknij towaru lub przeciągnij go do koszyka. Sprawdź saldo po zmianie liczby sztuk. Przycisk Handluj zatwierdza całą wymianę."},
 wildlife:{title:"Spotkania na szlaku",text:"Podejdź z bronią lub wyposaż łuk i strzały. Dotknij celu i wybierz atak. Ciężki cios kosztuje więcej energii. Podejdź do pokonanego przeciwnika, aby przeszukać jego rzeczy."},
 hearth:{title:"Ogień i odpoczynek",text:"Rozpal dostępne palenisko drewnem. Jedna sztuka wystarcza na dwie godziny. Ogrzanie się zajmuje dziesięć minut. W karczmie najpierw opłać nocleg."},
 movement:{title:"Poruszanie się",text:"Użyj WASD, strzałek lub joysticka (także po skosie). V przełącza powolny chód, chód, trucht i sprint. Przytrzymaj Shift, aby przyspieszyć. Bieg zużywa energię. Dotknij pola na mapie, aby wyznaczyć trasę. Przesuwaj mapę, przeciągając palcem lub myszą."},
 interaction:{title:"Badanie otoczenia",text:"Podejdź do obiektu i wybierz Zbadaj lub naciśnij E. Dostępne czynności zależą od obiektu i odległości. Wybierz cel z listy, jeśli w pobliżu jest kilka obiektów."},
 inventory:{title:"Ekwipunek",text:"Naciśnij I, aby otworzyć plecak. Zakładki prowadzą do zadań, umiejętności i mapy. Wybierz przedmiot, aby zobaczyć jego właściwości i dostępne czynności. Pasek 1–8 wybiera broń, narzędzia i zapasy. F lub Użyj wykonuje czynność trzymanym wyposażeniem. Masa dobytku wpływa na sprawność poruszania się."},
 character:{title:"Karta postaci",text:"W ekwipunku (I) wybierz Umiejętności. Drzewko pokazuje dostępne i zablokowane atuty. Sprawdzisz tu atrybuty, stan zdrowia i pochodzenie. Atrybuty i stan fizyczny wpływają na możliwości postaci."},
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
const guides={craftPanel:"workshop",tradePanel:"trading",objectPanel:"interaction",estatePanel:"estate",worldAtlas:"travel"};
function addHelp(panel){
 const title=panel.querySelector(panel.id==="estatePanel"?"header>strong":"h2,h3")||panel.querySelector("header");if(!title||title.querySelector("[data-help-topic]"))return;
 let topic=guides[panel.id];
 if(panel.id==="objectPanel"){
  const buttons=panel.querySelector(".object-actions")?.textContent||"";
  if(/Atak lekki/.test(buttons))topic="wildlife";
  else if(/Rozpal|Ogrzej|Dołóż drewno/.test(buttons))topic="hearth";
 }
 const b=document.createElement("button");b.type="button";b.className="mechanic-help";b.dataset.helpTopic=topic;
 b.textContent="?";b.setAttribute("aria-label","Pomoc: "+TOPICS[topic].title);title.append(b);
}
new MutationObserver(rows=>{
 for(const row of rows)for(const node of row.addedNodes){
  if(node.nodeType!==1||node.matches("[data-help-topic]"))continue;
  const panel=node.closest("#craftPanel,#tradePanel,#objectPanel,#estatePanel,#worldAtlas");
  if(panel&&panel.isConnected)addHelp(panel);
 }
}).observe(document.body,{childList:true,subtree:true});
function sync(){for(const el of document.querySelectorAll("[data-tutorial-enabled]"))el.checked=prefs.enabled;}
for(const root of document.querySelectorAll("[data-tutorial-settings]")){const label=document.createElement("label"),check=document.createElement("input"),reset=document.createElement("button");check.type="checkbox";check.dataset.tutorialEnabled="";check.onchange=()=>{prefs.enabled=check.checked;if(!prefs.enabled)pending=[];save();sync();};label.append(check," Samouczki automatyczne");reset.type="button";reset.textContent="Pokaż samouczki ponownie";reset.onclick=()=>{prefs.seen=[];prefs.enabled=true;pending=[];save();sync();};root.append(label,reset);}sync();
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-help-topic]");if(b){e.preventDefault();e.stopPropagation();show(b.dataset.helpTopic);}},true);
for(const [id,topic] of Object.entries({inventoryPanel:"inventory",journalPanel:"journal",characterPanel:"character",worldMapOverlay:"travel"})){const el=document.getElementById(id);if(!el)continue;const visible=()=>el.tagName==="DIALOG"?el.open:!el.hidden;new MutationObserver(()=>{if(visible()){enqueueTutorial(topic);pumpTutorial();}}).observe(el,{attributes:true,attributeFilter:["open","hidden"]});}
}
