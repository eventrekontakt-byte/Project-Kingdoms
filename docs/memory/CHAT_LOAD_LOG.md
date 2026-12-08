# Historia obciążenia rozmów — Project Kingdoms
## Zasady
Rejestr techniczny, aktualizowany przy każdym checkpointcie i przy zmianie czatu. Nie jest telemetrią ChatGPT ani pomiarem limitu tokenów. Nie ma dostępnego licznika wykorzystanego/pozostałego kontekstu, limitu długości rozmowy ani progu awarii aplikacji. Awaria aplikacji może mieć przyczyny inne niż długość rozmowy.
Mierzalne wskaźniki zastępcze: liczba zakończonych partii produkcyjnych w czacie (z repozytorium), liczba kandydatów, liczba zapisanych checkpointów, ewentualne objawy (utrata ciągłości, nieudane odczyty, awaria przy otwieraniu zgłoszona przez użytkownika). Nie utożsamiać ich z tokenami lub procentami. Ocena jakościowa Niskie/Umiarkowane/Wysokie/Krytyczne/niepewne; kolejny etap bezpieczny/tylko mały checkpoint/zalecany nowy czat. Przy problemie zapisać ostatni potwierdzony checkpoint, o ile dostępny. Nie próbować celowo wywoływać awarii.
 
| Data | Czat | Zakończone partie II-B w rozmowie | Kandydaci łącznie | Obciążenie (szacunek) | Stan / rekomendacja |
|---|---|---:|---:|---|---|
| 2026-11-25 | (3) | nieustalone | — | nieustalone | Użytkownik zgłosił awarię przy otwieraniu; przyczyna i granica pojemności niezweryfikowane. |
| 2026-11-25 | (4), II-B7 | 7 | 56 | wysokie, rosnące | Zapis produkcyjny działa; brak ustalonego progu awarii. Zalecany nowy czat przed obszerną integracją. |

**Wniosek obserwacyjny:** w czacie (4) potwierdzono możliwość wykonania co najmniej siedmiu kolejnych partii II-B, nie oznacza to gwarantowanego zapasu ani limitu rozmowy. Następne wpisy zachować w tej tabeli; aktualizować po każdym checkpointcie i odnotowywać zgłoszone objawy bez spekulowania o przyczynie.

### Kolejna obserwacja — 2026-11-25, czat (4), II-B8a
7 zakończonych partii II-B i 1 techniczny checkpoint II-B8a; 56 kandydatów. Obciążenie wysokie, rosnące; dostępna pojemność nieustalona. Pierwsza zbiorcza operacja przekroczyła limit wywołań narzędzi w jednym skrypcie (nie oznacza to przekroczenia limitu czatu); wykonana w mniejszych partiach. Brak nowego zgłoszenia awarii. Zalecana zmiana rozmowy przed kolejną obszerną operacją. Rejestr nie jest licznikiem tokenów.

### Kolejna obserwacja — 2026-11-25, czat (4), II-B8b
8 zakończonych partii II-B (II-B8 podzielony na 2 checkpointy), 56 unikatowych kandydatów. W tej partii 16 modeli zastąpiono nowszymi, nie dodawano ID. Obciążenie szacunkowe wysokie, rosnące; pojemność pozostała nieustalona. Zapis i kompilacje V8 zadziałały; brak nowego zgłoszenia awarii aplikacji. Zalecany nowy czat przed kolejnym dużym etapem. Brak pomiaru limitu czatu.

### Kolejna obserwacja — 2026-11-25, czat (4), II-B9
9 zakończonych partii II-B (II-B8 dwa checkpointy), 74 unikatowe kandydaty. W tej partii 28 zmienionych modeli, 18 nowych ID. Obciążenie orientacyjnie wysokie, rosnące; pozostała pojemność nieustalona. Zapis i testy V8 zadziałały. Brak nowego zgłoszenia awarii; zalecany nowy czat przed dużym etapem monumentalnym. Nie ma rzeczywistego pomiaru pojemności.

