# DNS 1.0 — Dynamic NPC Simulation

Status: approved design, staged integration across Project Kingdoms Alpha 0.3.x.
Goal: a city feels populated by hundreds while a smartphone simulates only a small active neighbourhood.

## Actor persistence classes
- **Permanent / important:** named lords, shopkeepers, guards in charge, quest characters; stable profession, real workplace, home, conversations and saved identity. Off-screen state advances coarsely, not tile by tile.
- **Temporary / ambient:** passers-by and visitors spawned within camera-neighbourhood chunks. No expensive biography or fully persistent schedules by default.
- **Promoted / observed:** ambient characters upgraded in place to realistic routes, schedules, interiors and richer interactions as the player observes them. Keep appearance, location and direction unchanged when upgrading.
- **Remembered:** characters talked to or followed by the player can enter a small save registry, with retention policy rather than immediate disappearance.

## Four simulation levels (planned)
- L0 ambient: low-cost local motion and collision without full daily schedule.
- L1 observed: after roughly 20 seconds continuous visibility, meaningful destination and sensible routes.
- L2 followed: longer attention (~60 seconds), daily schedule and ability to enter real buildings.
- L3 permanent: important and personally promoted characters, interactions, persistent memory and off-screen abstract state.
- Apply hysteresis and elapsed real time (not frame counts) for upgrades and cooldowns.
- Prioritize direct interactions, followed NPC, important active NPC, then nearby observed NPC; avoid fully simulating 40 characters solely because they are on screen.

## Spatial population (planned)
- Partition each city into chunks. Activate current viewport plus several buffered neighbouring blocks.
- City/chunk/day/hour/district seeds determine plausible temporary residents.
- Spawn beyond actual viewport, never directly in front of the camera. Despawn with a grace period only after leaving buffered area.
- Characters outside active chunks do not run individual physics, routing or animation.
- Target: several hundred population potential per city, 20–50 simultaneously active near the player (device dependent). These targets are not measured limits.

## Camera and minimap (planned)
- Lower zoom limit increases from 25% to 50% to cap visible geometry.
- Low-resolution minimap draws simplified terrain, roads, buildings, player, camera bounds, active NPCs and stationary important NPCs.
- Update minimap at low frequency. Zoom must not generate ambient NPCs outside active spatial chunks.

## Current milestone — Alpha 0.3.24
- Existing 40 NPC retained: 12 permanent and 28 resident. NPC metadata includes simulationClass; ambient streaming stays disabled.
- Twelve named NPCs receive explicit role/workplace/behaviour/dialogue. Berta works in the market; Daria is innkeeper in the tavern.
- Guards patrol waypoint circuits; indoor workers spend longer at their stations instead of repeatedly pacing.
- Earlier night return and save schema remain supported.

## Implemented — Alpha 0.3.25, ambient population streaming
- A second transient NPC layer runs alongside the 40 saved city NPCs. Temporary actors are never written to the old campaign save format.
- City divided into 12 × 12 tile chunks. Only chunks touching the camera viewport plus a small buffer are used to seed actors.
- A fixed cap of 38 active temporary characters keeps CPU and memory bounded even if many chunks exist.
- Density differs between market, artisan quarter, housing, fortress precinct and countryside; night-time generation is reduced.
- New pedestrians are spawned strictly outside the visible camera rectangle. They initially walk towards nearby streets visible to the player.
- An out-of-range actor receives a 14-second grace period before deletion. Active chunks are rearmed after the camera moves away.
- Temporary actors have only L0 local steering (maximum four neighbour candidates), no A* or individual schedules. They are not yet promoted by observation, cannot be followed across building interiors, and have no persistent identity.
- Side panel displays currently active ambient actors and cumulative creation/removal counters.
- Tested simulated 20-second viewport at several hours: by midday 14 temporary actors entered the image naturally, zero spawned visibly, zero stepped on prohibited wall/door/rampart tiles. Further real-device tests required.

