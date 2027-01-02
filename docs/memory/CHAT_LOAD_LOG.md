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

- 2026-12-08 | ASSET-010C | Alpha 0.3.51: CTL runtime — gracz i widoczni NPC, idle/walk wg ruchu, cztery kierunki, domyślny człowiek/podróżnik, NPC deterministyczne ludzkie sylwetki i palety/profesje wizualne, bez zmiany tożsamości/ekwipunku. Lazy cache 48 klipów, 2 równoległe zadania, kolejka 16, fallback stare grafiki i znaczniki przy zoom <10 px/kafel. Drzewa NTL wydzielone z kompozytu, sortowanie wg głębokości stóp/pnia z NPC/graczem; pozostałe wysokie obiekty nieobjęte. SW shell CTL + 12 ludzkich SVG. Mapy/schema 10 bez zmian. ASSET-MANAGER-001 CI/Pages success 9c2d176. Nowe testy Node/Chromium do potwierdzenia; fizyczny Android/offline i wygląd do odbioru. CTL rig-aware manager, pozostałe warstwy i optymalizacja następne; potem mechaniki wg zatwierdzonego planu. Obciążenie: wysokie.

- 2026-12-08 | ASSET-010C korekta CI: lokalny adapter fetcher testu obsługuje response.text() dla SVG CTL; poprzedni test kończył się fallback przez niepełną atrapę Response. Kod produkcyjny bez zmian; ponowne CI wymagane.

- 2026-12-08 | ASSET-MANAGER-002 | Alpha 0.3.52: CTL rig-aware editor w Kreatorze, warianty pochodne 26 bazowych generatorów, nazwa, własny kolor zamiast palety, skala .5–1.5, przesunięcia ±4 px na 32 px, 21 sylwetek/4 kierunki/7 klipów podglądu, edycja 8 presetów, historia/rollback, manifest CTL:rig-style, publikacja GitHub tym samym autoryzowanym API. Runtime, kreator i wspólny indeks wczytują zmiany. Dowolny import sprite'ów i edycja bazowej geometrii ciała nadal wyłączone (rig); brak zmian mechanik/map/schema 10. ASSET-010C CI/Pages success ec55032. Nowe testy Node/Chromium do potwierdzenia, fizyczny Android/offline i rzeczywista publikacja tokenem otwarte. Następne ASSET-010D: optymalizacja, warstwy i offline, następnie GAMEPLAY-001. Obciążenie: wysokie.

- 2026-12-08 | ASSET-010D | Alpha 0.3.53: crop widocznego wycinka kompozytu miasta, sortowanie głębokości infrastruktury (drzewa, krzewy, studnie, stoiska, ławki) i mebli wraz z props na gospodarzach; dachy/mury nadal statyczne w rzucie z góry. CTL cache ścisły limit, priorytet gracza, warm bez podwójnego rysowania; HUD rzadziej podczas idle, brak rysowania bohatera poza kadrem. SW core 252 adresy zamiast ~1995, instalacja partiami, wersjonowane moduły cache-first, pozostałe network-first/fallback; przycisk pakietu offline pobiera aktywne sprite'y 5 bibliotek + override, status i ponawianie. Historyczne narzędzia/mapy online i cache na żądanie, nie w core. Test Node crop/depth/cache oraz Chromium z rzeczywistym SW, pobranie pełnego pakietu, odłączenie sieci, reload, ruch, nowe wnętrze, zapis. Mapy/schema10 bez zmian. ASSET-MANAGER-002 CI/Pages success 5218e5b. Aktualne CI/Pages do potwierdzenia, fizyczny Android i realna autoryzacja tokenem otwarte. Następne GAMEPLAY-001 (kreator postaci i kampanii wg GMS/GDD). Obciążenie: wysokie.

- 2026-12-08 | UI-001 | Alpha 0.3.54: dwa interfejsy wspólnego runtime i kampanii, DEV domyślny po otwarciu, przełącznik bez reload. DEV zakładki Stan/Mapa/Testy/Zasoby/Gra, diagnostyka runtime, linki Asset Manager/Map Viewer/MTL. Gracz: pełny viewport, HUD lokacji/czasu, osobna stylistyka, menu Podróż/Ustawienia/Kampania, bez dev działek/testów/raportów/roboczego zoomu; po przełączeniu wyłączony plotMode, zoom min 100%, rezerwacje i pozycja zachowane. Desktop DEV dokowany od 1000px z myszą, mobile overlay. Nie jest to granica bezpieczeństwa, tylko UI. SW nowy shell, save schema10/mapy/mechaniki bez zmian. ASSET-010D CI/Pages success cadd669 (Chromium offline także). Nowe testy 3 viewportów, CI/Pages do potwierdzenia. Następne GAMEPLAY-001, fizyczny Android/odbiór UI nadal otwarty. Obciążenie: wysokie.

- 2026-12-08 | UI-002 | Alpha 0.3.55: poprawka zgłoszonego migotania starych wnętrz. Przyczyna: drawInteriorArtwork wywoływał legacy przy prepared=null w trakcie pobierania. Runtime nie rysuje sceny w statusie loading, neutralna nakładka z postępem, blokada ruchu/interakcji i auto-route; reveal po zakończeniu zasobów, fallback dopiero po błędach lub braku grafik. Prime katalogów po starcie, prefetch jednego wnętrza w promieniu 4 pól portalu, dzielenie in-flight i LRU192, synchroniczny cache hit przy pełnym zestawie, timeout obrazu 12s. Mapy/schema10 bez zmian. UI-001 CI/Pages success bee1574. Testy regresji opóźnionych SVG, cache revisit, rzeczywistych błędów i offline; aktualne CI/Pages do potwierdzenia. Następne GAMEPLAY-001, fizyczny Android otwarty. Obciążenie: wysokie.

- 2026-12-08 | GAMEPLAY-001A | Alpha 0.3.56: ekran startowy, Nowa kampania/Kontynuuj/Wczytaj/Ustawienia/DEV, powrót z menu obu interfejsów, stop zegara/NPC i wejścia podczas menu. Rejestr lokalny kingdoms-campaigns-v1 (roboczo localStorage, 20 nazwanych slotów), snapshot schema10, ręczny zapis, autozapis co 300s aktywnej gry, zapis przed powrotem do menu, import kopii legacy bez nadpisania oryginału, oddzielny kingdoms-dev-sandbox-v1. Brak pełnego IndexedDB, historii standardowej, Ironman, eksport/import i wieloetapowego kreatora (kolejne partie). Start testowy Miasto 1, domyślna postać, bez zmian GMS/MFS/map. GMS M02/M28/M29, GDD 44–47, MFS 26–29 odczytane. UI-002 CI/Pages success 507468b. Nowe testy rejestru i Chromium, aktualne CI/Pages do potwierdzenia. Następne GAMEPLAY-001B: rasa i wygląd; Android otwarty. Obciążenie: wysokie.

2026-12-08 | GAMEPLAY-001B | odczyt handover, reguł, wybranych modułów UI/runtime/CTL i M02; obciążenie umiarkowane–wysokie, checkpoint kodu i testów; CI do potwierdzenia.

2026-12-09 | GAMEPLAY-001C | GMS M02/M03 i GDD 5–7, handover/reguły, wybrane moduły kreatora, zapisu, SW i testów; obciążenie umiarkowane–wysokie; checkpoint zapisany z testami do CI.

2026-12-09 | GAMEPLAY-001C-R2 | GMS M02/M03 odczyt, moduły kreatora i zapisów, CI poprzedniej wersji success, kontekst umiarkowane–wysokie, checkpoint kodu.

2026-12-09 | UI-003 / 001C-R3 | HEAD/CI, kod UI, runtime, zapis, SW, testy; kontekst wysoki; checkpoint kodu.

2026-12-09 | PROLOGUE-001A | HEAD/CI, WORK_RULES, handover, runtime/UI/save/SW/testy, Lore Bible rozdz. 22–25 z kontekstu; obciążenie wysokie; checkpoint kodu.

2026-12-09 | MAP-START-001 R1 | MDS/MFS, prolog, HEAD/CI, projekt i kontrola V8, kontekst wysoki; checkpoint review.

2026-12-09 | MAP-START-001 R2 | MDS/MFS, R1, kod MFS, renderer, SW, testy; walidacja V8; wysoki kontekst, checkpoint DEV.

2026-12-09 | MAP-START-001 R3A | HEAD/CI, katalogi, overrides, renderer, SW, testy; kontekst wysoki; checkpoint kodu.

2026-12-09 | R3A-FIX3 | HEAD/CI, launcher, runtime, DEV, SW, testy; kontekst wysoki; checkpoint poprawki.

2026-12-09 | MAP-START-001 R3B | HEAD/CI, katalogi OTL/NTL/CTL, render i testy, kontekst wysoki; checkpoint kodu.

2026-12-09 | MAP-START-001 R3C | HEAD/CI, ATL, renderer, cache, testy; kontekst wysoki; checkpoint kodu.

2026-12-09 | R3D | HEAD/CI, staging, CTL, renderer, DEV camera, testy; kontekst wysoki; checkpoint kodu.

2026-12-09 | R3D-PERF | HEAD/CI, renderer, cache, camera, Node/Chromium regression; kontekst wysoki; checkpoint kodu.

2026-12-09 | R3E | HEAD/CI, katalogi, plan dekoracji, renderer, LOD fix, testy; kontekst wysoki; checkpoint kodu.

2026-12-09 | R3E-PERF2 | HEAD, handover/rules, CI, ukierunkowany renderer i testy; V8 reprodukcja 12→4; dokumentacja źródłowa sekcje MFS/MDS/GDD; kontekst wysoki; checkpoint WIP.

2026-12-09 | R4 | CI/Pages potwierdzone, artefakt 8 zrzutów obejrzany, GMS M02/MFS 27–29/MDS lokacje fabularne, runtime/save/menu/testy; kontekst wysoki; checkpoint WIP.

2026-12-09 | DIALOGUE-001A/R4-FIX | HEAD, CI log, GMS M07/M12/M29, istniejące NPC i interakcje, graf dialogów, testy; kontekst wysoki; checkpoint WIP.

2026-12-09 | BUGFIX-001 | HEAD/CI, runtime/camera, SW, CTL cache, UI, Chromium regresje; kontekst wysoki; checkpoint WIP.