### Kolejna obserwacja — 2026-11-25, czat (4), II-B10a
9 zakończonych partii II-B i techniczny checkpoint II-B10a (II-B8 miała dwa checkpointy). 75 unikatowych kandydatów. Obciążenie szacunkowo wysokie, rosnące; pozostała pojemność nieustalona. Testy V8 i zapis zadziałały. Brak nowego zgłoszenia awarii. Zalecana zmiana czatu przed kolejnym dużym etapem. Nie jest to pomiar pojemności.

### Kolejna obserwacja — 2026-11-25, czat (4), II-B10b
10 zakończonych partii II-B (B8 i B10 po dwa checkpointy), 79 unikatowych kandydatów. Obciążenie szacunkowe wysokie, rosnące, pozostała pojemność nieustalona. Testy V8 i zapis zadziałały. Brak nowego zgłoszenia awarii. Rekomendacja: zmiana czatu przed B11, szczególnie przed integracją. Nie jest to pomiar tokenów ani progu awarii.

### Zmiana rozmowy — 2026-11-25, czat (4) → (5)
Użytkownik zgłosił przeciążenie (4) po ostatnim zapisanym II-B10b: 10 zakończonych partii II-B, 79 unikatowych kandydatów, B8 i B10 po dwa checkpointy. Nie znamy przyczyny, progu ani dokładnego momentu awarii. Czat (5) odzyskał stan z HEAD 20293c8.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B11a
1 zapisany checkpoint produkcyjny (B11 WIP), 79 unikatowych kandydatów; 4 zaktualizowane modele. Obciążenie orientacyjne umiarkowane (odczyty katalogu, pamięci i kodu, jedna partia produkcyjna); brak licznika kontekstu. Próba git ls-remote nieudana z powodu DNS w kontenerze, pierwsza walidacja V8 przerwana przez składnię export async, obie przeszkody obejściowe; ponowna walidacja i zapis GitHub udane. Kontynuacja mniejszymi partiami; checkpoint aktualny.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B11b
2 zapisane checkpointy produkcyjne (B11 WIP), 79 unikatowych kandydatów, 15 zaktualizowanych modeli w tym czacie. II-B11b: 11 modeli, 84 obroty V8, zapis nakładki i raportu udany; bez zgłoszonej awarii aplikacji. Obciążenie orientacyjne umiarkowane, rosnące; brak pomiaru kontekstu i progu awarii. Kontynuować małymi partiami; checkpoint aktualny.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B11c
3 zapisane checkpointy produkcyjne (B11 WIP), 79 unikatowych kandydatów, 22 zaktualizowane modele w tym czacie. II-B11c: 7 modeli, 48 obrotów V8, zapis nakładki i raportu udany; bez zgłoszonej awarii aplikacji. Obciążenie orientacyjne umiarkowane, rosnące; brak pomiaru kontekstu i progu awarii. Kontynuować małymi partiami; checkpoint aktualny.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B11 FINAL
4 zapisane checkpointy (3 partie wyposażenia + pełny przegląd), 79 unikatowych kandydatów, 163 modele zbadane w 916 obrotach kondygnacji. W tym czacie 22 modele zaktualizowano przed audytem. Użytkownik wskazał powielenie prac; skorygowano harmonogram. Pierwsza próba audytu przerwana przez brak structuredClone w V8, ponowna zakończona powodzeniem. Raport i pamięć zapisane; brak zgłoszenia awarii. Obciążenie orientacyjne wysokie z uwagi na odczyty licznych nakładek, kodu i pełnego raportu; bez telemetrii kontekstu. Zalecany nowy czat przed obszernym II-B12.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B12a
5 zapisanych checkpointów (3 partie B11, pełny przegląd, B12a). 93 unikatowe ID nakładkowe; 28 modeli skontrolowanych i 25 zmienionych w B12a. Pierwsza próba przerwana przez brak notes w starszych modelach, poprawiona i wykonana ponownie. Obciążenie orientacyjne wysokie; brak telemetrii i progu awarii. Zapis i testy zakończone, brak nowego zgłoszenia awarii. Zalecana zmiana czatu przed rozbudowanym B12b lub integracją.