## Implemented — Alpha 0.3.26, observation priorities
- NPC tła zawierają zegary obserwacji z czasu rzeczywistego. Używany jest czas widoczności w obrębie kamery oraz bliskość gracza; przeliczenia są ograniczone do jednego skupionego celu i niewielkiej liczby kandydatów.
- Dotknięcie tymczasowego NPC lub przycisk Zbadaj w jego pobliżu ustawia jawne zainteresowanie; ponowne dotknięcie odznacza go, z krótkim okresem ochronnym przed automatycznym ponownym wyborem.
- Pierwszy awans po około 20 sekundach => L1: spójne, dłuższe trasy planowane ograniczonym BFS. Drugi po około 60 sekundach skoncentrowanej obserwacji => L2: ważniejsze cele podróży do dzielnic i punktów miejskich.
- Każdy awans zachowuje ten sam obiekt, współrzędne, kolory, nazwę i animację. Kolorowy obrys ułatwia rozpoznanie śledzonej postaci.
- Budżet: najwyżej 3 podniesione poziomy symulacji (L1/L2) równocześnie i maksymalnie 1 postać L2. Pozostałe NPC używają lekkiego ruchu L0.
- Licznik DNS w bocznym panelu pokazuje liczbę aktorów, podniesionych symulacji, śledzonego NPC, poziom i liczbę sekund obserwacji.
- W 0.3.26 L2 oznacza zaawansowane **trasy na zewnątrz**. Zapis tożsamości po zniknięciu, wejścia do budynków i pamięć postaci są odłożone do 0.3.27.
- Wersja 0.3.26 nie zmienia układu Miasta 1, limitu 38 tymczasowych NPC, systemu zapisów, zoomu ani minimapy.

## Delivery roadmap (future work)
- 0.3.25: spatial chunks, temporary crowd, spawn/despawn outside viewport.
- 0.3.26: observation timer, promotion tiers, priority/cost budget.
- 0.3.27: tracking interactions, persistent identity and real building entry for promoted ambient NPCs.
- 0.3.28: camera min zoom 50% and efficient minimap.
- 0.3.29: mobile profiling, crowd density and endurance tests.

## Invariants
- Profession, actual workplace, dialogue and daytime behaviour must agree.
- Never spawn NPCs inside walls, furniture or gate barriers; never visibly teleport followed NPC.
- Important and remembered identities persist across save/load.
- Door access, road continuity and city walls cannot be broken by NPC generation.
- Do not report future DNS features as implemented before they pass tests.

## Alpha 0.3.27
- Shared NPC/player portal links; visible fixed residents and ambient visitors use real thresholds and interior floor routing.
- L0 and L2 visitors can enter public buildings; maximum three visit routes, ordinary visitors limited to two. Active ambient cap 38.
- Separate 32-record identity registry for observed and contacted NPCs; compatible with schema 9. Advanced tiers require current attention.
- Module simulation passed: 24 valid links, L2 entry/exit and 24 interior steps, identity and conversation-count restore, fixed-resident entry, 4 ordinary L0 entrances in 90 seconds with 40 residents active, 38 ambient cap and zero NPC overlap. Android browser verification pending.

## Alpha 0.3.28 — local minimap
- Local zoom clamped to 0.50–3.00 on user actions and load; strategic map unaffected.
- Tile raster LRU cache (5 maps/floors), marker updates throttled to 250 ms; no additional NPC spawning. Collapsible overlay, actual viewport rectangle, actor/gate markers.
- Mock Canvas tests passed; actual Android rendering and performance verification pending.
- User confirmed NPC building entry in 0.3.27.
## Approved DNS 2.0 roadmap
The 0.3.x series continues world/exploration development; character/combat milestone remains later. After DNS 1.0 optimisation (0.3.29), the approved order is:
- 0.3.30 NPC appearance; 0.3.31 needs; 0.3.32 dynamic daily plans.
- 0.3.33 work stations and occupational animation; 0.3.34 NPC-to-NPC interactions.
- 0.3.35 personality; 0.3.36 dialogue and memory; 0.3.37 environmental reactions; 0.3.38 integration and optimisation.
- Individual economy, social networks, life cycles and long-term ambitions are future cross-system work, not promised for this release.

