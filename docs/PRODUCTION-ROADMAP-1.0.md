# PROJECT KINGDOMS — Harmonogram produkcyjny do 1.0

**Status:** zatwierdzony kierunek produkcji (D029, 2026-12-26).  
**Punkt odniesienia:** Alpha 0.4.2.20 — Notice Board, commit a3949c61186f88bddf498ccad6864ecece1bb4bc.  
**Następny planowany etap:** 0.4.3 — Quest System 2.0.

## 1. Obowiązywanie

Ten dokument jest nadrzędnym, aktualnym harmonogramem numeracji i kolejności przyszłych prac. Zastępuje wcześniejszą kolejność wydawniczą GDD/GMS M30.3, README i plan Alpha 0.4 z 22.12.2026 w zakresie numeracji i etapowania; nie unieważnia wymagań GDD/GMS M00–M30, MDS, MFS ani kanonu Lore Bible. Nie oznacza akceptacji wcześniej nieodebranych map, testów lub parametrów. Otwarte warunki odbioru i wymagania przenosić do odpowiedniego etapu, nie porzucać.

Przy każdej aktualizacji sprawdzić aktualny HEAD, aktywne importy/runtime, testy i dokumentację. Nie powtarzać istniejących mechanik: rozszerzać, integrować i poprawiać istniejące moduły. Status implementacji poniżej to migawka kodu 0.4.2.20, nie wynik ręcznego testu ani wiecznie aktualny backlog. Każdy etap podzielić na mierzalne partie; wersje 0.X.Y tematyczne, dodatkowa cyfra 0.X.Y.Z dla kolejnych partii i poprawek. Nie cofać ani przeskakiwać numeracji. Realizować zatwierdzone zadania; zmiany zasad, kanonu lub zakresu wymagają decyzji właściciela projektu.

**D031 (2027-01-01):** przyspieszenie realizacji bez zmiany kolejności D029 ani bramek. Pakiet tematyczny realizować równolegle w niezależnych obszarach, integrować w jednym checkpointcie; pełne wydanie i aliasy PWA tworzyć po integracji, nie po każdej drobnej zmianie. Testować celowo w trakcie, pełnym CI przy odbiorze. Szczegóły: [przyspieszony proces produkcyjny](PRODUCTION-WORKFLOW-FAST.md).

**D032 (2027-01-02):** dalsza optymalizacja procesu (kompaktowe aliasy, rozłączne grupy CI, cache Chromium i krótki start sesji); nie zmienia kolejności ani wymagań D029. [Procedura](PRODUCTION-WORKFLOW-FAST.md).

## 2. Stan wyjściowy 0.4.2.20