### Kolejna obserwacja — 2026-11-25, czat (5), II-B12b–e
6 checkpointów rozmowy (B12b–e skonsolidowany). 110 unikatowych ID nakładkowych. Kilka prób dużej korekty zamków odrzucono przez walidację; zapisano wyłącznie poprawne indywidualne aneksy. Pełny audyt po B12c i korekty B12d/e zapisane. Obciążenie orientacyjne bardzo wysokie, brak telemetrii i progu awarii; przed dalszą rozbudowaną pracą zalecany nowy czat, bez ponawiania B11.

**Dopisek do checkpointu 6:** pierwszy globalny regres przerwany przez rozłączenie serwera, ponowiony odczyt w paczkach po 4 pliki zakończony powodzeniem. Obciążenie orientacyjnie bardzo wysokie; zalecany nowy czat. Regres po B12e potwierdzony: 163/163 modeli, 110 nakładkowych, 229 kondygnacji, 609 pomieszczeń, 2585 obiektów, 5164 dekoracje, 2906 stanowisk, 916 obrotów bez błędów w wykonanych kontrolach; izolacja 0, granice 0, nierozstrzygnięte sygnały przekrojów i maski ścian 0. Pozostały dokładnie 33 zgłoszenia wymiarowe w 25 modelach (138 bez takich zgłoszeń). Dane: templates/mtl/ids-regression-after-b12e.json, raport docs/MTL_AUDIT_0.3.44_PASS2B12B_E.md. Rozstrzygnąć skończoną listę korekt/indywidualnych wyjątków; nie wracać do B11. r14 bez zmian, r15 nieopublikowana.


## Checkpoint II-B12f — WIP (czat 6)
II-B12f WIP: 33 pozycji zamkniętej listy; 12 korekt w 10 modelach, 12 indywidualnych propozycji wyjątków do akceptacji, 9 nadal wymagających korekty; 60 obrotów kondygnacji sprawdzonych w V8 dla zmienionych modeli (FPS, RTS, dekoracje, kolizje, dojścia, izolacja i granice). Nie uruchamiano Node, przeglądarki, Android ani pełnego MFS. r14 bez zmian; r15 nieopublikowana. Nie powtarzać II-B11. Szczegóły w templates/mtl/pass2b12f-candidates.json. Obciążenie wysokie (duży odczyt źródeł i operacja zbiorcza); brak telemetrii; checkpoint, kontynuacja od nierozstrzygniętych pozycji.


## Checkpoint II-B12g — WIP (czat 6)
II-B12g WIP: kontrola semantyczna B12f; 11/33 korekt kandydackich, 14 indywidualnych wyjątków proponowanych do akceptacji, 8 nadal otwartych. 5 modeli zmieniono w B12g, 40 obrotów w V8; urealniono etykiety kuchni, kancelarii i jadalni, rozstrzygnięto źródło RUR_STABLE_L01 B8b. Nie uznawać strefy niespełniającej §50 za magazyn, gdy ma funkcję kuchni. Brak pełnego odbioru, r15 nieopublikowana. Obciążenie wysokie; druga partia, 5 odczytanych modeli wymagających korekty semantycznej, bez znanych objawów awarii; brak telemetrii.


