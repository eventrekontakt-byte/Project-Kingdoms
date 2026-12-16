# CHAT_HANDOVER — CMS 1.0

2026-12-16 | Alpha 0.3.191 — DNS-CITY R1 6e5d743 (D026): modernizacja NPC Miasta 1 r2 przed R4A Brzeziny. 24 trwałe ID/nazwy przechodniów (L0), publiczne N3/N4 z ambientSpawn/Z0, N0 i strefy zakazane/parcele/obiekty/portale/bramy wykluczone. Indeks MFS na bundle, 16×16 ±2 sektory, BFS do 240 kafli/10 kroków, 2 plany/8 kroków na tick, kolizje wzajemne i gracz, kliknięcie obserwuje imię/cel. Opcjonalny cityBackgroundState v1 w schema10, naprawa pozycji, stare save/DEV izolowane, bez zmian map i legacy DNS, cache 03191-v1. Lokalny Node 137 plików mapy PASS: 5791 pól, 24 NPC, 437 kroków, 12 aktorów/celów, struktura snapshot i naprawa; Node+Chromium 49892357399 PASS; full 49892357421 i pozostałe CI w toku. R3E pełny CI 49870944655 PASS. Następny DNS-CITY R2 wygląd/profile CTL, następnie potrzeby, plan dnia, stanowiska. R4A Brzeziny odłożone, STORY R4B po odbiorze. Android/Pages/offline/odbiór otwarte.

## Kierunek
D016/D017: Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. D019 PARTY/COMBAT przed STORY. Bez migracji kampanii. D020/D022: obowiązkowy Jason i ocaleni; transfer do Brzeziny dopiero po zakończeniu warunków prologu.

## Stan
- Brzezina r7 review/previewOnly, 120×120, 34 budynki, 40 wnętrz, 41 scen, 46 działek, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury. Final MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów. DEV lazy loader, 55 obrazów z pniem, r6 zachowana, brak wpisu world.json, kampanie bez zmian. P2E4C/P2F3 QA PASS.
- Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC L0 DNS-CITY R1, runtime MFS/schema10. R1/MTL r15 zachowane; F3/dostęp/logistyka/odbiór MTL/r2/road017 otwarte. FTL/ATL/OTL/CTL/NTL Viewer/Manager, cache/offline, DEV/GRACZ. Rural expansion +104 definicje/+384 SVG, R2 wg potrzeb.
- Kampanie 20 slotów, autozapis 300s, legacy/DEV osobno; 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2. CREATOR R4: osobna skóra, włosy i broda (legacy zachowane).
- Przesmyk 96×96, R4 spawn 81,85, 0 ERROR/5 RDS WARNING; LOD/cache 12 chunków, wyjścia i Android otwarte. Prolog/intro PL WebP, Jason i bagaż, R4A gotowość do wspólnego transferu; quest nadal in_progress do realnego przejścia. Audio 4 OST i proceduralne SFX; fauna 3 gatunki, walka/jeńcy/dialog/inventory/quest/party. Boot recovery 0.3.156 potwierdzony przez autora.
- Otwarte: Android/odsłuch/loading, dedykowane tło menu, IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety/rasy/GMS, fauna M05/dzik, negocjacje, PERF/ENV.

## Następna partia
D026: zweryfikuj DNS-CITY R1 CI; następnie R2 wygląd/profil CTL. Dalej potrzeby, plan dnia, praca i rezerwacja, interakcje NPC–NPC, osobowość, dialog/pamięć, reakcje/integracja. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze.