2026-12-09 | BUGFIX-001B | HEAD, CI log, SW manifest, statyczne importy w dwóch porcjach, test offline, CMS skrócony; kontekst wysoki; checkpoint WIP.

2026-12-09 | DIALOGUE-001B | HEAD/CI, GMS M12, grafy, save schema10, testy; kontekst wysoki; checkpoint WIP.

2026-12-09 | INVENTORY-001A | HEAD/CI, GMS M07/M03, legacy loot, OTL katalog, inventory core/save/UI, testy; kontekst wysoki; checkpoint WIP.

2026-12-09 | INVENTORY-001A-UI | HEAD/CI fail log, referencja obrazu, HTML/CSS/CTL/UI, regresja legacy, testy; kontekst wysoki; checkpoint WIP.

2026-12-09 | UI-002 | HEAD/CI, referencja dialogu, CSS gry, CTL cache, testy i CMS; kontekst wysoki; checkpoint WIP.

2026-12-10 | INVENTORY-001B / INTERACTION-001A | HEAD/CI, GMS M07, MFS runtime, legacy loot, transfer/UI, testy; kontekst wysoki; checkpoint WIP.

2026-12-10 | INTERACTION-001B | HEAD/CI, GMS M03/M07, NTL, dynamiczny render, inventory, sterowanie, testy; kontekst wysoki; checkpoint WIP.

2026-12-10 | INTERACTION-001C / CTL-EQUIP | HEAD/CI fail, Android screenshot, inventory stack, CTL rig/cache, resource highlights, regresje; kontekst wysoki; checkpoint WIP.

2026-12-10 | QA-002 / M10-A | HEAD, CI log, GMS M02/03/07/10, kontrakt prologu, kod zegara/zapisu/ekwipunku, testy; kontekst wysoki; checkpoint WIP.

2026-12-10 | M10-B | HEAD/CI, GMS M07/M10/M30, wybrane MFS/loot, zegar/UI/katalog/zapis i regresje; kontekst wysoki; checkpoint WIP.

2026-12-10 | M10-C | HEAD/CI, lokalny GMS M03/M07/M08/M10, ruch/mapa/UI i regresje, kontekst wysoki; checkpoint WIP.

2026-12-10 | GAMEPLAY-001D R1 | HEAD/CI, GMS M02/M07 z pliku lokalnego (Files search niedostępne), kontrakt prologu, profil, katalog, MFS bagaż, save/UI, regresje; kontekst wysoki; checkpoint WIP.

2026-12-10 | GAMEPLAY-001E R1 | HEAD/CI, GMS M02/M03 lokalny, profil, stan i UI, aktualny bagaż, regresje. Kontekst wysoki; checkpoint WIP.

2026-12-10 | INTERACTION-001D | HEAD/CI, GMS lokalny M03/M05/M12/M13/M29, kontrakt, obiekty MFS, interakcje i regresje. Kontekst wysoki; checkpoint WIP.

2026-12-10 | QUEST-001A | HEAD/CI, GMS M13 z lokalnego źródła, obserwacje/dialogi/save/runtime, testy; kontekst wysoki; checkpoint WIP.

2026-12-10 | QUEST-001B | HEAD/CI, lokalny GMS M12/M13/M29, runtime/UI/dialogi/save, testy; kontekst wysoki, checkpoint WIP.

2026-12-10 | PARTY/COMBAT-001A | HEAD/CI, GMS M08/M10/M11 z lokalnego źródła, marker/renderer/dialog/save/runtime, regresje. Kontekst wysoki; checkpoint WIP.

2026-12-10 | COMBAT-001B | HEAD/CI, GMS M08/M10 (lokalne źródło), party-combat/runtime/UI/save, regresje. Kontekst wysoki; checkpoint WIP.

2026-12-10 | PARTY-001B | HEAD/CI/log błędu, party-combat, renderer/CTL, UI/save/testy; kontekst wysoki; checkpoint WIP.

2026-12-10 | MOVEMENT-001 | HEAD/CI, controls/runtime/renderer/collision/save/party, testy; kontekst wysoki, checkpoint WIP.

2026-12-10 | PATH-001 | HEAD/CI, pathfinding/world/MFS/controls i runtime, testy; kontekst wysoki, checkpoint WIP.

2026-12-11 | COMBAT-001C | HEAD/CI, runtime/UI/CSS, testy; pierwsza próba zatrzymana limitem CMS, skrócono stan; kontekst wysoki, checkpoint WIP.

2026-12-11 | COMBAT-001D | HEAD/CI, CTL, resolver/renderer, testy; pierwszą próbę przerwał limit CMS, skrócono stan; kontekst wysoki, checkpoint WIP.

2026-12-11 | COMBAT-001E | HEAD/CI, interakcje/dialog/loot/inventory/save/runtime, testy; pierwsza próba limit CMS, skrócono stan; kontekst wysoki, checkpoint WIP.

2026-12-11 | PARTY-001C | HEAD/CI, GMS M07/10/11, combat/inventory/vitals/UI/save, testy; korekta nazwy współczynnika, kontekst wysoki, checkpoint WIP.

2026-12-11 | COMBAT-001F | HEAD/CI, GMS M07/M08 z załączonego pliku, combat/inventory/feedback/save, testy; kontekst wysoki, checkpoint WIP.

2026-12-11 | COMBAT-001G R1 | HEAD/CI, GMS M07/M08 odczyt lokalny po pustym Files, combat/catalog/world-items/CTL/UI/save, testy; limit wywołań pierwszej próby, korekta kotwicy UI, limit CMS, podział drzew; kontekst wysoki, checkpoint WIP.

2026-12-11 | POLISH-001 | HEAD/CI, runtime, catalog/inventory graph, UI/CSS, ruch/camera, testy; 3 drzewa + checkpoint, limit CMS skorygowany, kontekst wysoki, WIP.

2026-12-11 | POLISH-001 R2 | HEAD/CI, party-combat, import/cache, regresje, CMS; kontekst umiarkowany, checkpoint WIP.

2026-12-11 | POLISH-001 R3 | logi CI, runtime/menu/save/cache i testy browser, CMS; kontekst umiarkowany, WIP.

2026-12-11 | POLISH-001 R4 | HEAD/handover/rules, joystick/runtime, test browser/cache, CMS; kontekst umiarkowany, WIP.

2026-12-11 | POLISH-001 R5 | Actions log, runtime keyboard, regression target body/Window, HUD/cache/CMS; kontekst umiarkowany, WIP.

2026-12-12 | PARTY-002A | HEAD/CI, GMS M10/M11, vitals/party/clock/rest/HUD/cache/testy, CMS; kontekst umiarkowany, WIP.

2026-12-12 | PARTY-002B | HEAD/CI, GMS M10/M11, inventory/vitals/party/HUD/cache/testy, CMS; kontekst umiarkowany, WIP.

2026-12-12 | PARTY-002C | HEAD/CI, GMS M10/M11, party movement/tactics/UI/cache, Node i browser regresje, CMS; kontekst umiarkowany, WIP.

2026-12-13 | PARTY-002D | HEAD/CI, GMS M05/M11, role/tactics/UI/cache, Node i browser regresje, CMS; kontekst umiarkowany, WIP.

2026-12-13 | COMBAT-002A R1 | HEAD/CI, GMS M08/M10, vitals/combat/HUD/save/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002A R2 | HEAD/CI, GMS M08 lokalny, vitals/combat/HUD/save/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002A R3 | HEAD/CI, GMS M08, vitals/combat/HUD/save/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002B R1 | HEAD/CI log, M08, test expiry, weapon profiles/reach/LOS/HUD/inventory/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002B R2 | HEAD/CI log, overlap, M07/CTL/weapon/DEV/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002B R3 | HEAD/CI, GMS M08, M07/CTL/weapon/DEV/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-13 | COMBAT-002B R4 | HEAD/CI, GMS M08, M07/CTL/weapon/DEV/cache, regresje, CMS; kontekst wysoki, WIP.

2026-12-14 | COMBAT-002B R5 | HEAD/CI, GMS M08, ranged/gear/CTL/icons/offline, QA range & statuses, regresje, CMS; kontekst wysoki, WIP.

2026-12-14 | COMBAT-002C R1 | HEAD/CI, GMS M04/M05/M08, practice/gear/NPC/UI/save/cache/regresje, CMS; kontekst wysoki, WIP.

2026-12-14 | COMBAT-002D R1 | HEAD/CI, GMS M08, roster/target/defense/DEV/render/loot/save/cache, regresje; statyczna kontrola ograniczona przez składnię ESM, CI pending, kontekst wysoki.

2026-12-14 | COMBAT-002D R1 QA | log CI, poprawka roli, cache, checkpoint; wysoki.

2026-12-14 | COMBAT-002D R2 | HEAD/CI, party-combat, parallel intents, HUD/save/cache, testy dodane, V8 składnia modułów po usunięciu importów, kontekst wysoki.

2026-12-14 | COMBAT-002E R1 | HEAD/CI, GMS M08 lokalny, AI target/position/reach/retreat, regresje, statyczna składnia V8, CMS; wysoki.

2026-12-14 | COMBAT-002E R2 | HEAD/CI, GMS M08 lokalny, AI ranged/LOS/defense/DEV/save/cache, regresje, statyczna składnia V8; wysoki.

2026-12-14 | COMBAT-002E R3 | HEAD/CI, GMS M08/M15, odczyt AI i regresji, koordynacja, DEV, cache i CMS; bez fizycznego Androida; obciążenie wysokie.

2026-12-14 | COMBAT-002E R4 | HEAD/CI, GMS M15 lokalnie, stan kapitulacji, HUD, save, cache, regresje i CMS. Kontekst wysoki.

2026-12-14 | COMBAT-002E R5 | HEAD/CI, GMS M08/M16/M21 z pliku lokalnego (wyszukiwanie Files bez trafień), profile, DEV, save, cache, regresje, CMS. Kontekst wysoki.

2026-12-14 | COMBAT-002F R1 | HEAD/CI, GMS M07/M08/M16/jeńcy, odczyt lokalny po braku wyników Files, panel, rozbrojenie/drop, uwolnienie, zapis, regresje, CMS; wysoki.

