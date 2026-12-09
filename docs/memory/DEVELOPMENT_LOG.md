# Dziennik produkcyjny
Skrócony dziennik checkpointów; pełna historia kodu w Git, szczegółowe zmiany w ../CHANGELOG.md i raportach etapowych.

| Data | Wersja / etap | Wynik | Commit / dokument |
|---|---|---|---|
| 2026-11-25 | 0.3.39 | MTL r9, checkpoint; odbiór otwarty | ../PRODUCTION_CHECKPOINT_0.3.39.md |
| 2026-11-25 | 0.3.40 | MTL r10, budynki publiczne i administracyjne | ../MTL_CIVIC_0.3.40.md |
| 2026-11-25 | 0.3.41 | MTL r11, sakralne i szlacheckie | ../MTL_SACRED_NOBLE_0.3.41.md |
| 2026-11-25 | 0.3.42 | MTL r12, zabudowa i teren wiejski | b48aacad99e8ae9dae3e3f374ebb89011c7331f9 |
| 2026-11-25 | 0.3.43 | MTL r13, budynki specjalne i niezależne podziemia | b651058967af255cb1d5cfc9e4e44b57bcc00a3a |
| 2026-11-25 | 0.3.44 | MTL r14, Pass I: 161 poprawionych modeli, walidacja statyczna; otwarty Pass II | ac670f9f5fc2cd78efb86e107e3133c850627117 |
| 2026-11-25 | Dokumentacja | Czat (4): odzyskano stan z GitHub, wdrożono pamięć produkcyjną i monitor; bez zmiany wersji gry | bieżący commit dokumentacyjny |

| 2026-11-25 | 0.3.44 Pass II-A | Triage 67/67 modeli według MDS; brak zmian w mapach, test kompletności ID; brak nowych testów runtime | ../MTL_AUDIT_0.3.44_PASS2A.md |

| 2026-11-25 | 0.3.44 Pass II-B1 (WIP) | Cztery modele kandydujące, 8 nowych stanowisk, 16 obrotów sprawdzonych w V8; bez publikacji r15 | ../MTL_AUDIT_0.3.44_PASS2B1.md |

| 2026-11-25 | 0.3.44 Pass II-B2 (WIP) | 4 modele, 8 → 30 pomieszczeń, 32 obrotów V8, bez publikacji r15 | ../MTL_AUDIT_0.3.44_PASS2B2.md |

| 2026-11-25 | 0.3.44 Pass II-B3 (WIP) | 3 modele, 8 → 29 pomieszczeń, 28 obrotów V8 | ../MTL_AUDIT_0.3.44_PASS2B3.md |

| 2026-11-25 | 0.3.44 Pass II-B4 (WIP) | 5 modeli, 10 → 50 pomieszczeń, 40 obrotów V8 | ../MTL_AUDIT_0.3.44_PASS2B4.md |

| 2026-11-25 | 0.3.44 Pass II-B5 (WIP) | 7 modeli, 12 → 55 pomieszczeń, 48 obrotów V8 | ../MTL_AUDIT_0.3.44_PASS2B5.md |

| 2026-11-25 | 0.3.44 Pass II-B6 (WIP) | 17 modeli, +34 mebli, +92 dekoracji, 68 obrotów V8 | ../MTL_AUDIT_0.3.44_PASS2B6.md |

| 2026-11-25 | 0.3.44 Pass II-B7 (WIP) | 16 modeli, +43 mebli, +89 dekoracji, 88 obrotów V8; rejestr obciążenia rozmów | ../MTL_AUDIT_0.3.44_PASS2B7.md |

Dalsze wpisy: data, zakres, wersja, commit, rzeczywiście wykonane testy, ograniczenia i następny krok. Wpisy dopisywać bez usuwania historii.

| 2026-11-25 | II-B8a WIP | Wielopolowy portal, MTL/FPS/RTS/IDS/viewer; regresja V8 poligonu, 12 nowych i 652 zgodne stare orientacje | ../MFS_WIDE_PORTALS_0.3.44.md |

| 2026-11-25 | II-B8b review | 16 szerokich wejść, 64 kompilacje, 372 pola przejścia, 88 obrotów kondygnacji; 56 unikatowych kandydatów | ../MTL_AUDIT_0.3.44_PASS2B8B.md |