## Alpha 0.3.28.1 — mobile navigation refinement
Main local zoom 100–300% after user-reported lag at 50%. Independent minimap 100–600%, four sizes, pan/follow, current-map POI search, waypoint and explicit local route, display filters, saved UI preferences. Cached terrain remains unchanged; actual mobile verification pending.

## Alpha 0.3.28.2 — local-first streaming
38 active cap unchanged; sync 650 ms or significant camera/map change. Immediate far eviction, 4 s outer grace, pressure reclamation of invisible remote actors, actual sector occupancy and retry cooldown, up to 10 new actors per cycle. Protect visible and talking actors/current interior; remembered identities remain in registry. Actual-module simulation with 40 fixed residents: full cap at 38, first remote jump reclaimed 38 and spawned 10 in one sync, 30 near after 5 s; five more jumps each spawned 10 immediately, 25–33 near after 4.4 s. Zero visible spawns or NPC overlaps, remembered conversation retained, two building visits, sector refill 37 actors. Android verification pending.

## Alpha 0.3.28.3 — zoning and load priming
Ambient terrain uses the true city polygon cached as a tile mask; spawning excludes vacant plots. Ordinary NPCs cannot roam outside the curtain wall or visit external facilities. Fixed workers are unchanged. Optional active snapshots (38 cap) alongside the remembered registry preserve visible actors on reload; older saves use bounded pre-render priming with time and viewport density, including public interiors. Invalid legacy remembered positions migrate to legal urban roads. Ordinary streaming never seeds on-screen. Real-module checks: 10 initial visible actors on legacy load, exact restored identity/position, legacy exterior identity migration, all four corners empty for 12 s each, five jumps, 38 cap, no NPC collisions or visible ordinary spawns, public interior priming. Android verification pending.

## Alpha 0.3.28.4 — module cache hotfix
Versioned city module URL for DNS and offline precache; update bootstrap independent of game imports. HTTP reload on precache and revalidation on fetch. Save schema unchanged.

## DNS-CITY R1 — Alpha 0.3.191 (Miasto 1 r2)
2026-12-16, D026: autor polecił modernizować istniejące NPC Miasta 1 przed etapem współdzielonych stanowisk Brzeziny. Nie zastępujemy DNS starej mapy ani postaci fabularnych; integrujemy fundament z MFS r2. Kolejność DNS 2.0 pozostaje: optymalizacja → wygląd → potrzeby → dynamiczny plan dnia → praca / stanowiska → NPC–NPC → osobowość → dialog i pamięć → reakcje → integracja. 
- Poprzedni r2 utrzymywał 24 jednakowo nazwane postacie i losowe pojedyncze kroki. R1 zachowuje limit 24 (nie 24 stałych mieszkańców w sensie M21), nadaje stabilną zwykłą tożsamość / nazwę, używa CTL już obsługiwanego przez renderer. Nie dodaje mechanicznej rasy, profesji ani gospodarstwa.
- engine/city-npc.js: statyczny indeks MFS stref N3/N4 z ambientSpawn=true i Z0 lub bez ograniczenia; zakazy N0 i strefy przypisane/prywatne mają pierwszeństwo, wszystkie parcele, obiekty, drzwi, portale i lądowania oraz bezpośrednia strefa spawnu/wyjść wyłączone. Wyłącznie rzeczywiste cztery sąsiadujące kafle, różnica wysokości <=1; bez przechodzenia przez bramy lub wnętrza w L0.
- Cele lokalne i ograniczone BFS: sektory 16×16, ±2 sektory od gracza, maks. 2 plany/220 ms, do 240 badanych kafli/planu, max 10 kroków w trasie, max 8 kroków NPC/tick, kolejka obrotowa. Ruch sprawdza aktualne zajęcie, gracza i trasę; po konflikcie czeka i ponownie planuje, bez teleportów i spawnu w toku. Player pathfinding i bezpośredni krok respektują zajęte pola, kliknięcie postaci daje obserwację imienia/celu. Pauza, menu i ukryty dokument zatrzymują aktualizację; brak symulacji czasu offline.
- Zapis opcjonalny cityBackgroundState v1 w schema10, mapRevision=2, ID, pozycje, kierunek, seed i lokalny cel; nie zapisuje ścieżek/animacji/timerów czasu rzeczywistego. Stare zapisy otrzymują deterministyczny zestaw, uszkodzone pozycje naprawiane bez przesuwania prawidłowych tożsamości. Stan oddzielny na kampanię/DEV; bez migracji mapy i bez nowych zasobów graficznych.
- Lokalny rzeczywisty Node (137 plików mapy): 5791 pól, 24 unikalne postacie, 437 kroków, 12 poruszających się i 12 z celami w przebiegu, pozytywne testy reguł MFS, limitu, braku kolizji, ciągłości, zapisu/odtworzenia struktury i naprawy pozycji. Lokalnie nie uruchomiono integracji serializeGame/loadGame i Chromium; dedykowany CI 49892357399 PASS w obu jobach (validate i browser), w tym rzeczywisty zapis pauzy/reload/porównanie 24 stanów. Pełny CI 49892357421 PASS; regresje Brzeziny, Skalistego Przesmyku, dziczy i Doliny testowej również PASS. Nie potwierdzono wydajności/Android/offline/Pages.
- R1 to L0, nie ukończone M21. Potrzeby, rozkłady pracy, wnętrza i rezerwacje RRS/L1–L3, dialogi i symulacja poza aktywnym obszarem dopiero kolejne partie. R2: wygląd, profile CTL ze stabilnym ID, następnie potrzeby M10, dynamiczny plan M21/M28. Udostępnienie Brzezinie po stabilizacji i autorskich danych mieszkańców.


