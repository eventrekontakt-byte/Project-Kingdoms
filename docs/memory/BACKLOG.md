# Aktywny backlog — CMS 1.0
2026-12-09. Alpha 0.3.73 / MTL r15 review. Historia zamkniętych prac w DEVELOPMENT_LOG, raportach i Git (d20880ca620a092901f985d411e06597dda3c486).
| ID | Priorytet | Otwarte zadanie / kryterium odbioru |
|---|---|---|
| MTL-001/002 | P0 | Lista 33 zamknięta technicznie (19 korekt, 14 wyjątków); E01–E14 zatwierdzone indywidualnie z warunkami odbioru; E04 powierzchnia wyjaśniona statycznie, sprawdzić IDS_PROGRAM/MDS_MANUAL w zakresie rzeczywistych wymagań; nie rozpoczynać ponownego masowego audytu. |
| MTL-003 | P1 | Rzeczywiste dojazdy, dostawy, wybiegi, większe jednostki, RDS_VEHICLES; szerokie portale wdrożone w B8, zweryfikować zastosowanie. |
| MTL-004 | P1 | Klasyfikacja depozytu/sztabu C01–C02 zatwierdzona z warunkami odbioru (BDS/FDS), nabrzeże SP_PORT; semantyka 9 urządzeń ma definicje, akcje opisowe nie oznaczają działających procesów. Prawa dostępu/NPC_RUNTIME pozostają otwarte. |
| MTL-005 | P1 | Odbiór wizualny wnętrz i dekoracji, podziemi i konkretnych braków; B11 zakończony, bez ponownego masowego meblowania. |
| QA-001 | P0 | Rzeczywisty Node: tests/mtl-r14.mjs oraz właściwa regresja r15; jeżeli brak środowiska zgłosić, nie udawać wyniku. |
| QA-002 | P0 | Testy przeglądarki, Android (priorytet), offline i Pages; rzeczywiste wyniki. |
| MTL-006 | P0 przed integracją | Odbiór końcowy r15 według MDS/MFS, wyjątki i klasyfikacje zatwierdzone (D010); zakres katalogowy zamknięty (zamrożona referencja); pozostałe warunki decyzji oraz wizualne i techniczne bramki otwarte; 0 ERROR/0 WARNING final MFS nie zastępuje odbioru. |
| CITY-001a | Zrealizowana w danych r2 | D012–D017; 96/72/24, 79 budynków, 127 kondygnacji, 400 miejsc snu, 22 przecinające się drogi, wejścia N/E/S/W. R1 zachowana. |
| CITY-001b | Runtime podstawowy wdrożony; odbiór P0 | R2 w world.json, start i przejścia, 4 bramy/3 wyjścia, działki, migracja z kopią legacy, 24 NPC tła. Node i Chromium mobile smoke sukces (45656775026). Otwarte: Pages, fizyczny Android/offline, odbiór wizualny, road017, pełne F3/MFS/DNS. |
| DNS-001 | wstrzymane | Po odbiorze i stabilizacji mapy referencyjnej. |

Następna partia: potwierdzenie Pages i Android/offline, odbiór wizualny r2 oraz konkretne poprawki. Pełne F3 i DNS osobno. R15 zamrożona, dług odbiorowy w ../MTL_R15_CLOSURE_0.3.44.md.

CITY-VIS-001: do odbioru wygląd i wydajność oprawy proceduralnej, zoom, Android/offline; zweryfikować nowy test w Actions.

ASSET-001–009: ASSET-009: NTL 1.0 — 71 typów, 297 SVG, 26 typów ze stanami zbioru; sekcja #nature w istniejącym Asset Viewer, filtry i wybór wariantów. 1167 aktualnych statycznych SVG ogółem. ASSET-008 CI/Pages success. ASSET-009 CI/Pages success. Bez mechaniki zbierania, zmian map/runtime/zapisów. Rozmiary dodatkowe i stylistyka do review. Integracja przesunięta na ASSET-010 zgodnie z poleceniem; zbieranie później.
Następne: odbiór NTL, mechanika zbioru do osobnej partii; ASSET-010 etapowa integracja FTL/ATL/OTL/CTL/NTL, fallback i offline. Pozostałe FTL, infrastruktura, portrety, ekwipunek otwarte.

