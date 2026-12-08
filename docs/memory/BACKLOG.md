# Aktywny backlog — CMS 1.0
2026-12-07. Alpha 0.3.53 / MTL r15 review. Historia zamkniętych prac w DEVELOPMENT_LOG, raportach i Git (d20880ca620a092901f985d411e06597dda3c486).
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

ASSET-010D | Alpha 0.3.53: crop widocznego wycinka kompozytu miasta, sortowanie głębokości infrastruktury (drzewa, krzewy, studnie, stoiska, ławki) i mebli wraz z props na gospodarzach; dachy/mury nadal statyczne w rzucie z góry. CTL cache ścisły limit, priorytet gracza, warm bez podwójnego rysowania; HUD rzadziej podczas idle, brak rysowania bohatera poza kadrem. SW core 252 adresy zamiast ~1995, instalacja partiami, wersjonowane moduły cache-first, pozostałe network-first/fallback; przycisk pakietu offline pobiera aktywne sprite'y 5 bibliotek + override, status i ponawianie. Historyczne narzędzia/mapy online i cache na żądanie, nie w core. Test Node crop/depth/cache oraz Chromium z rzeczywistym SW, pobranie pełnego pakietu, odłączenie sieci, reload, ruch, nowe wnętrze, zapis. Mapy/schema10 bez zmian. ASSET-MANAGER-002 CI/Pages success 5218e5b. Aktualne CI/Pages do potwierdzenia, fizyczny Android i realna autoryzacja tokenem otwarte. Następne GAMEPLAY-001 (kreator postaci i kampanii wg GMS/GDD).