## DNS-CITY R2 — Alpha 0.3.192 (Miasto 1 r2)
- 24 indywidualne, niemutowalne profile wizualne v1, przypisane do stabilnych ID city-bg-0…23, złożone z istniejącego CTL. 3 sylwetki, 4 palety, 4 typy fryzur (w tym brak włosów), 8 wariantów zarostu (w tym brak), 6 odcieni skóry, różne kolory włosów, dwa ubiory, nakrycia głowy i dodatki. Human rig jest wyborem grafiki, nie nadaniem rasy mechanicznej. Brak broni/pancerza, profesji czy wieku mechanicznego.
- Ten sam profil zasila istniejący renderer CTL i portret po dotknięciu NPC; uproszczona grafika zastępcza zachowuje najważniejsze cechy, a obrazy są w ograniczonym, współdzielonym LRU. Panel pokazuje imię, dotychczasową rolę i aktualny cel, nie fikcyjne potrzeby. Nie zmieniono logiki tras, liczebności, mapy ani postaci fabularnych.
- Snapshot cityBackgroundState v1/schema10 zawiera opcjonalne appearanceId; brakujące/błędne ID są odtwarzane z kanonicznego ID aktora. Stare zapisy zachowują współrzędne i stan ruchu. Moduły oraz wpisy SW wersjonowane (0.3.192).
- Lokalny Node: PASS 24 odmiennych SVG postaci, 192 klatki CTL (4 kierunki × idle/walk), poprawność overlay i barw, limit 48 klatek w kontrolowanym teście cache (288 dekodowań przez zastępczy loader); sprawdzenie składni zmienionych modułów/testów. Dedykowany CI obejmuje R1, R2 oraz prawdziwy Chromium (zapis, reload, sprite i kliknięcie portretu); Node i Chromium PASS (50298961396): rzeczywisty zapis/reload z zachowaniem 24 tożsamości, wybrana postać z CTL i portret z widocznymi pikselami. Full 50298961399 PASS; pozostałe cztery regresje PASS. Android/Pages/offline nadal niezweryfikowane fizycznie.
- Następny etap R3: potrzeby M10, bez przedwczesnego wprowadzania zawodów/interiorów/schedulerów M21/M28.


