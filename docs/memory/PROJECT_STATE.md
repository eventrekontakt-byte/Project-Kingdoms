# Stan produkcji — Project Kingdoms
2026-12-07 | Alpha 0.3.53 | main | CMS 1.0.
Punkt odniesienia: galeria r15 commit 5bc4e43; historia sprzed CMS: d20880ca620a092901f985d411e06597dda3c486.

## Stan
MTL II-A (67 modeli) i II-B11 (przegląd 163) zakończone. II-B12: 33 pozycje, 19 korekt i 14 indywidualnych wyjątków zatwierdzonych przez użytkownika z warunkami odbioru; brak nierozstrzygniętych pozycji listy. II-B13: zintegrowana r15 (katalog 0.15.0, 118 ID nakładkowych). II-B14: zapisany profil final pozytywny. Prace katalogowe r15 zamknięte jako zamrożona referencja / review; pełny odbiór produkcyjny otwarty.
163 modele, 229 kondygnacji, 628 pomieszczeń, 2585 obiektów, 5164 dekoracje, 2906 stanowisk wnętrz, 191 definicji mebli. Galeria: 230 scen i 2930 stanowisk z infrastrukturą. Tylko maps/review.json; r1–r14 i maps/world.json niezmienione. r15 nie jest mapą produkcyjną.

## MTL-006 — decyzje r15
Pakiet [E01–E14, C01–C02](../MTL_R15_DECISIONS_0.3.44.md) zatwierdzony przez użytkownika 2026-11-25 (16/16, uwagi: brak; D010). Warunki odbioru nadal otwarte; końcowy odbiór r15 nie nastąpił. R15 zamrożona na polecenie użytkownika; następnie projekt koncepcyjny Miasta 1 wyłącznie na nowe polecenie. [Raport zamknięcia](../MTL_R15_CLOSURE_0.3.44.md). E04 rozbieżność 198-18=180 wyjaśniona statycznie; inne warunki pozostają otwarte. Bez zmian map, katalogu i walidatora. Warunki: maska E04, dojścia, pionowa logistyka, konie, garbarnia, dostęp. Nie wykonano nowych testów runtime.

## Testy zapisane
916 obrotów V8 przed poprawką 7 kotwic w 5 modelach; po poprawce final MFS 0 ERROR, 0 WARNING, 1 INFO; RURAL_AREAS 0. Pominięte IDS_PROGRAM, RDS_VEHICLES, NPC_RUNTIME, MDS_MANUAL. Brak potwierdzenia Node, przeglądarki/Android, Pages, offline, odbioru wizualnego, praw dostępu, rzeczywistej logistyki i większych jednostek. Nie przedstawiać jako pełnego odbioru.

## Silnik i dalsza produkcja
Eksploracja 2D, ruch/kolizje, wnętrza i kondygnacje, kamera, zoom, automatyczny marsz, sterowanie dotykowe/klawiatura, zegar i zapis lokalny. DNS prototyp mieszkańców i tła, wstrzymany do odbioru i stabilizacji mapy referencyjnej. CITY-001a.01–04 zatwierdzone D012–D015; D016: delegowane dalsze decyzje; D017: organiczna rewizja [city_001 r2](../CITY_001_R2_BUILD_REPORT.md), r1 zachowana. 192×192, 96 (72/24), 79 budynków, 127 kondygnacji, 400 deklarowanych miejsc snu, 22 drogi, 77 stref NPC. S31/W11/N21/E16; 74 kondygnacje obrócone. MFS buildings V8 0/1/1 (road017), RURAL_AREAS 0, 127/127 plików, portalLanes 0, 10 przykładowych wnętrz RTS/FPS/dekoracje 0. 85/85 dojść, 3/3 wyjścia statycznie. Runtime r2: world.json i loader MFS, start kampanii, kolizje, portale i wnętrza, 4 bramy i 3 wyjścia, powrót z mapy świata, rezerwacja działek, 24 uproszczone NPC tła, migracja zapisów schema 10 z kopią legacy. Stara mapa pozostaje fallback. Pełny DNS, polityka dostępu, ruch po murach/wyższe poziomy F3, logistyka i odbiór MTL/r2 pozostają otwarte. Node i Chromium mobile smoke: sukces Actions 45656775026; Android/offline i pełna certyfikacja otwarte; postać/walka, gospodarka, budownictwo i polityka wymagają dalszych etapów.

