# CHAT_HANDOVER — CMS 1.0
2026-12-08 | Alpha 0.3.55 | UI-002
## Kierunek
D016/D017: samodzielne partie, organiczna mapa. Użytkownik zlecił integrację nowego Miasta 1 z grą. R1 i MTL r15 zachowane; nie wracać do masowego audytu/koncepcji.
## Stan
city_001@2: 192×192, 96 działek (72 zabudowane/24 wolne), 79 budynków, 127 kondygnacji, 127 portali, 400 deklarowanych miejsc snu, 22 drogi. Runtime r2: world.json i loader MFS, start kampanii, kolizje, portale i wnętrza, 4 bramy i 3 wyjścia, powrót z mapy świata, rezerwacja działek, 24 uproszczone NPC tła, migracja zapisów schema 10 z kopią legacy. Stara mapa pozostaje fallback. Pełny DNS, polityka dostępu, ruch po murach/wyższe poziomy F3, logistyka i odbiór MTL/r2 pozostają otwarte.
## Testy
GitHub Actions 45656555044 i 45656775026: sukces Node (city-r2-runtime, mfs-core, mfs-validator, składnia game.js), Chromium/Playwright 853×394 (start, ruch, karczma, powrót, zapis, poligon MFS). Test z blokadą SW, nie fizyczny Android ani offline. Kod zweryfikowany na afa00c9. Nie utożsamiać runtime podstawowego z pełnym odbiorem MDS/MFS.
## Otwarte
Weryfikacja wdrożenia Pages po aktualizacji main, fizyczny Android/offline, odbiór wizualny i road017 RDS_STYLE, pełny F3 i IDS_PROGRAM/RDS_VEHICLES, DNS, bramki r15 według ../MTL_R15_CLOSURE_0.3.44.md. Nie ogłaszać pełnej certyfikacji. Sprawdź HEAD i aktualny Actions.

## CITY-VIS-001
Grafika proceduralna miasta i roboczy zoom. Actions runtime i Pages dla 82de985: success; Android/offline nadal otwarte.

## ASSET-001–009
FTL 191 definicji, 46 typów/138 SVG r2, 48 starszych zachowane; ATL 21/60 SVG; OTL 196/588; CTL 21/84, 26 nakładek, 7 animacji. ASSET-009: NTL 1.0 — 71 typów, 297 SVG, 26 typów ze stanami zbioru; sekcja #nature w istniejącym Asset Viewer, filtry i wybór wariantów. 1167 aktualnych statycznych SVG ogółem. ASSET-008 CI/Pages success. ASSET-009 CI/Pages success. Bez mechaniki zbierania, zmian map/runtime/zapisów. Rozmiary dodatkowe i stylistyka do review. Integracja przesunięta na ASSET-010 zgodnie z poleceniem; zbieranie później.

Asset Viewer 2.0: 8 zakładek, wspólny indeks, CI/Pages success dd87ce9.

ASSET-010A: FTL/ATL/OTL runtime wnętrz, profile budynku, fallback, 127 kondygnacji; CI/Pages success 51da3fb.

ASSET-010B: NTL runtime miasta, 35 obiektów, niekolizyjne detale, CI/Pages success 2397ee9.

ASSET-010B-FIX: drzewa 3 kafle, proporcje/kotwica, CI/Pages success 378f0d1.

Asset Manager 3.0: FTL/ATL/OTL/NTL, manifest override, autoryzacja w UI, CI/Pages success 9c2d176; realny zapis tokenem nieprzetestowany.

ASSET-010C: CTL idle/walk, 4 kierunki, lazy cache, fallback, depth drzew; CI/Pages success ec55032.

ASSET-MANAGER-002: CTL edytor rig-aware, 26 bazowych nakładek, presety, manifest, CI/Pages success 5218e5b.

ASSET-010D: crop/depth/cache, SW core 252 + pełny pakiet offline, CI/Pages i Chromium offline success cadd669.

UI-001: DEV domyślny + GRACZ, 5/3 zakładki, wspólna kampania; CI/Pages success bee1574.

UI-002 | Alpha 0.3.55: poprawka zgłoszonego migotania starych wnętrz. Przyczyna: drawInteriorArtwork wywoływał legacy przy prepared=null w trakcie pobierania. Runtime nie rysuje sceny w statusie loading, neutralna nakładka z postępem, blokada ruchu/interakcji i auto-route; reveal po zakończeniu zasobów, fallback dopiero po błędach lub braku grafik. Prime katalogów po starcie, prefetch jednego wnętrza w promieniu 4 pól portalu, dzielenie in-flight i LRU192, synchroniczny cache hit przy pełnym zestawie, timeout obrazu 12s. Mapy/schema10 bez zmian. UI-001 CI/Pages success bee1574. Testy regresji opóźnionych SVG, cache revisit, rzeczywistych błędów i offline; aktualne CI/Pages do potwierdzenia. Następne GAMEPLAY-001, fizyczny Android otwarty.
