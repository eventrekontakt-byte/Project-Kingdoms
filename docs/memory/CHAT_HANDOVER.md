# CHAT_HANDOVER — CMS 1.0

2026-12-16 | AGES Brzezina A WIP, Alpha 0.3.176 (runtime bez zmian): AGES-007D Wild 49792555828, Test1 49792640759, pełny runtime 49792640947 PASS. Brzezina r7: adapter engine/ages-brzezina.js (rural-temperate v8, stały seed 0x42525a37; tylko zwalidowana mapa DEV), test tests/ages-brzezina-map.mjs (niezmienność geometrii/warstw, determinism, D024, odrzucenie r6/production), dedykowany workflow .github/workflows/ages-brzezina.yml. Commity 30278fa, fb0c8b8, bf328ca. CI 49793525684 FAIL: legacy relief=null, AGES Int16Array; korekta asercji na porównanie każdego kafla z autorską warstwą MFS w 3bff74b, bez zmiany kodu runtime. Ponowny CI niepotwierdzony. Następnie QA, podłączenie adaptera do ensureBrzezinaDev z zachowaniem starego wariantu i test browser/portali/zapisu. Bez world.json, kampanii i R4B; Pages/art/Android/offline otwarte.

## Kierunek
D016/D017: Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. D019 PARTY/COMBAT przed STORY. Bez migracji kampanii. D020/D022: obowiązkowy Jason i ocaleni; transfer do Brzeziny dopiero po zakończeniu warunków prologu.

## Stan
- Brzezina r7 review/previewOnly, 120×120, 34 budynki, 40 wnętrz, 41 scen, 46 działek, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury. Final MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów. DEV lazy loader, 54 obrazy, r6 zachowana, brak wpisu world.json, kampanie bez zmian. P2E4C/P2F3 QA PASS.
- Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane; DNS/F3/dostęp/logistyka/odbiór MTL/r2/road017 otwarte. FTL/ATL/OTL/CTL/NTL Viewer/Manager, cache/offline, DEV/GRACZ. Rural expansion +104 definicje/+384 SVG, R2 wg potrzeb.
- Kampanie 20 slotów, autozapis 300s, legacy/DEV osobno; 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2. CREATOR R4: osobna skóra, włosy i broda (legacy zachowane).
- Przesmyk 96×96, R4 spawn 81,85, 0 ERROR/5 RDS WARNING; LOD/cache 12 chunków, wyjścia i Android otwarte. Prolog/intro PL WebP, Jason i bagaż, R4A gotowość do wspólnego transferu; quest nadal in_progress do realnego przejścia. Audio 4 OST i proceduralne SFX; fauna 3 gatunki, walka/jeńcy/dialog/inventory/quest/party. Boot recovery 0.3.156 potwierdzony przez autora.
- Otwarte: Android/odsłuch/loading, dedykowane tło menu, IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety/rasy/GMS, fauna M05/dzik, negocjacje, PERF/ENV.

## Następna partia
Sprawdź HEAD/Actions dla Brzezina A; następnie runtime DEV i odbiór, później R4B. D024 obowiązuje. Historia w PROJECT_STATE, BACKLOG, DEVELOPMENT_LOG i Git.
