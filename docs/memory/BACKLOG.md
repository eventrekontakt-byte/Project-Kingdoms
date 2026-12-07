# Aktywny backlog — CMS 1.0
2026-12-07. Alpha 0.3.46 / MTL r15 review. Historia zamkniętych prac w DEVELOPMENT_LOG, raportach i Git (d20880ca620a092901f985d411e06597dda3c486).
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

ASSET-001–006: ASSET-006: CTL 1.1, 7 ras × 3 sylwetki × 4 kierunki = 84 SVG idle; obrysy MDS 1×1/2×2, robocze proporcje, neutralny ubiór; galeria, wspólna skala i zmiana kierunku/budowy. FTL 138 + ATL 60 + OTL 588 + CTL 84 = 870 aktualnych SVG. ASSET-005 Pages success, brak uruchomienia runtime CI dla 58e14a2 przy ostatniej kontroli; nowe testy obejmują OTL i CTL. Bez zmian map, runtime, zapisów; review/Android/offline otwarte. Następne ASSET-007 warstwy ubioru, pancerzy, włosów i wyposażenia.
Następne ASSET-007 warstwy postaci, ASSET-008 animacje, ASSET-009 integracja. Osobno uzupełnić brakujące FTL i infrastrukturę oraz portrety i mechanikę ekwipunku wg GMS.