Asset Viewer 2.0: CI/Pages success dd87ce9.

ASSET-010A: FTL/ATL/OTL runtime wnętrz; CI/Pages success 51da3fb.

ASSET-010B: NTL runtime, CI/Pages success 2397ee9.

ASSET-010B-FIX: CI/Pages success 378f0d1.

Asset Manager 3.0: CI/Pages success 9c2d176.

ASSET-010C: CI/Pages success ec55032.

ASSET-MANAGER-002: CI/Pages success 5218e5b.

ASSET-010D: CI/Pages i Chromium offline success cadd669.

UI-001: CI/Pages success bee1574.

UI-002: CI/Pages success 507468b.

GAMEPLAY-001A | Alpha 0.3.56: ekran startowy, Nowa kampania/Kontynuuj/Wczytaj/Ustawienia/DEV, powrót z menu obu interfejsów, stop zegara/NPC i wejścia podczas menu. Rejestr lokalny kingdoms-campaigns-v1 (roboczo localStorage, 20 nazwanych slotów), snapshot schema10, ręczny zapis, autozapis co 300s aktywnej gry, zapis przed powrotem do menu, import kopii legacy bez nadpisania oryginału, oddzielny kingdoms-dev-sandbox-v1. Brak pełnego IndexedDB, historii standardowej, Ironman, eksport/import i wieloetapowego kreatora (kolejne partie). Start testowy Miasto 1, domyślna postać, bez zmian GMS/MFS/map. GMS M02/M28/M29, GDD 44–47, MFS 26–29 odczytane. UI-002 CI/Pages success 507468b. Nowe testy rejestru i Chromium, aktualne CI/Pages do potwierdzenia. Następne GAMEPLAY-001B: rasa i wygląd; Android otwarty.

GAMEPLAY-001B | Alpha 0.3.57: kreator imienia, 7 ras/21 sylwetek CTL, włosy/zarost, paleta, podgląd 4 kierunków, zapis hero w player (schema10 rozszerzenie opcjonalne), odczyt i sprite runtime z osobnym kluczem cache; legacy/DEV bez hero zachowują domyślny wygląd. Bez statystyk, ekwipunku, płci/wieku, portretu i Lifepath; kolejne pakiety. Testy Node i Chromium oraz Pages success f9115f7. GAMEPLAY-001A CI/Pages success b64a879. Następne GAMEPLAY-001C. Android otwarty.


GAMEPLAY-001C | Alpha 0.3.58: drugi krok kreatora (wstecz/dalej), M03 8 atrybutów, 80 pkt 6–14, automatyczne 10, walidacja, statystyki bazowe i clamp 1–30; 15 scenariuszy M02 i robocze opcjonalne pola tekstowe Lifepath/cech (bez modyfikatorów), profil player.heroProfile opcjonalny schema10, legacy i DEV bez profilu, odrzucenie nieprawidłowego profilu bez nadpisania. Mana tylko przy ustalonej predyspozycji (na razie nieustalona); brak wpływu na symulację walki/ruchu/ekwipunku, pełny Lifepath i tryby szybki/własny otwarte. M02/M03 i GDD 5–7 odczytane. Testy dodane, CI/Pages do potwierdzenia. Następne 001D: wykonalne warunki startu, zasoby i kontakty; 001E karta/integracja. Android otwarty.


GAMEPLAY-001C-R2 | Alpha 0.3.59: 8 ekranów kreatora (wygląd, 6 etapów Lifepath, podsumowanie/atrybuty/scenariusz), 36 autorskich decyzji po +1 do dwóch atrybutów, łącznie +12 ponad budżet 80. Katalog Lifepath v1, profil v2 zapisuje ID i wyliczone modyfikatory; walidacja odtwarza premie z katalogu, profile v1 tekstowe zachowane. GMS M02/M03 zgodność strukturalna; konkretne wybory/premie roboczy balans delegowany przez użytkownika, nie zmiana GMS. Premie w statystykach pochodnych, brak integracji walki/ruchu/ekwipunku, premii umiejętności, warunków startowych i wieku. Testy Node/Chromium rozszerzone; CI/Pages do potwierdzenia. Następne 001D.