- 0.4.2.18: kampania kończy się pierwszą rozmową z Gogosem w Koronogrodzie; nauka Iskry i Opatrzenia opcjonalna. [Raport](POLISH_0.4.2.18.md).
- 0.4.2.19: zakup działek/domów, nadanie uszkodzonej chaty, osobny stan ścian/drzwi/podłogi/mebli, koszty, naprawa, demontaż i rozbiórka. [Raport](REMONTY_0.4.2.19.md).
- 0.4.2.20: tablica ogłoszeń w Brzezinie, pergaminy, zlecenia powiązane z NPC, pierwszy cel — rozmowa ze zleceniodawcą, dziennik, informacje i znikanie przyjętych/ukończonych zleceń. [Raport](TABLICA_0.4.2.20.md).
- 77 definicji w głównym katalogu przedmiotów (37 surowców; osobno dodatkowe znaleziska); 21 receptur; 27 specjalizacji; 8 atutów; 15 scenariuszy pochodzenia; 8 atrybutów; poziomy 1–100; 2 zaklęcia. Liczby odnoszą się do wyjściowej wersji, nie do nowych wydań.
- Istnieją: kreator/Lifepath, atrybuty, XP, walka wręcz/dystansowa, ekwipunek (jakość, stan, udźwig), potrzeby, zadania, dialogi, dziennik, towarzysze (Jason/Marek), mapy/wnętrza/portale, atlas/minimapa, zegar/pogoda/pory roku/mgła, fauna, polowanie, łowienie, wydobycie, rolnictwo, handel, rzemiosło, budowanie, warsztaty, zakup/remont nieruchomości, interakcje i animacje, PWA/zapis lokalny, Poligon DEV, katalogi grafik i AGES/legacy.
- Częściowo: atuty, specjalizacje, profesje, role drużyny, magia, zdrowie, dynamiczne zadania i alternatywne ścieżki, reputacja, prawo, przedsiębiorstwa, podaż/popyt, dynamika mieszkańców, rodziny NPC i czytanie (oględziny ksiąg, bez pełnego czytnika). DNS już ma potrzeby, plan dnia, pracę, osobowości, zapasy, płace, relacje, pamięć, rodziny i reakcje; nie ma pełnej symulacji wszystkich mieszkańców poza mapą. Atlas nie jest kompletną aktywną podróżą kampanii.
- Brakuje pełnych: transportu i własnych wozów, bankowości, minigier, renowacji znalezisk, migracji i demografii, gildii, armii, polityki, sukcesji kampanii. Weryfikować prototypy DEV przed dodawaniem funkcji.
- Źródła: [README](../README.md), [changelog](CHANGELOG.md), [DNS-CITY R24](DNS-CITY-R24.md), [NPC-WORLD R2](NPC-WORLD-R2.md), [Poligon](../POLIGON.md), [audyt budowania](../AUDYT_0.4.2.15.md). Kod: engine/game-r040040.js i jego importy, systems/quests.js, systems/progression.js, systems/magic.js, assets/catalogs/items/item-catalog.js, systems/crafting-catalog.js, engine/notice-board.js, engine/estate.js i systems/estate-production.js. Nie deklarować potwierdzonego QA PC/Android bez wyników.

## 3. Mapa wydań

| Gałąź | Nazwa | Cel |
|---|---|---|
| 0.4 | Foundations of Adventure | Dokończenie istniejących fundamentów RPG |
| 0.5 | The Living World | Żyjący świat, eksploracja i aktywności poboczne |
| 0.6 | Fortune & Legacy | Gospodarka, przedsiębiorstwa i majątek |
| 0.7 | Crowns & Conquests | Organizacje, wojsko, polityka i dynastie |
| 0.8 | Age of Legends | Magia, fabuła, zawartość i oprawa audiowizualna |
| 0.9 | The Final Polish | Beta: wyłącznie testy, poprawki, balans i optymalizacja |
| 1.0 | The Great Awakening | Pierwsze kompletne wydanie |

## 4. 0.4 — Foundations of Adventure

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.4.2.20 | Notice Board | Aktualna baza; tablice/zlecenia istnieją |
| 0.4.3 | Quest System 2.0 | Rozbudowa M13, istniejącego dziennika, tablicy, dialogów |
| 0.4.4 | Item Expansion | Dodatkowe przedmioty i grafiki, rozwój M07 |
| 0.4.5 | Combat 2.0 | Ujednolicenie starć, AI, uzbrojenie i reakcje |
| 0.4.6 | Character Progression | Atuty, specjalizacje, nauczyciele, źródła XP, kariery osobiste |
| 0.4.7 | Party 2.0 | Uniwersalna drużyna, role, lojalność i zadania towarzyszy |
| 0.4.8 | Interaction 2.0 | Uzupełnienie czynności, dostępów, stanowisk i animacji |
| 0.4.9 | RPG Integration | Integracja, odbiór i regresja fundamentów |

**0.4.3:** wykorzystać istniejące kategorie/stany/cele M13, nie odtwarzać silnika. Zadania alternatywne, konsekwencje, terminy, porażka/porzucenie, NPC rozwiązujący zadania, zlecenia z rzeczywistych potrzeb, filtry, historia, znaczniki, tablice w kolejnych osadach, reputacja i gospodarka. Sprawdzać Myto na trakcie, Kolację dla warty, Pieczęć straży oraz zlecenia tablicy; zachować stan, wybory i jednorazowe nagrody. Pierwszy cel przyjętego ogłoszenia nadal prowadzi do zleceniodawcy. Nie kontynuować głównej fabuły poza Gogosa bez decyzji autora.