| 2026-11-25 | II-B9 review | 9 wersji mebli; 28 modeli, 196 obrotów V8; 74 unikatowe kandydaty; klasyfikacja BDS do rozstrzygnięcia | ../MTL_AUDIT_0.3.44_PASS2B9.md |

| 2026-11-25 | II-B10a WIP | 4 modele; +29 pomieszczeń, +46 stanowisk, +30 mebli, +44 dekoracje, 40 obrotów V8 | ../MTL_AUDIT_0.3.44_PASS2B10A.md |

| 2026-11-25 | II-B10b review | 5 modeli, +71 pomieszczeń, +108 stanowisk, +80 mebli, +70 dekoracji, 72 obroty V8; 79 unikatowych kandydatów | ../MTL_AUDIT_0.3.44_PASS2B10B.md |

| 2026-11-25 | II-B11a WIP, czat (5) | 4 modele, +13 mebli, +33 dekoracje, 50→63 stanowiska, 16 obrotów V8; 79 unikatowych kandydatów | ../MTL_AUDIT_0.3.44_PASS2B11A.md |

| 2026-11-25 | II-B11b WIP, czat (5) | 11 modeli, +51 mebli, +165 dekoracji, 246→301 stanowisk, 84 obroty V8; 79 unikatowych kandydatów | ../MTL_AUDIT_0.3.44_PASS2B11B.md |

| 2026-11-25 | II-B11c WIP, czat (5) | 7 modeli, +36 mebli, +114 dekoracji, 116→156 stanowisk, 48 obrotów V8; nowe stanowiska w pokojach obiektów; 79 unikatowych kandydatów | ../MTL_AUDIT_0.3.44_PASS2B11C.md |

| 2026-11-25 | II-B11 final review, czat (5) | 163/163 modeli, 916 obrotów V8, 0 błędów w wykonanych testach, 58 modeli z sygnałami do rozstrzygnięcia; ogólne meblowanie zakończone, bez zmian modeli | ../MTL_FINAL_REVIEW_0.3.44.md |

| 2026-11-25 | II-B12a WIP, czat (5) | 28 modeli skontrolowanych, 25 zmienionych; 29 przesunięć, izolowane 35→3, granice 9→1, 128 obrotów V8; 93 unikatowe ID | ../MTL_AUDIT_0.3.44_PASS2B12A.md |

| 2026-11-25 | II-B12b–e WIP, czat (5) | komunikacja 35→0 / 9→0; zamki +20 pomieszczeń, 996 pól; 13 progów wyjaśnionych, 17 stref, 5 korekt programu, 10 domów poprawionych; 110 ID | ../MTL_AUDIT_0.3.44_PASS2B12B_E.md |

**Dopisek — potwierdzenie po pełnym regresie:** Regres po B12e potwierdzony: 163/163 modeli, 110 nakładkowych, 229 kondygnacji, 609 pomieszczeń, 2585 obiektów, 5164 dekoracje, 2906 stanowisk, 916 obrotów bez błędów w wykonanych kontrolach; izolacja 0, granice 0, nierozstrzygnięte sygnały przekrojów i maski ścian 0. Pozostały dokładnie 33 zgłoszenia wymiarowe w 25 modelach (138 bez takich zgłoszeń). Dane: templates/mtl/ids-regression-after-b12e.json, raport docs/MTL_AUDIT_0.3.44_PASS2B12B_E.md. Rozstrzygnąć skończoną listę korekt/indywidualnych wyjątków; nie wracać do B11. r14 bez zmian, r15 nieopublikowana.


## Checkpoint II-B12f — WIP (czat 6)
II-B12f WIP: 33 pozycji zamkniętej listy; 12 korekt w 10 modelach, 12 indywidualnych propozycji wyjątków do akceptacji, 9 nadal wymagających korekty; 60 obrotów kondygnacji sprawdzonych w V8 dla zmienionych modeli (FPS, RTS, dekoracje, kolizje, dojścia, izolacja i granice). Nie uruchamiano Node, przeglądarki, Android ani pełnego MFS. r14 bez zmian; r15 nieopublikowana. Nie powtarzać II-B11. Szczegóły w templates/mtl/pass2b12f-candidates.json.


