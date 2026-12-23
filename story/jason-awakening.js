// STORY-001A R2/R3: opening and repeatable follow-up topics. No private lore, hidden quest
// intelligence, invented origin, location or motives disclosed. Dialogue is authored.
const c=(id,label,next,remember=false,when)=>({id,label,next,...(remember?{remember:true}:{}),...(when?{when}:{})});
const n=(pages,choices,variants)=>({text:pages[0],pages,choices,...(variants?{variants}:{})});
const ask=()=>c("ask_ambush","Co stało się z karawaną?","wake_ambush");
const hub=()=>c("back","Mam jeszcze pytanie.","wake_hub");
const continueTo=(label,next)=>c("next",label,next);
const life=(id)=>[{type:"lifepath",key:"adulthood",id}];
const backgrounds=[
 ["labor","Utrzymuję się z pracy własnych rąk.","Wiem, ile wysiłku kosztuje zwykły dzień pracy. Czasem więcej odwagi potrzeba, żeby dzień po dniu wracać do swoich obowiązków, niż żeby raz dobyć miecza."],
 ["trade","Zajmuję się handlem i podróżuję.","W takim razie wiesz, że droga to nie tylko odległość między dwoma targowiskami. Jedna zamknięta przeprawa potrafi zmienić wartość całego ładunku. Dobrze mieć obok kogoś, kto to rozumie."],
 ["service","Służyłem w wojsku.","Rozumiem. Sam kiedyś nosiłem mundur. Nie będę ci więc tłumaczył, że w nieznanym terenie lepiej najpierw patrzeć, a dopiero później wyciągać broń."],
 ["craft","Żyję z rzemiosła.","Dobra robota wymaga cierpliwości i umiejętności dostrzegania drobiazgów. Na trakcie też się to przydaje. Pęknięcie w kole albo źle zawiązany rzemień bywają ważniejsze niż największy miecz."],
 ["travel","Od dawna żyję w drodze.","Znam ten sposób życia. Droga daje człowiekowi swobodę, ale rzadko gwarantuje następny posiłek czy bezpieczny nocleg. Miejmy nadzieję, że ta podróż będzie spokojniejsza."],
 ["care","Zajmuję się ludźmi, którzy potrzebują pomocy.","Nie wszyscy potrafią zatroszczyć się o kogoś poza sobą. Przy wrakach może być potrzebna właśnie taka osoba. Nie wiemy jeszcze, kogo zastaniemy."]
];
const bioChoices=backgrounds.map(([id,label])=>c("life_"+id,label,"wake_life_"+id,true,life(id)));
const bioNodes=Object.fromEntries(backgrounds.map(([id,,reply])=>["wake_life_"+id,n([reply,"Nie musisz opowiadać mi całego swojego życia. To, co zechcesz zrobić od tej chwili, będzie dla mnie równie ważne."],[hub()])]));
export const jasonAwakening={start:"wake",nodes:{
 wake:n(["Spokojnie. Nie próbuj jeszcze gwałtownie wstawać. Oberwałeś podczas napadu. Kiedy cię znalazłem, nie było pewności, czy odzyskasz przytomność.","Rozpaliłem ogień z dala od traktu. Tutaj mamy odrobinę spokoju. Masz świeże rany. Dam ci bandaż — opatrz się nim, zanim ruszymy dalej. Powiedz mi tylko jedno: czy czujesz się na siłach, żeby rozmawiać?"],[
 c("pain","Głowa mi pęka. Co się wydarzyło?","wake_pain",true),
 c("alert","Nic mi nie jest. Gdzie są pozostali?","wake_alert",true),
 c("wary","Najpierw powiedz, dlaczego mam ci ufać.","wake_wary",true)]),
 wake_pain:n(["To zrozumiałe. Nie będę udawał, że wiem, jak bardzo ucierpiałeś. Odpocznij, jeśli trzeba. Nie musimy zrywać się z tego miejsca w tej samej chwili."],[ask()]),
 wake_alert:n(["Dobrze, że o nich pytasz. Sam też chciałbym wiedzieć, ilu przeżyło. Ale nie przeceniaj własnych sił tylko dlatego, że udało ci się wstać."],[ask()]),
 wake_wary:n(["Słusznie. Na takim trakcie nie powinno się ufać komuś tylko dlatego, że siedzi po drugiej stronie ognia. Nie oczekuję zapłaty ani przysięgi. Uratowałem cię, bo mogłem."],[ask()]),
 wake_ambush:n(["Na waszą karawanę napadła grupa Orków. Dotarłem na miejsce, kiedy było już po wszystkim. Nie widziałem początku starcia, więc nie będę ci opowiadał, jak przebiegało.","Znalazłem cię nieprzytomnego przy trakcie. Pozostawienie cię tam byłoby wyrokiem, dlatego zabrałem cię w bezpieczniejsze miejsce. Nie zdołałem ustalić losu pozostałych podróżnych.","Nie wiem też, dlaczego zaatakowano właśnie was. Mogło chodzić o łup, ale to tylko przypuszczenie. Wolałbym obejrzeć wraki i poszukać śladów, niż wymyślać odpowiedź przy ognisku."],[continueTo("Kim jesteś?","wake_identity")]),
 wake_identity:n(["Nazywam się Jason Woolf. Podróżuję przez Minarol. W tej chwili jestem po prostu człowiekiem, który znalazł cię na drodze.","Dawniej służyłem jako żołnierz. Później wiele się zmieniło. Nauczyłem się, że nie każde niebezpieczeństwo da się pokonać siłą, a nie każdą sprawę warto rozstrzygać mieczem. Ale o tym może innym razem."],[continueTo("A gdzie dokładnie jesteśmy?","wake_place")]),
 wake_place:n(["To Skalisty Przesmyk. Wąska droga między skałami i lasem. Dla podróżnych jest wygodnym przejściem, ale dla kogoś, kto chce urządzić zasadzkę, również.","Wraki zostały przy trakcie. Twoje rzeczy mogą wciąż tam być. Nie wiedziałem, które należały do ciebie, więc nie będę obiecywał, że znajdziesz wszystko. Najpierw musimy sprawdzić, co pozostało."],[c("more","Chciałbym dowiedzieć się czegoś więcej.","wake_hub"),continueTo("Co zamierzasz teraz zrobić?","wake_plan")]),
 wake_hub:n(["Mamy chwilę. Pytaj, jeśli coś nie daje ci spokoju."],[
 c("world","Co dzieje się w Minarolu?","wake_world",true),
 c("pact","Czym był Złoty Pakt?","wake_pact",true),
 c("jason","Opowiedz coś więcej o sobie.","wake_jason",true),
 c("hero","Może powinienem opowiedzieć ci coś o sobie.","wake_bio"),
 c("attackers","Czy powinniśmy spodziewać się następnego napadu?","wake_threat",true),
 c("baggage","Co z moimi rzeczami?","wake_baggage"),
 continueTo("Porozmawiajmy o tym, co dalej.","wake_plan")]),
 wake_world:n(["Minarol nie jest już krainą dawnych potęg. Imperia Ludzi i Elfów utraciły wiele ze swojej siły. Na ich miejscu wyrosły podzielone państwa, a część ziem znalazła się pod władzą Orków.","Podróżni odczuwają takie zmiany szybciej niż władcy. Granice dzielą trakty, kupcy muszą na nowo szukać dróg, a ludzie wędrują za pracą i bezpieczeństwem.","Nie znaczy to, że każdy Ork jest naszym wrogiem. Napadła na was konkretna grupa. Lepiej osądzać tych, których spotykamy, po czynach, nie po tym, do jakiego ludu należą."],[hub(),c("pact","Mówisz o dawnych potęgach. Czym był Złoty Pakt?","wake_pact",true)]),
 wake_pact:n(["Minarol był kolebką Złotego Paktu. Król Rhobar jednoczył królestwa poprzez przymierza, negocjacje, a czasem także wojny. Z czasem pod wspólną koroną znalazły się państwa jedenastu zamieszkanych światów.","Nie wszystkie królestwa utraciły wtedy własnych władców i prawa. Korona miała koordynować obronę, handel i bezpieczeństwo. Dzisiaj z Paktu zostało znacznie mniej, niż sugerowałaby jego nazwa. Możesz jeszcze znaleźć ślady dawnych czasów w starych drogach, ruinach czy twierdzach. Warto przyglądać się takim miejscom, zamiast uznawać je za zwykłą stertę kamieni."],[hub()]),
 wake_jason:n(["Byłem żołnierzem. Miałem też nauczycieli, którzy pokazali mi, że nie wystarczy dobrze władać bronią. Trzeba wiedzieć, kiedy jej nie używać.","Podróżowałem przez wiele lat. Część spraw, które mnie tu sprowadziły, wolałbym na razie zachować dla siebie. Nie dlatego, że chcę ci zaszkodzić. Po prostu poznaliśmy się przed chwilą.","Jeżeli nasze drogi będą się przez jakiś czas pokrywać, zapewne dowiemy się o sobie więcej. Nie trzeba wszystkiego opowiadać pierwszego dnia."],[hub(),c("trust","Rozumiem. Nie musisz mówić o wszystkim.","wake_trust",true)]),
 wake_trust:n(["Doceniam to. Zaufanie nie bierze się z obietnic składanych przy ognisku. Przyjdzie z czasem, jeśli będziemy mieli ku temu powody."],[hub()]),
 wake_bio:n(["Chętnie cię wysłucham. Czym zajmowałeś się przed tą podróżą? Nie musisz opowiadać o niczym, o czym nie chcesz mówić."],[...bioChoices,c("private","Wolałbym zachować swoją przeszłość dla siebie.","wake_private",true),c("uncertain","Moja przeszłość to długa historia. Innym razem.","wake_private")]),
 wake_private:n(["W porządku. Każdy ma prawo zachować coś dla siebie. Na razie wystarczy, że oboje wiemy, gdzie jesteśmy i czego szukamy."],[hub()]),
 ...bioNodes,
 wake_threat:n(["Nie wiem, czy napastnicy nadal są w pobliżu. Nie widziałem, dokąd odeszli, a las nie pozwala zobaczyć zbyt wiele z jednego miejsca.","Przy wrakach zachowaj ostrożność. Jeśli znajdziemy ślady, będziemy mieli podstawę do dalszych decyzji. Nie ma sensu ruszać w pościg w ciemno."],[hub()]),
 wake_baggage:n(["Sprawdzimy wraki. Jeśli rozpoznasz swój bagaż, zabierz go. Wolałbym jednak, żebyśmy patrzyli nie tylko na ładunek. Ktoś może wciąż potrzebować pomocy."],[hub()]),
 wake_plan:n(["Chcę wrócić na miejsce zasadzki. Sprawdzić, czy ktoś przeżył i czy możemy dowiedzieć się, co stało się z karawaną. Tobie przyda się odzyskanie własnych rzeczy.","Proponuję, żebyśmy przez jakiś czas trzymali się razem. Nie musisz podejmować dziś decyzji o całej swojej przyszłości. Wystarczy, że ustalimy, co zrobić z najbliższą drogą."],[
 c("agree","Dołącz do mojej drużyny. Razem sprawdzimy wraki.","wake_depart",true),
 c("cautious","Trzymajmy się razem. Najpierw chcę się rozejrzeć.","wake_depart",true),
 hub()]),
 wake_depart:n(["Dobrze. Dołączę do ciebie. Ogień jeszcze się pali, a droga nie ucieknie. Kiedy poczujesz się na siłach, ruszymy. Będę trzymał się blisko."],[c("finish","Zakończ rozmowę",null)])
}};

