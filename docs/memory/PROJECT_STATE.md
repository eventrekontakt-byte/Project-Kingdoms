# Stan produkcji — Project Kingdoms

2026-12-16 | Alpha 0.3.191 — DNS-CITY R1 6e5d743. R3E full 49870944655 PASS.
2026-12-16 | Alpha 0.3.191 — DNS-CITY R1 6e5d743 (D026): modernizacja NPC Miasta 1 r2 przed R4A Brzeziny. 24 trwałe ID/nazwy przechodniów (L0), publiczne N3/N4 z ambientSpawn/Z0, N0 i strefy zakazane/parcele/obiekty/portale/bramy wykluczone. Indeks MFS na bundle, 16×16 ±2 sektory, BFS do 240 kafli/10 kroków, 2 plany/8 kroków na tick, kolizje wzajemne i gracz, kliknięcie obserwuje imię/cel. Opcjonalny cityBackgroundState v1 w schema10, naprawa pozycji, stare save/DEV izolowane, bez zmian map i legacy DNS, cache 03191-v1. Rzeczywisty lokalny Node na 137 plikach mapy PASS: 5791 pól, 24 NPC, 437 kroków, 12 aktorów/celów, struktura snapshot i naprawa; lokalnie bez integracji storage i Chromium. Node+Chromium 49892357399 PASS; full 49892357421 i pozostałe CI w toku. R3E pełny CI 49870944655 PASS. Następny DNS-CITY R2 wygląd/profile CTL, następnie potrzeby, plan dnia, stanowiska. R4A Brzeziny odłożone, STORY R4B po odbiorze. Android/Pages/offline/odbiór otwarte.

## Brzezina — D025 (R4A czeka na DNS-CITY wg D026)
- r7 review/previewOnly, 120×120; 34 budynki, 40 wnętrz, 41 scen, 46 parcel, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury, 3 granty. MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. R6 zachowana. DEV lazy loader, bez world.json i migracji kampanii.
- P2E/P2F: ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów; 37 dostępnych progów, 144 wykończenia, 89 cieni. AGES i legacy ten sam MFS; odbiór wizualny/Android.
- R1A–C: 221 odnawialnych zbiorów (13 typów, M28), 40 miejsc do siedzenia (CTL, sesyjnie), XP M05. R2A–E: nocleg/depozyt z opłatą, publiczna studnia, paleniska i trwałe zużycie drewna, karczma/stół/posiłek, 34 portale drzwi, wspólny stan/kolizje; prywatne obiekty wymagają prawa.
- R3A: 55/55 drzew, topór, zużycie, 3 wood, pień, XP, brak odrastania. R3B: pole p011 umowa/pielęgnacja/zbiór/siew, realne surowce i zegar. R3C: 220 brzegów/6 odcinków po 3 ryby, odnowa 1440 min, wędka/przynęta/XP. R3D: saw 2 wood→plank, quern grain→flour, piec river-fish→cooked-fish, opłaty/czas/energia/jakość/XP, schema10; 7 runtime CI PASS, dedykowane Chromium 49864656879, Node 49864656778, full 49864656867 PASS. R3E brak autorskich złóż w r7; nie generować rudy z dekoracji. 
- R4A po modernizacji DNS Miasta 1 (D026): współdzielenie stanowisk NPC, uprawnienia, handel/produkcja, opóźnione i przerywane czynności. R5: audyt pokrycia/QA PC/Android/offline/odbiór; dopiero transfer STORY R4B.

## AGES / grafika
D023/D024: MFS autorytatywna logika, AGES dekoracja, wszystko w Asset Managerze. 9 profili v7, hydrografia v8, starsze wersje zachowane; Brzezina i Skalisty Przesmyk DEV, kampania legacy; testowe doliny ages_test_001/002 review. [AGES](AGES_1.0.md). FTL/ATL/OTL/CTL/NTL, Viewer 2.0, Manager 3.0, warianty/override/cache; rural expansion +104 definicje/+384 SVG. Odbiór stylistyki, portrety, ekwipunek, pakiet R2 wg potrzeb.

## MTL / Miasto 1 / świat
MTL r15 zamrożona, 163 modele/229 kond./628 pom./2585 obiektów/5164 dekoracji/2906 stanowisk/191 definicji, MFS 0 ERROR/0 WARNING/1 INFO; r1–r14 zachowane. D010 warunkowe E01–E14, C01–C02; maska E04, dojścia, logistyka, konie, garbarnia, dostęp, IDS/MDS/RDS_VEHICLES/NPC, Node i odbiór. [Raport](../MTL_R15_CLOSURE_0.3.44.md). Miasto 1 r2 192×192, 96 parcel, 79 budynków, 127 kond., 400 miejsc snu, 22 drogi, 77 stref, 4 bramy/3 wyjścia, 24 NPC tła; MFS runtime/schema10, r1 zachowana. Road017/F3/DNS/logistyka/dostęp/Android/odbiór otwarte. DNS wznowiony D026; odbiór mapy nadal otwarty.

## Kampania / prolog
20 slotów, autozapis 300s, DEV/legacy osobno, 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2, CREATOR R4 osobna skóra/włosy/zarost; IndexedDB/Ironman/eksport/wiek/płeć/portrety/GMS otwarte. 
Przesmyk 96×96 R4 spawn 81,85, MFS 0 ERROR/5 RDS WARNING; 12 chunk LOD/cache; wyjścia/Android/final MFS otwarte. Prolog PL WebP, Jason i bagaż, narrator/reakcje, quest główny in_progress do realnego przejścia, 3 zakładników i ranny; D019/D020/D022. Walka/party/jeńcy/dialog/inventory/quest/fauna 3 gatunki, audio 4 OST i SFX. Boot recovery 0.3.156 potwierdzony. Negocjacje, faunę M05/dzik, audio, loading, ENV/PERF, tło menu i ergonomię rozwijać wg backlogu.

## Źródła
[BACKLOG](BACKLOG.md), [ROADMAP](ROADMAP.md), [DECISIONS](DECISIONS.md), [BRZEZINA_INTERACTIONS](../BRZEZINA_INTERACTIONS_1.0.md). Historia szczegółowa w DEVELOPMENT_LOG i Git (poprzedni pełny stan 573b47b). Nie powtarzać zamkniętych partii. Pages/fizyczny Android/offline i odbiór autora otwarte.
