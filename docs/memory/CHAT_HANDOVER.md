# CHAT_HANDOVER — CMS 1.0

2026-12-16 | BRZEZINA P2E4C WIP, Alpha 0.3.163: pełny CI 0.3.162 49755131933 PASS (prolog/walka, ATL/NTL/OTL Viewer, DEV lazy load, renderer, zapis/reload i izolacja kampanii), Node final MFS/plan 49755049557 PASS. HUD zewnętrze=Lokacja. Nowy niezależny tests/brzezina-browser.mjs: rzeczywisty marsz z 29,55 do b010 (44,64), portal wejście/wyjście, zapis/reload, izolacja, 2 screenshoty. Workflow 49755690638 FAIL przed testem (Ubuntu 26.04 apt Microsoft 403); pin ubuntu-24.04, commit 0f40cd1, retry 49755833255 PASS (24 rzeczywiste kroki, portal b010 w obie strony, zapis/reload i izolacja kampanii, artefakt 16979475097); pełny CI 49755833332 w toku. Pages/Android/offline/odbiór art otwarte. Następnie QA P2E4C, P2F, P3/STORY R4B.

## Kierunek
D016/D017: Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. D019 PARTY/COMBAT przed STORY. Bez migracji kampanii. D020/D022: obowiązkowy Jason i ocaleni; transfer do Brzeziny dopiero po zakończeniu warunków prologu.

## Stan
- Brzezina r7 review/previewOnly, 120×120, 34 budynki, 40 wnętrz, 41 scen, 46 działek, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury. Final MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów. DEV lazy loader, 54 obrazy, r6 zachowana, brak wpisu world.json, kampanie bez zmian. P2E1–4B CI PASS 49755131933. P2E4C Chromium PASS.
- Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane; DNS/F3/dostęp/logistyka/odbiór MTL/r2/road017 otwarte. FTL/ATL/OTL/CTL/NTL Viewer/Manager, cache/offline, DEV/GRACZ. Rural expansion +104 definicje/+384 SVG, R2 wg potrzeb.
- Kampanie 20 slotów, autozapis 300s, legacy/DEV osobno; 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2. CREATOR R4: osobna skóra, włosy i broda (legacy zachowane).
- Przesmyk 96×96, R4 spawn 81,85, 0 ERROR/5 RDS WARNING; LOD/cache 12 chunków, wyjścia i Android otwarte. Prolog/intro PL WebP, Jason i bagaż, R4A gotowość do wspólnego transferu; quest nadal in_progress do realnego przejścia. Audio 4 OST i proceduralne SFX; fauna 3 gatunki, walka/jeńcy/dialog/inventory/quest/party. Boot recovery 0.3.156 potwierdzony przez autora.
- Otwarte: Android/odsłuch/loading, dedykowane tło menu, IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety/rasy/GMS, fauna M05/dzik, negocjacje, PERF/ENV.

## Następna partia
Sprawdź HEAD/Actions, P2E4C pełny CI i publikacja, P2F odbiór i korekty wizualne, P3/R4B transfer po odbiorze. Brzezina produkcja/handel etapowo. Historia i szczegóły w PROJECT_STATE, BACKLOG, DEVELOPMENT_LOG i Git (poprzedni handover: 9e66fda).