## Checkpoint II-B12g — WIP (czat 6)
II-B12g WIP: kontrola semantyczna B12f; 11/33 korekt kandydackich, 14 indywidualnych wyjątków proponowanych do akceptacji, 8 nadal otwartych. 5 modeli zmieniono w B12g, 40 obrotów w V8; urealniono etykiety kuchni, kancelarii i jadalni, rozstrzygnięto źródło RUR_STABLE_L01 B8b. Nie uznawać strefy niespełniającej §50 za magazyn, gdy ma funkcję kuchni. Brak pełnego odbioru, r15 nieopublikowana.


## Checkpoint II-B12h–B14 — r15 review (czat 6, 2026-11-25)
Lista 33: 19 korekt, 14 uzasadnionych wyjątków proponowanych do akceptacji, 0 nierozstrzygniętych. B12h: 8 modeli, 68 obrotów V8, commit 40429f3. Rejestr: templates/mtl/pass2b12h-candidates.json, docs/MTL_AUDIT_0.3.44_PASS2B12H.md. B13: catalog-v15.json (0.15.0), 118 ID z nakładek, 163 modele/229 kondygnacji/628 pomieszczeń/2585 obiektów/5164 dekoracji/2906 stanowisk wnętrz/191 definicji mebli. Regres całej biblioteki przed korektą kotwic: 916 obrotów V8, 0 FPS/RTS/dekoracje. Pełny profil MFS początkowo wykrył 7 kotwic na wyposażeniu w 5 modelach, poprawiono je w tych samych pokojach (99fee41, r15-anchor-fixes.json); powtórna walidacja kompletnej galerii r15: 0 ERROR, 0 WARNING, 1 INFO, 230 scen, 2930 stanowisk razem z infrastrukturą; RURAL_AREAS 0. Galeria r15 na main (5bc4e43), wpis tylko w maps/review.json, r1–r14 i maps/world.json bez zmian. Raport templates/mtl/r15-mfs-final-report.json. B14 techniczny profil final pozytywny, ale nie pełna akceptacja: pominięte IDS_PROGRAM, RDS_VEHICLES, NPC_RUNTIME, MDS_MANUAL; 14 wyjątków i klasyfikacja depozytu/sztabu do akceptacji; wizualny odbiór, Node, przeglądarka/Android, Pages, offline i rzeczywista logistyka pozostają otwarte. Nie wracać do B11 ani otwierać nowej ogólnej listy wymiarowej. Przed produkcyjnym użyciem r15 rozstrzygnąć akceptację i sprawdzić wizualnie. Następnie Nowe Miasto 1, osobna mapa review, plan migracji ID i zapisów według MFS §; zachować legacy, DNS nadal wstrzymany.

| 2026-11-25 | CMS 1.0 | Migracja dokumentacji pamięci; aktualny handover, stan, backlog, plan i reguły. Kod i mapy bez zmian; nie wykonywano testów gry. | CMS_1.0.md; baza historyczna d20880ca620a092901f985d411e06597dda3c486 |

- 2026-11-25 | MTL-006: przygotowano pakiet 14 wyjątków IDS i 2 klasyfikacji BDS/FDS; 16 oczekuje decyzji. Bez zmian map/katalogu/walidatora, bez nowych testów runtime. Raport: ../MTL_R15_DECISIONS_0.3.44.md.

- 2026-11-25 | MTL-006: użytkownik zatwierdził E01–E14 i C01–C02 (16/16), uwagi: brak; zachowano wszystkie warunki odbioru. D010 i raport decyzji zaktualizowane; bez zmian kodu/map/katalogu/walidatorów i nowych testów. STOP na polecenie użytkownika.

- 2026-11-25 | MTL r15 zamrożona referencja / review. Statyczna kontrola 12 modeli/17 kondygnacji, 14 pokojów E01–E14, C01/C02, E04 198-18=180; zapisany final report i manifest zgodne. Brak rzeczywistego Node/Chromium z powodu niedostępnego pobrania repozytorium. Pełny odbiór otwarty; bez zmian kodu/map i rozpoczęcia miasta. Raport ../MTL_R15_CLOSURE_0.3.44.md.

- 2026-11-25 | CITY-001a.01 WIP: zweryfikowano 64622ba=HEAD main, przygotowano kartę i podział koncepcji; propozycja średniego miasta (192×192, 96 parceli, 72/24, 400 mieszkańców docelowo, F3/twierdza). Oczekuje akceptacji, bez kodu/map/migracji/DNS i testów. Raport ../CITY_001a_01_CONCEPT.md.