## Checkpoint II-B12h–B14 — r15 review (czat 6, 2026-11-25)
Lista 33: 19 korekt, 14 uzasadnionych wyjątków proponowanych do akceptacji, 0 nierozstrzygniętych. B12h: 8 modeli, 68 obrotów V8, commit 40429f3. Rejestr: templates/mtl/pass2b12h-candidates.json, docs/MTL_AUDIT_0.3.44_PASS2B12H.md. B13: catalog-v15.json (0.15.0), 118 ID z nakładek, 163 modele/229 kondygnacji/628 pomieszczeń/2585 obiektów/5164 dekoracji/2906 stanowisk wnętrz/191 definicji mebli. Regres całej biblioteki przed korektą kotwic: 916 obrotów V8, 0 FPS/RTS/dekoracje. Pełny profil MFS początkowo wykrył 7 kotwic na wyposażeniu w 5 modelach, poprawiono je w tych samych pokojach (99fee41, r15-anchor-fixes.json); powtórna walidacja kompletnej galerii r15: 0 ERROR, 0 WARNING, 1 INFO, 230 scen, 2930 stanowisk razem z infrastrukturą; RURAL_AREAS 0. Galeria r15 na main (5bc4e43), wpis tylko w maps/review.json, r1–r14 i maps/world.json bez zmian. Raport templates/mtl/r15-mfs-final-report.json. B14 techniczny profil final pozytywny, ale nie pełna akceptacja: pominięte IDS_PROGRAM, RDS_VEHICLES, NPC_RUNTIME, MDS_MANUAL; 14 wyjątków i klasyfikacja depozytu/sztabu do akceptacji; wizualny odbiór, Node, przeglądarka/Android, Pages, offline i rzeczywista logistyka pozostają otwarte. Nie wracać do B11 ani otwierać nowej ogólnej listy wymiarowej. Przed produkcyjnym użyciem r15 rozstrzygnąć akceptację i sprawdzić wizualnie. Następnie Nowe Miasto 1, osobna mapa review, plan migracji ID i zapisów według MFS §; zachować legacy, DNS nadal wstrzymany.
Obciążenie orientacyjne wysokie: 6 zapisanych partii (B12f/g/h, katalog, kotwice, galeria), 33 rozstrzygnięcia, 163 modeli, liczne operacje, dwie przerwane próby zapisu/odczytu narzędzia; wznowienie zakończone. Brak telemetrii kontekstu. Zalecany nowy czat przed budową miasta.

## CMS 1.0 — audyt po czacie (6), 2026-11-25
Użytkownik zgłosił wyczerpanie pamięci po jednym poleceniu. Zapis czatu (6) wykazuje 6 partii i dwie przerwane próby narzędzia; przyczyna limitu niepotwierdzona. Przed migracją handover 19095 znaków, stan 13367, backlog 16022, reguły 2630. Wdrożono odczyt warstwowy i ograniczenie partii; odczyty dokumentów oraz aktualizacje wyłącznie dokumentacyjne. Obciążenie audytu orientacyjnie wysokie, brak telemetrii; zalecany nowy czat i test A/B/C z CMS_1.0.md. Nie wykonano testów gry.

- 2026-11-25 | MTL-006 decyzje r15 | Odczyt: handover/reguły, metadata HEAD i checkpointu, B12h/B9, selekcja results 14/33 z JSON (~252 kB przetworzone w narzędziu; powtórny odczyt do selekcji), właściwe sekcje MDS/FDS, checkpoint plików pamięci; pełne logi nieprzekazane do kontekstu. 16 propozycji, brak testów i zmian map. Obciążenie orientacyjne: umiarkowane; brak przerwań, początkowa ścieżka WORK_RULES 404 skorygowana; checkpoint pakietu. Nowy czat niewymagany do decyzji.

- 2026-11-25 | MTL-006 zapis decyzji | 16/16 zatwierdzeń, 0 odrzuconych, 0 nierozstrzygniętych; HEAD, handover/reguły, pakiet decyzji i wymagane pliki checkpointu; logi przetworzone w narzędziu bez przekazania pełnej treści do kontekstu. Bez nowych odczytów katalogów, testów i następnej partii. Obciążenie orientacyjne: umiarkowane, zmiana czatu niewymagana do krótkiego zapisu; checkpoint CMS. STOP użytkownika.

