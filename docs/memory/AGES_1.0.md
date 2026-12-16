# AGES — Automatic Graphics & Environment System
Projekt techniczny v0.1 (2026-12-16). Kierunek autora: ręcznie projektowana mapa logiczna, automatyczne dobieranie grafiki podłoża i drugorzędnego tła. Nazwa, kontrakt i etapy poniżej są propozycją techniczną, nie zmianą zatwierdzonych MDS/MFS/GMS.

## Granice systemu
AGES jest deterministycznym kompozytorem warstwy wizualnej, nie generatorem świata ani grafik AI w runtime. Korzysta z zatwierdzonych/review zasobów ATL/NTL/OTL i ich metadanych. MFS jest źródłem prawdy o geometrii, kolizjach, nawigacji, portalach, zasobach, interakcjach i zapisie. Projektant nadal określa topografię, hydrografię, drogi, działki, budynki, funkcjonalną infrastrukturę, wnętrza, istotną roślinność, punkty fabularne i NPC. Dekoracje proceduralne nie stają się obiektami logicznymi, surowcami lub stanowiskami. Nie zmieniamy zatwierdzonych standardów.

## Pipeline
1. Odczyt i walidacja mapy/revision oraz dostępnych metadanych katalogów.
2. Wybór wersjonowanego profilu środowiska: np. wieś umiarkowana, las, skalisty przesmyk, miasto. Jeżeli profil nie został zadany, zachowujemy dotychczasowy renderer; nie zgadujemy biomu.
3. Raster materiałów z logicznych kafli, regionów, klasy i nawierzchni drogi, pól, mostów i wody. Priorytet: jawny override > autorski typ/region > reguła profilu > bezpieczny fallback. Most ma pierwszeństwo przed nakładającym się traktem. Nie nadpisujemy źródła MFS.
4. Deterministyczne warianty i przejścia tekstur na podstawie sąsiedztwa (brzegi, las/polana, droga/darń, pola), maski narożników i odpowiedni kierunek.
5. Dekoracje wizualne wg profilu, lokalnych masek, gęstości, skupisk i odległości od drogi/wody/zabudowy. Pełny footprint musi się mieścić; rezerwujemy budynki, portale i dojścia, stacje, obiekty, uprawy, strefy fabularne; tylko dekoracyjne zasoby nieblokujące. Drogi mogą mieć ślady/tekstury nieblokujące, nie przeszkody. Ręczne maski no-dressing, keep-clear, density oraz wyjątkowe kompozycje.
6. Powiązanie bryły z templateRef/wersją, obrysem, orientacją i wejściem. Dobór wariantu z dozwolonej grupy, bez zmian footprint/portali; wyraźnie oznaczone landmarki zachowują ustalony wygląd.
7. Dojścia, wykończenia podwórzy, progi i cienie jako warstwa wizualna. Efekty (woda, mgła, ambience) ograniczone do widoczności i poziomu szczegółowości, wyłączane przy pauzie i nieaktywnej mapie.
8. Wspólny plan renderu i raport DEV dla gry i Map Viewer; bake statyczny/chunki, osobne warstwy dynamiczne. Nie wymuszać pełnej migracji starych map.

## Kontrakt proponowany
Opcjonalna konfiguracja obok mapy (nie zmiana wymaganych pól MFS): profileId, profileVersion, seed, libraryVersions lub identyfikator snapshotu, overrides, exclusions. Seed jawny lub stabilnie pochodny mapId + revision + wersja profilu; bez Math.random w planowaniu. Kolejność iteracji stabilna, deterministyczna niezależnie od kamery i kolejności ładowania. Aktualizacja katalogu nie zmienia zatwierdzonej mapy bez kontrolowanej rewizji/snapshotu. Brak pliku/assetu oznacza fallback i raport, nie uszkodzenie zapisu. Ręczny override ma pierwszeństwo, ale nie może ominąć granic logicznych. Profile nie zależą od konkretnego mapId ani współrzędnych jednej lokacji.

## Wykorzystanie dotychczasowego kodu
- Brzezina: engine/brzezina-terrain.js (materiały, sąsiedztwo, 12 chunków i overview), brzezina-dressing.js (NTL, maski i woda), brzezina-settlement.js (dojścia, cienie), brzezina-artwork.js (wiązanie i kompozycja).
- Przesmyk: engine/prologue-landscape.js, prologue-composition.js, nature-artwork.js. Wydzielamy wyłącznie funkcje ogólne; nie przenosimy współrzędnych mostu, scenografii fabularnej ani lokalnych wyjątków.
- Istniejące ATL/NTL/OTL i asset-overrides, binding MFS. Unikamy duplikowania bibliotek i nowych zależności sieciowych.