2026-12-14 | COMBAT-002F R2 | HEAD/CI, GMS lokalny (Files bez trafień), custody, follow/hold, nadzór, neutralne zerwanie, HUD/cache/save, regresje, CMS; wysoki.

2026-12-14 | CIN-INTRO-001 / PROLOGUE-002 R1 | HEAD/CI, silnik narracji, teksty zatwierdzone, SVG, cache, testy i CMS; obciążenie wysokie.

2026-12-14 | COMBAT-002F R3 | HEAD/CI, GMS M12 lokalny po braku wyników Files, dialogi i journal, testy, cache, CMS; wysoki.

2026-12-14 | CIN-INTRO-001 R2 | HEAD, 6 zatwierdzonych obrazów, optymalizacja WebP, transfer ze zgodnością SHA, cache, testy, CMS; wysoki.

2026-12-14 | AUDIO-001 R1: odczyt HEAD, handover/rules, menu/narracja/SW/testy, stan i backlog; monitor umiarkowany, bloker binarny; checkpoint WIP.

2026-12-14 | AUDIO-001 R1 QA: odczyt HEAD, katalog audio, CI/Pages, porównanie Git blob lokalnie; dodano regresje hash/Chromium, monitor umiarkowany, odbiór Android otwarty.

2026-12-14 | ANIMALS-001 R1A | HEAD/CI, GMS lokalny po braku wyników Files, MFS runtime, katalog/fauna/art, save, regresje, cache i CMS; wysoki.

2026-12-14 | ANIMALS-001 R1B1 | HEAD/CI log inventory, GMS lokalny M05/M07/M08, party/ranged/interactions, hunt, tusza, testy, cache, CMS; wysoki.

2026-12-14 | STARTUP-001 R1: HEAD/rules/handover, boot, SW, narracja, audio, CSS i testy przeglądarkowe, checkpoint QA; monitor wysoki.

2026-12-14 | STARTUP-001 QA: potwierdzenie użytkownika, HEAD/Actions/job log, poprawka testu desktop; monitor wysoki, CI pending.

2026-12-14 | ANIMALS-001 R1B2 | HEAD/CI, fauna/CTL/Asset Manager, atlasy, klipy, renderer/cache, regresje, CMS; wysoki.

2026-12-15 | AUDIO-002 R1 QA: HEAD/rules/handover, moduły audio/start, sygnały M08 i mapy, SW, testy, zgodność 4 blobów, checkpoint; monitor wysoki.

2026-12-15 | CIN-INTRO R3 / MENU R1 | HEAD, CSS/HTML/narrative/startup, regresje 4 viewporty, cache, CMS; wysokie.

2026-12-15 | STARTUP-001 R2 | HEAD/CI/Pages, loading CSS/HTML, cache, test 3 viewportów, CMS; wysokie.

2026-12-15 | STARTUP-001 R2 QA / PROLOGUE-002 R2 preprodukcja | HEAD/rules/handover, Actions job/log, Pages, narracja/kontrakt/testy/cache, CMS; monitor umiarkowany, odbiór Android i transfer nowych grafik otwarte. Bez zmiany runtime.

2026-12-15 | PROLOGUE-002 R2 | 6/6 transfer WebP w porcjach, zgodność SHA; atomowy tree, cache, testy, CMS. Monitor wysoki; bez wymuszenia zmiany czatu. CI/Pages/Android otwarte.

2026-12-15 | ENVIRONMENT-001 R1 + QA | CI log 0.3.139, GMS M15/M28, MDS 10, selektywne odczyty runtime/minimapy/save/cache, 15 plików kandydat; monitor wysoki. CI/Pages/Android otwarte; checkpoint przed R2.

2026-12-15 | PROLOGUE HOTFIX | odczyt 0.3.140 CI, moduły narrative/startup, cache/testy; monitor wysoki, checkpoint. ENVIRONMENT R2 wstrzymany do QA.

2026-12-15 | ENVIRONMENT R2A | odczyt renderera, LOS, aktorów, zapisu; 13 plików kandydat; monitor wysoki. CI/Pages/Android otwarte. Checkpoint przed R2B.

2026-12-15 | PERF R1 | odczyt renderera, LRU, mgły, animacji i testów; 15 plików kandydat. Monitor wysoki; checkpoint przed pomiarami.

2026-12-15 | STORY-001 preprodukcja | odczyt kanonu, GMS, POI, quest i dialog; monitor wysoki. Checkpoint dokumentacyjny; runtime 0.3.143.

2026-12-15 | STORY-001A | odczyt handover, PROLOGUE-001, Lore Bible 23–25, silnika dialogów i questu; monitor wysoki. Decyzja B i projekt sceny; checkpoint dokumentacyjny, runtime bez zmian.

2026-12-15 | STORY-001A R1 | odczyt CTL/narrative/menu/runtime/save/testów, 24 pliki kandydat; monitor wysoki. CI/Pages i odbiór fizyczny Android otwarte. Checkpoint przed R2.

2026-12-15 | STORY-001A R2 | odczyt CI, Lore Bible 23–25, silnika dialogów, Lifepath, testów; monitor wysoki, checkpoint. CI/Pages/Android otwarte.

2026-12-15 | STORY R2 HOTFIX | odczyt CSS, renderera dialogu, CI i testów; monitor wysoki. 10 plików kandydat; CI/Pages/Android otwarte.

2026-12-15 | STORY R3 | odczyt dialogu, pamięci, save, party i testów; monitor wysoki. 18 plików kandydat; CI/Pages/Android otwarte.

2026-12-15 | STORY-001B R1 | odczyt CMS, CI, GMS M12–14, quest/dialogue/journal/save/map/combat; kandydat 22 pliki, walidacja katalogu w V8, testy Node/Chromium/offline przygotowane; monitor wysoki. CI/Pages/Android otwarte.

2026-12-15 | R2 WIP: odczyt plików walki, questów, integracji i cache; kontekst umiarkowany; QA otwarte.

2026-12-15 | R2 QA: odczyt jednego błędu CI i kontraktu testu mapy; kontekst umiarkowany, R3 wstrzymane do weryfikacji.

2026-12-15 | R3 WIP, odczyt kodu eskorty, interakcji, zapisu i testu mapy; kontekst wysoki; QA otwarte.

2026-12-15 | R3 QA: CI failure inspected, corrected cage approach fixture; context high, no runtime changes, further escort QA pending.

2026-12-15 | R3 WIP: ustępowanie, ścieżki, testy; kontekst wysoki; pełna trasa i QA otwarte.

2026-12-15 | R4A WIP: predykaty, dialog, integracja i testy, kontekst wysoki; bez transferu.

2026-12-15 | BRZEZINA P0 projekt, odczyt standardów MDS/GMS/MFS i CI; kontekst wysoki; bez zmian runtime.

2026-12-15 | P1 r1: geometria i statyczne sprawdzenie, kontekst wysoki; użytkownik pozostaje w czacie.

2026-12-15 | P1 r2 przebudowa organiczna; kontekst wysoki; pozostajemy w czacie. QA otwarte.

2026-12-15 | BRZEZINA P2 r3 WIP: organiczny układ r2 zachowany, 33 brył budynków na 24 parcelach, plan 39 kondygnacji MTL i portali w authoring/interior-plan.json. Brak stajni na p001. Profil buildings, wnętrza jeszcze nie skopiowane, runtime/transfer otwarte. Następnie kopiować wnętrza partiami i dopiero podnieść profil.

- 2026-12-15 | AUDIO-003 R1 | odczyt handover/reguł, runtime, UI, OST, cache i CI; obciążenie umiarkowane, QA otwarte.

- 2026-12-15 | 0.3.154 | odczyt CMS, CI, quest/dialogue/HUD/minimapa; obciążenie wysokie, QA otwarte.

- 2026-12-15 | 0.3.155 | CMS, HUD, runtime, UI, CI; obciążenie wysokie, QA otwarte.

- 2026-12-15 | 0.3.156 | odczyt CMS, Actions, importów i cache/boot; obciążenie umiarkowane; upgrade QA otwarte.

- 2026-12-15 | 0.3.157 | CMS, menu, kreator, style i testy browser; obciążenie umiarkowane, QA otwarte.

- 2026-12-15 | 0.3.158 | CMS, renderer, fog, test browser; umiarkowane, QA otwarte.

- 2026-12-15 | 0.3.159 | CMS, CTL, kreator, CI; obciążenie wysokie, QA otwarte.

- 2026-12-15 | 0.3.160 | CMS, CTL rig, animacje, save, kreator; obciążenie wysokie, QA otwarte.

- 2026-12-15 | R4 | odzysk commitu, gradient CTL, save, cache; wysokie obciążenie.

2026-12-15 | BRZEZINA P2 r4 WIP: 33 budynków, orientacje {"0":12,"90":8,"180":8,"270":5}, 6 rzeczywistych obszarów upraw 1010 kafli poza parcelami budowlanymi, 6 kompleksów gospodarczych i studni. Zachowane trzy granty. Plan wnętrz/portali przeliczony, fizyczny import jeszcze otwarty. Profil buildings; pełna walidacja MFS/rural, wizualny odbiór, stajnia, runtime otwarte. HEAD 0.3.161 CI FAIL asset-catalogs (odrębna regresja).

2026-12-15 | BRZEZINA P2 r5 WIP: uprawy na p002,p010,p011,p013,p014,p015,p016,p017; sześć zagrodowych parcel wydzielonych obok pól, młyn/piekarnia/dom przeniesione na wolne parcele. 1658 kafli upraw, 14 pól, 33 budynków, 46 parcel standardowych, 3 granty bez zmian. Statyczna geometria PASS; pełny MFS, import wnętrz i runtime otwarte.

2026-12-15 | P2C r6: 39 wnętrz w dwóch partiach, manifest, osobny test, obciążenie wysokie; pozostajemy w czacie.

2026-12-15 | P2D r7: stajnia + infrastruktura; kontekst wysoki; kontynuacja w czacie. CI r7 do sprawdzenia.

2026-12-15 | ASSET-EXP-001 R1A/B: 68 definicji/276 SVG, testy i filtry, kontekst wysoki; kontynuacja w czacie. CI R1B otwarty.

2026-12-15 | ASSET-EXP-001 R1C: 36 brył/108 SVG, pierwsza próba przerwana błędem transportu, ponowienie porcjami udane; kontekst wysoki; CI otwarty.