## Źródła na żądanie
- GDD 1.0, MDS 1.0, MFS 1.0 w projekcie ChatGPT (właściwe sekcje).
- [Rozstrzygnięcia B12h](../MTL_AUDIT_0.3.44_PASS2B12H.md), [kandydaci B12h](../../templates/mtl/pass2b12h-candidates.json).
- [Raport r15](../../templates/mtl/r15-mfs-final-report.json), [review](../../maps/review.json), [DNS](../DNS-ARCHITECTURE.md).
- [Aktywny backlog](BACKLOG.md), [plan](ROADMAP.md), [decyzje](DECISIONS.md).
- Nie wracać do masowego meblowania B11 ani nowej ogólnej listy wymiarowej; korygować konkretne rzeczywiste błędy. Miasto 1 r2 w rejestrze gry; integracja podstawowa z zachowaniem legacy. Pełny odbiór r15 i r2 nadal otwarty.

CITY-VIS-001: grafika i zoom, Actions runtime i Pages success dla 82de985.

FTL 1.1, ATL 1.0, OTL 1.2, CTL 1.3.
ASSET-009: NTL 1.0 — 71 typów, 297 SVG, 26 typów ze stanami zbioru; sekcja #nature w istniejącym Asset Viewer, filtry i wybór wariantów. 1167 aktualnych statycznych SVG ogółem. ASSET-008 CI/Pages success. ASSET-009 CI/Pages success. Bez mechaniki zbierania, zmian map/runtime/zapisów. Rozmiary dodatkowe i stylistyka do review. Integracja przesunięta na ASSET-010 zgodnie z poleceniem; zbieranie później.

Asset Viewer 2.0: CI/Pages success dd87ce9.

ASSET-010A: FTL/ATL/OTL runtime wnętrz; CI/Pages success 51da3fb.

ASSET-010B: NTL runtime, CI/Pages success 2397ee9.

ASSET-010B-FIX: CI/Pages success 378f0d1.

Asset Manager 3.0: CI/Pages success 9c2d176.

ASSET-010C: CI/Pages success ec55032.

ASSET-MANAGER-002: CI/Pages success 5218e5b.

ASSET-010D | Alpha 0.3.53: crop widocznego wycinka kompozytu miasta, sortowanie głębokości infrastruktury (drzewa, krzewy, studnie, stoiska, ławki) i mebli wraz z props na gospodarzach; dachy/mury nadal statyczne w rzucie z góry. CTL cache ścisły limit, priorytet gracza, warm bez podwójnego rysowania; HUD rzadziej podczas idle, brak rysowania bohatera poza kadrem. SW core 252 adresy zamiast ~1995, instalacja partiami, wersjonowane moduły cache-first, pozostałe network-first/fallback; przycisk pakietu offline pobiera aktywne sprite'y 5 bibliotek + override, status i ponawianie. Historyczne narzędzia/mapy online i cache na żądanie, nie w core. Test Node crop/depth/cache oraz Chromium z rzeczywistym SW, pobranie pełnego pakietu, odłączenie sieci, reload, ruch, nowe wnętrze, zapis. Mapy/schema10 bez zmian. ASSET-MANAGER-002 CI/Pages success 5218e5b. Aktualne CI/Pages do potwierdzenia, fizyczny Android i realna autoryzacja tokenem otwarte. Następne GAMEPLAY-001 (kreator postaci i kampanii wg GMS/GDD).