UI-003 / GAMEPLAY-001C-R3 | Alpha 0.3.60: osobny pełnoekranowy kreator, wybór trybu przed Lifepath (własna historia lub 15 presetów z roboczą mapą decyzji), custom = neutralny scenariusz wanderer, preset automatyczne +12 i baza 10; custom baza 6, 32 wolne punkty, efektywna wartość duża + rozbicie, 80 bazowych bez zmian. Profil v2 z opcjonalnym creationMode, walidacja presetów i zgodność v1/v2. Trzy ekrany ładowania: boot przed menu (rzeczywisty init), kampania przed odczytem/nową grą/DEV, wejście do wnętrz pełnoekranowe podczas ładowania i krótko przy cache, blokada ruchu/czasu. Bez zmian map, statystyk GMS ani majątku; własna historia neutralna do 001D. CI/Pages 0.3.59 success 31809dd; nowe testy do potwierdzenia.


PROLOGUE-001A | Alpha 0.3.61: silnik 6 slajdów, 67 s nominalnie, pauza/wstecz/dalej/pomiń, opcjonalne TTS PL, gradienty robocze, zapis intro pending/complete, ponowienie przerwanego intro, DEV/legacy bez intro. Wspólny start docelowo zasadzka (Minarol 427 IV, karawana, ratunek Jasona), obecnie po intro jawnie mapa testowa Miasto 1. Spec docs/story/PROLOGUE_001.md; bez spoilerów genealogii. Następne MAP-START-001, potem 001D/001E, PARTY/INVENTORY/DIALOGUE/QUEST/COMBAT/TUTORIAL i PROLOGUE-002. CI/Pages do potwierdzenia.

MAP-START-001 R1 | karta/topografia/program review: prologue_001 96×96, stała lokacja fabularna MDS, wspólny start, 7 POI, 2 rezerwy wyjść, most 15×6, trakt 6/ścieżki 3, 0 parceli/budynków/losowych NPC. docs/maps/prologue_001/r1/ (design.json, plan.svg, report.json). Kontrola geometryczna w V8: brak kolizji dróg, 7 POI i 2 wyjścia dostępne 1×1/2×2; wóz 2×5 pass (uproszczony model). MDS/MFS rozdz. 11/25: odbiór topografii przed dalszym etapem, pełny MFS/runtime i połączenia świata otwarte. Alpha 0.3.61 CI/Pages success ddc0ba3; kod bez zmian. Następne R2 infrastruktura/obiekty i integracja po odbiorze.

MAP-START-001 R2 | Alpha 0.3.62: mapa prologue_001 96×96 w rejestrze MFS, status approved wyłącznie test DEV (kind=test), 164 obiektów w tym 121 drzew, 11 statycznych znaczników NPC, 8 ciał, 2 wozy, most, ogniska, namioty i rekwizyty. Rzeczywisty compiler i validator wykonane w V8 bez wnętrz: 0 ERROR, 5 WARNING (maski dróg), 7 POI/2 rezerwy wyjść dostępne 1×1 i 2×2. Podgląd przez DEV > Testy > Skalisty Przesmyk, tylko osobny DEV; grafika Canvas robocza, nie finalne NTL/OTL, NPC bez AI. Nowe kampanie nadal Miasto 1 po intro, brak połączeń świata. CI/Pages i fizyczne Android do potwierdzenia. Następne odbiór wizualny R2, poprawki, integracja wspólnego startu; potem 001D.

MAP-START-001 R3A | Alpha 0.3.63: prolog korzysta z istniejącego wspólnego NTL, 121 drzew + 2 kłody, deterministyczne runo/krzewy/trawy/trzciny/kamienie i skały na istniejących barierach; respektuje Asset Manager defaults/scale/anchor. FTL skrzynie/beczki/kufer, ATL deski mostu. Wyłączone proceduralne drzewa, trawa i kłody; neutralny fallback na brak NTL. Reszta rekwizytów (wozy, namioty, ogniska, koń, ciała, NPC) nadal robocza, brak odpowiednich gotowych zasobów. Bez zmian geometrii MFS, zapisów i miasta, DEV nadal osobno; testy katalogów/override/render, Chromium i offline dodane, CI/Pages do potwierdzenia. Następne R3B uzupełnienie braków zasobów i odbiór wizualny; R4 wspólny start.