2026-12-16 | R1C QA1: odczyt CMS, 1 test browser (51935 znaków), końcówka logu CI, 1 asercja zmieniona; bez odczytu pełnej historii do odpowiedzi. Obciążenie umiarkowane, CI w toku, pozostajemy w czacie.

2026-12-16 | BRZEZINA P2E1: odczyt logu CI, katalogów, selektywnie Map Viewer/MFS i danych r7; 6 commitów kodu/testów, 34/34 binding statyczny; obciążenie umiarkowane-wysokie, testy w toku, pozostajemy w czacie wg autora.

2026-12-16 | P2E2: log CI, selektywnie viewer, NTL i dane mapy, 5 commitów kodu/testów, obciążenie wysokie; pozostajemy w czacie wg autora. CI w toku.

2026-12-16 | P2E3: odczyt danych infrastruktury, katalogu OTL i 3 SVG, selektywnie viewer i regresje; 5 commitów kodu/testów, 64/64 dopasowanie statyczne, obciążenie wysokie, pozostajemy w czacie wg autora. CI w toku.

2026-12-16 | P2E4A/B: odczyt logu CI, selektywnie MFS/game/menu/save/SW; 8 commitów kodu/testów, final MFS i plan Node PASS; pełny CI w toku, obciążenie wysokie, pozostajemy w czacie wg autora.

2026-12-16 | P2E4C: selektywnie CI/game/portal/UI, nowy niezależny Chromium QA, HUD, bump shell, pin runner; 6 commitów kodu/CI, poprzedni pełny CI PASS, nowy retry w toku; obciążenie wysokie, kompakt handover, pozostajemy wg autora.

2026-12-16 | P2E4C QA domknięcie: odczyt logu 49755833255, Chromium PASS (24 kroki, portal, zapis/reload); 2 screenshoty, pełny CI/Pages nadal do kontroli; checkpoint zweryfikować. Obciążenie wysokie.

2026-12-16 | P2F1: selektywnie ATL, terrain/roads, prologue landscape i Brzezina renderer; 16 commitów kodu/assetów/testów, Node PASS, browser/pełny CI w toku; obciążenie wysokie, pozostajemy wg autora.

2026-12-16 | P2F2: selektywnie NTL, game loop, terrain/renderer i CI; 8 commitów kodu/testów/shell, Node PASS 1306/42, browser/pełny CI w toku; obciążenie wysokie, pozostajemy wg autora.

2026-12-16 | P2F3: selektywnie MFS r7, portale/działki, terrain/dressing/game, CI; 9 commitów kodu/testów/shell, Node PASS 34/37/144/89, pełny CI poprzedniej wersji PASS; obciążenie wysokie, pozostajemy wg autora.

2026-12-16 | D023/AGES: uzgodniony kierunek, dokumentacja koncepcji i aktualizacja CMS; odczyt checkpointu, reguł/decyzji/roadmap i statusu CI P2F3 PASS. Bez zmian runtime. Obciążenie wysokie; pozostajemy wg autora.

2026-12-16 | AGES-TEST-001: selektywnie MFS/game/menu i trzy renderery, mapa r1, 4 wnętrza z MTL, loader, seed, osobny save, CI. Node PASS, browser/pełny CI otwarte. Obciążenie wysokie; checkpoint.

2026-12-16 | AGES-TEST-001D potwierdzenie Chromium PASS, weryfikacja checkpointu. Pełny CI w toku.

2026-12-16 | AGES-002: selektywnie renderer/plan, profil, seed, testy; organiczne maski i atlas, relief, ścieżki/koleiny, cache. Node PASS, browser/full CI otwarte. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-002: Chromium podstawowy PASS, rozszerzony pixel seam PASS/portal timeout; odczyt 2 artefaktów, wizualny przegląd 3 screenshotów, synchronizacja testu i numeru wersji. Checkpoint WIP, wysokie.

2026-12-16 | AGES-002 domknięcie QA: retry i Brzezina Chromium PASS, zrzut rzeki obejrzany, pełny CI w toku; checkpoint, obciążenie wysokie.

2026-12-16 | AGES-003: selektywnie NTL, dressing/terrain/profile/runtime; nowy moduł ekologii, 3 profile zgodności, testy danych i browser, dokumentacja. Node PASS; browser/full CI otwarte. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-004: selektywnie organic/dressing/terrain/runtime, maska mostu, profil v4 i testy. Node PASS, browser/full CI otwarte. AGES-003 CI PASS. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-004: browser PASS, pełny CI w toku; checkpoint potwierdzony. Obciążenie wysokie.

2026-12-16 | AGES-005: selektywnie organic/terrain/runtime, profil v5, topography fields, testy relief/seam/traversal, dokumentacja. Node PASS, browser/full CI otwarte. AGES-004 full CI PASS. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-005: browser PASS, pełny CI w toku; checkpoint potwierdzony. Obciążenie wysokie.

2026-12-16 | AGES-006: selektywnie CMS, ATL/OTL, Asset Manager, renderer i testy; atomowe drzewo katalogu +18 SVG, moduł, integracja i testy. Node PASS 115/115, browser/pełny CI otwarte. D024. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-006: browser/Manager/Brzezina PASS; naprawa konfiguracji runnera po apt 403, retry 49773716420 w toku. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-007A: selektywnie CMS, CI, ATL/NTL, vegetation/terrain/profile/runtime; atomowe +24 definicje/72 SVG, wybór i save, testy wszystkich biomów oraz Managera. Node PASS, browser/full CI otwarte; naprawa idle overview po retry FAIL. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-007B: odczyt CMS/MDS i selektywnie MFS/game/menu, autorska mapa, rozszerzenie loadera i zapisów, 6 gatunków NTL, osobny CI. Node PASS, browser/full CI otwarte; AGES-007A QA PASS. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-007B: potwierdzone Node i Chromium obu map, regresja Brzeziny; pełny CI otwarty. Checkpoint, obciążenie wysokie.

2026-12-16 | AGES-007C: odczyt CMS/CI, audyt hydrografii i OTL, 4 definicje/12 SVG, adapter v8, testy obu map, izolacja fixture walki; Node Test 1 PASS, browser/full/Wild otwarte. Obciążenie wysokie, checkpoint.

2026-12-16 | AGES-007D: CMS/CI, selektywnie atlas/ekologia/profile/runtime, regionalne pola v9, testy danych i pikseli; syntax fix, Node Wild PASS, browser/full otwarte. AGES-007C CI PASS. Obciążenie wysokie; checkpoint.

2026-12-16 | AGES-007D: Wild Node/Chromium PASS, Test1 Node PASS, pełny CI otwarty. Checkpoint; wysokie.

2026-12-16 | AGES Brzezina A: odczyt CMS/CI, selektywnie loader/adapter/runtime i manifest; 3 pliki + CI, 007D pełny PASS. WIP; obciążenie umiarkowane, bez pełnego wczytywania historii.

2026-12-16 | Brzezina A: pierwszy CI FAIL (legacy relief=null), korekta testu z autorską warstwą wysokości, ponowny CI oczekuje. WIP; obciążenie umiarkowane.

2026-12-16 | Brzezina A: CI 49793726312 PASS, adapter+test zakończone; przełączenie runtime nadal otwarte. Checkpoint; umiarkowane.

2026-12-16 | Brzezina B: 5 plików runtime/menu/cache/QA, matrix Chromium, map PASS, browser/full oczekują. Obciążenie umiarkowane; WIP.

2026-12-16 | Przesmyk: audyt prologue renderer/fog i AGES; adapter, integracja, 8 plików, QA; Brzezina B PASS. WIP, obciążenie wysokie.

2026-12-16 | Przesmyk B QA: odzyskano handover i reguły, zweryfikowano pięć workflow HEAD i logi Node/Chromium/full, rozszerzono test mostu; WIP do CI/odbioru, obciążenie umiarkowane.

2026-12-16 | BRZEZINA R1A: audyt GMS M05/M07/MFS stanowisk i istniejącego kodu; 9 plików w 2 commitach, pierwsza próba atomowa przekroczyła limit wywołań narzędzia bez zmiany main; Node 221/13/27 PASS, Chromium w toku. WIP; obciążenie wysokie.

2026-12-16 | R1A Chromium matrix 49806620990 PASS po kontroli logów obu rendererów (tymianek 28,59, save/reload i switch); końcowy checkpoint WIP do full/Pages/Android. Obciążenie wysokie.

2026-12-16 | R1B: audyt MFS/CTL/runtime, 8 plików w 3 commitach; Node 40/28/3 PASS po korekcie rejestracji, wykryto regresję fixture prologu i poprawiono brak player. Chromium/full oczekują. Obciążenie wysokie; WIP.

2026-12-16 | R1B QA: Chromium 49807915624 potwierdził taboret i ławę, CTL sit, wstawanie i bezpieczny zapis w obu rendererach. Końcowy reload FAIL: test zapisał na ławie, wrócił do 44,64 bez ponownego zapisu, oczekiwał 44,64. 8288beb dodaje zapis i asercję pozycji przed reload; ponowne CI oczekuje. Full 49807915496 oraz 3 AGES PASS. Bez zmian runtime. R1C po potwierdzeniu regresji; Pages/Android/art otwarte. Obciążenie umiarkowane.

2026-12-16 | Alpha 0.3.181 — BRZEZINA-INTERACTION R1C WIP: R1B final 49812647234 Chromium AGES/legacy PASS, full 49812647287 PASS. R1C 4fd9b99/c4adad0: 221 węzłów/13 typów, odrost przez readyAt w objects (minuta zegara kampanii M28), bez ticków zasobów/offline; balans roboczy grzyby 24h/zioła 48h/owoce 72h. Stare taken bez czasu: pojedynczy cooldown od pierwszego load; bez zmiany schema10. M05: zielarstwo/zbieractwo +1 XP za skuteczny zbiór, próg 20+5U, cap100, karta postaci, reset między kampaniami; bez bonusu ilości i sezonowości. Node 49817149621 i 49817302727 PASS (13 typów, granica, pause, powtórzenie, legacy, próg XP, seating 40/28 i gather 221/13/27). Chromium 49817302715 (fixture zegara DEV + realny ponowny zbiór/karta), full 49817302641 w toku. Cache 03181-v2. Pages/Android/offline/odbiór art otwarte. R4B odłożone; po QA R2. Kontekst: wysokie; odczyt M05/M28 z pliku lokalnego, 2 commity runtime, CI Node zweryfikowane.