- 2026-11-25 | CITY-001a.01 D012 zatwierdzona, zgodność dokumentacyjna MDS; 02 WIP wariant nadrzeczny, wysokości, szlaki, zasoby i rezerwy P/R/I/S. Bez geometrii, kodu, map, MTL/DNS i testów. Raport ../CITY_001a_02_TOPOGRAPHY.md. Akceptacja przed 03.

- 2026-11-25 | CITY-001a.02 D013 G01–G08 zatwierdzone, 03 WIP: 8 obszarów, 10/10 typów stref §72, 11/11 funkcji wymaganych §73 na poziomie koncepcji; F01–F09 do akceptacji. Bez mapy, kodu, modeli MTL, migracji, DNS i testów. Raport ../CITY_001a_03_FUNCTIONAL_PROGRAM.md.

- 2026-11-25 | CITY-001a.03 D014 F01–F09 zatwierdzone; 04 WIP bilans 72/24, 40 mieszkalnych, 18 616 kafli parceli, rezerwa 16 664. Statyczny odczyt 10 modeli mieszkalnych r15/23 poziomów: scenariusz 238 miejsc, luka 162, cele 400 niepotwierdzone. B01–B07 do akceptacji. Bez kodu/map/MTL/DNS/migracji/runtime. Raport ../CITY_001a_04_PARCEL_BUDGET.md.

- 2026-11-25 | CITY-001a.04 D015: B01–B07 zatwierdzone 7/7; uwaga: część NPC tylko tłem, szczegóły w 08, cele pojemności bez zmian. Zapis decyzji i checkpoint CMS, STOP przed 05, wznowienie w nowym czacie. Bez nowych odczytów MTL, testów i zmian map/kodu/DNS. Dokument ../CITY_001a_04_PARCEL_BUDGET.md.

- 2026-11-25 | D016 / CITY-001 r1 | Użytkownik delegował dalsze decyzje i polecił zbudować mapę bez mikroakceptacji. Zbudowano 96 działek (72/24) + PS, 79 budynków, 127 kondygnacji, 400 miejsc snu po lokalnej adaptacji r15, F3, 127 portali, infrastruktura, strefy NPC. Wpis review profile infrastructure. V8 buildings 0/0/1 przed ostatnimi korektami, statyczne dojścia 85/85 i wyjścia 3/3, 19 kondygnacji bez zgłoszeń, RURAL_AREAS 0. Runtime F3/full final i migracja otwarte; bez zmian silnika, legacy, DNS i MTL. Raport ../CITY_001_R1_BUILD_REPORT.md.

- 2026-11-25 | D017 / CITY-001 r2 | Zrealizowano organiczny układ: 22 drogi, rynek, 2 chamfery murów, +24 zieleń, 77 stref NPC, S31/W11/N21/E16; 74 kondygnacje obrócone, 53 zachowane, 127/127 plików. 96/72/24, 79 budynków i 400 miejsc bez zmian. MFS buildings 0/1/1, RURAL_AREAS 0, 127 portalLanes 0, 10 wnętrz RTS/FPS/dekoracje 0. 85/85 dojść, 3/3 wyjścia statycznie. Review, nie runtime. R1, MTL, silnik, DNS i world.json bez zmian. Raport ../CITY_001_R2_BUILD_REPORT.md.

- 2026-11-25 | Alpha 0.3.45 / CITY-001b | Runtime r2: world.json i loader MFS, start kampanii, kolizje, portale i wnętrza, 4 bramy i 3 wyjścia, powrót z mapy świata, rezerwacja działek, 24 uproszczone NPC tła, migracja zapisów schema 10 z kopią legacy. Stara mapa pozostaje fallback. Pełny DNS, polityka dostępu, ruch po murach/wyższe poziomy F3, logistyka i odbiór MTL/r2 pozostają otwarte. Node oraz mobilny viewport Chromium: sukces Actions 45656775026 (afa00c9). Nie testowano fizycznego Androida ani offline; Pages weryfikować osobno.