**0.4.4:** poszerzyć przede wszystkim słabo reprezentowane pancerze, ubrania, biżuterię, żywność, napoje, narzędzia profesji, dokumenty, książki i kolekcje; indywidualne grafiki, jakość, pochodzenie, zużycie i naprawy. Docelowy katalog patrz sekcja 10; nie wymagać całej liczby w jednej partii.

**0.4.5–0.4.8:** wspólne zasady walki poza prologiem, AI, broń dystansowa, atuty i praktyka, szkolenia u NPC, role maga/medyka/zwiadowcy/logistyka, relacje, niezależne stany towarzyszy, wspólne akcje kontekstowe i RRS (dostęp, rezerwacja, zajętość), animacje narzędzi/czynności.

## 5. 0.5 — The Living World

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.5.0 | World Expansion | Atlas, aktywne podróże, nowe i istniejące mapy, PMG |
| 0.5.1 | Dynamic NPC System 3.0 | Rozszerzenie istniejącego DNS |
| 0.5.2 | A Living Society | Życie społeczne, wydarzenia i tradycje |
| 0.5.3 | Wild Kingdom | Fauna, środowisko i zwierzęta gospodarskie |
| 0.5.4 | Roads & Caravans | Podróże, wierzchowce i wozy |
| 0.5.5 | Taverns & Games | Wspólny system minigier i rozrywek |
| 0.5.6 | Books & Knowledge | Czytnik książek, biblioteki i wiedza |
| 0.5.7 | Everyday Life | Codzienne aktywności, usługi i odpoczynek |
| 0.5.8 | Forgotten Treasures | Znaleziska, odzyskiwanie i renowacja |
| 0.5.9 | A World Alive | Integracja symulacji świata |

- **World Expansion:** najpierw głębia Doliny Koronnej (Brzezina, Koronogród, Nyra, Skalisty Przesmyk), drogi, zagrody, przeprawy, ruiny, spotkania, odkrywanie lokacji i aktywny atlas. Starsi kandydaci: Zagroda przy trakcie, Przeprawa pod Olszą, Stara strażnica — nie są automatycznie zatwierdzonymi mapami. PMG to odrębny system zgodny z MFS; nie mylić z AGES, które komponuje warstwę wizualną. Zachować ręczną procedurę MDS i odbiory map.
- **DNS 3.0:** wspólny runtime dla osad, symulacja poza mapą (odległa/agregowana zgodnie z GMS), praca i zmiana zawodu, przeprowadzki/podróże, firmy NPC, współdzielone stanowiska i umowy, samodzielne decyzje zgodnie z majątkiem i statusem. Zachować istniejące ID, pamięć, harmonogramy i relacje.
- **A Living Society:** urodziny jako wydarzenia, zaproszenia, śluby, pogrzeby, festyny, prezenty, plotki, obyczaje kultur, przyjaźnie i konflikty. Pełna sukcesja i demografia w 0.7.8.
- **Wild Kingdom:** nowe gatunki, stada/terytoria/migracja, ekosystem, rozmnażanie, hodowla i oswajanie, pies/towarzysz zwierzęcy, tropienie, skóry/tusze. Rozbudować istniejące polowanie i łup, nie zastępować.
- **Roads & Caravans:** konie, zwierzęta pociągowe, wozy/powózki/kupieckie, własność/sprzedaż/wynajem, przewóz towarów, części i zużycie, stajnie i postój, pielęgnacja, autonomiczne karawany. Podróż kosztuje czas i kondycję, respektuje przeprawy, może zostać przerwana. Ekonomia międzyregionalna rozwijana w 0.6.2.
- **Taverns & Games:** wspólny interfejs, przeciwnicy NPC z preferencjami/umiejętnościami. Kandydaci: Korony Minarolu (autorska gra karciana), Kości kupieckie, Oblężenie (planszowa), łucznictwo, siłowanie na rękę, podkowa, zawody wędkarskie, wyścigi jeździeckie, sparingi, konkursy rzemieślnicze. Konkretne reguły i nazwy robocze do opracowania; punkty/nagrody wyłącznie w grze.
- **Books & Knowledge:** faktycznie czytelne strony/teksty, kroniki/legendy wg Lore Bible, pamiętniki, receptury, podręczniki, mapy skarbów, biblioteki, księgarnie, kolekcje, własne notatki. Lektura może być rozrywką, nauką lub początkiem zadania. Nie wymyślać kanonu.
- **Everyday Life:** rozbudować istniejące jedzenie, rybołówstwo, modlitwę i odpoczynek; zamówienia karczemne, ubrania/przymierzanie, fryzjer, łaźnia, obozy, grzyby/zioła, festyny, lokalna muzyka, nabożeństwa, pamiątki, obserwacja mieszkańców. Aktywności dostępne bez obowiązku walki lub fabuły.
- **Forgotten Treasures:** porzucone wozy, łodzie, narzędzia, miecze, pancerze, meble, dzieła sztuki, artefakty i mechanizmy. Pętla: odkrycie → stan i własność → transport do warsztatu → zakup/wytworzenie części → stopniowa naprawa → użytkowanie/sprzedaż/kolekcja. Współdzielić mechanizmy stanu technicznego i remontów 0.4.2.19, warsztatów, własności i transportu; nie duplikować systemu.