2026-12-16 | Alpha 0.3.182 — BRZEZINA-INTERACTION R2A WIP: R1C 49817302715/49817302641 i 4 pozostałe CI PASS. R2A 8097059/404b073: audyt 97 storage/31 bed, MFS station/approach + jawne prawa, ownerId=null nie daje dostępu. Pilot karczma pokój gościnny r1 (b001.f1.o1/o14), 2 monety/8h snu, prawo depozytu 24h od zapłaty, zwrot po wygaśnięciu, monety w receipts, brak resetu loot, brak przydzielania cudzej własności. M07/M11/M20/M28; ceny robocze, inne pokoje bez automatycznych praw, NPC occupancy odłożone, sleep bez animacji i bez regeneracji pobliskich towarzyszy (restNearby:false). Node 49821817666 PASS (97/31, opłata, brak środków/pauza, sen, trwałość i zwrot, odmowa prywatnych). Rozszerzony Chromium 49822108638 (fixture DEV, realny UI), Node 49822108217/full 49822108269 w toku. Rocky Pass 49821817815 FAIL wyłącznie instalacja Playwright: Microsoft apt 403; nowy run 49822108312. Cache 03182-v2. R4B odłożone; po QA R2B studnie/napoje, potem ogień/pozostałe. Kontekst wysokie; audyt GMS §M07/M11/M20/M28 z pliku lokalnego, MFS runtime i przykładowe wnętrza; 2 commity runtime.

2026-12-16 | Alpha 0.3.183 — BRZEZINA-INTERACTION R2B WIP: R2A 404b073 wszystkie 6 CI PASS (Chromium 49822108638, full 49822108269). R2B 63bdc21/4205156: publiczna studnia out062, 6 gospodarskich wymagających jawnego prawa; MFS draw_water/approach + weryfikacja pozycji, aktywnej gry, stanu postaci, typu i ownerId. Picie +25 nawodnienia, bukłak 3 porcje, wspólny panel PC/Android i istniejące M07/potrzeby; koryta nie są pitne; bez zmiany schema10, mapy ani potoku prologu. Publiczna studnia traktowana jako niewyczerpywalne źródło Alpha, bez animacji czerpania. Node 49823189904 i 49823254007 PASS (7 studni, odmowy, pełny bukłak, konsumpcja, zapis, regresje). Chromium rozszerzony 49823253823 (DEV fixture + realne przyciski/reload), full 49823253924 w toku; cache 03183-v1. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2C ogień i opał. Kontekst wysokie; audyt 7 studni i istniejących vitals/UI; 2 commity.

2026-12-16 | Alpha 0.3.184 — BRZEZINA-INTERACTION R2C WIP: R2B 4205156 Node/Chromium 49823253823/full 49823253924 PASS. R2C d337732/cc025eb: 17 palenisk (cook/light/warm/heat/fire), pilot piec karczmy b001.f0.o2 dla gościa z aktywnym noclegiem, inne prywatne bez prawa. Drewno z M07: 1 szt./120 min, dokładać do 480 min, fireUntil wg M28, wygaszenie bez zwrotu; +5 komfortu po 10 min ogrzewania, bez HP. Robocza sprzedaż drewna 2 monety/szt., początkowe 12 szt. bez auto-odnowy, fireStock/receipts w objects; brak nowych assetów, proceduralny żar, cache 03184-v1. MFS podejście/stan/ownership, nie rozpalaj kuźni jako pieca. Node 49824360508 i 49824438992 PASS (17, paliwo, dostęp, zapłata, upływ, komfort, zapis). Chromium rozszerzony 49824439144 (fixture DEV, realny zakup/ogień/żar/reload), full 49824438996 i AGES w toku. Brak animacji obsługi, pogody, NPC i produkcji opału, Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2D stoły i pozostałe. Kontekst wysokie; GMS potrzeby/komfort/opał, audyt runtime i palenisk, 2 commity.

2026-12-16 | Alpha 0.3.185 — BRZEZINA-INTERACTION R2D WIP: R2C d337732/cc025eb wszystkie CI PASS (Chromium 49824439144/full 49824438996). R2D e79078e/937c9a6/2c5ec53: 21 stołów eat MFS, 3 publiczne w karczmie b001.f0.o5/o7/o15; bar o1 order, jawny dostęp bez noclegu; pozostałe wymagają prawa. Chleb 3 monety/12 szt., ser 4/8, zgodnie z bazową wartością M07; skończony zapas foodStock, foodReceipts, bez auto-odnowy. Posiłek z własnego ekwipunku, chleb +15/ser +12 sytości, bukłak +25 nawodnienia, 5 min zegara, istniejąca konsumpcja bez darmowych przedmiotów. MFS approach i rewalidacja stanu, schema10, bez zmian map i assetów; cache 03185-v1. Node 49825875530 FAIL tylko regex komunikatu; 2c5ec53 poprawia asercję i eat station, Node 49826031525 PASS (21/3, zapłata/odmowa, konsumpcja, zapis, wyczerpanie, uprawnienia). Chromium rozszerzony 937c9a6 (realny zakup, droga, posiłek/reload) i full w toku. Jedzenie przy stanowisku na stojąco, bez animacji i NPC; siedzenie R1B zachowane. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2E drzwi i bramy. Kontekst wysokie; audyt karczmy, MFS eat/order, istniejące definicje przedmiotów i vitals. 3 commity.

2026-12-16 | Alpha 0.3.186 — R2E WIP: R2D Node 49826031525 i Chromium 49825971115 PASS; full 49826031470 w toku. R2E d9c9ba8/78f1605: 34 portale drzwi, 37 pól zewn., wspólny stan doors dla obu stron i skrzydeł, panel wyboru/otwórz/zamknij, istniejąca kolizja ruchu, ochrona zajętego progu (gracz/NPC/party/ambient), zapis schema10. Lock/unlock tylko jawny owner gracz w rekordzie; obecne portale nie mają takich praw, brak kluczy, default open zachowany. MFS Brzezina F0 nie zawiera bram ani drzwi między pokojami; luk nie uznajemy za drzwi. Pełne prawa pomieszczeń i bramy wymagają rewizji mapy, odłożone do R4/R5. Node 49826860228 PASS (34/37, obie strony, okupacja, locked, pauza, dystans, zapis). Chromium rozszerzony 49826984911 (realny b010 close, kolizja, reload, open, przejście), full 49826984820 i pozostałe CI w toku. Cache 03186-v1. Bez zmian assetów/map. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3A. Kontekst wysokie; audyt portali MFS/ruchu/interakcji i testy, 2 commity.

2026-12-16 | Alpha 0.3.187 — R3A WIP: R2E Node/Chromium 49826984911/full 49826984820 PASS. R3A df52f03/da4e6db/c7a3c71: 55/55 autorskich drzew poza parcelami i rural, dostępne publiczne podejście, dekoracje wyłączone. Wyposażony axe, 30 min M28, min 15 energii i koszt 10, 3 wood, wear 5, +1 XP Drwalstwo M05 (20+5U), stan felled/felledAt w objects; NTL tree_stump, kolizja pnia zachowana, brak odrastania do R3B/rozwoju lasu, bez nowych assetów, schema10. Parametry robocze, topór z istniejącego zestawu DEV, nie z darmowej kampanii. Node 49827952214 FAIL stara liczba 54 grafik; poprawka testu do 55 (pień), 49828083934 PASS (55 drzew, wycinka, trwałość, XP, brak powtórki, zapis). Chromium 49827952349 (fixture i realny przycisk, zmiana renderera), full 49828083672 w toku. Cache 03187-v2; Android/Pages/offline/odbiór otwarte. R4B odłożone; po QA R3B rolnictwo. Kontekst wysokie; odczyt GMS M05 z pliku lokalnego, audyt drzew/NTL/ekonomii i 3 commity.

2026-12-16 | Alpha 0.3.188 — R3B pilot QA: HEAD c58ce36, runtime 77de754, QA e341bc0/c58ce36. R3A Chromium 49827952349: rzeczywista wycinka PASS w wykonanym jobie, drugi job błąd instalacji; Node 49828083934 PASS. R3B: pole p011, marker out114, farm5, pszenica; umowa 12 monet na jeden plon, pierwsza istniejąca uprawa, kolejne siew 4 grain, pielęgnacja, wzrost 10080 min M28, zbiór 12 grain, praca 30 min, koszt 5 energii, M05 farming, trwały stan i grafiki wzrostu. Pozostałe pola bez prawa zbioru. Parametry robocze, bez transferu własności. Chromium 49831651628 PASS, full 49831797361 PASS, Node 49831797366 PASS po korekcie asercji. Android/Pages/offline/odbiór otwarte. R4B odłożone; następny R3C audyt rybołówstwa. Kontekst wysokie; odzysk nowszych commitów, kontrola CI i synchronizacja CMS.

2026-12-16 | Alpha 0.3.189 — R3C QA WIP: runtime 54b4734, QA 1aab4a3/042de29. Rzeka: 220 dostępnych publicznych pól brzegu, 6 odcinków po 3 ryby, indywidualna odnowa po 1440 min M28, 30 min/połów, 1 grain, wędka wear 2, koszt energii 5, +1 XP fishing M05. Wędka 8 monet/2 szt., ziarno 3/12 w karczmie; surowa river-fish (istniejąca grafika OTL, bez konsumpcji przed obróbką). Trwałe renewAt, schema10; bez zmian map i nowych grafik. Parametry robocze, bez animacji/gatunków/pogody. Katalog 67→69, poprawka testu oraz zgodność wersji writerów umiejętności rolnictwa/drwalstwa/rybołówstwa. Node 49852703307 PASS (220/6, odnowa, brak przynęty/narzędzia, wspólny zasób, zapis, XP). Chromium 49852573653 (rzeczywisty zakup/połów/reload) i full 49852698591 w toku. Wcześniejszy 54b4734 5 CI PASS, full FAIL tylko licznik katalogu. Cache 03189-v2. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3D rzemiosło. Kontekst wysokie; naprawa regresji katalogu i rejestru stanowisk, dedykowane testy połowu, synchronizacja CMS.