## Etapy (propozycja)
AGES-001A: audyt i wspólny kontrakt profili, plan renderu i adapter Brzeziny bez zmiany wyglądu; test porównawczy danych/planów i zachowanie legacy.
AGES-001B: wspólny dobór materiałów, przejść, dekoracji i wykończeń; profil rural-temperate, ręczne wyjątki, raport brakujących assetów; Brzezina pilot.
AGES-001C: wspólny renderer/preview w grze i Map Viewer, LOD/cache/offline, testy mobilne, regresja ruchu/portali/save.
AGES-001D: druga odmienna lokacja (np. nowy las lub przesmyk w osobnej rewizji testowej), dowód niezależności od mapy; odbiór artystyczny i fizyczny Android. Dopiero potem domyślne użycie dla nowych map.

## Kryteria odbioru
- Identyczny plan dla identycznych wejść; stabilność względem ruchu kamery i ponownego wczytania.
- Brak zmian logicznych MFS/kolizji/nawigacji/stanowisk/save; kompletne wykluczenia.
- Brak twardych współrzędnych konkretnej mapy w rdzeniu; dwa różne profile/testowe lokacje.
- Fallback dla brakujących grafik; widoczna diagnostyka; wersjonowanie profili i wyjątki ręczne.
- Zasoby lokalne, brak runtime AI/API; ograniczony cache i brak niepotrzebnych animacji w overview. Profilowane czasy i pamięć na urządzeniu, bez obietnicy FPS przed pomiarem.
- Odbiór wizualny autora i Android/offline odrębnie od Node/Chromium. Stare mapy pozostają dostępne.

## Status
Test AGES 1 działa w osobnym DEV (AGES-TEST-001); współdzielone mechanizmy Brzeziny stanowią adapter referencyjny. Pełny uniwersalny rdzeń i kolejne profile pozostają otwarte. Integrację kampanii Brzeziny rozpatrujemy niezależnie po odbiorze mapy; nie blokujemy jej pełną migracją całego świata do AGES.

## AGES-002 — Organic Terrain Rendering (2026-12-16)
Autor zatwierdził eliminację widocznej siatki po odbiorze Alpha 0.3.167. Profil rural-temperate v2 jest aktywny w Test AGES 1; v1 i Brzezina bez zmiany. Wspólny moduł engine/ages-organic.js: ciągłe wagi materiałów, łagodna maska brzegów z ograniczonym przesunięciem konturu, mieszany atlas tekstur, interpolowany relief, wykończenia dojść w tej samej masce, podwójne koleiny z linii środkowej autorskich dróg. Raster logiczny MFS, wysokości i kolizje są tylko do odczytu. Cienkie przejścia mogą wizualnie przekraczać krawędź kafla; nie zmienia to możliwości ruchu. Most zachowuje własną powierzchnię, animacja wody ograniczona do wnętrza rzeki. Zapis seeda zachowany, ale v2 świadomie zmienia wygląd względem v1. Bake w globalnych współrzędnych; 16×16 chunk, 24px/m detal, 12px/m overview, cache max 12. Testy: odtwarzalność, wagi i relief, brak dekoracyjnych poprzecznych kolein, ciągłość pikseli (syntetyczna maska), regresja DEV i portali, odrębny odbiór art/Android/offline.

## AGES-003 — Natural vegetation (2026-12-16)
Profil rural-temperate v3 dodaje deterministyczne pola środowiskowe wyliczane z MFS: odległości do wody/dróg/drzew/zabudowy/pól, wilgotność (odległość od wody, względna wysokość, nachylenie), osłona drzew, wieloskalowy szum gęstości oraz siedliska łąkowe/leśne/nadrzeczne/suche/pastwiskowe/przydrożne. Wyłącznie NTL decorative/non-blocking; krzewy, paprocie, podszyt i trzciny odsunięte od wejść, stanowisk, dróg, budynków i pól. Kępy kwiatów dominującego gatunku, ograniczony offset i skala wewnątrz kafla. Bez nowych interakcji, drzew logicznych ani kolizji. V1/V2 i Brzezina bez zmian, v3 aktywny w Test AGES 1. Moduł engine/ages-vegetation.js; statyczny bake dotychczasowego cache; brak dodatkowej animacji. Wysoka roślinność jest dekoracją, nie zasobem ani przeszkodą.
Kolejność zaakceptowana przez autora: AGES-003 roślinność, 004 hydrografia/mosty, 005 topografia, 006 zabudowa, 007 biomy i Test AGES 2 — Dzika Dolina (odmienny teren); odbiór i integracja AGES z Brzeziną, R4B transfer fabularny; 008 dynamiczne środowisko później. Nie zastępuje planu AGES-001A–D ani MFS.