- 2026-11-25 | Zamknięcie zakresu r15 | Selektywnie handover/reguły, protokół, report, rejestr, manifest, buildings, 17 kondygnacji 12 modeli (część powtórnie), checkpoint; próba odczytu katalogu 2,45 MB przerwana przez niepełny JSON (bez przekazywania całości do kontekstu); git DNS i pobranie archiwum niedostępne, Node/Chromium nieuruchomione na repo. Obciążenie orientacyjne: wysokie; rekomendowany nowy czat przed CITY-001a; żadnego nowego etapu. Checkpoint CMS z jawnymi zaległościami.

- 2026-11-25 | CITY-001a.01 WIP | Odczyt: handover/reguły, HEAD i checkpoint, stan/roadmap/backlog, właściwe fragmenty GDD/MDS/MFS z plików projektu, maps/world.json (1 wpis testowy), logi przetworzone w narzędziu. Początkowe 404 ścieżek root skorygowane; indeks Files nie zwrócił źródeł, wykorzystano zamontowane dokumenty. Bez katalogu, kodu, map i runtime. Orientacyjnie umiarkowane; brak przerwań, zmiana czatu niewymagana do akceptacji. Checkpoint WIP.

- 2026-11-25 | CITY-001a.02 WIP | HEAD=b360ead, handover/reguły/karta, selektywne sekcje zamontowanych MDS/MFS/GDD (Files nie zwrócił plików), pliki pamięci do checkpointu; logi tylko końcówki. 6 zatwierdzonych parametrów, 8 kontroli dokumentacyjnych; bez katalogu i testów. Orientacyjnie umiarkowane, zmiana czatu niewymagana przed 03. Checkpoint dokumentacyjny.

- 2026-11-25 | CITY-001a.03 WIP | HEAD=f0eba34; handover/reguły/topografia, selektywny odczyt zamontowanych MDS/MFS/GDD po pustym wyniku Files; 8 zaakceptowanych decyzji, 8 obszarów, 9 propozycji; pliki checkpointu przetworzone w narzędziu. Brak odczytu katalogu, zmian gry/testów. Orientacyjnie umiarkowane; zmiana czatu niewymagana dla krótkiej akceptacji, zalecana przed dużą partią jeśli obciążenie wzrośnie.

- 2026-11-25 | CITY-001a.04 WIP | HEAD=189fedc; handover/reguły/03, selekcja MDS/MFS/GDD z zamontowanych plików po pustym Files, raport zamknięcia/review registry/buildings/manifest, 10 modeli mieszkalnych/23 kondygnacje; większa partia odczytu przerwana limitem narzędzia, mniejsze partie skuteczne. 9 akceptacji, 7 decyzji proponowanych. Logi przetworzone bez pełnej treści. Obciążenie orientacyjnie wysokie, zalecany nowy czat przed 05; checkpoint. Bez runtime i zmian gry.

- 2026-11-25 | CITY-001a.04 zamknięcie | HEAD=e177302; handover/reguły, bilans, pliki pamięci do aktualizacji; 7 akceptacji, 1 uwaga NPC tła; bez ponownego odczytu katalogu lub testów. Obciążenie orientacyjnie wysokie (bez telemetrii); checkpoint i STOP, nowy czat przed 05 zgodnie z poleceniem.

- 2026-11-25 | CITY-001 r1 | Odczyty porcjowane: mapy MFS, MTL wybrane 47 modeli, instancje 127 kondygnacji, manifest i drzewo, walidatory V8, CMS. 19 kondygnacji reprezentatywnych sprawdzonych, statyczny test dojść, RURAL_AREAS. Praca w gałęzi roboczej, checkpoint po partii. Obciążenie orientacyjnie wysokie; zgodnie D016 nie wymuszamy zmiany rozmowy; skrócić następny odczyt do handover/reguł. Bez testów Node/przeglądarki.