## DNS-CITY R3 — Alpha 0.3.193.1 (Miasto 1 r2)
- Wspólny M10: 24 przechodniów mają 7 parametrów (HP, energia, sytość, nawodnienie, wypoczęcie, morale, komfort). Uproszczone, deterministyczne początkowe poziomy trzech potrzeb, niezależne od wyglądu i RNG ruchu; pozostałe parametry są podstawą przyszłych mechanik, R3 nie symuluje ran, chorób, morale, komfortu, śmierci ani mechanicznej rasy.
- Jeden zegar M28, synchronizacja przy HUD/zapisie z deltą całych minut gry. W aktywnym mieście (również wnętrze) wszyscy 24 otrzymują zgrubne potrzeby: M10 −3/−5/−4 na godzinę przy normalnej aktywności (bliski NPC na trasie), mnożnik 0,75 przy spokojnej aktywności/oddaleniu. Brak podwójnego naliczenia, brak czasu offline, pauza/inna lokacja wstrzymują pilot, menu/ukryty dokument nie przyspieszają zegara pasywnie; jawne czynności przesuwające zegar (np. nocleg w interakcji) naliczają rzeczywisty czas; reset kursora przy każdym wczytaniu. W L0 poza miastem nie ma jeszcze autonomicznego rozliczenia życia. Nie tworzyć sztucznych zapasów ani automatycznego leczenia/zaspokojenia.
- Progi M10 ≤50, ≤25, 0; priorytet najsłabiej zaspokojonej potrzeby (w remisie pragnienie, wypoczęcie, sytość). Tymczasowy balans chodu: użycie współdzielonego mnożnika fizycznego M10 1/0,95/0,85/0,6 w czasie kroku i odstępie, bez nowych tras, teleportów i zmian limitów BFS. Nie ma śmierci głodowej, planu dnia, rezerwacji i samodzielnych posiłków/snu na tym etapie; R4/R5 realizują wybór i wykonanie prawdziwej czynności z uprawnieniami i zasobami (M21/RRS).
- Panel istniejącego portretu pokazuje wszystkie parametry i aktualny priorytet; gracz obok NPC (1 kafel), poza pauzą/walką/mapą świata, może podać konkretną porcję jedzenia albo wodę z rzeczywistego bukłaka. Wyłącznie kanoniczna transakcja consumeItem, bez zmian parametrów gracza, bez leku/wyposażenia/nieskończonych zasobów; kliknięcie ponownie sprawdza odległość i dostępność. Nie wprowadzono handlu, własności czy NPC inventory. Puste/zużyte przedmioty i pełna potrzeba odrzucane.
- Opcjonalne vitals w cityBackgroundState v1/schema10, normalizacja i odtworzenie domyślnych wartości w starym zapisie; nie zapisujemy kursora sesji. Zachowane ID, R1/R2 grafika, mapy i legacy. SW cache 03193-v2 (hotfix 0.3.193.1: jawne przesunięcie zegara w panelu rozlicza potrzeby).
- Lokalny rzeczywisty Node: R3 PASS, 24 różne początkowe profile, 7 parametrów, stawki i progi M10, północ, pauza/wczytanie, upływ 8 h realnego M10 restPlayer, limity, trzy rzeczywiste transakcje jedzenia/wody, odrzucenia; składnia modułów i testów PASS. Dedykowane CI rozszerzone o test rzeczywistej mapy ze zmęczeniem, zapis/legacy, Chromium z odczytem panelu, porcją wody i upływem minuty gry. Pierwszy R3 0.3.193: dedykowane Node i Chromium PASS (50302115021). Hotfix 0.3.193.1 lokalnie oraz 50302439584 Node+Chromium PASS; pełne CI 50302439461 PASS, wszystkie cztery pozostałe regresje PASS. Android i publikacja/offline fizycznie niezweryfikowane.
- Następny R4 — dynamiczny plan życia z realnymi możliwymi czynnościami M21/M28, bez magicznego zaspokajania potrzeb. Przed rozbudową zweryfikować R3 i dostępne publiczne stanowiska/zaopatrzenie.