## 2026-12-07 | Alpha 0.3.46 | CITY-VIS-001
Proceduralne grafiki zewnętrzne r2: dachy, drogi, kamień, roślinność, mury, baszty, infrastruktura; bufor Canvas; zoom roboczy 1–300% tylko w city_001, przycisk Całe miasto, pozostałe mapy 100–300%. Bez zmian geometrii i kolizji. Dodano regresję zoomu do testu Chromium. Wyniki tej partii należy sprawdzić w Actions; odbiór wizualny i Android/offline nadal otwarte.

- 2026-12-07 | ASSET-001: AGS 1.0 roboczy; FTL 191 wersjonowanych referencji MTL r15, 48 SVG review (16 typów ×3), cztery kolekcje; OTL/CTL szkielety; tools/asset-viewer. Nie podpięto do silnika; nie zmieniono map, MTL, kolizji, zapisów ani wersji Alpha 0.3.46. Odbiór wizualny, test Node katalogów i integracja runtime/offline otwarte. Obciążenie kontekstu: wysokie; checkpoint repo.

- 2026-12-07 | ASSET-002: FTL 1.1.0, art r2 — 46 wersjonowanych typów ×3 = 138 SVG; poprzednie 48 plików zachowane. Cztery rzeczywiste kondygnacje Miasta 1 w Asset Viewer (dom, karczma, sklep, warsztat), wybór stylu całej sceny i mebla, zoom, porównanie legacy. Bez zmian runtime, MTL, map i zapisów. Testy katalogu i podglądu przygotowane, wyniki do weryfikacji; status review. Obciążenie: wysokie.

- 2026-12-07 | ASSET-003: ATL 1.0, 21 materiałów / 60 SVG (podłogi, ściany, drzwi open/closed/locked, schody up/down), galeria i niezależne wybory w czterech rzeczywistych wnętrzach Asset Viewer; logiczne floorTile zachowane, progi orientowane według portali. FTL 1.1 bez zmian, ASSET-002 CI i Pages b7ea0c1 success. Nowe testy rozszerzone, wynik do sprawdzenia. Bez zmian runtime, map i zapisów; review, Android/offline otwarte. Obciążenie: umiarkowane/wysokie.

- ASSET-003: poprawka podkładu otwartych progów i nazwy parkietu, bez zmian danych MFS.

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

2026-12-08 | GAMEPLAY-001B | Alpha 0.3.57 | GAMEPLAY-001B | Alpha 0.3.57: kreator imienia, 7 ras/21 sylwetek CTL, włosy/zarost, paleta, podgląd 4 kierunków, zapis hero w player (schema10 rozszerzenie opcjonalne), odczyt i sprite runtime z osobnym kluczem cache; legacy/DEV bez hero zachowują domyślny wygląd. Bez statystyk, ekwipunku, płci/wieku, portretu i Lifepath; kolejne pakiety. Testy Node i Chromium rozszerzone, wyniki nowej wersji do potwierdzenia. GAMEPLAY-001A CI/Pages success b64a879. Następne GAMEPLAY-001C. Android otwarty.

2026-12-09 | GAMEPLAY-001C | Alpha 0.3.58: drugi krok kreatora (wstecz/dalej), M03 8 atrybutów, 80 pkt 6–14, automatyczne 10, walidacja, statystyki bazowe i clamp 1–30; 15 scenariuszy M02 i robocze opcjonalne pola tekstowe Lifepath/cech (bez modyfikatorów), profil player.heroProfile opcjonalny schema10, legacy i DEV bez profilu, odrzucenie nieprawidłowego profilu bez nadpisania. Mana tylko przy ustalonej predyspozycji (na razie nieustalona); brak wpływu na symulację walki/ruchu/ekwipunku, pełny Lifepath i tryby szybki/własny otwarte. M02/M03 i GDD 5–7 odczytane. Testy dodane, CI/Pages do potwierdzenia. Następne 001D: wykonalne warunki startu, zasoby i kontakty; 001E karta/integracja. Android otwarty.

2026-12-09 | 001C-FIX | reset panelu Lifepath przy nowej kampanii; SW cache v2, CI/Pages do potwierdzenia.