- 2026-11-25 | CITY-001 r2 | Odczyt handover/reguł, danych r1 i walidatorów; 96 parceli, 79 transformacji budynków, 74 obrócone pliki, 53 bez zmian; 10 wnętrz reprezentatywnych, kontrola drzew/portali/geometrii. Timeouty i GraphQL przy zapisie/aktualizacji ref; zapis porcjowany. Obciążenie wysokie, checkpoint, zmiany rozmowy nie wymuszamy. Bez testów rzeczywistego runtime.

- 2026-11-25 | CITY-001b | Integracja runtime r2 i testy GitHub Actions. Odczyt loadera, game.js, zapisów, świata, minimapy, SW, dokumentów CMS; pełny test Node i smoke Chromium 853×394 sukces. Odbiór fizycznego Androida/offline niepotwierdzony. Checkpoint po partii, bez wymuszania zmiany czatu.

- 2026-12-07 | Alpha 0.3.46 | CITY-VIS-001: renderer, dane r2, zasady CMS; partia graficzna i zoom, bez masowego audytu. Obciążenie wysokie, checkpoint w repozytorium; odbiór wizualny otwarty.

- 2026-12-07 | ASSET-001: AGS 1.0 roboczy; FTL 191 wersjonowanych referencji MTL r15, 48 SVG review (16 typów ×3), cztery kolekcje; OTL/CTL szkielety; tools/asset-viewer. Nie podpięto do silnika; nie zmieniono map, MTL, kolizji, zapisów ani wersji Alpha 0.3.46. Odbiór wizualny, test Node katalogów i integracja runtime/offline otwarte. Obciążenie kontekstu: wysokie; checkpoint repo.

- 2026-12-07 | ASSET-002: FTL 1.1.0, art r2 — 46 wersjonowanych typów ×3 = 138 SVG; poprzednie 48 plików zachowane. Cztery rzeczywiste kondygnacje Miasta 1 w Asset Viewer (dom, karczma, sklep, warsztat), wybór stylu całej sceny i mebla, zoom, porównanie legacy. Bez zmian runtime, MTL, map i zapisów. Testy katalogu i podglądu przygotowane, wyniki do weryfikacji; status review. Obciążenie: wysokie.

- 2026-12-07 | ASSET-003: ATL 1.0, 21 materiałów / 60 SVG (podłogi, ściany, drzwi open/closed/locked, schody up/down), galeria i niezależne wybory w czterech rzeczywistych wnętrzach Asset Viewer; logiczne floorTile zachowane, progi orientowane według portali. FTL 1.1 bez zmian, ASSET-002 CI i Pages b7ea0c1 success. Nowe testy rozszerzone, wynik do sprawdzenia. Bez zmian runtime, map i zapisów; review, Android/offline otwarte. Obciążenie: umiarkowane/wysokie.

- 2026-12-07 | ASSET-004: OTL 1.1, 196 definicji MTL r15, 95 z grafikami (285 SVG); wszystkie 110 dekoracji czterech kondygnacji mają odpowiedniki. Niezależny styl, wybór instancji, galeria i fallback; nie zmieniono host/slot/size, map, runtime, zapisów. ASSET-003 CI i Pages 6b66441 success. Nowe testy rozszerzone, wynik do sprawdzenia. Review/Android/offline otwarte. Obciążenie: wysokie.

- 2026-12-07 | ASSET-005: OTL 1.2 pełne pokrycie 196/196 dekoracji MTL r15, 588 SVG (303 nowe, 101 typów), 10 grup tematycznych i filtr galerii; bez zmian map, runtime, zapisów lub mechaniki przedmiotów. ASSET-004 Actions i Pages e237f45 success. Rozszerzone testy do weryfikacji. FTL 138 + ATL 60 + OTL 588 = 786 aktualnych SVG. Review/Android/offline otwarte; następne CTL sylwetki siedmiu ras, zgodnie z GMS/MDS. Obciążenie: wysokie.