## 6. 0.6 — Fortune & Legacy

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.6.0 | Economy 2.0 | Wspólny obieg towarów i finansów, ceny, podaż i popyt |
| 0.6.1 | The Craftsmen | Rozszerzenie istniejącego rzemiosła, profesji i receptur |
| 0.6.2 | Trade Routes | Handel międzyregionalny, logistyka i karawany |
| 0.6.3 | Business & Enterprise | Przedsiębiorstwa, pracownicy i kontrakty |
| 0.6.4 | Homestead 2.0 | Rozszerzenie nieruchomości, remontów i wystroju |
| 0.6.5 | Fields & Livestock | Rolnictwo i hodowla |
| 0.6.6 | Master Builder | Rozbudowa istniejącego budowania i wykonawcy |
| 0.6.7 | The Treasury | Bankowość, finanse i zobowiązania |
| 0.6.8 | Great Estates | Zarządzanie większymi majątkami |
| 0.6.9 | Economic Integration | Integracja gospodarki |

Prawdziwe łańcuchy produkcji, niedobory/nadwyżki, ceny regionalne i wpływ pogody/konfliktów. Rozwinąć kolejki warsztatów, produkcję, pracowników i magazyny do rzeczywistych przedsiębiorstw: sklepy, karczmy, warsztaty, konkretni NPC, wynagrodzenia, ceny, księgowość, kontrakty i delegowanie. Rozbudować zakup/sprzedaż/najem domu/działki, zmianę funkcji pomieszczeń, wykorzystywać remonty i stan techniczny, materiały i ekipy budowlane. Więcej upraw, zwierzęta, płodozmian, żyzność, sezony, przetwórstwo, najemna praca. Banki, skarbce, kredyty, długi, podatki/opłaty, inwestycje, historia i bilans majątku. Uzupełnić GMS M17–M20, M06 i powiązania M21/M28/M00.

## 7. 0.7 — Crowns & Conquests

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.7.0 | Power & Influence | Fundamenty organizacji, wpływów i statusu |
| 0.7.1 | Guilds & Orders | Gildie, zakony, hierarchie |
| 0.7.2 | Law & Justice | Prawo, straż, dochodzenia, przestępczość |
| 0.7.3 | Brotherhood of Arms | Rekrutacja wojskowa i służba |
| 0.7.4 | The Commander | Zarządzanie oddziałami |
| 0.7.5 | War & Siege | Wojny, bitwy, oblężenia |
| 0.7.6 | Lords & Kingdoms | Administracja, osady, ustroje i polityka |
| 0.7.7 | Diplomacy | Sojusze, traktaty, dyplomacja |
| 0.7.8 | Bloodlines | Rodzina, demografia, dynastie i sukcesja |
| 0.7.9 | Age of Kingdoms | Integracja systemów strategicznych |