MAP-START-001 R3A-FIX3 | Alpha 0.3.64: potwierdzono CI/Pages 0.3.63 (16bf234). Zgłoszenie braku wejścia: wcześniejszy launcher bez bezpośredniej opcji, przycisk Testy odrzucał zwykłą kampanię, test tylko DEV. Dodano Testuj Skalisty Przesmyk (DEV) w menu głównym, bezpieczne zapisanie kampanii i przejście do odrębnego DEV z Testy, komunikaty MFS, reset zoom/pauzy dla podglądu, cache v1. Nie zmieniono startu kampanii, geometrii ani schematu zapisu. Nie odtworzono fizycznego Androida. Rozszerzono Chromium test wejścia z menu i kampanii, CI/Pages do potwierdzenia.

MAP-START-001 R3B | Alpha 0.3.65: 10 nowych definicji OTL outdoor/30 SVG (wozy, namioty, ogniska, klatka, koń, posłanie, polegli człowiek/ork, ślady, broń); wszystkie 30 rekwizytów poza NTL/markerami z katalogu. CTL statyczne sylwetki ludzi/orków; nie AI. Urozmaicony teren przez spójny szum, cieniowane granice i wodę, mniej regularne skupiska skał i roślinności, zróżnicowana skala i depth krzewów. MFS geometria, zapisy i wspólny start bez zmian. CI/Pages 0.3.64 success; nowe testy w toku. Odbiór wizualny Android i docelowa jakość artystyczna nadal otwarte; następne korekty R3C / R4.

MAP-START-001 R3C | Alpha 0.3.66: ATL 6 materiałów plenerowych/18 SVG (darń, ściółka, trakt, skała, ściana skalna, dno potoku); warianty i override Asset Managera. Wizualne skarpy z realnego spadku MFS, cieniowane brzegi, cienie obiektów, ruch refleksów wody, poświata/iskry/dym ognisk; efekty pauzowane. Cache statycznych 16×16 fragmentów 24px/kafel max 12 (~6,75 MiB), odświeżanie animacji idle 8fps. Geometria, zapisy, połączenia i start kampanii bez zmian. CI/Pages 0.3.65 success e70151f; nowe testy w toku, Android i odbiór artystyczny otwarte. R3D: ocena kompozycji i wygląd Jasona; następnie R4 wspólny start.

MAP-START-001 R3D | Alpha 0.3.67: autorskie strefy wytartego podłoża (ATL) przy ognisku, wrakach, kryjówce, polanie i obozie, selektywne ograniczenie runa NTL; geometria i obiekty MFS bez zmian. Jason siedzi naprzeciwko bohatera (CTL sit, roboczy strój podróżny), ranny i jeńcy siedzą, orki zróżnicowane sylwetki/kierunki. Nadal statyczna inscenizacja, bez AI/questów. DEV: widok całej mapy, 7 punktów kamery, powrót do bohatera; brak teleportu, osobny cache widoku 576×576 px (~1,27 MiB). CI/Pages 0.3.66 success 2a49d3b; R3D testy w toku; odbiór artystyczny i Android otwarte. R4 integracja startu po odbiorze.

R3D-PERF | Alpha 0.3.68: zoom lag fix. LOD overview <16px/kafel lub >12 widocznych chunków, statyczna mapa z katalogowymi NTL/ATL/FTL/OTL i cieniami wypalona raz 1152² (~5,06 MiB) w krótkich porcjach terenu/warstwy depth; oddalenie 1 blit mapy + markery, bez CTL/FX/chunk churn, detal przy zbliżeniu zachowany. Cache obiektów po ID, manualPan nie wyzwala ciągłego redraw, drag koalescowany RAF, DEV diagnostyka ms/LOD/cache. Fallback do uproszczonej mapy podczas przygotowania. Test Node/mock: 12 klatek po 1 blit, bez rebuild i CTL; Chromium zoom/idle/recenter. 0.3.67 CI/Pages success 2a7a3d7. Nowe CI/Pages do potwierdzenia; fizyczny Android i pomiar FPS otwarte. Bez zmian geometrii/zapisów, następnie odbiór i R4.