2026-12-16 | Alpha 0.3.190 — R3D QA: runtime e876041, browser QA a3cf8f9. R3C Chromium 49852573653/full 49852573932/Node 49852703307 PASS. R3D: 3 receptury pilotażowe M17: b004.f0.o1 saw 2 wood→plank/30 min/1 moneta, b002.f0.o3 quern grain→flour/20 min/1 moneta, piec karczmy river-fish→cooked-fish/15 min z aktywnym ogniem i prawem dostępu. Fizyczne surowce, opłaty, energia, jakość, XP carpentry/milling/cooking, zapis schema10. Parametry robocze, bez animacji i pełnego katalogu receptur. Runtime wszystkie 7 CI PASS: Node 49856893459, Chromium 49856893355 (dotychczasowe scenariusze), full 49856893677. Dedykowane przyciski trzech receptur i reload dodane a3cf8f9, CI oczekuje. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3E górnictwo. Kontekst wysokie; odzysk runtime, kontrola siedmiu CI, rozszerzenie QA przeglądarki.

2026-12-16 | Alpha 0.3.190 — R3D QA: runtime e876041, dedykowane Chromium 49864656879, Node 49864656778 i full 49864656867 PASS. R3E audyt e850a71: sprawdzono 23 regiony, 46 parcel, 34 budynki, 119 obiektów zewn., 40 wnętrz/392 obiekty i portale. Brak autorskich złóż i stanowisk wydobycia; typ stone to plac, kuźnia ore_crate = storage, kilof/ruda dekoracyjne, grafiki NTL nie są zasobami. Katalog M07 bez kilofa/rudy; górnictwo odłożone do mapy z autorskim złożem, prawa i skończona ilość. Test regresyjny Node 49870944634 PASS, full 49870944655 w toku; bez zmian runtime/map/save/cache. R4A następny (NPC/zajętość), R4B STORY po odbiorze. Pages/Android/offline/odbiór otwarte. Kontekst umiarkowane: odczyt 40 wnętrz w narzędziu, audyt licznikami, kontrola CI, kompaktowanie stanu/backlogu bez utraty historii Git.

2026-12-16 | Alpha 0.3.191 — DNS-CITY R1 6e5d743 (D026): modernizacja NPC Miasta 1 r2 przed R4A Brzeziny. 24 trwałe ID/nazwy przechodniów (L0), publiczne N3/N4 z ambientSpawn/Z0, N0 i strefy zakazane/parcele/obiekty/portale/bramy wykluczone. Indeks MFS na bundle, 16×16 ±2 sektory, BFS do 240 kafli/10 kroków, 2 plany/8 kroków na tick, kolizje wzajemne i gracz, kliknięcie obserwuje imię/cel. Opcjonalny cityBackgroundState v1 w schema10, naprawa pozycji, stare save/DEV izolowane, bez zmian map i legacy DNS, cache 03191-v1. Rzeczywisty lokalny Node na 137 plikach mapy PASS: 5791 pól, 24 NPC, 437 kroków, 12 aktorów/celów, struktura snapshot i naprawa; lokalnie bez integracji storage i Chromium. Node+Chromium 49892357399 PASS; full 49892357421 i pozostałe CI w toku. R3E pełny CI 49870944655 PASS. Następny DNS-CITY R2 wygląd/profile CTL, następnie potrzeby, plan dnia, stanowiska. R4A Brzeziny odłożone, STORY R4B po odbiorze. Android/Pages/offline/odbiór otwarte. Kontekst wysokie; 137 plików mapy pobranych w narzędziu, lokalne testy Node, 11 plików runtime/QA/docs; bez odczytu pełnych logów w modelu.

2026-12-18 | Alpha 0.3.192 — DNS-CITY R2 105bd6f (D026): 24 stabilne profile CTL v1 (3 sylwetki, 4 palety, 4 fryzury, 8 zarostów, 6 odcieni skóry, ubiory/nakrycia/dodatki), spójne sprite/portret po kliknięciu, uproszczona grafika zastępcza. Profil wizualny nie tworzy rasy, wieku, profesji ani wyposażenia mechanicznego. Opcjonalne appearanceId w cityBackgroundState v1/schema10, starsze/błędne ID odtwarzane kanonicznie, bez zmiany ruchu/map/legacy; cache 03192-v1. Node lokalnie PASS: 24 różne sprite SVG, 192 klatki CTL, cache limit 48 przy zastępczym loaderze, składnia. R1 wszystkie 6 CI PASS. R2 dedykowany 50298961396: Node PASS; Chromium PASS; full 50298961399 w toku, pozostałe 0/4 PASS, reszta w toku. Android/Pages/offline/odbiór fizyczny otwarte. Następny R3 potrzeby M10, później plan dnia i stanowiska. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze. Kontekst wysokie po kompakcji; 13 plików runtime/QA/docs; lokalny Node, GitHub CI, brak pełnych logów w kontekście. Zalecany świeży chat przed R3.

2026-12-18 | Alpha 0.3.193.1 — DNS-CITY R3 c989e53/e7fe72e (D026): 24 NPC z 7 parametrami M10, sytość/nawodnienie/wypoczęcie −3/−5/−4/h gry, aktywność normalna/niska 0,75, progi 50/25/0, priorytet i spowolnienie 1/.95/.85/.6. Jeden zegar M28, zgrubnie w mieście, jawny odpoczynek także, pauza/offline/poza miastem bez naliczenia. Panel portretu pokazuje parametry i umożliwia obok NPC podać realne jedzenie lub porcję wody przez consumeItem; stan gracza/ekwipunek poprawnie rozliczone, bez magicznych zasobów. Opcjonalne vitals w cityBackgroundState v1/schema10, legacy naprawa; cache 03193-v2. R2 komplet 6 CI PASS; R3 lokalny Node, rzeczywisty Node+Chromium 50302115021 PASS; hotfix Node lokalnie PASS, CI 50302439584 Node+Chromium PASS; full 50302439461 w toku, pozostałe 2/4 PASS, reszta w toku. Nie symuluje jeszcze chorób, śmierci, samodzielnych posiłków/snu ani planu dnia. Następny R4 M21/M28, rzeczywiste możliwości i dostęp. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze. Android/Pages/offline/odbiór fizyczny otwarte. Kontekst wysokie po kontynuacji R2, odczyt sekcji M10/M21/M28 GMS i niezbędnych modułów, lokalne 20 zależności + testy, CI bez wczytywania pełnych logów. Zalecany świeży chat przed R4.

2026-12-18 | Alpha 0.3.194 — DNS-CITY R4 31379ab (D026): 24 NPC, dynamiczne publiczne zamiary wg M10/M28/pory dnia, maks. 48 kroków do celu, 5 realnych podejść R1 (kramy infra004–006, studnia rynku infra007, ława infra008); pozostałe studnie poza publicznym grafem/parcele/Z2. Lokalny BFS 240/10, 2 plany/8 kroków/tick, jedno zgłoszenie zamiaru/podejście, ponowna ocena priorytetów. Po dotarciu 3 min wody +25, 60 min ławy +12 wypoczęcia (netto +9), 5 min przy kramie bez fikcyjnej żywności/zakupu, niepełny RRS. M28 delta, pauza/offline/poza miastem bez naliczenia. dayPlan opcjonalny schema10/v1, walidacja ID/pozycji/konfliktów, panel celu/pozostałego czasu. Cache 03194-v1. R3.1 komplet 6 CI PASS; R4 lokalny Node rzeczywistej mapy 137 plików PASS, 5 stanowisk/32 legalne kroki do studni, wykonanie, zapis, zmiana celu; CI 50304436822 Node+Chromium PASS; full 50304437101 w toku, pozostałe 1/4 PASS, reszta w toku. Nie pełny harmonogram dom/praca, brak stanów handlowych, animacji wykonywania i wspólnego RRS. Następny R5 stanowiska, prawa, zapasy, animacje. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze. Android/Pages/offline otwarte. Kontekst wysokie po R2–R4. Rzeczywista mapa 137 plików pobrana poza modelem, audyt 5 składowych/stanowisk w Node, 11 plików runtime/QA/docs; CI bez pełnych logów w kontekście. Zalecany świeży chat przed R5.

2026-12-22 | Alpha 0.4.1.4 — odzyskano HEAD 98f9dee i konkretną niedokończoną mechanikę M05. Odczyt GMS właściwych rozdziałów, pobranie modułów/release i zależności w narzędziu, testy Node progression/hero-profile/inventory/offline-shell oraz release check 47 plików. 8 atutów zgodnych z istniejącymi systemami, zapis schema10. Kontekst umiarkowane; checkpoint aktualny, kolejne szkolenia/specjalizacje w tej samej lub świeżej rozmowie zależnie od obciążenia.

2026-12-22 | Alpha 0.4.1.5 — M05 specjalizacje, sprawdzenie HEAD i poprzedniego CI, odczyt wymaganej sekcji GMS, lokalne testy Node 5 obszarów i 48 release aliases; kontrola transakcji i rzeczywistych ataków, uzupełnienie UI/offline testów. Kontekst wysokie po dwóch partiach; checkpoint aktualny, zalecany świeży chat przed szkoleniami.

- 2026-12-22 — Rozdział I / CH1-001, 1 checkpoint WIP. Obciążenie wysokie (szacunek, liczne odczyty kodu i map); bez potwierdzonej awarii. Zalecany nowy czat przed obszerną budową mapy starego młyna; odbiór tej partii możliwy.

- 2026-12-22 — CH1-002, kolejny checkpoint WIP. Obciążenie wysokie (wiele odczytów, logi CI, mapy, mechaniki); brak rozpoznanej awarii. Zalecany nowy czat przed Miastem 1 i treningiem, odbiór bieżącej partii możliwy.

- 2026-12-22 – CH1-SIDE-001: partia zamknięta kodowo; obciążenie chat wysokie (kompaktowanie kontekstu), kolejny chat od checkpointu, bez wymuszania zmiany. QA CI i Android otwarte.

- 2026-12-22 — CH1-SIDE-001 QA: CI 9/10, log M05, reprodukcja i test 5/5. Smoke realnego dialogu kampanii dodany; monitor umiarkowany, checkpoint.