2026-12-09 | GAMEPLAY-001C-R2 | Alpha 0.3.59: 8 ekranów kreatora (wygląd, 6 etapów Lifepath, podsumowanie/atrybuty/scenariusz), 36 autorskich decyzji po +1 do dwóch atrybutów, łącznie +12 ponad budżet 80. Katalog Lifepath v1, profil v2 zapisuje ID i wyliczone modyfikatory; walidacja odtwarza premie z katalogu, profile v1 tekstowe zachowane. GMS M02/M03 zgodność strukturalna; konkretne wybory/premie roboczy balans delegowany przez użytkownika, nie zmiana GMS. Premie w statystykach pochodnych, brak integracji walki/ruchu/ekwipunku, premii umiejętności, warunków startowych i wieku. Testy Node/Chromium rozszerzone; CI/Pages do potwierdzenia. Następne 001D.

2026-12-09 | UI-003 / GAMEPLAY-001C-R3 | Alpha 0.3.60: osobny pełnoekranowy kreator, wybór trybu przed Lifepath (własna historia lub 15 presetów z roboczą mapą decyzji), custom = neutralny scenariusz wanderer, preset automatyczne +12 i baza 10; custom baza 6, 32 wolne punkty, efektywna wartość duża + rozbicie, 80 bazowych bez zmian. Profil v2 z opcjonalnym creationMode, walidacja presetów i zgodność v1/v2. Trzy ekrany ładowania: boot przed menu (rzeczywisty init), kampania przed odczytem/nową grą/DEV, wejście do wnętrz pełnoekranowe podczas ładowania i krótko przy cache, blokada ruchu/czasu. Bez zmian map, statystyk GMS ani majątku; własna historia neutralna do 001D. CI/Pages 0.3.59 success 31809dd; nowe testy do potwierdzenia.

2026-12-09 | UI-003-FIX: kampania czeka na pierwszą scenę i opcjonalne grafiki maks. 2,5 s (jeśli wnętrze nadal wczytuje się, przejmuje ekran wnętrza; fallback opcjonalnych grafik jak wcześniej), minimum 320 ms; opis atrybutów zależny od trybu, rozszerzenie testów ekranów boot/kampanii; SW v2. Testy/Pages do potwierdzenia.

2026-12-09 | PROLOGUE-001A | Alpha 0.3.61: silnik 6 slajdów, 67 s nominalnie, pauza/wstecz/dalej/pomiń, opcjonalne TTS PL, gradienty robocze, zapis intro pending/complete, ponowienie przerwanego intro, DEV/legacy bez intro. Wspólny start docelowo zasadzka (Minarol 427 IV, karawana, ratunek Jasona), obecnie po intro jawnie mapa testowa Miasto 1. Spec docs/story/PROLOGUE_001.md; bez spoilerów genealogii. Następne MAP-START-001, potem 001D/001E, PARTY/INVENTORY/DIALOGUE/QUEST/COMBAT/TUTORIAL i PROLOGUE-002. CI/Pages do potwierdzenia.

2026-12-09 | MAP-START-001 R1 | karta/topografia/program review: prologue_001 96×96, stała lokacja fabularna MDS, wspólny start, 7 POI, 2 rezerwy wyjść, most 15×6, trakt 6/ścieżki 3, 0 parceli/budynków/losowych NPC. docs/maps/prologue_001/r1/ (design.json, plan.svg, report.json). Kontrola geometryczna w V8: brak kolizji dróg, 7 POI i 2 wyjścia dostępne 1×1/2×2; wóz 2×5 pass (uproszczony model). MDS/MFS rozdz. 11/25: odbiór topografii przed dalszym etapem, pełny MFS/runtime i połączenia świata otwarte. Alpha 0.3.61 CI/Pages success ddc0ba3; kod bez zmian. Następne R2 infrastruktura/obiekty i integracja po odbiorze.

2026-12-09 | MAP-START-001 R2 | Alpha 0.3.62: mapa prologue_001 96×96 w rejestrze MFS, status approved wyłącznie test DEV (kind=test), 164 obiektów w tym 121 drzew, 11 statycznych znaczników NPC, 8 ciał, 2 wozy, most, ogniska, namioty i rekwizyty. Rzeczywisty compiler i validator wykonane w V8 bez wnętrz: 0 ERROR, 5 WARNING (maski dróg), 7 POI/2 rezerwy wyjść dostępne 1×1 i 2×2. Podgląd przez DEV > Testy > Skalisty Przesmyk, tylko osobny DEV; grafika Canvas robocza, nie finalne NTL/OTL, NPC bez AI. Nowe kampanie nadal Miasto 1 po intro, brak połączeń świata. CI/Pages i fizyczne Android do potwierdzenia. Następne odbiór wizualny R2, poprawki, integracja wspólnego startu; potem 001D.