MAP-START-001 R3E | Alpha 0.3.69: 7 nowych OTL/21 SVG (koło, płótno, dyszel, bukłak, opał, kociołek, skalna wnęka), 4 ATL/12 SVG (most, belki, kamienisty brzeg, krawędź skał), 20 dekoracji wizualnych rozplanowanych bez kolizji z obiektami i traktem, użycie istniejących OTL lin/worków/koszy/tkanin; osobny preset/paleta CTL Jasona, roboczy wygląd. Wszystkie dodatki w cache LOD, bez zmian geometrii MFS, zapisów, fabuły. 0.3.68 Pages success, CI fail na atrybucie data-prologue-lod (dataset prologueLOD tworzył data-prologue-l-o-d); poprawiono na prologueLod bez zmiany asercji. R3E afdc18e: testy Node grafiki/katalogów zaliczone, Chromium/Pages do potwierdzenia. Odbiór artystyczny i Android otwarte. R4 dopiero po odbiorze.


R3E-PERF2 | Alpha 0.3.70 (WIP): R3E df92f21 i afdc18e CI/Pages success. V8 na rzeczywistym kodzie z mock Canvas: pan o 1 sektor, 12→4 nowych alokacji, 0 przy postoju; LRU 12 zachowane. Dodano regresję Node i 8 zrzutów Chromium + pojedyncze próbki CPU klatki w artefakcie prologue-review. Wersjonowanie importów/SW spójne; bez zmian geometrii, assetów, zapisów lub fabuły. Nowe CI/Pages i oględziny zrzutów, ręczne 5 RDS WARNING oraz fizyczny Android otwarte. R4 po odbiorze. Brak pełnego Lore Bible w repo/załącznikach; PROLOGUE_001.md stanowi roboczy kontrakt otwarcia.


MAP-START-001 R4 | Alpha 0.3.71: 0.3.70 CI/Pages success 1f23667; obejrzano 8 realnych zrzutów Chromium (artefakt 16301928876). Odbiór roboczy Alpha: czytelne 7 POI, schodkowe drogi/powtarzalność skał jako dług wizualny; CPU 6 prób 1,4–2,1 ms, zimny sektor wyjścia 43,6 ms; nie FPS, Android otwarty. R4: nowe kampanie spawn manifestu 81,85 przed intro, save pending/complete bez migracji wcześniejszych, DEV osobno, kind story/previewOnly false, brak wyjść i blokada podróży światowej/testowych teleportów nazwanej kampanii. Geometria r2 bez zmian, final MFS nadal nieodebrany (RDS/PROGRAM_TARGET). Nowe CI/Pages do potwierdzenia. Następne 001D. Lore Bible pełne niedostępne, użyto zatwierdzonego PROLOGUE_001.md.


DIALOGUE-001A / R4-FIX | Alpha 0.3.72: R4 Pages success, CI fail (ArrowRight after Prev disabled; probable lost focus). Narrative listener document capture only while active, Tab trap; existing assertion preserved. M12 reusable authored graphs, proximity to MFS actors, existing NPC topics unchanged, Jason + civilian examples, no quests/rewards/AI/recruitment or save changes; offline precache and Node/Chromium regression added. New CI/Pages pending. D018: DIALOGUE → INVENTORY → INTERACTION → QUEST/story; 001D after M07 foundations, PARTY/COMBAT/TUTORIAL later. GMS M07/M12/M29 read. Android open.


BUGFIX-001 | Alpha 0.3.73: 0.3.72 CI/Pages success 0d27960. Zgłoszenie Android: controllerchange wymuszał reload przy pierwszym SW claim; usunięto auto-reload i skipWaiting (nowa wersja aktywuje się po zamknięciu starych klientów). CTL prewarm 4×idle/walk, oczekiwanie w loading do 5s, fallback wyłącznie w ramach tej samej postaci; limit cache bez zmian. Dialog: ukryte sterowanie/minimapa/HUD/menu, blokada ruchu, modal przewijany, kamera smoothstep 460ms do NPC i powrót do zapisanego zoomu/pozycji/trybu śledzenia, zapis bez kamery dialogowej; ESC kończy. Testy Chromium rozszerzone (boot, pierwszy ruch, dialog, powrót); nowe CI/Pages pending; fizyczny Android niezweryfikowany. Dalej DIALOGUE/INVENTORY.