- 2026-12-22 — CH1-SIDE-001: następne CI cca4508 4/4 PASS; c067411 AGES+legacy, realna nazwana kampania Wera, zapis PASS. Dodatkowe lokalne DOM double 2 ścieżki PASS. Monitor umiarkowany, checkpoint zamknięty kodowo, fizyczny Android do ręcznego odbioru.

2026-12-22 | Alpha 0.4.2.3 — INTERACTION-001: HEAD de3b243, 41 plików r7 audyt w narzędziu, 392 obiekty/743 dekoracje, selektywne odczyty, 56 aliasów i kompletna lista shell, Node i CTL test 348 klatek, browser oczekuje. Kontekst wysokie; checkpoint zapisany, świeża rozmowa zalecana przy kolejnej dużej partii.

2026-12-23 | Alpha 0.4.2.3 — końcowe CTL: 25 nowych klipów, 612 klatek w czterech kierunkach, 21 receptur z gestem pracy; Node PASS, browser/Android do potwierdzenia.

2026-12-23 | 0.4.2.6: odczyt selektywny GMS, kod ruchu/walki, test prologu 107 kB filtrowany; generacja aliasów, Node QA. Obciążenie wysokie, checkpoint po partii.

2026-12-23 | 0.4.2.7: rzeczywiste mapy miasta i system Brzeziny, fabuła i szkolenie, testy Node oraz checkpoint. Obciążenie wysokie, zalecany osobny czat po odbiorze.

2026-12-23 | 0.4.2.8 — POLISH-001. Wysokie obciążenie kontekstu: wielomodułowe poprawki, źródła z częściowego checkoutu, testy Node i checkpoint. Rekomendacja nowego czatu po odbiorze.
| 2026-12-23 | POLISH-002 | 1 | 1 | Umiarkowane | Checkpoint 0.4.2.9; testy lokalne, odbiór przeglądarki/Android otwarty. |
| 2026-12-23 | POLISH-003 | 1 | 1 | Wysokie | Checkpoint 0.4.2.10; Node PASS, browser/Android niepotwierdzone. |

| 2026-12-23 | POLISH-004 | 1 | 1 | Wysokie | Node i częściowy checkout; odbiór Chromium/Android niepotwierdzony. |


# Alpha 0.4.2.17 — POLISH-005 · 24.12.2026
Baza 0.4.2.16. POLISH-005: dialogi, standardowa walka w Brzezinie, woda, pola, HUD i minimapa; patrz docs/POLISH_0.4.2.17.md. Testy Node i aliasy; przeglądarka nieuruchomiona. Obciążenie kontekstu: wysokie.

# Alpha 0.4.2.18 — finał dostępnej fabuły · 24.12.2026
Punkt końcowy kampanii: pierwsza rozmowa z Gogosem w Koronogrodzie. Szkolenie dostępne osobno jako opcjonalna czynność. Poprawiono kierowanie znaczników do wejść, dostępność rozmowy z Gogosem, podgląd wyglądu i przejścia ilustracji. Baza pełna 0.4.2.17; schema 10, release 040038. Testy Node PASS, bez manualnego testu Chromium/Android. Raport: docs/POLISH_0.4.2.18.md.



## 2026-12-26 — Alpha 0.4.3.1
Partia Quest System 2.0: HEAD i aktualny harmonogram odczytane; modernizacja jednego silnika M13 oraz dziennika; testy regresji Node, aliasy, aktywna lista offline. Lokalne Chromium/Playwright niedostępne. Obciążenie kontekstu: wysokie; checkpoint w repo, dalsza partia 0.4.3.2.

### 2026-12-26 — 0.4.3.2
Checkpoint testów społecznych i alternatywnych zadań; stan opisany w raporcie i handover. Brak pomiaru limitu rozmowy.

### 2026-12-26 — 0.4.3.3
Checkpoint M13 terminów i konsekwencji. Brak pomiaru limitu rozmowy.

### 2026-12-26 — 0.4.3.4
Checkpoint M13 zleceń gospodarczych. Brak pomiaru limitu rozmowy.

### 2026-12-26 — 0.4.3.5
Checkpoint M13 Koronogrodu i regresji. Brak pomiaru limitu rozmowy.

### 2026-12-26 — 0.4.4.1
- Checkpoint M07: naprawy sprzętu, testy transakcji i regresje. Kolejna partia: poszerzenie katalogu.

### 2026-12-26 — 0.4.4.2
- Checkpoint M07: 86 definicji, 30 receptur, ochrona i rynek. Kolejna partia: unikatowe przedmioty, łupy i odzysk.

### 2026-12-26 — 0.4.4.3
- Checkpoint M07: 89 definicji, trwałe źródła, lektura i odzysk. Kolejna partia: ulepszanie, personalizacja i audyt.

### 2026-12-26 — 0.4.4.4
- Checkpoint M07: 91 definicji, ulepszenia, personalizacja, historia, lektury i regresje. Kolejna partia Combat 2.0.

### 2026-12-26 — 0.4.4.5
- Checkpoint M07: 125 definicji, 58 receptur, 64 specjalizacje. Kolejny etap: Combat 2.0.

### 2026-12-26 — 0.4.5.1
- Checkpoint M08: pierwsza partia Combat 2.0. Kolejna: AI i reakcje terenowe.

### 2026-12-26 — 0.4.5.2
- Checkpoint M08: AI i regionalne starcia; następna partia interfejs i obrona regionalna.

### 2026-12-26 — 0.4.5.3
- Checkpoint M08: wspólny HUD, obrona i rozkazy regionalne; kolejna partia AI i nagrody.

### 2026-12-26 — 0.4.5.4
- Checkpoint M08: cele drużynowe, wyposażenie wrogów i nagrody; następna partia obrona, balans i audyt.

### 2026-12-26 — 0.4.5.5
- Checkpoint M08: obrona regionalna i regresja; następnie AI dystansowe/morale, a później M05/rozwój.

### 2026-12-26 — 0.4.5.6
- Checkpoint M08: łucznicy i morale. Następny etap 0.4.6 Character Progression wg harmonogramu.

### 2026-12-26 — 0.4.6.1
- Checkpoint M04/M05: szkolenia, katalog nauczycieli, regresja. Następna partia atuty i nauka z ksiąg.

### 2026-12-27 — 0.4.7.3
- Jedna partia M11. Odczyt HEAD, handover, GMS M11, D029 oraz selektywnie system drużyny i testy. Node PASS; brak lokalnego Chromium; CI poprzednika sprawdzone. Monitor: umiarkowane, checkpoint gotowy, następna partia po poleceniu.

### 2026-12-27 — 0.4.7.4
- Jedna partia M11. Odczyt HEAD, handover, GMS M11, D029, wyniki CI, wybrane systemy dialogów, mgły i ekwipunku. Node PASS; browser niezweryfikowany; monitor umiarkowany, checkpoint po partii.

### 2026-12-27 — 0.4.7.5
- Jedna partia M11. HEAD, handover, GMS M11, D029, CI i wybrane moduły walki/magii/rzemiosła. Node PASS; browser niezweryfikowany lokalnie; monitor umiarkowany, checkpoint po partii.

### 2026-12-27 — 0.4.7.6
- Jedna partia M11. HEAD, handover, GMS M11, D029, CI i wybrane moduły zadań, drużyny, dziennika i NPC. Node PASS; browser niezweryfikowany lokalnie; monitor umiarkowany, checkpoint po partii.

### 2026-12-27 — 0.4.7.7
- Jedna partia M11. HEAD, handover, GMS M11, D029, CI i wybrane moduły drużyny, zadań oraz UI. Node PASS; browser niezweryfikowany lokalnie; monitor umiarkowany, checkpoint po partii.

### 2026-12-27 — 0.4.7.8
- Jedna partia M11/M05, HEAD, handover, GMS, roadmap, CI i wybrane moduły rozwoju, walki, zapisu oraz UI. Node PASS; browser niezweryfikowany lokalnie; monitor podwyższony, checkpoint po partii.

### 2026-12-27 — 0.4.7.9
- Jedna partia M11/M05/M12. HEAD, handover, GMS, roadmap, CI, wybrane moduły rozwoju, NPC, interakcji, zapisu i testy. Node PASS; browser poprzedniej wersji częściowo potwierdzony, nowe poprawki oczekują. Monitor wysoki, checkpoint po partii.

### 2026-12-27 — 0.4.8.0
- Jedna partia RRS. HEAD, handover, MFS/MDS, roadmap, CI, wybrane działania/stanowiska i testy. Node PASS; browser poprzedniej wersji częściowo potwierdzony, nowa wersja oczekuje. Monitor wysoki, checkpoint po partii.

### 2026-12-27 — 0.4.8.1
- Jedna partia RRS/DNS. Odczyt HEAD, handover, CI i modułów stanowisk/rutyn. Node PASS dla progression, pełnej serii City R1–R24 i offline; browser 040070 9 PASS, 1 FAIL fixture, 1 w trakcie. Monitor wysoki; checkpoint po partii.

### 2026-12-27 — 0.4.8.2
- Jedna partia RRS/DNS. Odczyt HEAD, handover, CI i modułów produkcji; Node PASS dla pełnej serii City R1–R24 oraz głównych testów partii. 040071: 7 PASS, 2 FAIL, 1 w toku ostatniego odczytu. Monitor wysoki; checkpoint po partii.

### 2026-12-27 — 0.4.8.3
- Jedna partia CTL/RRS. Odczyt HEAD, handover, CI, wybrane moduły animacji i testy. Node PASS; 040072: 10 PASS i 1 w toku ostatniego odczytu. Monitor wysoki; checkpoint po partii.

### 2026-12-27 — 0.4.8.4
- Jedna końcowa partia CTL/RRS. Odczyt HEAD, handover, CI, wybrane moduły animacji i stanowisk. Node PASS dla City R1–R24 i głównych testów; 040073: 10 PASS, 1 workflow FAIL (2 renderery). Monitor wysoki; checkpoint, przed dużym 0.4.9 zalecany nowy czat.

### 2026-12-28 — odbiór 0.4.8.4
- Weryfikacja HEAD i wyników CI: 11/11 PASS, oba renderery DEV PASS; dokumentacyjny checkpoint przed 0.4.9. Monitor wysoki (orientacyjnie); nowy czat zalecany przed dużą partią.