Gildie rzemieślnicze/kupieckie, zakony magów, religijne, wojskowe i przestępcze, tworzenie organizacji, członkostwo i awanse. Rozwinąć istniejące kradzieże, świadków i pamięć o straż, dochodzenia, grzywny, areszt, więzienia, przemyt, lokalne licencje oraz szpiegostwo. Rekrutacja, awanse i drzewka wojskowe, dowodzenie, wyposażenie, zaopatrzenie, bitwy, przejmowanie twierdz, zarządcy, podatki, ustroje, relacje państw. Małżeństwa, potomstwo, starzenie, narodziny/śmierć, genealogia, dziedziczenie własności i kontynuacja kampanii przez następcę. Zgodność M22–M27, M00/M28, FDS i trwałość świata.

## 8. 0.8 — Age of Legends

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.8.0 | Arcane Awakening | Rozwinięcie magii do pełnego M09 |
| 0.8.1 | Faith & Divinity | Religia i wierzenia |
| 0.8.2 | Into the Depths | Lochy, potwory, artefakty |
| 0.8.3 | The Great Chronicles | Rozbudowa fabuły głównej po zatwierdzeniu autora |
| 0.8.4 | Stories of Minarol | Uzupełnienie zadań pobocznych |
| 0.8.5 | The Art of Kingdoms | Kompleksowe dopracowanie oprawy graficznej |
| 0.8.6 | Sounds of Minarol | Oprawa dźwiękowa |
| 0.8.7 | Player Experience | Interfejs, dostępność, regulowana złożoność M00/M29 |
| 0.8.8 | World Completion | Uzupełnienie brakującej zawartości 1.0 |
| 0.8.9 | Feature Complete | Zamknięcie etapu dodawania funkcji |

Magia: 8 szkół GMS, nauczyciele, zwoje, księgi zaklęć, alchemia, zaklinanie, bariery/pieczęcie, artefakty. Kontynuacja od pierwszej rozmowy z Gogosem; klasztor górski, Formiści, Klejnoty Adanosa zgodnie z decyzjami autora — nie dopisywać samodzielnie finału czy kanonu. Grafiki: ulepszyć istniejące CTL/ATL/NTL/OTL/FTL, AGES, postacie i wyposażenie, animacje, architekturę, wnętrza, naturalne otoczenie, światło, magię, ikony i spójny UI. Nowe grafiki konieczne dla mechanik powstają na bieżąco; 0.8.5 stanowi przekrojowe dopracowanie, nie pierwszy krok tworzenia grafik. Dźwięki kontekstowe/ambience/muzyka, dostępność i mobilne sterowanie. Przed 0.9 sprawdzić wszystkie główne moduły M00–M30 i zakres zawartości; jeżeli brakuje funkcji, pozostać w 0.8.x lub wrócić do jej odbioru przed zamrożeniem.

## 9. 0.9 — The Final Polish (Beta)

**FEATURE FREEZE:** 0.9.X wyłącznie testy, usuwanie błędów, korekta istniejących statystyk i parametrów, balans, ergonomia i optymalizacja. Nie dodawać nowych mechanik, przedmiotów jako nowej zawartości, lokacji, minigier ani wątków. Nie przemycać rozszerzeń jako poprawek. Jeżeli odkryto brak wymaganej funkcji, zgłosić decyzję i wrócić do etapu funkcjonalnego przed wznowieniem bety.

| Wersja | Nazwa | Zakres |
|---|---|---|
| 0.9.0 | Beta Release | Pierwsza kompletna wersja testowa |
| 0.9.1 | Technical Audit | Kod, zależności, dane, bezpieczeństwo zapisów |
| 0.9.2 | Combat & Progression Balance | Walka, magia, rozwój, statystyki |
| 0.9.3 | Economic Balance | Ceny, płace, koszty, produkcja |
| 0.9.4 | Simulation Audit | NPC, rodziny, gospodarka, upływ czasu |
| 0.9.5 | World & Quest Audit | Mapy, zadania, fabuła, brak soft-locków |
| 0.9.6 | Visual & Interface Polish | Usuwanie błędów grafiki, UI, dostępności |
| 0.9.7 | Performance & Compatibility | Wydajność, PC/Android/PWA/offline |
| 0.9.8 | Long Campaign Testing | Kampanie 1, 10, 100 lat gry |
| 0.9.9 | Release Candidate | Ostateczny kandydat; kolejne poprawki 0.9.9.Z |

