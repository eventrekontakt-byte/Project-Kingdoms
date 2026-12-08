# CHAT_HANDOVER — CMS 1.0
2026-12-08 | Alpha 0.3.47 | ASSET-010A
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

ASSET-010A | Alpha 0.3.47: rzeczywisty renderer wnętrz MFS korzysta z FTL/ATL/OTL, dopasowanie wersji i geometrii, profile wizualne wg typu budynku, stany drzwi i kierunek portalu, warstwy podłoga–dekoracje–meble–props–ściany; asynchroniczne ładowanie aktywnej sceny (8 równolegle, LRU 192), automatyczny fallback per zasób i po błędzie katalogu. Zmieniono SW shell, SVG cache na żądanie. Mapy, MFS, kolizje i schema 10 bez zmian. Testy Node i Chromium rozszerzone (127 kondygnacji, ścieżki, brakujący plik/katalog, karczma). ASSET-VIEW-001 dd87ce9 CI/Pages success. Do potwierdzenia aktualny CI, wizualny Android i offline. Następne ASSET-010B: NTL zewnętrzne, ASSET-010C: CTL gracz/NPC, ASSET-010D: optymalizacja/offline; mechanika zbierania osobno.