2026-12-09 | MAP-START-001 R3A | Alpha 0.3.63: prolog korzysta z istniejącego wspólnego NTL, 121 drzew + 2 kłody, deterministyczne runo/krzewy/trawy/trzciny/kamienie i skały na istniejących barierach; respektuje Asset Manager defaults/scale/anchor. FTL skrzynie/beczki/kufer, ATL deski mostu. Wyłączone proceduralne drzewa, trawa i kłody; neutralny fallback na brak NTL. Reszta rekwizytów (wozy, namioty, ogniska, koń, ciała, NPC) nadal robocza, brak odpowiednich gotowych zasobów. Bez zmian geometrii MFS, zapisów i miasta, DEV nadal osobno; testy katalogów/override/render, Chromium i offline dodane, CI/Pages do potwierdzenia. Następne R3B uzupełnienie braków zasobów i odbiór wizualny; R4 wspólny start.

2026-12-09 | R3A-FIX: kontrola V8 wykryła błędne umiejscowienie pętli detali; przeniesiono ją z planera do renderera, odświeżono cache. CI/Pages do potwierdzenia.

2026-12-09 | R3A test: V8 kompilacja/plan 123 zamiany NTL, 953 detale (608 podłoże, 171 krzewy, 89 zbieralne dekoracje, 85 skał), 447 skalnych dekoracji, 8 FTL, ATL most; 95 unikalnych ścieżek istnieje, 0 detali na przeszkodach/drogach. CI 24bc01d: test artwork partial zamiast ready, zmieniono kontrolę SVG z startsWith na regex i dodano diagnostykę. Następne sprawdzić wynik CI.

2026-12-09 | R3A-FIX2: CI 36b6256 potwierdził 123 załadowane NTL, 0 braków, 8 FTL i most; błąd statusu wynikał z wielokaflowych obiektów MFS kopiowanych per kafel (Set referencji zamiast ID). Deduplikacja po ID w planie, liczniku i renderowaniu. SW v3; ponowny CI/Pages do potwierdzenia.

2026-12-09 | MAP-START-001 R3A-FIX3 | Alpha 0.3.64: potwierdzono CI/Pages 0.3.63 (16bf234). Zgłoszenie braku wejścia: wcześniejszy launcher bez bezpośredniej opcji, przycisk Testy odrzucał zwykłą kampanię, test tylko DEV. Dodano Testuj Skalisty Przesmyk (DEV) w menu głównym, bezpieczne zapisanie kampanii i przejście do odrębnego DEV z Testy, komunikaty MFS, reset zoom/pauzy dla podglądu, cache v1. Nie zmieniono startu kampanii, geometrii ani schematu zapisu. Nie odtworzono fizycznego Androida. Rozszerzono Chromium test wejścia z menu i kampanii, CI/Pages do potwierdzenia.

2026-12-09 | MAP-START-001 R3B | Alpha 0.3.65: 10 nowych definicji OTL outdoor/30 SVG (wozy, namioty, ogniska, klatka, koń, posłanie, polegli człowiek/ork, ślady, broń); wszystkie 30 rekwizytów poza NTL/markerami z katalogu. CTL statyczne sylwetki ludzi/orków; nie AI. Urozmaicony teren przez spójny szum, cieniowane granice i wodę, mniej regularne skupiska skał i roślinności, zróżnicowana skala i depth krzewów. MFS geometria, zapisy i wspólny start bez zmian. CI/Pages 0.3.64 success; nowe testy w toku. Odbiór wizualny Android i docelowa jakość artystyczna nadal otwarte; następne korekty R3C / R4.

2026-12-09 | R3B-FIX: test skali 4.987499999999999 vs 4.9875 ujawnił zaokrąglenie zmiennoprzecinkowe, nie błąd grafiki. Tolerancja 1e-9; ponowny CI.