Testy długoterminowej autonomii gospodarki i ludności, sukcesji, kompatybilnych zapisów/eksportu/importu/migracji, standard/Ironman, braku duplikacji monet/łupu/XP, osiągalności celów, alternatywnej kolejności zadań, ścieżek kariery, wydajności i rzeczywistego działania offline. GMS M30.7 K01–K14 pozostają bramką odbioru. Osobno rejestrować testy Node, przeglądarkowe, fizyczny Android i akceptację właściciela. Nie ustalać arbitralnej daty premiery kosztem stabilności.

## 10. 1.0 — The Great Awakening

Pierwsze pełne wydanie mechanik, nie całego Minarolu. Zatwierdzony GMS zakłada ograniczony wycinek świata i wszystkie główne systemy, w tym 7 drzewek wojskowych, 8 atrybutów, 100 poziomów, 12 branż produkcyjnych, 14 kategorii firm, 12 kategorii organizacji i 4 ustroje. Poniższe rozszerzone liczby są celami roboczymi roadmapy, nie sztywną zmianą zakresu GMS ani potwierdzonym stanem.

| Element | GMS 1.0 | Cel roboczy |
|---|---:|---:|
| Państwa | 2 | 2 |
| Miasta | 2 | 2 |
| Wsie | 4 | 4 |
| Zamki | 2 | 2 |
| Kryjówki bandytów | 2 | 2–4 |
| Inne lokacje | 4 | 8–12 |
| Lochy (w istniejących lokacjach) | 2–3 | 3–5 |
| Grywalne rasy | 7 | 7 |
| Towarzysze | 4 | 4–6 |
| Zadania autorskie | 10–15 | 40–60 |
| Przedmioty ogółem | nie ustalono (20–30 rodzajów surowców, 30–50 wyposażenia) | 300–400 |
| Receptury | nie ustalono | 80–120 |
| Profesje podstawowe | 48 | 48 |
| Umiejętności | 80 | 80 |
| Szkoły magii | 8 | 8 |
| Minigry | nie ustalono | 6–10 |
| Czytelne książki | nie ustalono | 30–50 |

Przykładowy dzień bez walki i fabuły: pobudka we własnym domu → zakupy/śniadanie → tablica ogłoszeń → odnalezienie porzuconego wozu → naprawa → księgarnia → kolacja ze znajomym NPC → turniej karciany → powrót i lektura. To test spójności i swobody, nie scenariusz obowiązkowy.

## 11. Zasady produkcji i odbioru

1. Przed etapem odczytać bieżący stan repozytorium i aktualne pliki pamięci; porównać zakres roadmapy z rzeczywistą implementacją. Nie powtarzać istniejących funkcji ani uznawać numeru wydania za dowód odbioru.
2. Używać wspólnych systemów, danych, trwałych ID i kontraktów GDD/GMS/MDS/MFS. Rozszerzać istniejące mechaniki bez równoległych konkurencyjnych implementacji.
3. Każdą nową mechanikę dodać do istniejącego Poligonu DEV, gdy to technicznie zasadne; unikatową fabułę testować osobno w kampanii.
4. Projektować wielokrotne użycie w innych lokacjach, zachować kompatybilność zapisów, migracje, offline, sprzęt mobilny.
5. Krytyczne błędy naprawiać natychmiast, nie odkładać do 0.9. Każde wydanie testowalne; poprawki mogą mieć podwersje.
6. Przy zamknięciu partii aktualizować README, dokumentację właściwego systemu, CHANGELOG i pamięć CMS zgodnie z [WORK_RULES](memory/WORK_RULES.md). Publikację i wynik testów potwierdzać, nie zakładać.
7. Nie przechodzić do kolejnej dużej gałęzi bez odbioru kluczowych elementów i rozstrzygnięcia zaległych błędów blokujących; nierozwiązane decyzje przekazywać autorowi.
8. W 0.9 obowiązuje bezwzględne zamrożenie funkcji, w 1.0 zachować swobodny sandbox, autonomię świata, trwałość i wielopokoleniowość.