- 2026-12-07 | ASSET-006: CTL 1.1, 7 ras × 3 sylwetki × 4 kierunki = 84 SVG idle; obrysy MDS 1×1/2×2, robocze proporcje, neutralny ubiór; galeria, wspólna skala i zmiana kierunku/budowy. FTL 138 + ATL 60 + OTL 588 + CTL 84 = 870 aktualnych SVG. ASSET-005 Pages success, brak uruchomienia runtime CI dla 58e14a2 przy ostatniej kontroli; nowe testy obejmują OTL i CTL. Bez zmian map, runtime, zapisów; review/Android/offline otwarte. Następne ASSET-007 warstwy ubioru, pancerzy, włosów i wyposażenia. Obciążenie: wysokie.

- 2026-12-07 | ASSET-007: CTL 1.2 — 26 proceduralnych nakładek, 6 warstw, 5 palet, 8 presetów, 2184 dopasowania (nie pliki). Kreator w Asset Viewer, eksport PNG 32/64 px; zachowano 84 bazowe SVG, 870 aktualnych statycznych SVG ogółem. ASSET-005 i 006 CI/Pages success. Nowe testy generatora i kreatora przygotowane; wynik do weryfikacji. Bez zmian map, runtime, zapisów i mechaniki. Review/Android/offline otwarte. Następne ASSET-008 animacje i spójność warstw. Obciążenie: wysokie.

- 2026-12-08 | ASSET-008: CTL 1.3 — 7 klipów, 35 pozycji klatek, 2940 proceduralnych dopasowań sylwetki/kierunku; rig kończyn i nakładek, kreator z odtwarzaniem, krokiem, tempem i eksportem PNG/paska. 870 statycznych SVG zachowane. ASSET-007 CI i Pages success. Testy generatora i przeglądarki rozszerzone, wynik do sprawdzenia. Review, możliwe przycięcia wyposażenia, siedzenie/sen bez mebli, brak IK i mechaniki. Bez zmian map/runtime/zapisów. Następne ASSET-009 etapowa integracja z silnikiem, fallback i Android/offline. Obciążenie: wysokie.

- 2026-12-08 | ASSET-009: NTL 1.0 — 71 typów, 297 SVG, 26 typów ze stanami zbioru; sekcja #nature w istniejącym Asset Viewer, filtry i wybór wariantów. 1167 aktualnych statycznych SVG ogółem. ASSET-008 CI/Pages success. Nowe testy katalogu i przeglądarki do weryfikacji. Bez mechaniki zbierania, zmian map/runtime/zapisów. Rozmiary dodatkowe i stylistyka do review. Integracja przesunięta na ASSET-010 zgodnie z poleceniem; zbieranie później. Obciążenie: wysokie.

- 2026-12-08 | ASSET-VIEW-001: Asset Viewer 2.0 — osiem zakładek (wspólny indeks, FTL/ATL/OTL/NTL/CTL, wnętrza, kreator), 526 indeksowanych definicji w tym 26 proceduralnych nakładek CTL; 36 kart/stronę, wyszukiwanie bez polskich znaków, filtry biblioteka/kategoria/tylko grafiki, sortowanie, podgląd wariantu i otwarcie SVG/kopiowanie ID, responsywność i zachowane #nature. Wszystkie stare podglądy zachowane; bez zmian grafik, map, runtime i zapisów. ASSET-009 CI/Pages success. Nowe testy przeglądarki do sprawdzenia; odbiór wizualny/Android/offline otwarte. Obciążenie: wysokie.

- 2026-12-08 | ASSET-VIEW-001 korekta: polskie nazwy wszystkich kategorii FTL w indeksie, test przechodzi jawnie do zakładki postaci przed pomiarem grafiki. Pages 0e194eb success; testy po korekcie do sprawdzenia.