### 2026-12-28 — 0.4.9.0
- Odczyt HEAD, handover, sekcji D029, zapisu i testów; 133 bazowe oraz 61 ponowne Node PASS, aktualizacja CI, offline PASS. Monitor wysoki (orientacyjnie), checkpoint zamknięty. Przed większą partią zalecany nowy czat.

### 2026-12-28 — 0.4.9.1
- HEAD, handover, D029, dialogi/questy; 34 Node PASS, offline 735 URL / 87 modułów, CI 040075 11/11. Monitor wysoki (orientacyjnie), checkpoint zamknięty. Nowy czat zalecany przed dużą partią.

### 2026-12-28 — 0.4.9.2
- HEAD, handover, CI 040076, D029, wyposażenie/drużyna; 34 Node PASS, release/offline PASS. Monitor wysoki (orientacyjnie), utrwalony checkpoint. Zalecana nowa rozmowa przed dużą partią.

### 2026-12-28 — 0.4.9.3
- HEAD, D029, CI 040077 (11/11 PASS), przejścia i świat, 31 Node PASS, 370 miejsc przybycia, 89 modułów i offline PASS. Monitor wysoki (orientacyjnie), checkpoint. Zalecana nowa rozmowa przed dużą partią.

### 2026-12-28 — 0.4.9.4
- HEAD, D029, CI i log błędu F8, UI/input, 34 Node PASS, 91 modułów i offline PASS; lokalny Chromium niedostępny. Monitor wysoki (orientacyjnie), checkpoint. Zalecana nowa rozmowa przed dużą partią.

### 2026-12-28 — 0.4.9.5
- HEAD odzyskany z GitHub po usunięciu kopii tymczasowej, CI 040079 11/11, audyt mgły/minimapy, 138 Node PASS, 92 moduły, offline PASS. Monitor wysoki (orientacyjnie), checkpoint. Zalecana nowa rozmowa przed 0.5.

### 2026-12-28 — 0.4.9.6
- HEAD, D029, 11/11 CI 040079, render i audio, dołączenie aktualizacji mgły 027b757, 39 Node PASS, 95 modułów i offline PASS. Lokalny Chromium niedostępny. Monitor wysoki (orientacyjnie), checkpoint. Zalecana nowa rozmowa przed dużą partią.

### 2026-12-28 — odbiór CI 0.4.9.6
- Weryfikacja 11/11 różnych workflow PASS na a95ec67 (push + pull_request), dokumentacja i checkpoint. Monitor niski (orientacyjnie); nie wymaga zmiany czatu. Ręczne urządzenia otwarte.

### 2026-12-28 — 0.5.0.0
- Scalenie PR #3, audyt D029/GMS M15/MFS i atlasu/strategicznego świata/PMG; atlas kampanii, 22 Node PASS, 95 modułów, offline PASS; Chromium niedostępny, CI oczekuje. Monitor umiarkowany (orientacyjnie), checkpoint. Kontynuacja możliwa w bieżącej rozmowie.

### 2026-12-28 — 0.5.0.1
Checkpoint atlasu z 11 rezerwacjami. Testy lokalne zakończone; zdalny odbiór otwarty. Szacunek kontekstu: wysokie, pozostała pojemność nieustalona; przed kolejną obszerną partią odczytać CHAT_HANDOVER.

### 2026-12-28 — 0.5.0.2
Checkpoint fizycznej mapy DEV. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.3
Checkpoint fizycznej mapy nadrzecznej DEV i regresji testu przeglądarkowego. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.4
Checkpoint fizycznej Strażnicy DEV oraz korekty regresji AGES. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.5
Checkpoint połączenia dwóch map DEV. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.6
Checkpoint adaptacji istniejącego prototypu podziemia. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.7
Checkpoint fizycznego przedpola, połączenia DEV oraz korekty regresji overview. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-28 — 0.5.0.8
Checkpoint fizycznych katakumb oraz zarządzanych grafik FTL. Ocena kontekstu: wysokie, pojemność nieustalona; przed kolejną partią odczytać handover.

### 2026-12-29 — 0.5.0.9
Checkpoint połączenia Strażnicy z Katakumbami oraz regresji zapisu. Ocena kontekstu: umiarkowane, pojemność nieustalona; przed kontynuacją odczytać handover.

### 2026-12-29 — 0.5.0.10
Checkpoint kopalni i nowych rud; kontekst umiarkowany, pojemność nieustalona. Przed kontynuacją odczytać handover.

2026-12-29 · 0.5.0.11 · Dwukierunkowe wejście, wspólny zapis, AGES v9, inicjalizacja fauny i korekta testu OTL. Checkpoint, kontekst umiarkowany.

2026-12-29 · 0.5.0.12 · Kryjówka przy trakcie DEV. Checkpoint, kontekst umiarkowany.

2026-12-29 · 0.5.0.13 · Trakt ↔ Kryjówka DEV. 11 testów Node OK. Odbiór CI i Android otwarty. Obciążenie kontekstu umiarkowane.

2026-12-29 · 0.5.0.14 · Atlas r4, AGES v9, 7 nowych prototypów DEV. Sprawdzono 117 zbiorów, zapis i dostępność. Odbiór przeglądarkowy w CI. Obciążenie umiarkowane.

2026-12-29 · 0.5.0.15 · Dwa szlaki DEV, atlas r4, test 18 wyjść i zapisów. 14 zestawów Node OK. Obciążenie umiarkowane.

2026-12-29 · 0.5.0.16 · Atlas i zapisy kampanii, 14 lokacji. Naprawiono test DEV z 0.5.0.15. Obciążenie umiarkowane.

2026-12-29 · 0.5.0.17 · Animacja CTL, atlas i sześć wydarzeń. Wznowiono po przerwaniu, testy w CI. Obciążenie umiarkowane.

2026-12-29 · 0.5.0.18 · 24 spotkania w podróży, historia i czas dotarcia. Testy losowania oraz kampanii. Obciążenie umiarkowane.

2026-12-30 · 0.5.0.19 · Zagrożenia, 30 spotkań, testy cech. 41 zestawów Node OK. Obciążenie umiarkowane.

2026-12-30 · 0.5.0.20 · Grywalne zasadzki na szlaku. 42 zestawy Node OK. Obciążenie umiarkowane.

2026-12-30 · 0.5.1.0 · DNS 3.0 S2 imiennych mieszkańców, wspólne harmonogramy/rynek, zapis kursora. 48 zestawów Node PASS. CI przed odbiorem. Obciążenie wysokie.

2026-12-30 · 0.5.1.1 · proceduralny DNS S2 (24 NPC, dzielnice MFS): potrzeby, realne stanowiska i gospodarka, zapis kursora i bezpieczny powrót. 74 zestawy Node PASS. CI przed odbiorem. Obciążenie wysokie.

2026-12-30 · 0.5.1.2 · autonomiczna kariera proceduralnych NPC w S1/S2: realne placówki, kwalifikacje per zawód, decyzje wg rynku i portfela. 75 zestawów Node PASS, CI przed odbiorem. Obciążenie wysokie; zalecany nowy czat przed obszernym etapem.

2026-12-31 · 0.5.1.3 · przeprowadzki NPC w obrębie osady, prawdziwe wolne domy, relacje, oszczędności, trasy i zapis S1/S2. 76 zestawów Node PASS. 21 dni S2: 17/24 przeprowadzki, 282 zlecenia, zachowane 6960 monet/24 łóżka. CI przed odbiorem. Obciążenie wysokie, zalecany nowy czat przed obszernym etapem.

2026-12-31 · 0.5.1.4 · pilot autonomicznych podróży między osadami: rzeczywisty atlas, 121+90+121 minut, legalne chodzenie, widoczny gość, zapis faz i realny prowiant, absencja bez pensji. Naturalne 8 dni S2: 4 wyjazdy/4 powroty, 6960 monet, 24 ID. 0.5.1.3 scalono PR #28 i 13/13 CI PASS. 0.5.1.4 oczekuje weryfikacji CI przed scaleniem.

2026-12-31 · 0.5.1.4 · PR #29: 11/13 CI PASS; oba Brzezina r7 błąd kontekstu VM cityVisitors. Naprawiono rzeczywisty test rejestru i widoczności oraz sprawdzono przyjezdnego (Node PASS). Ponowny CI przed scaleniem.

2026-12-31 · 0.5.1.5 · 0.5.1.4 PR #29 scalono po poprawce VM i CI PASS, main 54790ad. Rozpoznanie migracji w trakcie wizyty: 5 rzeczywistych wolnych łóżek (2 parter, 3 piętro), 6 aktualnych tras dostaw, środki i towar, dostęp MFS, plan w zapisie, dialog, bez fikcyjnego zatrudnienia lub zmiany adresu. Test dedykowany i aktywna wersja PASS; CI przed scaleniem.

### 2026-12-31 — 0.5.1.6
Kolejny checkpoint DNS: 0.5.1.5 scalono po 13 przebiegach CI, wykonano umowy i depozyty. Obciążenie wysokie (ocena orientacyjna, bez pomiaru limitu). Zalecana nowa rozmowa przed dużą integracją trwałego transferu; dopuszczalny mały checkpoint CI.

### 2027-01-01 — 0.5.1.7
Weryfikacja main/PR #31, implementacja pilotażu, regression i offline. Obciążenie wysokie (orientacyjne). Kolejny etap po checkpointcie.

### 2027-01-01 — 0.5.1.8
Pakiet z równoległą realizacją trzech obszarów; integracja i checkpoint wydania. Obciążenie wysokie (ocena orientacyjna, bez pomiaru limitu). Zalecana nowa rozmowa przed kolejnym rozległym pakietem.

### 2027-01-02 — D032
Kontrola PR #34, praca nad procesem, testy izolowane i checkpoint. Obciążenie umiarkowane (orientacyjne). Kolejny pakiet po CI; nowa rozmowa opcjonalna.

### 2027-01-02 — 0.5.1.9
Zakończono D032, trzy niezależne obszary DNS równolegle, jeden wspólny checkpoint wydania. Obciążenie wysokie (orientacyjne). Kolejny etap po CI; nowa rozmowa zalecana, nieobowiązkowa.
