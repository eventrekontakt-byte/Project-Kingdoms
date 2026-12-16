# CHAT_HANDOVER — CMS 1.0

2026-12-16 | Alpha 0.3.189 — R3C QA WIP: runtime 54b4734, QA 1aab4a3/042de29. Rzeka: 220 dostępnych publicznych pól brzegu, 6 odcinków po 3 ryby, indywidualna odnowa po 1440 min M28, 30 min/połów, 1 grain, wędka wear 2, koszt energii 5, +1 XP fishing M05. Wędka 8 monet/2 szt., ziarno 3/12 w karczmie; surowa river-fish (istniejąca grafika OTL, bez konsumpcji przed obróbką). Trwałe renewAt, schema10; bez zmian map i nowych grafik. Parametry robocze, bez animacji/gatunków/pogody. Katalog 67→69, poprawka testu oraz zgodność wersji writerów umiejętności rolnictwa/drwalstwa/rybołówstwa. Node 49852703307 PASS (220/6, odnowa, brak przynęty/narzędzia, wspólny zasób, zapis, XP). Chromium 49852573653 (rzeczywisty zakup/połów/reload) i full 49852698591 w toku. Wcześniejszy 54b4734 5 CI PASS, full FAIL tylko licznik katalogu. Cache 03189-v2. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3D rzemiosło.

## Kierunek
D016/D017: Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. D019 PARTY/COMBAT przed STORY. Bez migracji kampanii. D020/D022: obowiązkowy Jason i ocaleni; transfer do Brzeziny dopiero po zakończeniu warunków prologu.

## Stan
- Brzezina r7 review/previewOnly, 120×120, 34 budynki, 40 wnętrz, 41 scen, 46 działek, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury. Final MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów. DEV lazy loader, 55 obrazów z pniem, r6 zachowana, brak wpisu world.json, kampanie bez zmian. P2E4C/P2F3 QA PASS.
- Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane; DNS/F3/dostęp/logistyka/odbiór MTL/r2/road017 otwarte. FTL/ATL/OTL/CTL/NTL Viewer/Manager, cache/offline, DEV/GRACZ. Rural expansion +104 definicje/+384 SVG, R2 wg potrzeb.
- Kampanie 20 slotów, autozapis 300s, legacy/DEV osobno; 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2. CREATOR R4: osobna skóra, włosy i broda (legacy zachowane).
- Przesmyk 96×96, R4 spawn 81,85, 0 ERROR/5 RDS WARNING; LOD/cache 12 chunków, wyjścia i Android otwarte. Prolog/intro PL WebP, Jason i bagaż, R4A gotowość do wspólnego transferu; quest nadal in_progress do realnego przejścia. Audio 4 OST i proceduralne SFX; fauna 3 gatunki, walka/jeńcy/dialog/inventory/quest/party. Boot recovery 0.3.156 potwierdzony przez autora.
- Otwarte: Android/odsłuch/loading, dedykowane tło menu, IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety/rasy/GMS, fauna M05/dzik, negocjacje, PERF/ENV.

## Następna partia
Potwierdź CI R3C; R3D rzemiosło (audyt stanowisk MFS, przepisy, fizyczne surowce, narzędzia, czas i prawa). R4B po odbiorze Brzeziny.