2026-12-09 | MAP-START-001 R3C | Alpha 0.3.66: ATL 6 materiałów plenerowych/18 SVG (darń, ściółka, trakt, skała, ściana skalna, dno potoku); warianty i override Asset Managera. Wizualne skarpy z realnego spadku MFS, cieniowane brzegi, cienie obiektów, ruch refleksów wody, poświata/iskry/dym ognisk; efekty pauzowane. Cache statycznych 16×16 fragmentów 24px/kafel max 12 (~6,75 MiB), odświeżanie animacji idle 8fps. Geometria, zapisy, połączenia i start kampanii bez zmian. CI/Pages 0.3.65 success e70151f; nowe testy w toku, Android i odbiór artystyczny otwarte. R3D: ocena kompozycji i wygląd Jasona; następnie R4 wspólny start.

2026-12-09 | MAP-START-001 R3D | Alpha 0.3.67: autorskie strefy wytartego podłoża (ATL) przy ognisku, wrakach, kryjówce, polanie i obozie, selektywne ograniczenie runa NTL; geometria i obiekty MFS bez zmian. Jason siedzi naprzeciwko bohatera (CTL sit, roboczy strój podróżny), ranny i jeńcy siedzą, orki zróżnicowane sylwetki/kierunki. Nadal statyczna inscenizacja, bez AI/questów. DEV: widok całej mapy, 7 punktów kamery, powrót do bohatera; brak teleportu, osobny cache widoku 576×576 px (~1,27 MiB). CI/Pages 0.3.66 success 2a49d3b; R3D testy w toku; odbiór artystyczny i Android otwarte. R4 integracja startu po odbiorze.

2026-12-09 | R3D-PERF | Alpha 0.3.68: zoom lag fix. LOD overview <16px/kafel lub >12 widocznych chunków, statyczna mapa z katalogowymi NTL/ATL/FTL/OTL i cieniami wypalona raz 1152² (~5,06 MiB) w krótkich porcjach terenu/warstwy depth; oddalenie 1 blit mapy + markery, bez CTL/FX/chunk churn, detal przy zbliżeniu zachowany. Cache obiektów po ID, manualPan nie wyzwala ciągłego redraw, drag koalescowany RAF, DEV diagnostyka ms/LOD/cache. Fallback do uproszczonej mapy podczas przygotowania. Test Node/mock: 12 klatek po 1 blit, bez rebuild i CTL; Chromium zoom/idle/recenter. 0.3.67 CI/Pages success 2a7a3d7. Nowe CI/Pages do potwierdzenia; fizyczny Android i pomiar FPS otwarte. Bez zmian geometrii/zapisów, następnie odbiór i R4.

2026-12-09 | MAP-START-001 R3E | Alpha 0.3.69: 7 nowych OTL/21 SVG (koło, płótno, dyszel, bukłak, opał, kociołek, skalna wnęka), 4 ATL/12 SVG (most, belki, kamienisty brzeg, krawędź skał), 20 dekoracji wizualnych rozplanowanych bez kolizji z obiektami i traktem, użycie istniejących OTL lin/worków/koszy/tkanin; osobny preset/paleta CTL Jasona, roboczy wygląd. Wszystkie dodatki w cache LOD, bez zmian geometrii MFS, zapisów, fabuły. 0.3.68 Pages success, CI fail na atrybucie data-prologue-lod (dataset prologueLOD tworzył data-prologue-l-o-d); poprawiono na prologueLod bez zmiany asercji. R3E afdc18e: testy Node grafiki/katalogów zaliczone, Chromium/Pages do potwierdzenia. Odbiór artystyczny i Android otwarte. R4 dopiero po odbiorze.


2026-12-09 | R3E-PERF2 | Alpha 0.3.70 (WIP): R3E df92f21 i afdc18e CI/Pages success. V8 na rzeczywistym kodzie z mock Canvas: pan o 1 sektor, 12→4 nowych alokacji, 0 przy postoju; LRU 12 zachowane. Dodano regresję Node i 8 zrzutów Chromium + pojedyncze próbki CPU klatki w artefakcie prologue-review. Wersjonowanie importów/SW spójne; bez zmian geometrii, assetów, zapisów lub fabuły. Nowe CI/Pages i oględziny zrzutów, ręczne 5 RDS WARNING oraz fizyczny Android otwarte. R4 po odbiorze. Brak pełnego Lore Bible w repo/załącznikach; PROLOGUE_001.md stanowi roboczy kontrakt otwarcia.