const leave=c("leave","Zakończ rozmowę",null);
const original=jasonAwakening.nodes;
function followup(joined){
 // Shared node/choice IDs preserve topic history across the two conversations.
 const questions=original.wake_hub.choices.filter(q=>q.id!=="next");
 return {start:"wake_hub",nodes:{...original,
  wake_hub:n([joined?"O czym chciałbyś porozmawiać?":"Dobrze, że wróciłeś. Co chciałbyś ustalić?"],[
   ...questions,c("name","Przypomnij, kim jesteś.","wake_identity",true),c("ask_ambush","Wróćmy do wydarzeń przy karawanie.","wake_ambush",true),c("place","Przypomnij, gdzie się znajdujemy.","wake_place",true),
   ...(!joined?[c("recruit","Ruszmy razem. Dołącz do mojej drużyny.","recruit",true)]:[]),leave]),
  wake_identity:{...original.wake_identity,choices:[hub(),leave]},
  wake_ambush:{...original.wake_ambush,choices:[hub(),leave]},
  wake_place:n(["Kiedy się poznaliśmy, byliśmy przy ognisku w Skalistym Przesmyku. Wąska droga między skałami i lasem sprzyja zasadzkom. Z dala od traktu było trochę bezpieczniej."],[hub(),leave]),
  wake_threat:n(["Przy ognisku nie wiedzieliśmy, dokąd odeszli napastnicy. Nie warto zakładać, że wszyscy zniknęli, tylko dlatego, że nie widać ich z drogi. To, co sami znajdziemy, jest ważniejsze od przypuszczeń."],[hub(),leave]),
  wake_baggage:n(["Kiedy cię znalazłem, część ładunku została przy rozbitych wozach. Nie wiedziałem, które rzeczy należały do ciebie. Warto było sprawdzić wraki, także ze względu na ocalałych."],[hub(),leave]),
  recruit:n(["Dobrze. Razem będzie bezpieczniej. Trzymam się blisko ciebie."],[hub(),leave])
 }};
}
const followupJoined=followup(true),followupWaiting=followup(false);
const finaleFollowup={...followupJoined,nodes:{...followupJoined.nodes,
 wake_hub:{...followupJoined.nodes.wake_hub,choices:[c("rescue_finale","Wszyscy są już z nami. Co dalej?","rescue_finale"),...followupJoined.nodes.wake_hub.choices]},
 rescue_finale:n(["Udało nam się odnaleźć ocalałych. Nie możemy jednak pozostawać tutaj dłużej, niż to konieczne.","Brzezina będzie naszym następnym celem. Tam poszukamy schronienia dla podróżnych. Trzymajmy się razem, dopóki nie dotrzemy na miejsce."],[c("confirm_departure","Zgoda. Przygotujmy się do drogi.","rescue_departure",true),hub()]),
 rescue_departure:n(["Dobrze. Upewnijmy się jeszcze przed wyruszeniem, że nikt nie został w tyle."],[hub(),leave])
}};
export const jasonFollowup=(joined,finaleReady=false)=>joined?(finaleReady?finaleFollowup:followupJoined):followupWaiting;