## DNS-CITY R4 — Alpha 0.3.194 (Miasto 1 r2)
- Audyt rzeczywistej mapy (137 plików): 5791 pól legalnych R1, pięć spójnych składowych 5689/96/2/2/2. Po filtrze dostępu/planu nawigacji dostępne są tylko 5 podejść: 3 kramy infra004–006, studnia rynku infra007, ława rynku infra008. Studnie infra001/003/009–012 nie są dostępne w publicznym grafie (parcele, Z2 lub poza N3/N4); nie rozszerzono mapy, nie zmieniono uprawnień, niczego nie dodano do world.json.
- Dzienna aktywność 24 istniejących przechodniów: poranek 6–10, dzień 10–18, wieczór 18–22, noc poza tym. Wybór celu wg progów M10, pory, osiągalności (max 48 rzeczywistych kroków), zajętości i stabilnego rozłożenia wizyt. 7–18 to tymczasowa preferencja wizyty na rynku, a nie autorskie godziny otwarcia sklepów. Gdy pilniejsza możliwa potrzeba wypiera poprzedni zamiar, zmiana na granicy krótkiej trasy. Gdy brak dostępnej czynności — zwykły spacer, nocą dłuższe przerwy; bez fikcyjnego domu, profesji ani żywności.
- L0: statyczne wsteczne mapy odległości 5 stanowisk, lokalny BFS maks. 240/10, zachowane 2 plany/8 kroków na tick i sektory. Jedno zgłoszenie zamiaru na podejście; zwolnienie po nieosiągalności, kolizji, utracie lokalności podróży lub ukończeniu. Fizyczne zajęcie pola zgodne z R1; nie jest to pełna współdzielona rezerwacja RRS i nie zmienia mechanik gracza. Brak wejść do wnętrz i teleportów.
- Czynność dopiero po dotarciu do rzeczywistego pola podejścia. Studnia rynku draw_water: 3 min gry → +25 nawodnienia wg wspólnego M10 (autorskie źródło publiczne; brak ilości/deplecji w danych, nie tworzymy przedmiotów). Ława sit: 60 min gry → +12 wypoczęcia i odtworzenie energii jak M10 odpoczynek, po wcześniejszym naturalnym spadku potrzeb. Na razie animacja idle przy stanowisku; rzeczywiste animacje siedzenia/pracy R5. Kram: 5 min gry sprawdzania dostępności, bez transakcji/uzupełniania głodu, bo brak autorskich stanów magazynowych, cen i własności; limit ponownej wizyty 120 min. Jedna skończona czynność na upływ, nie mnożona w przeskoku czasu. M28 jedno źródło delty z R3; jeżeli NPC już fizycznie dotarł do stanowiska, może ukończyć czynność zgrubnie przy aktywnym mieście; poza miastem/pauza/offline nic nie naliczamy.
- Opcjonalny dayPlan w cityBackgroundState v1/schema10: ID stanowiska, rodzaj/faza, pozostałe minuty, cooldowny. Walidacja poprawnego publicznego stanowiska, dystansu, pozycji przy wykonaniu i unikatowości; podróż przeliczana bez zapisu ścieżki, starsze zapisy bez zmian tożsamości/pozycji. Panel portretu pokazuje porę, aktualne działanie, cel i czas; HUD liczy cele i wykonania. SW 03194-v1.
- Rzeczywisty lokalny Node PASS na 137 plikach mapy: dokładnie 5 stanowisk, 32 legalne kroki do studni, 3 min wody, 60 min ławy (netto +9 wypoczęcia po spadku), zero przyrostu żywności z kramu, odtwarzanie/odrzucanie zapisu, konflikt, niedostępność, zmiana priorytetu, cooldown i zwalnianie odległej podróży. Lokalny R3 i składnia PASS. CI rozszerzone o test R4 i Chromium: rzeczywisty zapis w trakcie czerpania oraz dokończenie po upływie minuty; R1–R4 Node + Chromium PASS 50304436822 (rzeczywisty zapis pauzy w trakcie czerpania wody przy infra007, ponowne wczytanie, panel etapu/minut i dokończenie na rzeczywistej minucie gry bez zużycia bukłaka gracza). Pełne CI 50304437101 w toku; regresje 1/4 PASS, reszta w toku. Android/Pages/offline fizycznie niezweryfikowane.
- Następny R5: prawdziwe funkcje RRS, dostęp, zasoby i stanowiska pracy, współdzielone rezerwacje z graczem, animacje. Nie przypisujemy 24 przechodniom fikcyjnych zawodów, pracodawców ani domów; pełny harmonogram mieszkańców wymaga tych danych i kolejnych etapów. Brzezina R4A po fundamencie DNS.