## AGES-004 — Hydrografia (2026-12-16)
Profil rural-temperate v4: engine/ages-hydrology.js. Maska wody i rozpoznawanie sąsiadujących drewnianych przepraw; połączenie graficznego koryta pod mostem, odległość od brzegu i względna głębokość, płynne mieszanie barw płycizn i głębi, deterministyczne drobne kamienie na płyciznach. Kierunek nurtu szacowany z osi i środków przekrojów wydłużonych akwenów stykających się z krawędziami mapy; pozostałe traktowane jako woda stojąca. To heurystyka wizualna, nie fizyka ani bezwzględna głębokość w metrach; przy nietypowej geometrii potrzebne przyszłe jawne nadpisania rodzaju akwenu/kierunku. Most: orientacja z sąsiedztwa wody, ciągłe deskowanie, krawędzie i słupki przycinane do autorskiej maski. Nie dodajemy kolizji poręczy ani zmiany przeprawy; obrys logiczny pozostaje schodkowy, ewentualne dalsze zaokrąglenie to osobna korekta. Ograniczony render widocznych refleksów detail, statyczne elementy w dotychczasowym cache; overview bez animacji. v1–v3 i Brzezina pozostają niezmienione. Test referencyjny: 726 kafli wody + 42 pod przeprawą, 1 most, 32 kamienie dla seed 123456; test syntetycznego jeziora i suchej drewnianej powierzchni.

## AGES-005 — Topografia i wysokość (2026-12-16)
Profil rural-temperate v5: engine/ages-topography.js, wieloskalowy filtr binomialny wysokości MFS (drobny i szeroki), kierunkowe oświetlenie z normalnych powierzchni, lokalna wypukłość/wklęsłość względem szerokiej powierzchni, ciągła interpolacja pola światła i ekspozycji skał. Skalne przejścia tylko na naturalnych niezajętych powierzchniach, z ograniczeniem wpływu maską materiałów; bez nowych kolizji, przesuwania dróg, zmiany wysokości czy zapisu. Woda i most nie dostają własnego hillshade, zachowują AGES-004. Skarpa: kandydat wizualny przy różnicy co najmniej 2 autorskich jednostek i odpowiednim lokalnym nachyleniu; nie jest nową przeszkodą ani modelem 3D. Dolina r1: 6972 płaskie/2991 łagodne/21 strome kafle lądu, 77 ekspozycji, 1592 grzbiety/1263 zagłębienia wg klasyfikacji lokalnej, 0 skarp; syntetyczna skarpa 48 kandydatów, test płaskiego terenu neutralny. Cache/LOD bez zmian. v1–v4 zachowane; Brzezina bez opt-in. Docelowy odbiór skarp i urwisk na Test AGES 2.

## D024 — zasoby AGES w Asset Managerze
Wymóg autora z 2026-12-16: grafiki używane przez AGES muszą być dostępne w Asset Managerze. Każdy nowy obraz rejestrować w ATL/NTL/OTL (lub odpowiedniej istniejącej bibliotece), z trwałym ID, wariantami, metadanymi i testem ścieżek. Runtime czyta zarządzane katalogi; wybór domyślny autora ma pierwszeństwo przed seedem, w granicach kompatybilnego wpisu. Nie tworzyć ukrytych niezarejestrowanych plików graficznych. Maski, blend, cienie i dynamiczne efekty proceduralne pozostają algorytmami renderera, nie bitmapami; istniejące samodzielne proceduralne motywy (np. kamienie rzeczne, elementy poręczy/deskowania) wymagają osobnego audytu i ewentualnego przeniesienia do bibliotek jako wymienne zasoby. Nie traktować audytu ścieżek jako dowodu pełnej edytowalności efektów.

## AGES-006 — Otoczenie zabudowy
Profil rural-temperate v6: engine/ages-settlement.js, 13 ról. Dobór istniejących pełnych wariantów ATL po metadanych roofStyle i templateRef, jawny default wygrywa; nie zmieniać geometrii ani wymuszać nowych stylów w starych profilach. OTL 1.6 pack ages-settlement-001: 6 płaskich dekoracji zawodowych x3 (mąka, plewy, wióry, sadza, zioła, słoma). Tylko visualOnly, decorative, blocking:false, world, footprint 1×1. Wykluczenia autorskiej infrastruktury, stacji, dróg, wejść, dojść, obcych działek i roślinności. Podwórza w ciągłej masce organicznej, statyczny cache. Nie generować funkcjonalnych skrzyń, narzędzi, warsztatów, surowców ani przeszkód. Wersje v1–v5 pozostają zgodne. Test Node audyt wszystkich 115 ścieżek w planie referencyjnym i jawne override ATL/OTL.