- 2026-12-08 | ASSET-010A | Alpha 0.3.47: rzeczywisty renderer wnętrz MFS korzysta z FTL/ATL/OTL, dopasowanie wersji i geometrii, profile wizualne wg typu budynku, stany drzwi i kierunek portalu, warstwy podłoga–dekoracje–meble–props–ściany; asynchroniczne ładowanie aktywnej sceny (8 równolegle, LRU 192), automatyczny fallback per zasób i po błędzie katalogu. Zmieniono SW shell, SVG cache na żądanie. Mapy, MFS, kolizje i schema 10 bez zmian. Testy Node i Chromium rozszerzone (127 kondygnacji, ścieżki, brakujący plik/katalog, karczma). ASSET-VIEW-001 dd87ce9 CI/Pages success. Do potwierdzenia aktualny CI, wizualny Android i offline. Następne ASSET-010B: NTL zewnętrzne, ASSET-010C: CTL gracz/NPC, ASSET-010D: optymalizacja/offline; mechanika zbierania osobno. Obciążenie: wysokie.

- 2026-12-08 | ASSET-010B | Alpha 0.3.48: NTL w rzeczywistym rendererze city_001 r2. 35 istniejących obiektów drzew/krzewów z dopasowaniem do dotychczasowego obrysu 1×1; deterministyczne niekolizyjne detale trawy, kwiatów, kamieni i ziół na wolnych polach grass/meadow/hill, z ochroną działek, obiektów, stanowisk i przejść. Rozmieszczenie i gatunki robocze, bez mechaniki zbierania. Cache kompozytu 16 px/kafel, ponowne użycie canvas, 8 plików równolegle, fallback. SW shell + NTL, SVG cache na żądanie. Mapy i schema 10 bez zmian. ASSET-010A CI/Pages success 51da3fb. Nowe testy Node/Chromium do potwierdzenia. Następne ASSET-010C CTL gracz/NPC, 010D optymalizacja/offline; mechanika zbierania osobno. Obciążenie: wysokie.

- 2026-12-08 | ASSET-010B-FIX | Alpha 0.3.49: poprawka zgłoszonej przez użytkownika skali drzew. 27 drzew renderowanych na wysokość 3 kafli, szerokość wg proporcji SVG, kotwica dolny środek kafla; 8 krzewów i detale 1×1 jak wcześniej. Kolizje, położenie, zapisy schema 10 i mapy bez zmian. Test regresji wszystkich 35 obiektów dla 16/32/96 px, SW shell i wersjonowane importy. ASSET-010B CI/Pages success 2397ee9; aktualne CI/Pages i odbiór wizualny Android do potwierdzenia. Następne ASSET-010C CTL; sortowanie głębi koron względem postaci do późniejszego odbioru. Obciążenie: wysokie.

- 2026-12-08 | ASSET-MANAGER-001 | Alpha 0.3.50: Asset Manager 3.0 w dotychczasowym Viewer; edycja FTL/ATL/OTL/NTL, import SVG/PNG/JPG/WebP normalizowany do PNG, warianty i domyślne stany, skala/kotwice FTL/OTL/NTL, podgląd siatki i człowieka, historia/przywracanie. Manifest asset-overrides-v1.json, niezmienne custom PNG, oryginały zachowane. Runtime oraz galerie i podglądy czytają nadpisania; CTL edycja plików zablokowana (rig), ATL skala stała. Publikacja po ręcznym podaniu w UI tokena fine-grained Contents RW, bez przechowywania, atomowy Git tree/commit/ref non-force i konflikt manifestu; realna autoryzacja użytkownika nieprzetestowana, test mock. ASSET-010B-FIX CI/Pages success 378f0d1. Nowy CI/Pages do potwierdzenia; Android/offline otwarte. Mapy/schema 10 bez zmian. Następne CTL runtime i rig-aware manager, optymalizacja. Obciążenie: wysokie.
