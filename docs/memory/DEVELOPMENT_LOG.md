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


2026-12-09 | MAP-START-001 R4 | Alpha 0.3.71: 0.3.70 CI/Pages success 1f23667; obejrzano 8 realnych zrzutów Chromium (artefakt 16301928876). Odbiór roboczy Alpha: czytelne 7 POI, schodkowe drogi/powtarzalność skał jako dług wizualny; CPU 6 prób 1,4–2,1 ms, zimny sektor wyjścia 43,6 ms; nie FPS, Android otwarty. R4: nowe kampanie spawn manifestu 81,85 przed intro, save pending/complete bez migracji wcześniejszych, DEV osobno, kind story/previewOnly false, brak wyjść i blokada podróży światowej/testowych teleportów nazwanej kampanii. Geometria r2 bez zmian, final MFS nadal nieodebrany (RDS/PROGRAM_TARGET). Nowe CI/Pages do potwierdzenia. Następne 001D. Lore Bible pełne niedostępne, użyto zatwierdzonego PROLOGUE_001.md.


2026-12-09 | DIALOGUE-001A / R4-FIX | Alpha 0.3.72: R4 Pages success, CI fail (ArrowRight after Prev disabled; probable lost focus). Narrative listener document capture only while active, Tab trap; existing assertion preserved. M12 reusable authored graphs, proximity to MFS actors, existing NPC topics unchanged, Jason + civilian examples, no quests/rewards/AI/recruitment or save changes; offline precache and Node/Chromium regression added. New CI/Pages pending. D018: DIALOGUE → INVENTORY → INTERACTION → QUEST/story; 001D after M07 foundations, PARTY/COMBAT/TUTORIAL later. GMS M07/M12/M29 read. Android open.


2026-12-09 | BUGFIX-001 | Alpha 0.3.73: 0.3.72 CI/Pages success 0d27960. Zgłoszenie Android: controllerchange wymuszał reload przy pierwszym SW claim; usunięto auto-reload i skipWaiting (nowa wersja aktywuje się po zamknięciu starych klientów). CTL prewarm 4×idle/walk, oczekiwanie w loading do 5s, fallback wyłącznie w ramach tej samej postaci; limit cache bez zmian. Dialog: ukryte sterowanie/minimapa/HUD/menu, blokada ruchu, modal przewijany, kamera smoothstep 460ms do NPC i powrót do zapisanego zoomu/pozycji/trybu śledzenia, zapis bez kamery dialogowej; ESC kończy. Testy Chromium rozszerzone (boot, pierwszy ruch, dialog, powrót); nowe CI/Pages pending; fizyczny Android niezweryfikowany. Dalej DIALOGUE/INVENTORY.


2026-12-09 | BUGFIX-001B | Alpha 0.3.74: 0.3.73 Pages success; CI 48345306798 fail wyłącznie offline reload (#mainDev disabled). Node i wcześniejsze Chromium (kampania, pierwszy ruch, dialog/kamera, DEV, interfejs 3 rozmiary, wnętrza) success. Statycznie wykryto brak engine/interiors/tbi.js?v=0.3.3 w precache, dotąd maskowany drugim online reload. Dodano dokładny URL i regresję Node przechodzącą graf statycznych importów od index.html, diagnostykę boot offline, kontrolę liczby nawigacji. Bez przywracania auto-reload, bez zmian zapisów/gry. CI/Pages nowej wersji do potwierdzenia, Android fizyczny otwarty. Dalej DIALOGUE-001B po zielonym CI. Skrócono PROJECT_STATE i BACKLOG zgodnie z CMS; historia zachowana w Git 5475a1bba83334fcae78a9776083d9edbe697a62.


2026-12-09 | DIALOGUE-001B | Alpha 0.3.75 WIP: 0.3.74 CI/Pages success b83a2c9, również offline. M12: pamięć per kampania/aktor (visits,lastDay, wybrane istotne choice ID), schema10 pole opcjonalne, normalizacja starszych zapisów, limity 256 aktorów/128 wyborów/9999 licznik. Warunki AND: zapamiętany wybór, liczba spotkań, rasa, efektywne atrybuty i reputacja; filtrowanie opcji + kontrola przy wyborze, wariant tekstu. Jason rozpoznaje ponowną rozmowę, zmienia temat po poznaniu imienia; cywile wariant powitania. Bez questów, pełnego dziennika wiedzy, negocjacji, testów M05, obietnic/kłamstw, symulacji NPC–NPC. Przykładowe teksty robocze, limit pamięci decyzja techniczna. Test Node i Chromium rozszerzone, nowe CI/Pages pending; fizyczny Android otwarty. Dalej INVENTORY-001 fundament M07, rozszerzenia M12 przy QUEST.


2026-12-09 | INVENTORY-001A | Alpha 0.3.76 WIP: 0.3.75 CI/Pages success 975671e. M07/M03 odczytane. 22 robocze definicje itemów, 16 kategorii, 12 slotów, 6 jakości, stan/rarity/właściciel/twórca/pochodzenie/legalność/wymagania, stosy tylko zgodne, unikatowe UID, dwuręczna broń blokuje obie ręce, kontrola STR/stanu, udźwig 10+3STR i progi M07 obliczane (kary ruchu/energii NIE podłączone), masa liczy wyposażenie raz. Panel modalny I/🎒, sort/filtr/szukaj, szczegóły, zakładanie/zdejmowanie, test kit tylko sandbox DEV. Ikony z OTL, bez nowych grafik, brak ikony jeśli brak właściwego assetu. Dotychczasowe łupy konwertowane z pochodzeniem; starsze stringi/nieznane obiekty zachowane, nieznana masa oznaczona. Schema10 rozszerzenie opcjonalne, bez nadawania sprzętu kampaniom, bez zmian CTL, drop/transfer/pojemniki fizyczne, quickslots, 2 zestawy, warstwy, efekty, zużycie i pełny Asset Manager itemów później. Ceny/masy robocze; legacy STR10 dla braku profilu. Node/Chromium/offline testy dodane, nowe CI/Pages pending; fizyczny Android otwarty. Dalej INVENTORY-001B/INTERACTION.


2026-12-09 | INVENTORY-001A-UI | Alpha 0.3.77 WIP: inspiracja układem Pillars of Eternity na polecenie użytkownika, własna stylistyka drewniano-metalowa CSS, panel atrybutów/udźwigu, rzeczywisty podgląd CTL z cache, 12 slotów wokół sylwetki, siatka ikon i ilości, szczegóły i filtry. Responsywny desktop/landscape/portrait, bez kopiowania grafik i bez fikcyjnej drużyny/statystyk. Brak wizualizacji założonych itemów na sprite, brak ikon 7 definicji (tekstowe skróty), quicksloty/zestawy/pojemniki później. 0.3.76 Pages success, CI fail city-r2-runtime stara asercja inventory ['test']; zastąpiona kontrolą zachowanego legacy/ilości/oryginału. Zachowano mechanikę i schema10. Nowy test CTL/12 slotów/portrait, CI/Pages pending; Android fizyczny i odbiór wizualny otwarte.


2026-12-09 | UI-002 | Alpha 0.3.78 WIP: 0.3.77 CI/Pages success acfb497. Na polecenie użytkownika: PoE-inspired własny dialog dolny (CTL miniatura przodu/tułowia z cache, rail, przewijany tekst i numerowane wybory, 1–9/Esc/dotyk), bez zmian grafów/pamięci/kamery. Wspólne tokeny drewniano-metalowe z ekwipunku dla DEV/GRACZ, nagłówka, paneli, HUD, sterowania, minimapy, mapy świata, obiektów, menu/kreatora, ładowania i narracji oraz theme-color PWA; bez zmian grafik świata i zewnętrznych edytorów Asset Manager/Map Viewer. Miniatura CTL zamiast docelowego portretu malowanego; brak assetów portretów. Testy Chromium numeracji/klawiszy/CTL i zrzuty UI 3 viewportów, nowe CI/Pages pending; fizyczny Android i odbiór wizualny otwarte. Dalej INVENTORY-001B/INTERACTION.


2026-12-10 | INVENTORY-001B / INTERACTION-001A | Alpha 0.3.79 WIP: 0.3.78 CI/Pages success 8a404c1. M07 fizyczne pojemniki: rzeczywisty stan zawartości per kampania, ilościowy transfer dwukierunkowy, zabierz całość, ochrona założonych itemów, kontrola zasięgu, pochodzenie/własność i kradzież, brak respawnu po zabraniu. MFS crate/chest/barrel/wagon/corpse, panel CRPG, obiekty osiągalne przez E. Robocze jawnie zdefiniowane zapasy w supply1/supply3 (bez zmiany geometrii), bagaż bohatera/Jason/ciała bez wymyślonych łupów do 001D i NPC gear. UID lokalny dla posiadacza, transfer nadaje UID docelowe; metadata zachowane. Brak drop na ziemię, udźwigu ruchowego i pojemności pojemników. Testy Node MFS/Chromium dodane; CI/Pages pending; fizyczny Android otwarty.


2026-12-10 | INTERACTION-001B | Alpha 0.3.80 WIP: 0.3.79 CI/Pages success aafd582. GMS M07/M03 odczytano. Drop/pickup ilościowy na bieżącym polu, zasięg 1, metadata/ochrona założonych itemów, trwałe delty objects schema10. Zbieranie NTL harvestable + rock_small na istniejących detalach City/Prologue; 27 nowych katalogowych definicji (masy/ceny robocze), tylko istniejące grafiki, bez kolizji, brak odrastania na tym etapie. Dynamiczny rendering zasobów oddzielony od cache statycznego, indeks planu i limit widocznych pól; brak obiektów na overview. E pokazuje pobliskie przedmioty; pojemniki/NPC zachowane. M07 kary prędkości lokalnej 5/15/50% i brak ruchu >125%, repeat touch/keyboard/path; energia/sprint niepodłączone. M10 używanie i Lifepath bagaż 001D nadal otwarte, bez fikcyjnego leczenia/łupów. Node/Chromium regresje dodane; CI/Pages pending, Android otwarty.


2026-12-10 | INTERACTION-001C / CTL-EQUIP | Alpha 0.3.81 WIP: Android użytkownik potwierdził zebranie zasobów, osobne stosy. Normalizacja naturalnego pochodzenia nature.gathered także w starych zapisach (dokładne pola pozostają w delcie zbioru), tylko identyczne parametry/owner/legal/quality/condition. Złote obrysy zasobów i dropów w promieniu 3 Manhattan, jaśniejsze w zasięgu 1. CTL: aktualne main/off z item katalogu, niezależne warstwy animowanych ramion, miecz/dwuręczny/tarcza, bez domyślnego kostura gdy puste ręce; cache i prewarm zachowane, odświeżanie podglądu po zmianie. Dwuręczny obraz roboczy na głównej ręce, bez docelowego chwytu dwoma dłońmi. 0.3.80 Pages success, CI fail test static nature count 170 vs 304 (zasoby dynamiczne); asercja poprawiona. Dodano regresje stosów, 84 rig/direction i browser UI/map. CI/Pages pending; Android niezweryfikowany.

2026-12-10 | QA-002 / M10-A | Alpha 0.3.82 WIP. 0.3.81 c2b71c0 CI/Pages success; Node/Chromium/offline potwierdzone, fizyczny Android otwarty. M10: 7 parametrów i limity END, spadek potrzeb wg zegara, regeneracja energii, 3 żywności z katalogowymi roboczymi efektami +15/+12/+18 sytości; użycie tylko gdy skuteczne, niezużywanie pustych pojemników/lekarstw, schema10 i panel, wersjonowanie offline. Testy Node i browser dodane, nieuruchomione lokalnie; CI/Pages pending. Nie zaimplementowano kar potrzeb, obrażeń, picia, leczenia ani bagażu 001D (odzyskanie przy wrakach wg PROLOGUE_001).

2026-12-10 | M10-B | Alpha 0.3.83 WIP. 0.3.82 4b00506 CI/Pages success. GMS M07/M10/M30 i faktyczne MFS: potok prologue_001, posłania, legacy łóżko. Bukłak 3 porcje, +25 nawodnienia, +0,25 kg/porcja, stan w UID, stare puste; DEV jawnie pełny. Bezpośrednie picie i uzupełnienie w zasięgu 1, nie dowolna woda świata. Bandaż +10 HP tylko przy HP>0 i niepełnym zdrowiu, bez leczenia urazów. Odpoczynek 1h posłanie/8h łóżko, niskie zużycie potrzeb, +12 wypoczęcia/h brutto, energia pełna, własność i zasięg; jeden zegar z M10. Pełny M30/event interrupt jeszcze otwarty. Robocze wartości, nie finalny balans. Regresje Node na MFS i UI dodane, CI/Pages pending, Android otwarty.

2026-12-10 | M10-C | Alpha 0.3.84 WIP. 0.3.83 cb8ec5f CI/Pages success. GMS M03/M07/M08/M10: HP >75 bez kary, >50 lekki, >25 −10%, >0 −25%, 0 krytyczny. Progi potrzeb ≤50/25/0; GMS nie określa ich siły: robocze −5/15/40% sprawności i −20/50/75% regeneracji, tylko najsilniejsza potrzeba, mnożenie z HP. STR/DEX/END, udźwig, wymagania i dialog, ruch, koszt podróży; bez zmian trwałych atrybutów. Maksima wg END przed karami (brak rekurencji), 0 HP bez ruchu/regeneracji, brak autośmierci. HUD i UI, Node/Chromium regresje, offline manifest. CI/Pages pending, Android otwarty. Brak szczegółowych urazów/chorób, pancerzy, morale/komfort, sprintu i walki. Dalej 001D zgodnie z kontraktem prologu.

2026-12-10 | GAMEPLAY-001D R1 | Alpha 0.3.85 WIP. 0.3.84 d7dfed9 CI/Pages success. GMS M02/M07, kontrakt PROLOGUE_001: 36 reguł Lifepath, wrodzone bez grantów materialnych; 15 presetów, robocze monety i przenośne przedmioty katalogowe, podgląd kreatora. Istniejąca skrzynia bagażu przy wrakach 70,72: jednorazowy seed w delcie przy tworzeniu nowej nazwanej kampanii przed intro, fizyczny transfer M07, właściciel gracz, legalne, brak grantów do plecaka/ponownego generowania. Stare kampanie i DEV bez migracji. Bez nieruchomości, kontaktów, stanów fabularnych, nowych narzędzi. Node MFS/izolacja/zapis i Chromium kreator testy dodane, CI/Pages pending, Android otwarty.

2026-12-10 | GAMEPLAY-001E R1 | Alpha 0.3.86 WIP. 0.3.85 2478b82 CI/Pages success. GMS M02/M03/M07/M10: osobna karta C/♙, read-only stan, 8 atrybutów baza/Lifepath/kondycja/efekt, 7 potrzeb, pochodne rzeczywiste, wzory nauki/DEX/obrażeń oznaczone podglądem, historia, monety w plecaku i fizycznym bagażu, reputacja, gear, CTL. Brak danych legacy jawny; modal blokuje ruch/zegar, schema10 bez zmian. Wiek/płeć/XP/umiejętności/magia i pełne modyfikatory otwarte. Regresje Node/Chromium dodane; CI/Pages pending, Android otwarty. Dalej INTERACTION-001D/QUEST.

2026-12-10 | INTERACTION-001D | Alpha 0.3.87 WIP. 0.3.86 4d12037 CI/Pages success. GMS M03/M05/M12/M13/M29 i kontrakt prologu: 16 istniejących obiektów, podstawowe wskazówki deterministyczne, robocze detale PER≥12 bez testu losowego/XP. Zapis obserwacji (wersja, ID, dzień/godzina/minuta, detal), legacy inspected nie oznacza odkrycia; brak duplikacji. Walidacja realnego zasięgu useObject, menu pobliskich celów (obiekt/zasób/potok/NPC) przy zachowaniu priorytetu E. Nie zmieniano map, save schema10, NPC gear, zadań, klatki ani narracji. Node BFS/zapis/izolacja i Chromium regresje dodane; CI/Pages pending, Android otwarty. Dalej QUEST-001.

2026-12-10 | QUEST-001A | Alpha 0.3.88 WIP. 0.3.87 57108f7 CI/Pages success. GMS M13: 10 kategorii, 20 typów celów, model stanów, warunki all/any/observation/dialogue/item/location/quest, walidacja zależności i celów, required/optional/alternative/hidden, live/latched, discovery/accept/in_progress/success i API reject/cancel/suspend/resume. Schema10 opcjonalne quests, per kampania, legacy puste. Pilot osobisty Ślady zasadzki aktywowany obserwacją wraku/śladów w prologu (także DEV), dowolna kolejność, PER detal opcjonalny, bez nagrody i XP. Komunikat/postęp panel badania, nie główny quest. Terminy/pozostałe rozstrzygnięcia/dynamiczne zadania/skutki i dziennik otwarte. Node/Chromium regresje dodane; CI/Pages pending, Android otwarty.

2026-12-10 | QUEST-001B | Alpha 0.3.89 WIP. 0.3.88 ecdcb13 CI/Pages success. GMS M12/M13/M29: J/📖, modal cztery zakładki, filtry i wyszukiwanie, śledzenie aktywnego zadania na HUD, zapis wyboru per kampania. Wiedza z rzeczywistych obserwacji i faktycznie wyświetlonych odpowiedzi name/place/wellbeing, źródło/data/wiarygodność opisowa; zdarzenia daty zadań, kontakty rzeczywiste rozmowy. Bez fikcyjnych dat/backfill, ukrytych celów, XP i nowych questów. Schema10 kompatybilny, regresje Node/Chromium dodane; CI/Pages pending. Pełne kontakty, zdarzenia świata i dynamiczna wiarygodność otwarte. Dalej STORY-001.

2026-12-10 | D019 PARTY/COMBAT-001A | Alpha 0.3.90 WIP. 0.3.89 ab08b04 CI/Pages success. Rekrutacja Jasona przez dialog, limit 2+floor(LDR_bazowe/5), rozkazy assist/follow/hold, rzeczywiste pozycje BFS, CTL/LOD, oddzielne vitals/gear, lojalność 65 roboczo. Zwiadowca aktywny w promieniu 4, chase/wycofanie >8, tick 250ms, F/G/B, pauza, obrażenia M08, energia M10 i 1:1 zegar w walce, HP0 bez respawn. Schema10 encounter; testy Node/Chromium dodane, CI/Pages pending. Uproszczone AI/balans, brak pełnych animacji, śmierci, loot, dystansu/parowania/efektów i pełnych potrzeb/roli; pozostałe markery bez zmian. Fabularna integracja odłożona wg D019.

2026-12-10 | COMBAT-001B | Alpha 0.3.91 WIP. 0.3.90 b06acb8 main/CI/Pages success. GMS M08: lekki/ciężki zapowiadany 4/6 ticków, cel zamknięty; blok przy trafieniu, parowanie bronią 8 E, kontra 8 E/+25% po skutecznym parowaniu (8 ticków), unik 10 E na sąsiednie wolne pole, kolizje; brak regen podczas przygotowanej obrony, log 8 wpisów, HUD/touch/P/Q/R. Schema10/encounter v1 nowe opcjonalne pola; bez respawn, bez fabuły. Czas/redukcje/AI robocze, Node i Chromium regresje dodane; CI/Pages pending, Android otwarty.

2026-12-10 | PARTY-001B | Alpha 0.3.92 WIP. 0.3.91 7ea67ec Pages success, CI failure w tests/prologue-map.mjs: player.vitals.energy undefined po zmianie windup. Inicjalizacja vitals przed walką. Wymóg użytkownika: Jason ustępuje graczowi (bok lub swap w korytarzu, hold zachowany; wróg nadal blokuje), interpolacja 235ms i walk CTL z logicznych kroków, portret CTL po lewej, HP/E, płynny flyout 180/220ms, aria/inert i reduced motion, osobny HUD walki. Node/Chromium regresje dodane; schema10 bez zmian, CI/Pages pending, Android otwarty.

2026-12-10 | MOVEMENT-001 | Alpha 0.3.93 WIP. 0.3.92 CI/Pages success. Użytkownik: docelowy joystick, płynniejszy ruch, skosy. 8 sektorów z histerezą, domyślny joystick nowych gier, legacy dpad zachowany, czas 125/177ms skala udźwigu/needs, synchronizacja logicznego i wizualnego kroku, liniowa interpolacja, redraw 24ms przy ruchu, bufor klawiatury. Diagonal bez ścinania narożników, zamkniętych drzwi, bram, portali, różnic Z; ustępowanie Jasona po skosie. CTL 4 kierunki, A*/mapa strategiczna kardynalne. Regresje Node/Chromium, CI/Pages pending; Android otwarty.

2026-12-10 | PATH-001 | Alpha 0.3.94 WIP. 0.3.93 CI/Pages success. Preferencja rzeczywistych dróg MFS i legacy: A* osiem kierunków, octile, binary heap, koszty 1/1.28/1.55/1.65/1.75 jako roboczy wybór, bez zmiany prędkości. Wspólne narożniki/Z/drzwi/bramy/portale, omijanie aktywnych wrogów, klik/minimapa, pauza, bez automatycznego replanowania; Jason BFS i strategic zachowane. Node synthetic i rzeczywiste MFS, Chromium kliknięcie, SW aktualizacja. CI/Pages pending, Android otwarty.

2026-12-11 | COMBAT-001C | Alpha 0.3.95 WIP. 0.3.94 CI/Pages success. Użytkownik zatwierdził mobilny klaster akcji po prawej, joystick po lewej, ukrycie zbędnych przycisków; PC LPM/PPM hold/ŚPM, Shift/Ctrl kombinacje, zachowano klawiaturę, pauzę i wszystkie 6 akcji. HP/E i intent, SVG ikony własne, bez inspiracji pozostałą zawartością referencji; formuły/save bez zmian. Testy Chromium mobilny/desktop, SW. CI/Pages pending; fizyczny Android otwarty.

2026-12-11 | COMBAT-001D | Alpha 0.3.96 WIP. 0.3.95 CI/Pages success. Zdarzenia z rozstrzygnięć, faktyczna utrata HP, CTL 6 klatek, kierunek, lunge/recoil/brightness, liczby, etykiety, upadek NPC. Prewarm, ograniczone efekty, pauza, reset kampanii. Formuły i schema10 bez zmian. Node/Chromium regresje dodane; CI/Pages pending, Android i odbiór wizualny otwarte. Crit/loot/urazy otwarte.

2026-12-11 | COMBAT-001E | Alpha 0.3.97 WIP. 0.3.96 CI/Pages success. FIX Jason po rekrutacji wyłączony z automatycznej rozmowy, Rozmawiaj w flyout zasięg2; inne priorytety zachowane. Ciało scout HP0 w zapisanej pozycji, jedyne źródło łupu inventory aktora, transfer M07, wyczyszczenie slotów, jakość/stan/pochodzenie, legalny łup, brak regeneracji, wcześniejsze HP0 kompatybilne. Node/Chromium testy dodane, SW, CI/Pages pending, Android otwarty. Brak innych NPC loot.

2026-12-11 | PARTY-001C | Alpha 0.3.98 WIP. 0.3.97 CI/Pages success. GMS M07/M10/M11: inventory Jasona, transfer ilości z zachowaniem proweniencji, equip/unequip, żywność/woda/medykamenty z własnego ekwipunku i leczenie medykamentem gracza, zasięg2 poza walką, bez wskrzeszania. Udźwig i koszt ataku, ubranie +3 do istniejącego pancerza. Panel w flyout, schema10. Node/Chromium testy dodane, SW, CI/Pages pending, Android otwarty. Automatyzacja/role niepełne.

2026-12-11 | COMBAT-001F | Alpha 0.3.99 WIP. 0.3.98 CI/Pages success. GMS M07/M08: rear +25%, crit ×1.5; robocza kumulacja, szansa DEX/skill 2–20%, RNG i facing zapis encounter v1, istniejące trzy profile broni, wolniejszy miecz dwuręczny, wear 1/2 kontakt, blok/parowanie/odzież, 0% auto-unequip bez utraty. AI garda/HP/energia i wybór celu, feedback. Node regresje dodane; CI/Pages pending; Android otwarty. Brak dystansu/urazów i nowych broni.

2026-12-11 | COMBAT-001G R1 | Alpha 0.3.100 WIP. 0.3.99 CI/Pages success. GMS M07/M08: fizyczny łuk krótki i strzały, strzał 5E, zasięg6, celowany wolniejszy, DEX/skill/dystans, ray kolizji, sojusznik blokuje zwolnienie, 60% odzysk ground delta z proweniencją, Jason assist; CTL łuk proceduralny, pocisk prezentacyjny, rozstrzygnięcie przy strzale. DEV kit osobny, hunt w nowych kampaniach. Node testy dodane, SW; CI/Pages pending. Bez ręcznego celowania, friendly-fire toggle, innych łuków, rzeczywistego czasu lotu i dedykowanej animacji naciągu. Android otwarty.

2026-12-11 | POLISH-001 | Alpha 0.3.101 WIP. 0.3.100 CI/Pages success, fizyczny feedback 9 punktów. Bazowy krok 250ms, skos354ms, Jason diagonal i osobny tick, wspólny czas/obciążenie, chords PC, lerp kamera, bez toast sukcesu. Fix legacy shortbow/arrow przez spójne wersje katalogu/łańcucha inventory i SW, migracja zapisów, parametry łuku. Wspólny dialog inventory bohater/Jason, transfer i leczenie zachowane, stała wysokość, szczegóły details, odstęp stat. Testy Node/Chromium dodane; CI/Pages pending. Robocze tempo 4 pola/s, fizyczny odbiór otwarty.

2026-12-11 | POLISH-001 R2 | Alpha 0.3.102 WIP. Jason podąża do dystansu Manhattan 2, bez odwrotu przy celowym podejściu, zasięg bojowy 1. Regresje diagonal i interakcji; cache bump. 0.3.101 CI failure (browser), Pages success; nowe CI/Pages pending. Reset DEV otwarty.

2026-12-11 | 0.3.103 POLISH-001 R3: reset całego osobnego DEV z potwierdzeniem (menu/testy), spawn 81,85, bez dotykania kampanii/legacy; naprawa cache 1.8.0 i regresji chord/release. 0.3.102 CI failure offline-shell; 0.3.101 browser chord timeout. Nowe CI/Pages pending. Regresje: anulowanie, uszkodzony DEV, czysty stan, izolacja kampanii.

2026-12-11 | 0.3.104 POLISH-001 R4: bufor jednego krótkiego tapu joystick/D-pad podczas cooldown, bez zmiany tempa/kolizji; anulowanie przy stop/cancel/blur, regresja szybkiego nawrotu. 0.3.103 Node/offline PASS, Pages PASS, browser timeout joystick; 0.3.104 CI/Pages pending. Następnie PARTY-002 po stabilizacji.

2026-12-11 | 0.3.105 POLISH-001 R5: 0.3.104 Node/offline/Pages i campaign-browser PASS (reset DEV), joystick/pointer route PASS, chord timeout na Window (brak matches). Bezpieczne guards, test body/Window i brak błędów, poprawny status wersji HUD, cache bump; nowe CI/Pages pending. PARTY-002A po stabilizacji.

2026-12-12 | 0.3.106 PARTY-002A: 0.3.105 CI/Pages PASS (48812729954/48812727952); POLISH zamknięty technicznie. Wspólny zegar potrzeb Jasona (tick/podróż/odpoczynek), GMS M10 3/5/4 i 0,75/1/1,5, hold low, regeneracja wspólnego odpoczynku do 2 pól, HUD potrzeb/kar, schema10; testy regresji dodane, CI/Pages pending, Android otwarty. B: autonomiczne zapasy.

2026-12-12 | 0.3.107 PARTY-002B: 0.3.106 CI/Pages PASS (48978465678/48978464519). Autozapasy Jasona z własnego inventory, próg <=50, po jednej porcji wody/żywności na aktualizację zegara poza walką/pauzą, bez leków, przełącznik zapisywany domyślnie ON, liczniki HUD, regresje; schema10, CI/Pages pending, Android otwarty. Dalej PARTY-002C rozkazy.

2026-12-12 | 0.3.108 PARTY-002C: 0.3.107 CI/Pages PASS (48980218604/48980217784). Guard przy bohaterze do 2 pól, atak bez pościgu; retreat lokalnie od orka do 4 pól, poza walką follow; ciężki HP <=25% (M10) tymczasowy retreat przy assist/guard; rozkaz trwały, brak zmiany schema10, UI 5 rozkazów, regresje. CI/Pages pending, Android otwarty. Dalej PARTY-002D role.

2026-12-13 | 0.3.109 PARTY-002D: 0.3.108 CI/Pages PASS (48984671655/48984670648). GMS M11 katalog 10 ról, 3 aktywne łączone (wojownik, obrońca priorytet guard w assist, strzelec wymaga łuku/amunicji), UI poza walką, default warrior/migracja, bez premii M05; pozostałe 7 katalog. Regresje, schema10, CI/Pages pending, Android otwarty. Dalej COMBAT-002.

2026-12-13 | 0.3.110 COMBAT-002A R1: 0.3.109 CI/Pages PASS (49102179025/49102177844). M08/M10: krwawienie (ciężkie/kryt. cięte, kryt. strzała; 6×1 HP/s), spowolnienie (ciężkie obuchowe; 4s ×0,8 ruch), odświeżanie bez stack, bandaż, pause/save, HUD, obrażenia okresowe poza walką; wartości alpha. Schema10, regresje dodane; CI/Pages pending, Android otwarty. Dalej pozostałe efekty/urazy.

2026-12-13 | 0.3.111 COMBAT-002A R2: 0.3.110 CI/Pages PASS (49102730222/49102728822). GMS M08: stun 2s (kryt. obuch), stagger 1s (ciężki kryt. cięty), weakness 5s (kryt. strzała; physical×0,9, regen×0,75); blokady akcji/ruchu, przerwanie windup orka, UI, pause/save, 5/8 efektów. Parametry alpha, schema10, regresje dodane; CI/Pages pending, Android otwarty. Dalej rozbrojenie/panika/przewrócenie.

2026-12-13 | 0.3.112 COMBAT-002A R3: rozbrojenie 4s (kryt. kontra, pięści zamiast broni), panika 5s (ciężki cios HP<=25% lub kryt. morale<=25; AI odwrót, gracz bez ofensywy), przewrócenie 3s (ciężki obuch >=12 HP, blok ruchu/akcji). 8/8 katalogu M08, schema10, testy dodane. CI/Pages pending, Android i animacje otwarte. Dalej odbiór i COMBAT-002B.

2026-12-13 | 0.3.113 COMBAT-002B R1: 0.3.111 CI/Pages PASS; 0.3.112 Pages PASS/CI FAIL (test expiry: 1s bleed pozostaje po panic). Poprawa testu; M08 4/13 typy aktywne, pięści szybsze, greatsword reach2 z LOS/ally guard, HUD i szczegóły broni, koszty/wzór bez zmian; CI/Pages pending, Android otwarty. Dalej nowe typy po assetach.

2026-12-13 | 0.3.114 COMBAT-002B R2: 0.3.113 Node PASS, browser FAIL combatLight (hero/scout overlap, reach>=1). Separacja na wolne pole, regresja; buława 18/reach1, młot 28/reach2, obuchowe, CTL robocze, katalog M07 53, DEV kit wyłącznie sandbox, 6/13 typów. CI/Pages pending; Android/odbiór art otwarte.

2026-12-13 | 0.3.115 COMBAT-002B R3: 0.3.114 CI/Pages PASS (49105411394/49105409872). Sztylet 12/kłute/reach1, topór 1H 20/cięte/reach1, topór 2H 30/cięte/reach2; balans alpha, CTL robocze, DEV kit, M07 56, M08 9/13. Regresje gear/combat/CTL, schema10, CI/Pages pending. Dalej włócznia/halabarda, potem łuk długi/kusza.

2026-12-13 | 0.3.116 COMBAT-002B R4: 0.3.115 CI success, Pages cancelled. Włócznia 19/kłute/reach3, halabarda 27/cięte/reach2, dwuręczne, LOS/ally guard, CTL robocze, DEV kit, M07 58, M08 11/13. Regresje gear/combat/CTL, schema10, CI/Pages pending. Dalej łuk długi/kusza.

2026-12-14 | 0.3.117 COMBAT-002B R5 WIP: 0.3.116 CI/Pages PASS (49106138791/49106137982). Longbow 23/r9, crossbow 30/r8/bolt, ammo/AI/UI/reload cooldown, DEV kit, 13/13 M08, M07 61. 14 SVG icons offline, CTL poses per weapon family, disarm hide/knockdown visual, fix range>8 & cooldown on break. Regresje dodane; CI/Pages pending, fizyczny Android/visual QA i dokładniejsze animacje otwarte. Dalej odbiór COMBAT-002B, COMBAT-002C.

2026-12-14 | 0.3.118 COMBAT-002C R1 WIP: 0.3.117 CI/Pages PASS (49258016051/49258013793). M05 8 umiejętności 0–100, próg 20+5U, XP odrębne; trafienie 4, chybiony strzał 1, skuteczna obrona 3 (balans), bez XP za odrzucone akcje. Hero/NPC, Jason 1H30, ork 1H10, reszta0; realne U w obrażeniach/crit/strzale, karta/HUD, save schema10, migracja/cache/regresje. CI/Pages pending; M04/specjalizacje/atuty i pełny M05 otwarte. Dalej odbiór i COMBAT-002D.

2026-12-14 | 0.3.119 COMBAT-002D R1: 0.3.118 CI/Pages PASS (49260547155/49260545474). DEV 2 orki (axe/mace), roster, wybór celu, niezależne HP/gear/cooldown/status/loot, wspólny windup slot z ID atakującego, kontra do źródła, Jason najbliższy cel, dynamiczne CTL/LOD; save schema10, migracja, testy dodane. CI/Pages pending; R2 równoczesne windupy/AI, Android/visual QA otwarte.

2026-12-14 | 0.3.119 R1 QA: CI 49265101668 FAIL w PARTY-002D (rola obrońcy a filtr dystansu); przywrócono taktykę w aktywnym starciu z żywym wrogiem, niezależnie od zasięgu ataku. Cache v2, nowe CI/Pages pending.

2026-12-14 | 0.3.120 COMBAT-002D R2: 0.3.119 CI/Pages PASS (49265406938/49265405279). Niezależne windupy (legacy pending + extraPending), fokus obrony, parry/dodge do źródła, równoczesne rozstrzygnięcia, przerwanie pojedynczego ciosu, HUD wielu zagrożeń, save schema10/cache, regresje. CI/Pages pending; Android/visual QA i AI R3 otwarte.

2026-12-14 | 0.3.121 COMBAT-002E R1: 0.3.120 CI/Pages PASS (49276231289/49276229375). AI: rozdział celów wg dystansu/presji, ograniczony BFS pozycji/tyłu, zasięg broni wręcz i LOS przy trafieniu, odwrót energia<5 lub HP<=25% i morale<=25, cleanup kontry. Heurystyki alpha, schema10, regresje dodane; CI/Pages pending. Dalej dystansowe AI, koordynacja, poddanie, Android.

2026-12-14 | 0.3.122 COMBAT-002E R2: 0.3.121 CI/Pages PASS (49277078935/49277077377). AI łuk/kusza: pozycje z LOS, dystans, windup 4/6, amunicja/odnowienie, przerwanie strzału bez ammo loss, backup sztylet/pięści, tarcza/unik bez parry, DEV 2 strzelców, HUD/save schema10. Balans alpha, regresje dodane; CI/Pages pending. Dalej koordynacja, poddanie, Android.

2026-12-14 | 0.3.123 COMBAT-002E R3 WIP: osłona strzelca przez wybór bezpośredniego zagrożenia (2 pola, lokalne wsparcie), kara za zajęcie czystej linii strzału w ograniczonym BFS, DEV wojownik + kusznik, bez zmiany schema10/kampanii; progi alpha. Regresje dodane; CI/Pages niepotwierdzone. Dalej odbiór koordynacji, poddanie NPC (R4), style walki i Android.

2026-12-14 | 0.3.124 COMBAT-002E R4 WIP: trwałe poddanie żywego NPC, morale kontekstowe (HP/straty/przewaga/energia/panika), presja i brak odwrotu lub przewaga, cleanup ciosów/kontr/celów, brak autoataku/zwłok/ponownego aggro, HUD/marker, schema10, regresje dodane; progi Alpha. CI/Pages pending. Dalej odbiór, jeńcy/interakcje, style AI, Android.

2026-12-14 | 0.3.125 COMBAT-002E R5 WIP: 7 profili (6 + domyślny), parametry ataku, rezerwy, celu, pozycji, dystansu, morale/kapitulacji; DEV wybór A/B, HUD, save schema10, legacy i prolog bez zmiany domyślnych reguł. Robocze preferencje M08/M21, nie klasy ani pełna osobowość. CI/Pages pending; odbiór AI/Android, jeńcy i tutorial otwarte. Korekta referencji GMS: walka i poddanie M08, AI lochów M16, osobowość M21; M15 podróże.

2026-12-14 | 0.3.126 COMBAT-002F R1 WIP: panel poddanego NPC przy 1 polu, rozbrojenie broni/tarcz na ziemię z metadanymi, uwolnienie trwałe bez ponownego aggro, HUD/marker, schema10; bez automatycznej zmiany własności/reputacji. Uwolniony pozostaje lokalnie neutralny; transport/jeńcy/dialog/prawo dalej. Regresje dodane; CI/Pages pending.

2026-12-14 | 0.3.127 COMBAT-002F R2 WIP: jeniec po rozbrojeniu, follow/hold, lokalny ruch BFS/kolizje/bez portali, odległość 2, nadzór bohater/Jason 6 pól, 48 ticków bez nadzoru => zerwanie eskorty (neutralny NPC), HUD/marker, schema10, regresje. CI/Pages pending; transfer map, fizyczna ucieczka, rozmowy/prawo dalej.

2026-12-14 | 0.3.128 CIN-INTRO-001 / PROLOGUE-002 R1: zatwierdzone teksty PL, 7+6 kart (165/105 s), 13 lokalnych SVG 1600×900, intro równolegle z bootem przy pierwszym uruchomieniu, replay w menu, prolog po kreatorze, bez lektora; pending/complete bez zmian, cache offline, regresje. CI/Pages pending; odbiór Android i docelowa oprawa malarska otwarte.

2026-12-14 | 0.3.129 COMBAT-002F R3 WIP: M12 dialog jeńca (rola, zasadzka/odmowa, zamiary), pamięć per NPC, brak ponawiania pytania po odmowie, dziennik źródło/data/niezweryfikowane, guard niewola/zasięg/pauza/walka, schema10, regresje. Bez nowych faktów lore i testów M05; CI/Pages pending; dalej wiedza/negocjacje/przekazanie. Bazą aktualny HEAD 0.3.128, intro/prolog zachowane.

2026-12-14 | 0.3.130 CIN-INTRO-001 R2: sześć zatwierdzonych ilustracji intro WebP 1600×900 (946438 B), assets/cinematics/v2, oryginalne kadry v1 zachowane, logo/prolog/teksty/czas/klucz intro bez zmian; cache 03130, test SHA i browser decode. CI/Pages pending; prolog art i Android otwarte.

2026-12-14 | 0.3.131 AUDIO-001 R1 WIP: zatwierdzony Strings of the Crown v3.0, moduł menu, 45%, wyciszenie/głośność lokalnie, pauza przy narracji/ładowaniu/grze/tle, osobny cache po pobraniu; bez zmian zapisu. Brak MP3 w GitHub (transfer binarny z runtime niedostępny), assets/audio/README.md zawiera SHA i nazwę. Po uploadzie test audio/Android/offline. CI/Pages pending; 0.3.130 CI PASS 49336557823.

2026-12-14 | 0.3.131 AUDIO-001 R1: Strings of the Crown v3.0 zatwierdzony i wgrany (bc32756), 4171275 B, Git blob 70e11a0 identyczny z oryginałem. Menu, 45%, pętla, wyciszenie/głośność lokalnie, pauza narracja/ładowanie/gra/tło, cache po pobraniu, bez zmian zapisu. Kod CI PASS 49338880645; upload Pages PASS 49349244973. Dodano regresje SHA-256 i odtwarzanie Chromium online/offline; wyniki/Android otwarte.

2026-12-14 | 0.3.132 ANIMALS-001 R1A WIP: 3 gatunki, 10 trwałych ID, siedliska, pasywne AI/ucieczka, lokalny save objects/schema10, wektorowe sylwetki/klipy i LOD, 6 definicji surowców + zasoby per zwierzę. Bez polowania i transferu łupu; R1B M08/M07, docelowe CTL/Asset Manager. COMBAT-002F odłożone na życzenie. CI/Pages pending.

2026-12-14 | 0.3.133 ANIMALS-001 R1B1 WIP: naprawa CI 0.3.132 (61→67 ITEM), wybór zwierzęcia i atak M08 light/heavy, rzeczywiste ammo/energia/cooldown/zużycie/XP broni, tusze M07 i trwałe zasoby, legalność unknown, hit flash, UI dotyk. CI/Pages pending; CTL/asset manager, M05 łowiectwo i test Android dalej.

2026-12-14 | 0.3.134 STARTUP-001 R1 QA: splash z koroną/Project Kingdoms/Krzysztof Linde Production i postęp etapów, prefetch OST/intro i oczekiwanie SW (limit awaryjny), czarny ekran dotyku, OST z gestu bez restartu przez 7 kart Wielkich Kronik do menu przy każdym uruchomieniu; prolog kampanii 6 kart bez zmian. Testy startu/reload/offline zaktualizowane; CI/Pages/Android otwarte. 0.3.133 CI/Pages PASS 49376341141/49376338561; ANIMALS R1B1 dalej WIP.

2026-12-14 | STARTUP-001 R1 QA: użytkownik potwierdził działanie nowego startu. Pages PASS 49378920300; CI 49378922332 FAIL: test desktop nie wykonał obowiązkowego dotknięcia (mainDev ukryty). Uzupełniono finishStartup(desktop), bez zmian runtime; ponowne CI pending. Odbiór offline i pełna regresja nadal otwarte.

2026-12-14 | 0.3.135 ANIMALS-001 R1B2 WIP: 3 atlasy SVG, 4 kierunki×5 klipów×4 klatki=240 klatek, 12 idle, wspólny katalog/renderer, interpolacja, trafienie/śmierć, fallback R1A, CTL wyszukiwarka + odtwarzacz w Asset Managerze, cache. Art review; edycja atlasów przez repo. CI/Pages/Android otwarte. Dalej odbiór i M05/dzik.

2026-12-15 | Alpha 0.3.136 AUDIO-002 R1 QA: 4 zatwierdzone MP3 (Git blob identyczny z lokalnymi); OST1 start/menu, OST2 domyślna eksploracja, OST3 Skalisty Przesmyk/podziemia/ruiny, OST4 aktywny M08 z 5 s hold; crossfade 1.4/2.6 s, pamięć głośności/wyciszenia, pauza tła i narracji kampanii, cache audio niezależny od shell; OST1 preload, pozostałe po geście. Brak zmian save. Testy policy/hash, Chromium offline i M08 zaktualizowane; CI/Pages/odsłuch Android otwarte. ANIMALS R1B2 nadal WIP; 0.3.135 CI/Pages PASS 49404178052/49404176407.

2026-12-15 | Alpha 0.3.137 CIN-INTRO-001 R3 / MENU-001 R1 WIP: PC/mobile pełne kadry contain, pływające okno narracji z przewijaniem i ukryciem, 6 kart intro (160 s), logo jako osobny fade 4.1 s, menu z pejzażem isolation i lewym panelem CRPG; wszystkie funkcje, prolog, OST i save zachowane. CI/Pages/odbiór fizyczny otwarte. Poprzedni 0.3.136 CI/Pages PASS 49503295969/49503294544.

2026-12-15 | Alpha 0.3.138 STARTUP-001 R2 QA: wspólny ciemno-złoty styl boot/ready, identyczny emblemat i podpis produkcji, rzeczywisty progress 4 etapów, gotowość z przyciskiem oraz kliknięciem całej planszy, analogiczny panel ładowania kampanii. Bez zmian mechaniki startu/OST/narracji/save; bez nowych assetów. Cache 03138, test layout 3 viewportów; CI/Pages/Android otwarte. 0.3.137 CI/Pages PASS 49506261747/49506259989; użytkownik pozytywnie ocenił wygląd intro/menu.

2026-12-15 | Alpha 0.3.138 STARTUP-001 R2 QA: HEAD 5237292, CI PASS 49507079781 (Node/Chromium/offline), Pages build/deploy PASS 49507076469. Fizyczny Android i wizualny odbiór loading otwarte. PROLOGUE-002 R2 WIP: kontrakt 6 kadrów, 105 s, WebP 1600×900, cache/hash/testy; bez nowych assetów i zmian runtime. Następnie produkcja i odbiór ilustracji.

2026-12-15 | Alpha 0.3.139 PROLOGUE-002 R2 QA: autor zatwierdził sześć ilustracji; WebP 1600×900, 1 628 542 B, wszystkie 6 Git SHA zgodne z lokalnymi plikami. Ścieżki v2, cache 03139, wersje importów i regresje hash/wymiarów/Chromium offline; v1 i intro zachowane, tekst/czas 105 s, muzyka i save bez zmian. CI/Pages oraz odbiór Android otwarte. Kolejno dedykowane tło menu / odbiór.

2026-12-15 | Alpha 0.3.140 ENVIRONMENT-001 R1 WIP + QA: 0.3.139 Pages PASS 49521462592, CI FAIL 49521464992 (brak legacy narrative 1.2.0 w cache); przywrócono alias. GMS M28 360/4×90, deterministyczna dobowa pogoda, HUD i prototyp atmosfery na zewnątrz; minimapa kampanii 3 stany, LOS, pamięć mapa/piętro w opcjonalnym polu schema10, DEV bez mgły. Nowe testy Node, CI/Pages/Android otwarte. Pełna maska gry/strategiczna, sezonowe assety i efekty mechaniczne następne.

2026-12-15 | Alpha 0.3.141 PROLOGUE-002 HOTFIX: zgłoszenie Android, nieaktywne przyciski prologu. 0.3.140 Pages PASS 49522877599, CI FAIL 49522880255 (campaign-browser: 1/6 zamiast 2/6). Przyczyna: dwa URL modułu narrative (1.2.0/1.2.1), niezależne instancje ESM nadpisywały onclick. Jeden narrative 1.2.1 i startup-intro 1.2.1, cache 03141, zachowano starsze aliasy. Regresja statyczna jednego URL i dotykowe testy pion/poziom wszystkich przycisków; CI/Pages/Android otwarte. Bez zmian ilustracji, fabuły, save i ENVIRONMENT R1.

2026-12-15 | Alpha 0.3.142 ENVIRONMENT-001 R2A WIP: autor potwierdził przyciski Android; 0.3.141 CI/Pages PASS 49523738387/49523736480. Mgła planszy Skalistego Przesmyku w kampanii: maska 384×384, nieodkryte krycie 100%, pamięć alpha180, miękki brzeg wewnątrz widoczności. Wspólny LOS/minimapa, filtrowanie aktorów/fauny/loot/FX i śladu trasy, zapis schema10, DEV bez maski, bez zmian AI/kolizji. CI/Pages/Android otwarte. R2B pozostałe mapy i kontrola wiedzy.

2026-12-15 | Alpha 0.3.143 PERF-001 R1 WIP: Android zgłasza lag; R2A CI/Pages PASS 49527602107/49527600467. Cull przed renderem: indeks sum odkrycia O(1), pomijanie nieodkrytych sektorów, statycznych sprite/cieni z uwzględnieniem anchorów, wody/ognia poza obserwacją; ograniczone animacje aktorów, overview kampanii na żądanie, DEV bez mgły. Shared assety nadal dekodowane z góry; częściowo odkryty chunk budowany w całości. Testy liczników i cache, bez pomiaru FPS Android; CI/Pages otwarte. R2: profilowanie, budżety DPR/assetów wg pomiarów.

2026-12-15 | Alpha 0.3.143 | STORY-001 preprodukcja WIP: autor chce przejść do fabuły przesmyku. PERF R1 CI/Pages PASS 49529397473/49529394927, fizyczne FPS i dalsza optymalizacja otwarte. R2A mgła działa wg autora; ENV R2B/R3/R4 otwarte. Odczyt PROLOGUE-001, Lore Bible 0.3, GMS M12–14, 7 POI i dialog/quest pilot. Projekt rozdziału w docs/story/STORY_001_DRAFT.md, niezatwierdzony; bez zmian runtime, zapisów i kanonu. Najpierw ustalić decyzje narracyjne i dialog przebudzenia.

2026-12-15 | Alpha 0.3.143 | STORY-001A WIP: autor zatwierdził wariant B (D020): obowiązkowa początkowa sekwencja z Jasonem, potem swoboda zadań/metod/momentu wyjścia. Projekt przebudzenia i rozgałęzionego dialogu zapisany w docs/story/STORY_001A_AWAKENING.md; teksty, animacja, stan zdrowia i integracja robocze, bez zmian runtime. PERF R1 CI/Pages PASS 49529397473/49529394927; dalsze FPS/ENV otwarte.

2026-12-15 | Alpha 0.3.144 STORY-001A R1 QA: autor zatwierdził inscenizację D021. Wygaszenie slajdów do #000 (także skip), czarny handoff przez przygotowanie mapy, fade-in, bohater na istniejącym posłaniu (80,86–87), CTL sleep/rise (12 klatek, 8 fps)/idle/walk, powrót wizualny do spawn 81,85, auto-dialog Jasona, blokada input/symulacji aż do zamknięcia rozmowy. Stan awakening pending/complete tylko nowe kampanie; legacy/DEV bez zmian. Dialog tymczasowy bez rekrutacji z dystansu, quest/zdrowie/audio środowiska do R2. CI/Pages/Android otwarte. PERF/ENV nadal otwarte.

2026-12-15 | Alpha 0.3.145 STORY-001A R2 QA: 0.3.144 Pages PASS 49537463632; CI FAIL 49537465243 (touchControls widoczny w przebudzeniu); jawne ukrycie/inert. Wieloczęściowe węzły dialogu, Kontynuuj i licznik, odpowiedzi dopiero po ostatniej stronie, bez zmian pamięci przy przewijaniu; osobny dialog otwarcia Jasona z ratunkiem, Minarolem/Złotym Paktem, dawną służbą i 6 gałęziami Lifepath, bez spoilerów. Zakończenie po obowiązkowym rdzeniu i opcjonalnych pytaniach; normalne dialogi/rekrutacja w zasięgu bez zmian. Quest, zdrowie, rekrutacja w scenie otwarte. CI/Pages/Android do odbioru.

2026-12-15 | Alpha 0.3.146 STORY-001A R2 HOTFIX: autor zgłosił przycięcie długiej wypowiedzi/odpowiedzi na Androidzie. 0.3.145 CI/Pages PASS 49539815935/49539814580. Panel ma jawną wysokość i grid minmax(0,1fr); tekst oraz lista odpowiedzi niezależnie przewijane, pojedynczy Kontynuuj stale dostępny, fokus i klawisze przewijania. Test Chromium: Złoty Pakt, 320×568/853×394, długi tekst 24px, gest dotykowy CDP, zasięg przycisku i lista odpowiedzi. Bez zmian dialogu/quest/save. CI/Pages/Android otwarte.

2026-12-15 | Alpha 0.3.147 STORY-001A R3 QA: 0.3.146 CI/Pages PASS 49542302364/49542299861, autor przyjął poprawkę. Pamięć UI used per NPC/kampania (osobno od choices/seen), przygaszenie wybranych opcji bez blokady, wspólne tematy i legacy fallback. Jason: powracające pytania przez rozmowę drużynową, zaproszenie w finale przebudzenia, rekrutacja przy zapisie zakończenia (wyjątek tylko scena/spawn/pending, idempotentny). Starsze kampanie bez przymusu rekrutacji, DEV i zwykła bliskość bez zmian. Testy Node/Chromium/offline dodane; CI/Pages/Android otwarte. Quest/zdrowie dalej.

2026-12-15 | Alpha 0.3.148 STORY-001B R1 QA: 0.3.147 CI/Pages PASS 49547109739/49547106409. D022: prolog kończy się ratunkiem rannego, walką z napastnikami, uwolnieniem zakładników i wspólną podróżą do Brzeziny; nie opuszczać przed rozwiązaniem. Main Na rozdrożu auto po przebudzeniu, śledzenie, odkrywanie celów, wraki/bagaż/ślady, osobny dialog rannego, narracyjna pierwsza pomoc i relacja o uprowadzonych, cel zwiadowcy z realnego stanu walki. WIP: quest nie kończy się po zwiadowcy, eskorta/obóz/uwolnienie/wyjście i Brzezina jeszcze nieaktywne. DEV/legacy bez wymuszania. CI/Pages/Android otwarte.

2026-12-15 | Alpha 0.3.149 STORY-001B R2 WIP: czterech aktorów obozu na istniejących markerach, AI/loot/kapitulacja i cel z realnego stanu, bez dowódcy. CI/Pages/Android i balans niezweryfikowane. R3/R4 otwarte.

2026-12-15 | 0.3.149 R2 QA: Pages PASS 49551281872; CI 49551282607 FAIL stary kontrakt continuationPending po zwiadowcy. Zaktualizowano regresję: wymagane cztery realne aktory na rzeczywistej mapie, kapitulacja i brak przedwczesnego finału. Ponowny CI otwarty; R3/R4 nadal otwarte.

2026-12-15 | Alpha 0.3.150 R3 WIP: akcja klatki, 3 cywile oraz powrót po rannego, lokalne podążanie poza walką, trwałe rekordy aktorów, cele M13. Bez członkostwa party i bez mechaniki jeńców. R2 poprawka Pages PASS 49551551888, CI w toku przy rozpoczęciu. R3 CI/Pages/Android, trasa, wydajność i odzyskanie grupy otwarte; R4 brak mapy Brzeziny.

2026-12-15 | 0.3.150 R3 QA: R2 CI/Pages PASS 49551553625/49551551888; R3 Pages PASS 49552004673, CI FAIL 49552006461: test used (20,23), outside cage interaction radius. Test now checks walkable adjacent tiles and reports actual rescue rejection. CI rerun pending; R4 remains blocked by missing Brzezina map.

2026-12-15 | Alpha 0.3.151 R3 WIP: cywile ustępują bohaterowi jak Jason, ruch diagonalny z istniejącą kontrolą narożników, pełny budżet wyszukiwania lokalnej mapy dla eskorty, ponawianie z cooldown, test ustępowania/podążania. R3 poprzedni CI przeszedł testy Node, browser w toku przy odczycie. Nowy CI/Pages/Android, pełna trasa i wydajność otwarte; R4 brak mapy Brzeziny.

2026-12-15 | Alpha 0.3.152 R4A WIP: żywy Jason i czterech cywilów w promieniu 6 pól, brak walki, wszystkie wcześniejsze cele, rozmowa końcowa Jasona i trwała decyzja o podróży. Quest celowo pozostaje in_progress do prawdziwego przejścia. R3 0.3.151 Pages PASS 49553296193, Node PASS, browser w toku przy odczycie. R4B wymaga mapy Brzeziny, transferu i QA; Android i pełna trasa otwarte.

2026-12-15 | BRZEZINA-001 P0: program roboczy 120×120, 48 parceli/24 zabudowane, 1 MQ/6 SQ/12 generatorów potrzeb, 3 alternatywne nadania i budowa etapowa. docs/BRZEZINA_001_PROGRAM.md. Bez implementacji mapy i mechanik. R3 CI PASS; R4A CI FAIL w finale (49553726516), Pages PASS; poprawić przed transferem.

2026-12-15 | BRZEZINA P1 r1 WIP: 120×120, 48 parceli (24 planowane zabudowy), 7 dróg, rzeka, most, las, plac/pastwisko, trzy zarezerwowane parcele; statycznie sprawdzono granice, brak nakładania i fronty. Preview/review, brak budynków, runtime i pełnego MFS. R4A QA: fixture scout uzupełniono x/y, diagnostyka predykatu; CI niezweryfikowane. P2 po odbiorze P1.

2026-12-15 | BRZEZINA P1 r2 WIP: na żądanie użytkownika odrzucono kurnikowy układ r1, zachowano archiwum. Kręty trakt, 9 połączonych dróg, rzeka/most, plac, strefy pól, naturalne zadrzewienia i podniesienia, 48 nieregularnie rozlokowanych parceli, 24 przypisane funkcje i 3 granty z tymi samymi ID. Wstępne maski i kontrola geometrii; r2 review, bez budynków i runtime. Następnie P2 wyposażone budynki, MFS/odbiór i transfer.

2026-12-15 | BRZEZINA P2 r3 WIP: organiczny układ r2 zachowany, 33 brył budynków na 24 parcelach, plan 39 kondygnacji MTL i portali w authoring/interior-plan.json. Brak stajni na p001. Profil buildings, wnętrza jeszcze nie skopiowane, runtime/transfer otwarte. Następnie kopiować wnętrza partiami i dopiero podnieść profil.

- 2026-12-15 | 0.3.153 AUDIO-003 R1: Web Audio SFX, ustawienia, integracja kroków i UI, cache, test policy; QA otwarte.

- 2026-12-15 | 0.3.154 QUEST-HUD/JASON-REACT R1: cele, reakcje, tracker, znaczniki, poprawka testu master audio; QA otwarte.

- 2026-12-15 | 0.3.155: QUEST-HUD R2 i TUTORIAL-001 R1, test policy, QA otwarte; poprzednie CI/Pages PASS.

- 2026-12-15 | 0.3.156 BOOT-RECOVERY R1: bump import quest-feedback, shell, diagnostyka i retry bez kasowania zapisów; QA otwarte.

- 2026-12-15 | 0.3.157 MENU-002/CREATOR-002: panele, DEV, audio, pergamin, CTL, etapy i testy UI; QA otwarte.

- 2026-12-15 | 0.3.158 RENDER-SEAM R1: snap chunków do fizycznych pikseli, test DPR 1.25, cache bump.

- 2026-12-15 | 0.3.159 CREATOR-002 R2: kafelki katalogowe CTL, próbki, kierunki, testy; QA otwarte.

- 2026-12-15 | 0.3.160 CREATOR-002 R3: osobny zarost, kolory, CTL, save, test policy; QA otwarte.

- 2026-12-15 | 0.3.161 R4: odzysk R3, skóra i kolory humorystyczne, test policy.

2026-12-15 | BRZEZINA P2 r4 WIP: 33 budynków, orientacje {"0":12,"90":8,"180":8,"270":5}, 6 rzeczywistych obszarów upraw 1010 kafli poza parcelami budowlanymi, 6 kompleksów gospodarczych i studni. Zachowane trzy granty. Plan wnętrz/portali przeliczony, fizyczny import jeszcze otwarty. Profil buildings; pełna walidacja MFS/rural, wizualny odbiór, stajnia, runtime otwarte. HEAD 0.3.161 CI FAIL asset-catalogs (odrębna regresja).

2026-12-15 | BRZEZINA P2 r5 WIP: uprawy na p002,p010,p011,p013,p014,p015,p016,p017; sześć zagrodowych parcel wydzielonych obok pól, młyn/piekarnia/dom przeniesione na wolne parcele. 1658 kafli upraw, 14 pól, 33 budynków, 46 parcel standardowych, 3 granty bez zmian. Statyczna geometria PASS; pełny MFS, import wnętrz i runtime otwarte.

2026-12-15 | BRZEZINA P2C r6 WIP: import wszystkich 39 kondygnacji MTL z obrotami, 383 obiekty, 725 dekoracji, 407 stanowisk, 39 portali. Manifest/review r6 połączone; 33 budynki, 14 pól/1658 m², 3 granty zachowane. Dodany tests/brzezina-map.mjs i niezależny workflow MFS/rural. Pełny test, publikacja i odbiór wizualny niepotwierdzone. R5 Pages PASS, główny CI FAIL. Następnie QA wnętrz, stajnia, pastwiska/ogrodzenia/plac, transfer.

2026-12-15 | BRZEZINA P2D r7 WIP: stajnia p055/b034 na południowo-zachodniej drodze (ok. 41 m w linii prostej od karczmy), zastępuje wolną p042, 34 budynki, 40 kondygnacji, 392 obiekty wnętrz, 743 dekoracje, 416 stanowisk wnętrz, 40 portali. Plac: studnia, 3 kramy, 2 ławy; 1 pastwisko 30 m², koryto, 7 stogów, 30 odcinków płotów, 14 stanowisk upraw. 119 obiektów infrastruktury, pola 14/1658 m², 3 granty bez zmian. Statyczny test dostępu PASS; dedykowany CI r6 PASS (0 ERROR/10 WARNING, rural 0), Pages r6 PASS, r7 QA i publikacja do potwierdzenia. Drugie pastwisko nie zmieściło się bez kolizji; zwierzęta runtime, odbiór art i transfer P3 otwarte.

2026-12-15 | ASSET-EXP-001 R1A/B WIP: Rural Expansion Pack — OTL 1.5 +32 typy/96 SVG, NTL 1.1 +24 typy/144 SVG (18 natura, 6 upraw × 5 stanów × 3 warianty), ATL 1.3 +12 materiałów/36 SVG. Razem +68 definicji/+276 SVG, wszystkie ścieżki sprawdzone w Git. Tagi i filtry Managera, korekta nieaktualnych asercji CTL 33/7. Brzezina r7 MFS PASS (0 ERROR/10 WARNING, rural 0), Pages PASS. Asset CI/Pages R1B w toku; grafiki review, brak integracji z rendererem Brzeziny. Następnie QA art, dalsze warianty architektury/OTL/NTL, P2E binding runtime i Map Viewer; P3 po odbiorze.

2026-12-15 | ASSET-EXP-001 R1C WIP: ATL 1.4, 36 brył zgodnych z MTL (25 unikalnych szablonów Brzeziny r7 + 11 wiejskich), 108 SVG, 100% pokrycia 34 budynków r7. Łącznie R1A–C +104 definicje/+384 SVG. Kategoria brył, testy wymiarów, wejść, wersji i orientacji. R1B Pages PASS, testy assetów przechodzą, CI zatrzymywał się na starym kontrakcie hero w campaign-browser; skorygowano fixture R1C, wynik CI otwarty. Art review oraz integracja P2E z rendererem nadal otwarte. Następnie QA, pakiety tematyczne R2 i binding mapy.

2026-12-16 | ASSET-EXP-001 R1C QA1 WIP: CI 49662122258/49662195832 FAIL; log campaign-browser: Beta utworzony z hair=long, stara asercja beard. Poprawiono jedną asercję, zachowano pełne deepEqual, runtime/save bez zmian. Commit 1cee16a, odczyt main potwierdza poprawkę; CI 49748064524 w toku przy kontroli. Pages R1C/QA art/Android/P2E otwarte. Najpierw pełny CI, następnie R2 i P2E, P3 po odbiorze.

2026-12-16 | BRZEZINA P2E1 WIP: ATL 1.4 binding 34/34 brył r7, 25 unikalnych, orientacje 0/90/180/270=12/9/8/5; exact MTL id@version + footprint, v1, fallback techniczny, deduplikacja obrazów i tryby Graficzny/Hybrydowy Map Viewer; r6 i geometria/save bez zmian. Regresje r6/r7 (14 pól, 1 pastwisko r7), transformacje Canvas i test Chromium przełączania scen. QA1 campaign-browser przeszedł, CI 49748064524 FAIL stare liczniki OTL/ATL/NTL; poprawiono 245/79/95 z katalogów. Commit P2E1 378966e, CI runtime 49749991828 oraz Brzezina 49749967017 w toku przy kontroli. Pages, rzeczywisty render/Android i art review otwarte. P2E2 OTL/NTL i runtime dopiero po QA.

2026-12-16 | P2E1 Node QA PASS: workflow 49749967017, r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, ATL 34/34, 25 sprite, 4 orientacje; browser i Pages otwarte.

2026-12-16 | BRZEZINA P2E2 WIP: NTL 1.1, 55 istniejących brzóz (3 warianty), 14 pól/6 gatunków i 18 grafik growing, 21 unikalnych obrazów; deterministyczne warianty, kotwica drzewa, margines/rowSpacing/clip pól, LOD z<3 proceduralny, fallback, wspólny cache obrazów. MFS/kolizje/mapa/save bez zmian; brak krzewów w danych r7, bez dosadzania. P2E1 CI 49749991828 FAIL na powrocie z wnętrza; przywracamy zapamiętany tryb zewnętrzny. Nowe testy Node i Chromium; commit 65b4d1e, Brzezina CI 49751629971 w toku przy kontroli, pełny CI/Pages/Android/art otwarte. P2E3 OTL potem P2E4 runtime.

2026-12-16 | P2E2 Node QA PASS: workflow 49751629971, NTL 55/55 drzew, 14/14 pól, 6 gatunków, 589 kafli, 21 obrazów; MFS r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0. Pełny CI 49751656957/Pages/Android otwarte.

2026-12-16 | BRZEZINA P2E3 WIP: OTL 1.5, 64/64 obiekty (8 modeli), 7 studni, 3 kramy, 2 ławy, koryto, 7 stogów, 30 płotów/231 m/86 segmentów (15 poziomych i 15 pionowych), 14 narzędzi/stanowisk pola. Wariant plain, ścisły typ/footprint/blocking, segmenty w obrysie, wspólne obrazy, fallback, inspekcja i tryby Viewer; 50 blokujących i 26 stanowisk bez zmian. P2E2 pełny CI 49751656957 PASS. Commit c2a2e0b, Brzezina CI 49753605379 i pełny CI P2E3 otwarte. Pages/Android/art otwarte. Następnie P2E4 runtime, P2F odbiór, P3 transfer.

2026-12-16 | P2E3 Node QA PASS: workflow 49753605379, MFS r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, OTL 64/64, 8 modeli, płoty 30/231 m/86 segmentów, 26 stanowisk. Pełny CI P2E2 49751656957 PASS; P2E3 49753625161, Pages/Android/art otwarte.

2026-12-16 | BRZEZINA P2E4A/B WIP, Alpha 0.3.162: final MFS 0 ERROR/10 WARNING/1 INFO, 41 scen, 34 budynki, 442 stanowiska, spawn 29,55. Osobny loader r7 z final gate i rural gate, manifest review/previewOnly zachowany, bez wpisu world.json; rejestracja i 54 grafiki ATL/NTL/OTL wyłącznie na żądanie DEV, raster terenu, głębia obiektów, crop LOD, wnętrza z istniejącego renderera. DEV menu i panel, lazy reload zapisu DEV, blokada zapisu/wczytania r7 do kampanii, SW moduły. Test Node 49755049557 PASS (loader/plan), commit 889c096. Pełny CI P2E3 49753625161 FAIL timeout combatControls w campaign-browser przed OTL; P2E4 CI 49755131933 w toku, nowy smoke DEV/reload w asset-viewer-browser. Nie potwierdzono jeszcze rzeczywistego ruchu/portali w Chromium, Pages ani Android/offline. Następnie QA P2E4, P2F odbiór, P3 transfer.

2026-12-16 | BRZEZINA P2E4C WIP, Alpha 0.3.163: pełny CI 0.3.162 49755131933 PASS (prolog/walka, ATL/NTL/OTL Viewer, DEV lazy load, renderer, zapis/reload i izolacja kampanii), Node final MFS/plan 49755049557 PASS. HUD zewnętrze=Lokacja. Nowy niezależny tests/brzezina-browser.mjs: rzeczywisty marsz z 29,55 do b010 (44,64), portal wejście/wyjście, zapis/reload, izolacja, 2 screenshoty. Workflow 49755690638 FAIL przed testem (Ubuntu 26.04 apt Microsoft 403); pin ubuntu-24.04, commit 0f40cd1, retry 49755833255 w toku; pełny CI 49755833332 w toku. Pages/Android/offline/odbiór art otwarte. Następnie QA P2E4C, P2F, P3/STORY R4B.

2026-12-16 | P2E4C Chromium PASS 49755833255: 24 rzeczywiste kroki, wejście/wyjście b010, zapis/reload i izolacja kampanii; 2 screenshoty, artefakt 16979475097. Pełny CI 0.3.163 49755833332 otwarty. P2F odbiór art/Android/offline nadal otwarte.

2026-12-16 | BRZEZINA P2F1 WIP, Alpha 0.3.164: runtime tekstur podłoża zamiast flat fill; 11 typów/14400 kafli, 12 materiałów ATL/36 obrazów (7 z Przesmyku, 3 rural, 2 nowe tilled_soil/pasture po 3 SVG), ATL 1.5 81 pozycji/240 SVG, 90 obrazów łącznie z 54 obiektów. Dane mapy, kolizje/save bez zmian. Most 32, woda 567, pola 1658/589 furrow, pastwisko 30; brzegi kierunkowe i gradienty. LOD overview 1440², detail 16×16×24px, cache <=12, deviceEdge. Node 49757983258 PASS. Pośredni CI 49757892646 FAIL brak wersjonowanych modułów w SW, uzupełnione. Pełny CI 49757983344 i Brzezina browser 49757983162 w toku (landscape/portrait/overview + portal/reload). Poprzedni 0.3.163 pełny CI 49755833332 PASS. Map Viewer jeszcze techniczny dla terenu, Pages/Android/art/offline otwarte. Commit c1faa39.

2026-12-16 | P2F1 Chromium PASS 49757983162: textured detail, portrait, bounded cache, baked overview; 24 kroki, portal b010, zapis/reload i izolacja kampanii PASS. Screenshoty artefakt 16980160898. Pełny CI 49757983344 nadal otwarty.

2026-12-16 | BRZEZINA P2F2 WIP, Alpha 0.3.165: NTL 1306 dekoracji z 14 typów/42 SVG (103 koleiny, 24 trzciny, 46 omszałych kamieni, trawy/kwiaty/mech/liście/błoto); stały hash, wykluczenia budynków/infrastruktury/stacji/portali, bez zasobów/kolizji/map/save. Dekoracje w cache 12 chunków i overview; fale tylko widoczna woda detail >=16px, osobny zegar stop pauza/menu/offscreen. Node 49760285613 PASS (1306/42, final MFS 0 ERROR/10 WARNING/1 INFO). P2F1 pełny CI 49757983344 FAIL powracający idle overview Przesmyku, Brzezina 49757983162 PASS. Commit 94cbc73, pełny CI 49760319035 i browser 49760309080 w toku. Pages/Android/art/offline oraz teren Viewer otwarte. Następnie QA P2F2, odbiór i korekty, P3/R4B po odbiorze.

2026-12-16 | P2F2 Chromium PASS 49760309080: river ripples, pause, NTL dressing, camera pan, 24 kroki, portal b010, zapis/reload i izolacja kampanii. Artefakt 16979279601. Pełny CI 49760319035 nadal otwarty.

2026-12-16 | BRZEZINA P2F3 WIP, Alpha 0.3.166: 34 budynki/37 progów wg portali, 37 tras do dróg <=8 kroków (w tym wejścia przy drodze), 144 kafle wykończeń (approach/threshold/apron) tylko na darni, bez obcych działek/obiektów/stacji, 89 statycznych cieni (34 budynki/55 drzew). Warstwa wizualna w cache; NTL 1297 dekoracji po odsunięciu od wejść, 42 SVG; mapa/kolizje/save bez zmian. Node 49761053353 PASS (final MFS 0 ERROR/10 WARNING/1 INFO; rzeczywista przechodniość tras). P2F2 pełny CI 49760319035 PASS. Commit 40b4361; browser 49761098385 i pełny CI 0.3.166 jeszcze do potwierdzenia. Pages/Android/art/offline/teren Viewer otwarte. Następnie QA P2F3, odbiór art i korekty, P3/R4B po odbiorze.

2026-12-16 | D023 / AGES-001: autor chce ręcznie projektowanych map logicznych z automatycznym doborem podłoży i drugorzędnego tła. Kontrakt proponowany w AGES_1.0.md (profile/seed/wykluczenia/override/cache); Brzezina pilot, bez zmian MFS i migracji zapisów. P2F3 0.3.166 Node 49761053353, Chromium 49761098385 i pełny CI 49761107885 PASS. AGES jeszcze nie wdrożony; następny AGES-001A audyt i ekstrakcja wspólnego rdzenia, odbiór art/Pages/Android otwarte.

2026-12-16 | AGES-TEST-001A–D WIP, Alpha 0.3.167: ages_test_001 r1 manual/review, 112×96, meandrująca dolina, 8 wysokości, 3 drogi/866 kafli, 3 działki, 4 budynki/4 wnętrza, 27 brzóz, 39 stanowisk, 726 wody/42 mostu, pole 126 i pastwisko 80 m². Osobny loader final MFS + rural; brak world.json. AGES rural-temperate v1 przez wspólne parametryzowane renderery Brzeziny: seed tekstur/NTL/wariantów ATL/NTL, relief, przejścia, cienie/woda/LOD, deterministyczny plan; legacy seed 0. Menu DEV nowy seed/ten sam/wznów, osobny zapis i diagnostyka. Node CI 49764461517 job 153307298659 PASS: 0 ERROR/3 WARNING/1 INFO, 5 scen, seed 123456 1022 dekoracje/87 obrazów/22 wykończenia, różne seedy bez mutacji danych. Browser i pełny CI 49764461487 w toku. Commit 05243d9. Pages, realny Android/offline, odbiór art i uniwersalny rdzeń/profilowanie nadal otwarte.

2026-12-16 | AGES-TEST-001 Chromium PASS 49764461517: seed 4042690875/1021 dekoracji i 4124410166/1018, 22 wykończenia w obu, ten sam seed odtwarzalny; ruch, zapis/reload, overview, izolacja kampanii/DEV PASS. Artefakt 16983200437. Pełny CI w toku.

2026-12-16 | AGES-002 WIP, Alpha 0.3.168: organic rural-temperate v2 (v1 zachowany). Wspólna wizualna maska materiałów, ciągłe wagi 4 sąsiadów z narożnikami i warp <=0.13m/oś, bank/silt, most bez spill, 4m atlas mieszanych tekstur, relief po filtrze 5×5 i interpolacji, 22 finish cells w masce zamiast roundRect, 4 podłużne koleiny z medialnych linii dróg zamiast NTL pasków; woda FX tylko wnętrze rzeki. Chunk 16×16, 24px/m detail, 12px/m overview, cache <=12. MFS/save/mapa r1 bez zmian; Brzezina/legacy bez opt-in. Node 49766946650 PASS: 0 ERROR/3 WARNING/1 INFO, 989 dekoracji seed123456, 993 blended samples/297 shore, max delta relief .000067; v1 i determinism PASS. Browser 49766946650 i full CI 49766946595 w toku. Commit 54ac55b. Poprzedni full CI 0.3.167 49764461487 PASS. Pages/art/Android/offline otwarte; następnie QA i odbiór autora.

2026-12-16 | AGES-002 Chromium 49766946650 PASS. Rozszerzony 49767005027: 27648 pikseli / 0 różnic przy podziale maski syntetycznej, wejście b001 PASS, timeout przy wyjściu (test nie czekał na overlay). W 40fd7e7 dodano oczekiwanie, 0f06790 poprawiono stary tytuł/HUD wersji. Obejrzano faktyczne screenshoty traktu i podejścia (ciągłe koleiny i miękkie podłoże). Retry 49767539485 i full CI 49767539479 otwarte.

2026-12-16 | AGES-002 Chromium 49767539485 PASS: 45 kroków, portal b001 w obie strony, portrait przy rzece/most, 27648 px syntetycznego seam 0 różnic, seed i save/izolacja. Brzezina 49767539459 PASS. Artefakt 16983911401; obejrzano rzeczywisty zrzut rzeki, brzegi miękkie, most nadal schodkowy obrys (odrębna korekta). Pełny CI w toku.

2026-12-16 | AGES-003 WIP, Alpha 0.3.169: rural-temperate v3, v1/v2 zachowane. engine/ages-vegetation.js: BFS odległości do wody/dróg/drzew/zabudowy/pól/stref zastrzeżonych, wilgoć/relief/osłona drzew, wieloskalowy szum gęstości, 6 siedlisk, skupiska i dominujący gatunek kwiatów; wyłącznie NTL decorative/non-blocking, większe rośliny >=2 od zastrzeżeń/dróg/pól i >=3 od budynków, trzciny <=2 od wody. Offset/skala w kaflu, statyczny cache. Node 49769414085 PASS: seed123456 1378 dekoracji, 299 wysokich/72 kwiaty, 84 paprocie/28 trzciny, 108 obrazów; wilgoć near .913/far .241, gęstość las .270/łąka .129, skupiska .215/otwarte .038. MFS 0 ERROR/3 WARNING, organic v2/v1 bez regresji. Commit 3bb1e5d; browser 49769442759 i full CI 49769442344 w toku. Autor zaakceptował wygląd AGES-002 na Androidzie, full CI 49767539479 PASS. Następnie AGES-004 hydrografia/mosty; 005–007, Test AGES 2, Brzezina/R4B, 008 później.

2026-12-16 | AGES-004 WIP, Alpha 0.3.170: rural-temperate v4, v1–v3 zachowane. engine/ages-hydrology.js: ciągłość koryta pod przeprawą, odległość od brzegu i względna głębokość, płycizny/kolory, kamienie, heurystyka nurtu vs woda stojąca, deskowanie i krawędzie mostu z autorskiej maski, refleksy w kierunku nurtu tylko detail. Bez zmiany MFS/kolizji/save, Brzezina bez opt-in. Node 49770364382 PASS: 726 wody+42 pod mostem, 1 ciek/1 most poziomy, 16 odcinków krawędzi/8 słupków, 32 kamienie seed123456, względna głębokość .12 przy brzegu/.696 w głębi, syntetyczne jezioro bez nurtu. MFS 0 ERROR/3 WARNING, v3 1378 dekoracji bez zmian. Commit f2cfe28; browser 49770364382 i pełny CI 49770364744 w toku. AGES-003 49769442759 browser/49769442344 full CI PASS. Pages/art/Android/offline otwarte; następnie AGES-005 topografia.

2026-12-16 | AGES-004 Chromium 49770364382 PASS: nurt widoczny, przejście mostu, portal, seed/save/reload i izolacja kampanii. Artefakt 16985261187. Pełny CI w toku.

2026-12-16 | AGES-005 WIP, Alpha 0.3.171: rural-temperate v5; v1–v4 zachowane. engine/ages-topography.js: wieloskalowy hillshade z MFS, normalne, lokalna wypukłość/wklęsłość, interpolacja ekspozycji skał; rezerwacje/ciągłe maski, bez zmiany MFS/kolizji/save, Brzezina bez opt-in. Node 49771387090 PASS: 6972 płaskie/2991 łagodne/21 strome, 77 ekspozycji, 0 skarp w dolinie, syntetyczna skarpa 48 kandydatów, max skok światła .0008; MFS 0 ERROR/3 WARNING, v4 zachowany, 1378 dekoracji. Commit 8a76667; browser 49771504021 w toku, full CI 49771344351 do potwierdzenia. AGES-004 full CI 49770364744 PASS. Pages/art/Android/offline otwarte; następnie AGES-006 zabudowa, 007 biomy/Test AGES 2.

2026-12-16 | AGES-005 Chromium 49771504021 PASS: dodatkowe 90 kroków na wzgórze, syntetyczny seam 0/27648 px, most/portal/seed/save/reload i izolacja kampanii. Artefakt 16986336731. Pełny CI 49771503996 w toku.

2026-12-16 | AGES-006 WIP, Alpha 0.3.172: rural-temperate v6, v1–v5 zachowane. engine/ages-settlement.js: dobór wariantu ATL wg typu budynku, pierwszeństwo jawnego default Asset Manager, 13 ról i OTL visualOnly/decorative/nonblocking, ograniczone podwórza i detale na własnej działce, wykluczenia portali/stacji/tras/obiektów; bez zmian MFS/save. OTL 1.6 251 definicji/753 SVG (+6 typów, 18 SVG: mąka/plewy/wióry/sadza/zioła/słoma), pack ages-settlement-001. Node 49773260064 PASS: 4 role, 8 detali, 9 kafli podwórzy, 115/115 ścieżek grafik w katalogach (ATL43/NTL63/OTL9), test override ATL/OTL PASS, MFS 0 ERROR/3 WARNING. Commit 3c50e6b. Browser 49773260064, pełny CI 49773260129, Brzezina 49773259949 w toku. AGES-005 full CI 49771503996 PASS. Autor wymaga wszystkich grafik AGES w Asset Managerze, D024. Efekty proceduralne (maski/cienie/fale) nie są plikami, istniejące kamienie/deskowanie proceduralne do katalogizacji w dalszym QA. Następnie 007 biomy/Test AGES 2.

2026-12-16 | AGES-006 Chromium 49773260064 PASS: 6 wyszukiwalnych OTL, 3 warianty, edytowalny preview, runtime 8 detali/9 kafli podwórzy; portal/most/wzgórze/seed/save/izolacja. Artefakt 16986766182. Brzezina 49773259949 PASS. Full CI 49773260129 zatrzymał się na apt 403 (Ubuntu26.04, Node przed instalacją PASS); pin Ubuntu24.04 w 4f0b40e, retry 49773716420 w toku.

2026-12-16 | AGES-007A WIP, Alpha 0.3.173: 9 jawnych profili v7 (rural v6 identyczny, 8 nowych: liściasty/iglasty/mokradła/góry/wybrzeże/step/pustkowia/śnieg), engine/ages-biomes.js, ATL 1.6 97/288 (+16/48), NTL 1.2 103/465 (+8/24), pack ages-biomes-001; wybór w DEV, porównanie seed, metadane profilu/seed zapisywane z własnym save. Node 49775263977 PASS: 8 profili, 178/178 ścieżek z katalogów, 534–1645 dekoracji, MFS 0 ERROR/3 WARNING, rural v7==v6. Commit 79b7055, browser 49775445652 i full CI 49775445654 w toku. AGES-006 retry 49773716420 FAIL overview Przesmyku; ograniczono zbędne renderowanie tła przy statycznym DEV overview (bez zmiany symulacji), nie poluzowano testu. D024 obowiązuje. Pages/art/Android/offline otwarte. Następnie QA, Test AGES 2 — Dzika Dolina; mieszane regionalne biomy i proceduralne motywy hydrografii otwarte.

2026-12-16 | AGES-007B WIP, Alpha 0.3.174: Test AGES 2 — Dzika Dolina, ages_test_002 r1 review/previewOnly, 128×112, 240 drzew/6 gatunków, jezioro 807 m², rzeka 839 + most 27 m², 3 drogi/462 m², 20 wysokości 0–19 (0,5 m), bez działek/budynków/NPC. Stałe MFS, profil forest-coniferous v7 domyślny; wybór mapy/biomu i niezależne klucze save/seed/profile, Test 1 kompatybilny, brak world.json. Node 49776443523 PASS: 0 ERROR/3 WARNING/1 INFO, 2320 dekoracji, 82/82 grafik w katalogach, 2 akweny (1 nurt), 350 skarp/1292 stromych/1426 ekspozycji, 12450 osiągalnych kafli i wszystkie drogi. Commit 40ba1f1; browser 49776443523 w toku; Brzezina Node 49776258656 i browser 49776258580 PASS; Test 1 49776258681/full CI 49776258678 w toku. AGES-007A browser 49775445652 i full CI 49775445654 PASS, Manager 24/3, seed/profile restore. D024 obowiązuje. Dalej odbiór obu map, audyt proceduralnych motywów/biomów regionalnych, integracja Brzeziny/R4B; Android/offline/Pages otwarte.

2026-12-16 | AGES-007B browser 49776443523 PASS: 51 kroków przez most, overview, niezależne zapisy obu map, reload i powtórzenie seeda, zmiana profilu forest-coniferous→alpine (2359→1454 dekoracji, seed 1239955943). Artefakt 16987474453. Regresje Test 1 49776258681 i Brzezina PASS; full CI 49776258678 w toku.

2026-12-16 | AGES-007C WIP, Alpha 0.3.175: D024 hydrografia zarządzana v8 obu map DEV, v1–v7 zachowane. OTL 1.7 255/765 (+4 definicje/12 SVG), pack ages-hydrology-001: deski/poręcze/słupki/kamienie; engine/ages-hydro-assets.js, wybór wariantu z seeda + default Manager, clipping w masce, obrót, brak kolizji. Brak assetu oznacza partial/legacy fallback; maski/animacje pozostają proceduralne. Node 49778538459 PASS: 4 bindingi, override custom, brak wykryty, v7 bez zmian. Commit f3e2c55; Wild 49778538550, browser 49778538459, full 49778538594 do potwierdzenia. Full 0.3.174 49776258678 FAIL powracający timeout combatControls; izolacja fixture walki od przeżycia/drużyny w f8cd15e bez zmian asercji/runtime, CI 49778232651 w toku. Test 1/2 i Brzezina 0.3.174 PASS. Następnie QA, zakres regionalnych biomów, Brzezina/R4B. Pages/art/Android/offline otwarte.

2026-12-16 | AGES-007D WIP, Alpha 0.3.176: Dzika Dolina v9 regional (bazowy las liściasty + iglasty NE, mokradła jeziora, góry SE); 3 autorskie elipsy z feather, jawna kolejność, znormalizowane wagi, ciągły blend ATL meadow/forest-floor, ważona wilgoć/gęstość i losowanie NTL; MFS/kolizje/seed/save bez zmian. Test 1 v8, profile jednolite v1–v9 zgodne. Node 49792555828 PASS: 6441/3858/1965/2072 dominujących kafli, 3695 przejściowych, 2498 dekoracji, 131/131 ścieżek katalogowych, override ATL PASS, max skok .000209, 0 ERROR/3 WARNING. Commit ff944cf (poprawa importu); c0a45be trigger obu CI na wspólne AGES. Browser Wild 49792555828, Test1 49792640759, full 49792640947 w toku. AGES-007C oba browser i full 49778538594 PASS. Dalej odbiór i integracja AGES z Brzeziną/R4B. Pages/art/Android/offline otwarte.

2026-12-16 | AGES-007D Wild 49792555828 Chromium PASS: 73728 pikseli syntetycznego seam 0 różnic, wartości R 66/106/129 przy przejściu, 51 kroków przez most, zapis/wznowienie regionalnego i zmiana na alpine przy tym samym seedzie, izolacja map. Artefakt 16997605575. Test 1 Node PASS, browser/full otwarte.

2026-12-16 | AGES Brzezina A WIP, Alpha 0.3.176 (runtime bez zmian): AGES-007D Wild 49792555828, Test1 49792640759, pełny runtime 49792640947 PASS. Brzezina r7: adapter engine/ages-brzezina.js (rural-temperate v8, stały seed 0x42525a37; tylko zwalidowana mapa DEV), test tests/ages-brzezina-map.mjs (niezmienność geometrii/warstw, determinism, D024, odrzucenie r6/production), dedykowany workflow .github/workflows/ages-brzezina.yml. Commity 30278fa, fb0c8b8, bf328ca. CI 49793525684 w toku, 49793525604 runtime w toku. Następnie sprawdź CI, napraw błędy przed przełączeniem rendererów, podłącz adapter do ensureBrzezinaDev z zachowaniem starego wariantu i testem browser/portali/zapisu. Bez world.json, kampanii i R4B; Pages/art/Android/offline otwarte.

2026-12-16 | Brzezina A: CI 49793525684 FAIL na porównaniu relief z legacy null. 3bff74b: test porównuje każdy kafel z warstwą MFS, bez zmian runtime. Ponowny CI oczekuje.

2026-12-16 | AGES Brzezina A: test zgodności PASS, Alpha 0.3.176 (runtime bez zmian). AGES-007D Wild 49792555828, Test1 49792640759, pełny runtime 49792640947 PASS. Brzezina r7: adapter engine/ages-brzezina.js (rural-temperate v8, stały seed 0x42525a37; tylko zwalidowana mapa DEV), test tests/ages-brzezina-map.mjs, workflow .github/workflows/ages-brzezina.yml; commity 30278fa, fb0c8b8, bf328ca. CI 49793525684 FAIL: legacy relief=null, AGES Int16Array; korekta asercji na warstwę MFS 3bff74b. Ponowny CI 49793726312 PASS: 41 scen, 34 budynki, 55 drzew, 64 obiekty, 1062 dekoracje, 61 occupational, 172 ścieżki; 0 ERROR/10 WARNING/1 INFO. Geometria i katalogi potwierdzone. Następnie integracja adaptera z ensureBrzezinaDev z zachowaniem starego wariantu, browser/portale/zapis; R4B dopiero potem. Bez world.json i kampanii; Pages/art/Android/offline otwarte. Runtime CI 49793726317 niepotwierdzony.

2026-12-16 | AGES Brzezina B WIP, Alpha 0.3.177: domyślny AGES rural-temperate v8 seed 0x42525a37 w ensureBrzezinaDev; wybór klasycznego renderera w menu DEV, osobna preferencja localStorage, lazy MFS, diagnostyka canvas, zachowanie mapy/zapisów/kampanii. Cache shell 03177 + wersjonowany adapter. Commity 9f3c0ce,7b7055e,f69698d,d76db02,98a9de3. Test browser matrix ages/legacy: realny ruch, portale b010, save/reload, zmiana renderera bez resetu pozycji, izolacja kampanii; CI 49794657118 w toku; pełny 49794657287 w toku; Brzezina map 49794650807 PASS. AGES Brzezina A CI 49793726312 PASS: 41 scen,34 budynki,55 drzew,64 obiekty,1062 dekoracje,61 detali,172 ścieżki,0 ERROR/10 WARNING/1 INFO. Następnie QA B i odbiór wizualny; R4B po odbiorze. Pages/Android/offline fizyczny otwarte.

2026-12-16 | AGES Przesmyk B WIP, Alpha 0.3.178: użytkownik potwierdził Brzezinę; 49794657118 ages/legacy i full 49794657287 PASS. Przesmyk r2: adapter engine/ages-prologue.js forest-deciduous v8 seed 0x50524f32, projekcja zwalidowanej sceny (wall→rock wyłącznie wizualnie), organiczny terrain, roślinność, zarządzana hydrografia/topografia, wykluczenia obiektów/dressingu/spawn, stare skały i warstwy story/fog/FX pozostają. DEV domyślnie AGES, klasyczny wybór i osobna preferencja, kampanie celowo legacy do QA. Cache 03178. Commity aaf7b2b–6b6a639. QA map/legacy art/offline + browser movement/save/switch/overview: 49796670732 w toku; full 49796670633 w toku. R4B odłożone na żądanie użytkownika do odbioru Przesmyku; bez zmiany MFS/story/save. Pages/Android/offline fizyczny otwarte.

2026-12-16 | Alpha 0.3.178 — AGES Przesmyk B QA/WIP: HEAD kodu 825aa73 (cache 03178-v3); most 90 kafli przywrócony w projekcji pod logiczną drogą. CI 49797165954 PASS: Node plan 766 dekoracji, 82 ścieżki katalogowe, 1 most, 10 kolein, MFS 0 ERROR/6 WARNING/1 INFO; legacy art/offline shell 127 URL; Chromium movement/save/reload/legacy switch/overview/campaign isolation PASS, artefakt 16997499785. Pozostałe 4 workflow HEAD PASS. Pełny runtime 49796670633 PASS dla wcześniejszego commitu, offline Chromium 1740/1740; nie utożsamiać z pełnym CI końcowej korekty. Rozszerzono Node QA o dokładną maskę, oś i ciągłość logicznej przeprawy oraz brak generowanych dekoracji na moście (41c1662, CI jeszcze niepotwierdzone). Bez zmian runtime, MFS, story, save. DEV AGES, kampania legacy. Pages, fizyczny Android/offline i odbiór art otwarte; R4B dopiero po odbiorze Przesmyku.

2026-12-16 | Alpha 0.3.179 — BRZEZINA-INTERACTION R1A WIP (D025): autor chce zakończyć funkcjonalną Brzezinę przed R4B; niemal każdy sensowny obiekt ma oferować realną interakcję. Audyt: 442 stanowiska MFS, dotąd kind=inspect, sit tylko tekst, zbieractwo niepodłączone do Brzeziny. R1A: stały profil zasobów v1, publiczne łąki/lasy/brzegi, BFS od spawnu, poza działkami/uprawami/obiektami/portalami/stanowiskami; osobna dynamiczna warstwa i rezerwacje AGES/legacy, istniejące NTL/M07, zbiór do ekwipunku i trwałe taken w objects (bez respawnu), panel obiektów Brzeziny. Cache 03179. Commity 2b24e4a/a082c14. Node 49806620983 PASS: 221 zasobów/13 typów/27 grafik, determinism, ponowny zbiór odmowa, r6/r7 MFS/rural PASS. Chromium matrix 49806620990 PASS (zbiór tymi samymi ID w AGES/legacy, ruch, wnętrze, save/reload/switch); full 49806621029 w toku przy kontroli; Pages/fizyczny Android/offline otwarte. Przesmyk rozszerzony 49804998790 i 49804998948 PASS. Dalej R1B rzeczywiste siadanie/stacje, odrastanie M05/M28 i reszta interakcji; R4B wstrzymane do odbioru Brzeziny.

2026-12-16 | Alpha 0.3.180 — BRZEZINA-INTERACTION R1B WIP: systems/seating.js, wspólny panel MFS; 40 miejsc w 28 meblach (krzesła/ławy/taborety, 2 miejsca zewn.), stanowisko approach, capacity=1, wizualna pozycja na obrysie siedziska i CTL sit, kierunek wg powiązanego stołu lub podejścia. E/interakcja/ruch zwalnia miejsce. Sesja przejściowa: zapis na legalnym approach, po reload stojący; bez zmiany MFS/save schema i bonusów. NPC occupancy i płynny rise otwarte. Node 49807824895 PASS: wszystkie 40 stanowisk, odmowa z dystansu/powtórzenia, brak mutacji pozycji, save, zbieractwo 221/13/27 bez regresji. Pierwsze QA wykryło rozdzielone URL core w teście i brak player w starym fixture; poprawki 33dd2c4/c3b7952, cache 03180-v2. Browser rzeczywisty taboret i ława 49807915624, full 49807915496 w toku. R1A wszystkie 6 workflow PASS. R1B odbiór art/Pages/fizyczny Android/offline nadal otwarte. R4B odłożone; po QA R1C odrastanie M05/M28.

2026-12-16 | R1B QA: Chromium 49807915624 potwierdził taboret i ławę, CTL sit, wstawanie i bezpieczny zapis w obu rendererach. Końcowy reload FAIL: test zapisał na ławie, wrócił do 44,64 bez ponownego zapisu, oczekiwał 44,64. 8288beb dodaje zapis i asercję pozycji przed reload; ponowne CI oczekuje. Full 49807915496 oraz 3 AGES PASS. Bez zmian runtime. R1C po potwierdzeniu regresji; Pages/Android/art otwarte.

2026-12-16 | Alpha 0.3.181 — BRZEZINA-INTERACTION R1C WIP: R1B final 49812647234 Chromium AGES/legacy PASS, full 49812647287 PASS. R1C 4fd9b99/c4adad0: 221 węzłów/13 typów, odrost przez readyAt w objects (minuta zegara kampanii M28), bez ticków zasobów/offline; balans roboczy grzyby 24h/zioła 48h/owoce 72h. Stare taken bez czasu: pojedynczy cooldown od pierwszego load; bez zmiany schema10. M05: zielarstwo/zbieractwo +1 XP za skuteczny zbiór, próg 20+5U, cap100, karta postaci, reset między kampaniami; bez bonusu ilości i sezonowości. Node 49817149621 i 49817302727 PASS (13 typów, granica, pause, powtórzenie, legacy, próg XP, seating 40/28 i gather 221/13/27). Chromium 49817302715 (fixture zegara DEV + realny ponowny zbiór/karta), full 49817302641 w toku. Cache 03181-v2. Pages/Android/offline/odbiór art otwarte. R4B odłożone; po QA R2.

2026-12-16 | Alpha 0.3.182 — BRZEZINA-INTERACTION R2A WIP: R1C 49817302715/49817302641 i 4 pozostałe CI PASS. R2A 8097059/404b073: audyt 97 storage/31 bed, MFS station/approach + jawne prawa, ownerId=null nie daje dostępu. Pilot karczma pokój gościnny r1 (b001.f1.o1/o14), 2 monety/8h snu, prawo depozytu 24h od zapłaty, zwrot po wygaśnięciu, monety w receipts, brak resetu loot, brak przydzielania cudzej własności. M07/M11/M20/M28; ceny robocze, inne pokoje bez automatycznych praw, NPC occupancy odłożone, sleep bez animacji i bez regeneracji pobliskich towarzyszy (restNearby:false). Node 49821817666 PASS (97/31, opłata, brak środków/pauza, sen, trwałość i zwrot, odmowa prywatnych). Rozszerzony Chromium 49822108638 (fixture DEV, realny UI), Node 49822108217/full 49822108269 w toku. Rocky Pass 49821817815 FAIL wyłącznie instalacja Playwright: Microsoft apt 403; nowy run 49822108312. Cache 03182-v2. R4B odłożone; po QA R2B studnie/napoje, potem ogień/pozostałe.

2026-12-16 | Alpha 0.3.183 — BRZEZINA-INTERACTION R2B WIP: R2A 404b073 wszystkie 6 CI PASS (Chromium 49822108638, full 49822108269). R2B 63bdc21/4205156: publiczna studnia out062, 6 gospodarskich wymagających jawnego prawa; MFS draw_water/approach + weryfikacja pozycji, aktywnej gry, stanu postaci, typu i ownerId. Picie +25 nawodnienia, bukłak 3 porcje, wspólny panel PC/Android i istniejące M07/potrzeby; koryta nie są pitne; bez zmiany schema10, mapy ani potoku prologu. Publiczna studnia traktowana jako niewyczerpywalne źródło Alpha, bez animacji czerpania. Node 49823189904 i 49823254007 PASS (7 studni, odmowy, pełny bukłak, konsumpcja, zapis, regresje). Chromium rozszerzony 49823253823 (DEV fixture + realne przyciski/reload), full 49823253924 w toku; cache 03183-v1. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2C ogień i opał.

2026-12-16 | Alpha 0.3.184 — BRZEZINA-INTERACTION R2C WIP: R2B 4205156 Node/Chromium 49823253823/full 49823253924 PASS. R2C d337732/cc025eb: 17 palenisk (cook/light/warm/heat/fire), pilot piec karczmy b001.f0.o2 dla gościa z aktywnym noclegiem, inne prywatne bez prawa. Drewno z M07: 1 szt./120 min, dokładać do 480 min, fireUntil wg M28, wygaszenie bez zwrotu; +5 komfortu po 10 min ogrzewania, bez HP. Robocza sprzedaż drewna 2 monety/szt., początkowe 12 szt. bez auto-odnowy, fireStock/receipts w objects; brak nowych assetów, proceduralny żar, cache 03184-v1. MFS podejście/stan/ownership, nie rozpalaj kuźni jako pieca. Node 49824360508 i 49824438992 PASS (17, paliwo, dostęp, zapłata, upływ, komfort, zapis). Chromium rozszerzony 49824439144 (fixture DEV, realny zakup/ogień/żar/reload), full 49824438996 i AGES w toku. Brak animacji obsługi, pogody, NPC i produkcji opału, Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2D stoły i pozostałe.

2026-12-16 | Alpha 0.3.185 — BRZEZINA-INTERACTION R2D WIP: R2C d337732/cc025eb wszystkie CI PASS (Chromium 49824439144/full 49824438996). R2D e79078e/937c9a6/2c5ec53: 21 stołów eat MFS, 3 publiczne w karczmie b001.f0.o5/o7/o15; bar o1 order, jawny dostęp bez noclegu; pozostałe wymagają prawa. Chleb 3 monety/12 szt., ser 4/8, zgodnie z bazową wartością M07; skończony zapas foodStock, foodReceipts, bez auto-odnowy. Posiłek z własnego ekwipunku, chleb +15/ser +12 sytości, bukłak +25 nawodnienia, 5 min zegara, istniejąca konsumpcja bez darmowych przedmiotów. MFS approach i rewalidacja stanu, schema10, bez zmian map i assetów; cache 03185-v1. Node 49825875530 FAIL tylko regex komunikatu; 2c5ec53 poprawia asercję i eat station, Node 49826031525 PASS (21/3, zapłata/odmowa, konsumpcja, zapis, wyczerpanie, uprawnienia). Chromium rozszerzony 937c9a6 (realny zakup, droga, posiłek/reload) i full w toku. Jedzenie przy stanowisku na stojąco, bez animacji i NPC; siedzenie R1B zachowane. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R2E drzwi i bramy.

2026-12-16 | Alpha 0.3.186 — R2E WIP: R2D Node 49826031525 i Chromium 49825971115 PASS; full 49826031470 w toku. R2E d9c9ba8/78f1605: 34 portale drzwi, 37 pól zewn., wspólny stan doors dla obu stron i skrzydeł, panel wyboru/otwórz/zamknij, istniejąca kolizja ruchu, ochrona zajętego progu (gracz/NPC/party/ambient), zapis schema10. Lock/unlock tylko jawny owner gracz w rekordzie; obecne portale nie mają takich praw, brak kluczy, default open zachowany. MFS Brzezina F0 nie zawiera bram ani drzwi między pokojami; luk nie uznajemy za drzwi. Pełne prawa pomieszczeń i bramy wymagają rewizji mapy, odłożone do R4/R5. Node 49826860228 PASS (34/37, obie strony, okupacja, locked, pauza, dystans, zapis). Chromium rozszerzony 49826984911 (realny b010 close, kolizja, reload, open, przejście), full 49826984820 i pozostałe CI w toku. Cache 03186-v1. Bez zmian assetów/map. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3A.

2026-12-16 | Alpha 0.3.187 — R3A WIP: R2E Node/Chromium 49826984911/full 49826984820 PASS. R3A df52f03/da4e6db/c7a3c71: 55/55 autorskich drzew poza parcelami i rural, dostępne publiczne podejście, dekoracje wyłączone. Wyposażony axe, 30 min M28, min 15 energii i koszt 10, 3 wood, wear 5, +1 XP Drwalstwo M05 (20+5U), stan felled/felledAt w objects; NTL tree_stump, kolizja pnia zachowana, brak odrastania do R3B/rozwoju lasu, bez nowych assetów, schema10. Parametry robocze, topór z istniejącego zestawu DEV, nie z darmowej kampanii. Node 49827952214 FAIL stara liczba 54 grafik; poprawka testu do 55 (pień), 49828083934 PASS (55 drzew, wycinka, trwałość, XP, brak powtórki, zapis). Chromium 49827952349 (fixture i realny przycisk, zmiana renderera), full 49828083672 w toku. Cache 03187-v2; Android/Pages/offline/odbiór otwarte. R4B odłożone; po QA R3B rolnictwo.

2026-12-16 | Alpha 0.3.188 — R3B pilot QA: HEAD c58ce36, runtime 77de754, QA e341bc0/c58ce36. R3A Chromium 49827952349: rzeczywista wycinka PASS w wykonanym jobie, drugi job błąd instalacji; Node 49828083934 PASS. R3B: pole p011, marker out114, farm5, pszenica; umowa 12 monet na jeden plon, pierwsza istniejąca uprawa, kolejne siew 4 grain, pielęgnacja, wzrost 10080 min M28, zbiór 12 grain, praca 30 min, koszt 5 energii, M05 farming, trwały stan i grafiki wzrostu. Pozostałe pola bez prawa zbioru. Parametry robocze, bez transferu własności. Chromium 49831651628 PASS, full 49831797361 PASS, Node 49831797366 PASS po korekcie asercji. Android/Pages/offline/odbiór otwarte. R4B odłożone; następny R3C audyt rybołówstwa.

2026-12-16 | Alpha 0.3.189 — R3C QA WIP: runtime 54b4734, QA 1aab4a3/042de29. Rzeka: 220 dostępnych publicznych pól brzegu, 6 odcinków po 3 ryby, indywidualna odnowa po 1440 min M28, 30 min/połów, 1 grain, wędka wear 2, koszt energii 5, +1 XP fishing M05. Wędka 8 monet/2 szt., ziarno 3/12 w karczmie; surowa river-fish (istniejąca grafika OTL, bez konsumpcji przed obróbką). Trwałe renewAt, schema10; bez zmian map i nowych grafik. Parametry robocze, bez animacji/gatunków/pogody. Katalog 67→69, poprawka testu oraz zgodność wersji writerów umiejętności rolnictwa/drwalstwa/rybołówstwa. Node 49852703307 PASS (220/6, odnowa, brak przynęty/narzędzia, wspólny zasób, zapis, XP). Chromium 49852573653 (rzeczywisty zakup/połów/reload) i full 49852698591 w toku. Wcześniejszy 54b4734 5 CI PASS, full FAIL tylko licznik katalogu. Cache 03189-v2. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3D rzemiosło.

2026-12-16 | Alpha 0.3.190 — R3D QA: runtime e876041, browser QA a3cf8f9. R3C Chromium 49852573653/full 49852573932/Node 49852703307 PASS. R3D: 3 receptury pilotażowe M17: b004.f0.o1 saw 2 wood→plank/30 min/1 moneta, b002.f0.o3 quern grain→flour/20 min/1 moneta, piec karczmy river-fish→cooked-fish/15 min z aktywnym ogniem i prawem dostępu. Fizyczne surowce, opłaty, energia, jakość, XP carpentry/milling/cooking, zapis schema10. Parametry robocze, bez animacji i pełnego katalogu receptur. Runtime wszystkie 7 CI PASS: Node 49856893459, Chromium 49856893355 (dotychczasowe scenariusze), full 49856893677. Dedykowane przyciski trzech receptur i reload dodane a3cf8f9, CI oczekuje. Pages/Android/offline/odbiór otwarte. R4B odłożone; po QA R3E górnictwo.

2026-12-16 | Alpha 0.3.190 — R3D QA: runtime e876041, dedykowane Chromium 49864656879, Node 49864656778 i full 49864656867 PASS. R3E audyt e850a71: sprawdzono 23 regiony, 46 parcel, 34 budynki, 119 obiektów zewn., 40 wnętrz/392 obiekty i portale. Brak autorskich złóż i stanowisk wydobycia; typ stone to plac, kuźnia ore_crate = storage, kilof/ruda dekoracyjne, grafiki NTL nie są zasobami. Katalog M07 bez kilofa/rudy; górnictwo odłożone do mapy z autorskim złożem, prawa i skończona ilość. Test regresyjny Node 49870944634 PASS, full 49870944655 w toku; bez zmian runtime/map/save/cache. R4A następny (NPC/zajętość), R4B STORY po odbiorze. Pages/Android/offline/odbiór otwarte.

2026-12-16 | Alpha 0.3.191 — DNS-CITY R1 6e5d743 (D026): modernizacja NPC Miasta 1 r2 przed R4A Brzeziny. 24 trwałe ID/nazwy przechodniów (L0), publiczne N3/N4 z ambientSpawn/Z0, N0 i strefy zakazane/parcele/obiekty/portale/bramy wykluczone. Indeks MFS na bundle, 16×16 ±2 sektory, BFS do 240 kafli/10 kroków, 2 plany/8 kroków na tick, kolizje wzajemne i gracz, kliknięcie obserwuje imię/cel. Opcjonalny cityBackgroundState v1 w schema10, naprawa pozycji, stare save/DEV izolowane, bez zmian map i legacy DNS, cache 03191-v1. Rzeczywisty lokalny Node na 137 plikach mapy PASS: 5791 pól, 24 NPC, 437 kroków, 12 aktorów/celów, struktura snapshot i naprawa; lokalnie bez integracji storage i Chromium. Node+Chromium 49892357399 PASS; full 49892357421 i pozostałe CI w toku. R3E pełny CI 49870944655 PASS. Następny DNS-CITY R2 wygląd/profile CTL, następnie potrzeby, plan dnia, stanowiska. R4A Brzeziny odłożone, STORY R4B po odbiorze. Android/Pages/offline/odbiór otwarte.

2026-12-18 | Alpha 0.3.192 — DNS-CITY R2 105bd6f (D026): 24 stabilne profile CTL v1 (3 sylwetki, 4 palety, 4 fryzury, 8 zarostów, 6 odcieni skóry, ubiory/nakrycia/dodatki), spójne sprite/portret po kliknięciu, uproszczona grafika zastępcza. Profil wizualny nie tworzy rasy, wieku, profesji ani wyposażenia mechanicznego. Opcjonalne appearanceId w cityBackgroundState v1/schema10, starsze/błędne ID odtwarzane kanonicznie, bez zmiany ruchu/map/legacy; cache 03192-v1. Node lokalnie PASS: 24 różne sprite SVG, 192 klatki CTL, cache limit 48 przy zastępczym loaderze, składnia. R1 wszystkie 6 CI PASS. R2 dedykowany 50298961396: Node PASS; Chromium PASS; full 50298961399 w toku, pozostałe 0/4 PASS, reszta w toku. Android/Pages/offline/odbiór fizyczny otwarte. Następny R3 potrzeby M10, później plan dnia i stanowiska. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze.

2026-12-18 | Alpha 0.3.193.1 — DNS-CITY R3 c989e53/e7fe72e (D026): 24 NPC z 7 parametrami M10, sytość/nawodnienie/wypoczęcie −3/−5/−4/h gry, aktywność normalna/niska 0,75, progi 50/25/0, priorytet i spowolnienie 1/.95/.85/.6. Jeden zegar M28, zgrubnie w mieście, jawny odpoczynek także, pauza/offline/poza miastem bez naliczenia. Panel portretu pokazuje parametry i umożliwia obok NPC podać realne jedzenie lub porcję wody przez consumeItem; stan gracza/ekwipunek poprawnie rozliczone, bez magicznych zasobów. Opcjonalne vitals w cityBackgroundState v1/schema10, legacy naprawa; cache 03193-v2. R2 komplet 6 CI PASS; R3 lokalny Node, rzeczywisty Node+Chromium 50302115021 PASS; hotfix Node lokalnie PASS, CI 50302439584 Node+Chromium PASS; full 50302439461 w toku, pozostałe 2/4 PASS, reszta w toku. Nie symuluje jeszcze chorób, śmierci, samodzielnych posiłków/snu ani planu dnia. Następny R4 M21/M28, rzeczywiste możliwości i dostęp. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze. Android/Pages/offline/odbiór fizyczny otwarte.

2026-12-18 | Alpha 0.3.194 — DNS-CITY R4 31379ab (D026): 24 NPC, dynamiczne publiczne zamiary wg M10/M28/pory dnia, maks. 48 kroków do celu, 5 realnych podejść R1 (kramy infra004–006, studnia rynku infra007, ława infra008); pozostałe studnie poza publicznym grafem/parcele/Z2. Lokalny BFS 240/10, 2 plany/8 kroków/tick, jedno zgłoszenie zamiaru/podejście, ponowna ocena priorytetów. Po dotarciu 3 min wody +25, 60 min ławy +12 wypoczęcia (netto +9), 5 min przy kramie bez fikcyjnej żywności/zakupu, niepełny RRS. M28 delta, pauza/offline/poza miastem bez naliczenia. dayPlan opcjonalny schema10/v1, walidacja ID/pozycji/konfliktów, panel celu/pozostałego czasu. Cache 03194-v1. R3.1 komplet 6 CI PASS; R4 lokalny Node rzeczywistej mapy 137 plików PASS, 5 stanowisk/32 legalne kroki do studni, wykonanie, zapis, zmiana celu; CI 50304436822 Node+Chromium PASS; full 50304437101 w toku, pozostałe 1/4 PASS, reszta w toku. Nie pełny harmonogram dom/praca, brak stanów handlowych, animacji wykonywania i wspólnego RRS. Następny R5 stanowiska, prawa, zapasy, animacje. Brzezina R4A po fundamencie DNS, R4B po R5/odbiorze. Android/Pages/offline otwarte.

| 2026-12-22 | Alpha 0.4.1.4 | M05: 8 trwałych atutów, wymagania, rzeczywiste efekty, zapis zgodny; lokalny Node i release-check PASS, CI/Android do potwierdzenia | docs/CHANGELOG.md |

| 2026-12-22 | Alpha 0.4.1.5 | M05: 27 specjalizacji, 5 stopni, praktyka realnych działań, skutki tylko dla ataku/receptury, karta/zapis, lokalne testy PASS; CI/Android oczekują | docs/CHANGELOG.md |
| 2026-12-22 | Alpha 0.4.1.5 cache v2 | Offline CI wykrył 2 nieujęte adresy kanonicznych modułów; dodano do ACTIVE_SHELL, zaktualizowano boot i testy, lokalny shell PASS | docs/CHANGELOG.md |

| 2026-12-22 | Alpha 0.4.2.0 / CH1-001 WIP | Kampania: rzeczywisty transfer pięciu postaci do r7, Schronienie nad Nyrą i Młyn, który umilkł. Node realna mapa i zapis, story-camp, release/offline PASS; CI/Android otwarte. | ../story/CHAPTER_I.md |

| 2026-12-22 | Alpha 0.4.2.1 / CH1-002 WIP | MFS r1, wyprawa do młyna, impuls i mana, karta przewozowa, Jason/Gogos, powrót; Node realne mapy/save/Brzezina/AGES plan/release/offline PASS. Naprawiono nieaktualne fixture/cache CI, browser/Android otwarte. | ../story/CHAPTER_I.md |


## CH1-SIDE-001 — 2026-12-22
2026-12-22 | Alpha 0.4.2.2 / CH1-SIDE-001 (WIP). Bazowy HEAD 76e1987. Siedem questów M13: Pamięć o poległych, Ci, których zabrano, Zioła dla rannych, Belki na zimę, Ogień w kuźni, Wieści z sadu, Młyn, który pamiętał. Prolog: dwie drogi zebrania wiedzy, niedokończone zadania wygasają po wyjściu, bez blokowania głównego wątku. Brzezina: sąsiadujący rzeczywiści mieszkańcy, legalny/zdatny/niezałożony ekwipunek, jednokrotne zużycie 3 rumianku / 3 drewna / 2 węgla, rozmowy Wera–Ada–Wera; M13 XP bez nowych pieniędzy lub przedmiotów. Młyn: istniejące żarna i worek, relacja Idy o rodzicach; powrót z Jasonem dostępny również po CH1-002. Knowledge M12 i tracking zachowane, MFS bez zmian, istniejące Myto/Kolacja/Pieczęć zachowane. 52 aliasy 040022, 633 URL. Node: story-camp/chapter-one, quest-feedback, brzezina-life, release/offline PASS; CI oraz Android/PC/wizualny QA oczekują. Użytkownik polecił dopracować obecne lokacje przed Miastem 1; następny etap po odbiorze to miasto, nie wdrażać go w tej partii.


## CH1-SIDE-001 QA — 2026-12-22
2026-12-22 | Alpha 0.4.2.2 / CH1-SIDE-001 QA. Kod: c52962c. 7 nowych zadań (2 prolog, 4 Brzezina, 1 młyn), zachowano starsze 3 w Brzezinie. Node story-camp/chapter-one (realne mapy, XP, dostawa, zapis, obie ścieżki, wygasanie i powrót do młyna) PASS; CI c52962c: 9/10 PASS, błąd Brzezina r7 w losowym teście M05 (porównanie niezależnych krytyków przy rng=0). Test M05 naprawiony deterministycznym wspólnym ziarnem, 5/5 lokalnych powtórzeń PASS, mechanika gry bez zmian. Dodano rzeczywisty smoke kampanii w Chromium (Wera, przyjęcie, dziennik, tracking, zapis); wyniki ponownego CI oczekują. Android na urządzeniu nadal do odbioru; nie ruszano Miasta 1. Stan gry 0.4.2.2 bez zmiany release.


## CH1-SIDE-001 QA zamknięcie — 2026-12-22
2026-12-22 | Alpha 0.4.2.2 — CH1-SIDE-001 ZAMKNIĘTE KODOWO I W QA AUTOMATYCZNYM. Kod c52962c, QA cca4508 / c067411. 7 nowych zadań M13: Pamięć o poległych, Ci, których zabrano, Zioła dla rannych, Belki na zimę, Ogień w kuźni, Wieści z sadu, Młyn, który pamiętał. Zachowane Myto/Kolacja/Pieczęć oraz dotychczasowe mapy i fazy głównego wątku. Prolog: obserwacje lub rozmowa z jeńcem; nieukończone zadania wygasają po wyjściu. Brzezina: sąsiadujący rzeczywiści mieszkańcy, legalne materiały (3 rumianku, 3 drewna, 2 węgla) fizycznie schodzą z ekwipunku raz; M13 XP bez nowych nagród pieniężnych. Młyn: żarna i worek, Ida, ponowna podróż z Jasonem po odkryciu magii. Zapis, M12/M13, markery. 52 aliasy 040022, 633 URL. CI c52962c: 9/10 PASS; błąd losowego fixture M05 skorygowany wspólnym ziarnem (5/5 lokalnie) bez zmian mechaniki; cca4508: 4/4 PASS, c067411: Brzezina r7, walidacja mapy, Chromium AGES+legacy PASS. Potwierdzony log realnej nazwanej kampanii Wera: przyjęcie, dziennik, tracking, zapis (51178499226, job 158066516375); story-camp wszystkie 7 PASS. Dodatkowy DOM double: Nadzieja, dokładne zużycie 3 szt., Wera–Ada–Wera PASS. Powtórny City r2 na c067411 bez zmian produktu może jeszcze trwać, wcześniejszy pełny City r2 na cca4508 PASS. Ręczna weryfikacja fizycznego Androida i balans/narracyjny odbiór nadal otwarte. Miasto 1 nie zmienione; kolejna partia: rzeczywisty transfer, Gogos i nauka magii.

| 2026-12-22 | Alpha 0.4.2.3 | INTERACTION-001: indeks MFS, nowe czynności, 14 animacji CTL, 348 ramek testu, 56 aliasów, schema10, lokalny Node PASS, browser/Android do potwierdzenia | docs/CHANGELOG.md |

2026-12-23 | Alpha 0.4.2.3 — końcowe CTL: 25 nowych klipów, 612 klatek w czterech kierunkach, 21 receptur z gestem pracy; Node PASS, browser/Android do potwierdzenia.

2026-12-23 | 0.4.2.5, baza 0899c91. Regionalne spotkania i łupy, mgła osad, noc, audio i pomoc. Zob. CHANGELOG, tests/frontier.mjs. Balans roboczy, nowe wrogie grupy do 1 HP.

2026-12-23 | 0.4.2.6 MOVEMENT-002/COMBAT-003, baza 2b390b8; 4 tempa, GMS sprint, diagonalna eskorta/yield, kapitulacja i bufor walki, Node PASS; CI/Android do potwierdzenia.

2026-12-23 | 0.4.2.7 CH1-003, baza 7101d00; Koronogród, 10 imiennych NPC, tłum zależny od mgły, 6 zadań, Gogos i 2 czary, Node PASS; odbiór przeglądarkowy otwarty.

2026-12-23 | 0.4.2.8 POLISH-001 — interfejs i zachowania drużyny, nocne wejścia, narzędzia. Regresje Node; pełny odbiór UI Android otwarty.
- POLISH-001 QA: realna mapa r7/karczma (4 aktorów, test w ~23 s symulacji), brzezina-life i progression PASS. Offline readiness CI PASS. Zmienione stare asercje oraz browser scenariusze wydobycia i połowu na akcję narzędzia; ponowny CI wymagany.
| 2026-12-23 | 0.4.2.9 POLISH-002 | Tracker, LOD CTL, ekran śmierci, Jason; Node PASS, browser/Android do odbioru | CHANGELOG |
| 2026-12-23 | 0.4.2.10 POLISH-003 | Pierwsza pomoc, dialogi, loot, zakładki i drzewko; Node PASS | CHANGELOG |

| 2026-12-23 | 0.4.2.11 POLISH-004 | Ucieczka jeńców, broń historii, karczma, zegar, noc, Jason panel | CHANGELOG |


# Alpha 0.4.2.17 — POLISH-005 · 24.12.2026
Baza 0.4.2.16. POLISH-005: dialogi, standardowa walka w Brzezinie, woda, pola, HUD i minimapa; patrz docs/POLISH_0.4.2.17.md. Testy Node i aliasy; przeglądarka nieuruchomiona. Obciążenie kontekstu: wysokie.

# Alpha 0.4.2.18 — finał dostępnej fabuły · 24.12.2026
Punkt końcowy kampanii: pierwsza rozmowa z Gogosem w Koronogrodzie. Szkolenie dostępne osobno jako opcjonalna czynność. Poprawiono kierowanie znaczników do wejść, dostępność rozmowy z Gogosem, podgląd wyglądu i przejścia ilustracji. Baza pełna 0.4.2.17; schema 10, release 040038. Testy Node PASS, bez manualnego testu Chromium/Android. Raport: docs/POLISH_0.4.2.18.md.

## 2026-12-26 — D029 / Roadmap 1.0
Wersja gry: 0.4.2.20 (a3949c6, tablica ogłoszeń); repozytorium odczytane, audyt kodu i dokumentacji, aktualizacja harmonogramu na polecenie właściciela. [Plan](../PRODUCTION-ROADMAP-1.0.md). Zaktualizowano handover, stan, backlog, reguły, rejestr decyzji, README i oznaczono wcześniejsze plany jako historyczne. Kolejna planowana wersja 0.4.3, nie rozpoczęta. Wyłącznie dokumentacja; bez zmiany mechanik, wersji gry, map, zapisów lub wyników testów runtime.


## 2026-12-26 — Alpha 0.4.3.1
M13: zależności etapów, alternatywy liczone jako grupa, migracja liczników Brzeziny, nowy dziennik z filtrem i detalem. [Raport](../QUEST-SYSTEM-0.4.3.1.md). Testy Node i aktywna lista offline PASS; ręczny odbiór PC/Android niepotwierdzony. Następna partia 0.4.3.2.

| 2026-12-26 | 0.4.3.2 | M05 testy społeczne i M13 alternatywy, lokalna reputacja; Node PASS | ../QUEST-SYSTEM-0.4.3.2.md |

| 2026-12-26 | 0.4.3.3 | M13 terminy, porażki, porzucanie i reputacja | ../QUEST-SYSTEM-0.4.3.3.md |

| 2026-12-26 | 0.4.3.4 | M13 dynamiczne niedobory, escrow, fizyczne dostawy i konkurencja NPC | ../QUEST-SYSTEM-0.4.3.4.md |

| 2026-12-26 | 0.4.3.5 | M13 tablica Koronogrodu, miejski rynek, dostawy NPC, audyt | ../QUEST-SYSTEM-0.4.3.5.md |

| 2026-12-26 | 0.4.4.1 | M07 naprawy wyposażenia i regresje | ../ITEM-SYSTEM-0.4.4.1.md |

| 2026-12-26 | 0.4.4.2 | M07 nowe przedmioty, ochrona, rzemiosło i rynek | ../ITEM-SYSTEM-0.4.4.2.md |

| 2026-12-26 | 0.4.4.3 | M07 znaleziska, lektura i demontaż | ../ITEM-SYSTEM-0.4.4.3.md |

| 2026-12-26 | 0.4.4.4 | M07 ulepszanie, personalizacja, lektury i audyt | ../ITEM-SYSTEM-0.4.4.4.md |

| 2026-12-26 | 0.4.4.5 | M07 34 przedmioty, 28 receptur, zapasy, produkcja i DEV | ../ITEM-SYSTEM-0.4.4.5.md |

| 2026-12-26 | 0.4.5.1 | M08: pancerz, ruch, regeneracja, wspólny cooldown i ochrona lokacji | ../COMBAT-SYSTEM-0.4.5.1.md |

| 2026-12-26 | 0.4.5.2 | M08: AI, teren, zapowiadane ataki regionalne | ../COMBAT-SYSTEM-0.4.5.2.md |

| 2026-12-26 | 0.4.5.3 | M08: regionalny HUD, obrona, wybór celu i wsparcie drużyny | ../COMBAT-SYSTEM-0.4.5.3.md |

| 2026-12-26 | 0.4.5.4 | M08: regionalne cele drużynowe, broń w łupie i XP | ../COMBAT-SYSTEM-0.4.5.4.md |

| 2026-12-26 | 0.4.5.5 | M08: obrona regionalna, okna, koszty, linia strzału | ../COMBAT-SYSTEM-0.4.5.5.md |

| 2026-12-26 | 0.4.5.6 | M08: regionalni łucznicy, amunicja, morale i wycofanie | ../COMBAT-SYSTEM-0.4.5.6.md |

| 2026-12-26 | 0.4.6.1 | M04/M05: płatne szkolenia u NPC i katalog w karcie postaci | ../PROGRESSION-0.4.6.1.md |

| 2026-12-26 | 0.4.6.2 | 10 nowych atutów, 6 ksiąg z nauką, regresje | ../PROGRESSION-0.4.6.2.md |

| 2026-12-26 | 0.4.6.3 | M06: 18 profesji, egzaminy, regionalna reputacja dostaw | ../PROGRESSION-0.4.6.3.md |

| 2026-12-26 | 0.4.6.4 | M06/M19: płatne zlecenia produkcyjne u 8 NPC | ../PROGRESSION-0.4.6.4.md |

| 2026-12-27 | 0.4.7.1 | M11: uniwersalne rozkazy, medyk, drugi towarzysz testowy | ../PARTY-0.4.7.1.md |

| 2026-12-27 | 0.4.7.2 | M11: lojalność, morale, reakcje i DEV | ../PARTY-0.4.7.2.md |

| 2026-12-27 | 0.4.7.3 | M11: logistyk, dowódca, zaufanie, regresje | ../PARTY-0.4.7.3.md |

| 2026-12-27 | 0.4.7.4 | M11: zwiadowca, negocjator, regresje | ../PARTY-0.4.7.4.md |

| 2026-12-27 | 0.4.7.5 | M11: mag i specjalista, komplet ról, regresje | ../PARTY-0.4.7.5.md |

| 2026-12-27 | 0.4.7.6 | M11/M13: osobiste zadania, fizyczne dostawy, konsekwencje i regresje | ../PARTY-0.4.7.6.md |

| 2026-12-27 | 0.4.7.7 | M11: autonomia, ostrzeżenie, odmowa, pojednanie i bezpieczne odejście | ../PARTY-0.4.7.7.md |

| 2026-12-27 | 0.4.7.8 | M11/M05: indywidualny XP, ręczny i automatyczny przydział atrybutów i zapis | ../PARTY-0.4.7.8.md |

| 2026-12-27 | 0.4.7.9 | M11/M05/M12: praktyka pozabojowa, powrót Marka, regresje offline/bar/City NPC | ../PARTY-0.4.7.9.md |

| 2026-12-27 | 0.4.8.0 | RRS: wspólny resolver, zajęcie/rezerwacja, ochrona siedzeń i poprawki CI | ../INTERACTION-0.4.8.0.md |

| 2026-12-27 | 0.4.8.1 | RRS/DNS: rezerwacje publicznych stanowisk, przerwanie i test regresji | ../INTERACTION-0.4.8.1.md |

| 2026-12-27 | 0.4.8.2 | RRS/DNS: żarna i piec, rezerwacja pracy i zwalnianie, kontrola animacji, regresje QA | ../INTERACTION-0.4.8.2.md |

| 2026-12-27 | 0.4.8.3 | CTL/RRS: warstwy ekwipunku, wędka, narzędzia, animacje produkcji i cache | ../INTERACTION-0.4.8.3.md |

| 2026-12-27 | 0.4.8.4 | RRS/CTL: zamknięcie implementacji 0.4.8, akcesoria, utrata dostępu, QA | ../INTERACTION-0.4.8.4.md |

| 2026-12-28 | 0.4.8.4 — odbiór automatyczny | GitHub Actions 11/11 PASS, Brzezina DEV legacy i AGES PASS, etap zamknięty; bez zmiany kodu i numeru wersji | ../INTERACTION-0.4.8.4.md |

| 2026-12-28 | 0.4.9.0 | Izolacja kampanii i zapisu; 133/133 bazowe i 61/61 testów po zmianach, offline PASS; CI przeglądarkowy oczekuje | ../INTEGRATION-0.4.9.0.md |

| 2026-12-28 | 0.4.9.1 | M12/M13/M09: transakcje rozmów, śledzenie, szkolenie 100 XP; 34/34 Node PASS, offline PASS; CI 040075 11/11 | ../INTEGRATION-0.4.9.1.md |

| 2026-12-28 | 0.4.9.2 | Ekwipunek/walka/CTL/drużyna, 34/34 Node PASS, offline 714 URL PASS; CI oczekuje | ../INTEGRATION-0.4.9.2.md |

| 2026-12-28 | 0.4.9.3 | Granice MFS, przejścia, drużyna, eksploracja/cele; 31/31 Node PASS, 370 miejsc przybycia; 040077 11/11 CI PASS | ../INTEGRATION-0.4.9.3.md |

| 2026-12-28 | 0.4.9.4 | F8, mapa i dotyk, resize, flyout; 34/34 Node PASS, 716 URL; browser/Android niepotwierdzone | ../INTEGRATION-0.4.9.4.md |

| 2026-12-28 | 0.4.9.5 | Inkrementalna mgła/minimapa, rewizje geometrii, zapis wnętrz; 138/138 Node PASS; 040079 11/11 CI PASS | ../INTEGRATION-0.4.9.5.md |

| 2026-12-28 | 0.4.9.6 | Render/HUD/SFX na bazie mgły 040080, 39/39 Node PASS, 95 modułów / 716 URL; pomiar FPS i Android otwarte | ../INTEGRATION-0.4.9.6.md |

| 2026-12-28 | 0.4.9.6 | CI a95ec67: 11/11 różnych workflow PASS, w tym City r2 runtime PR; automatyczny odbiór 0.4.9 zamknięty, urządzenia otwarte | ../INTEGRATION-0.4.9.6.md |

| 2026-12-28 | 0.5.0.0 | Main 0.4.9.6 scalona; atlas kampanii pozycja/odkrycie, izolacja planowanego grafu, 22/22 Node PASS, 95 modułów / 716 URL | ../WORLD-EXPANSION-0.5.0.0.md |

| 2026-12-28 | 0.5.0.1 | 11 rezerwacji, 12 profili, filtry; 22/22 Node PASS, CI otwarte | ../WORLD-EXPANSION-0.5.0.1.md |

| 2026-12-28 | 0.5.0.2 | Las Zachodni MFS review/DEV, zasoby i fauna; testy lokalne | ../WORLD-EXPANSION-0.5.0.2.md |

| 2026-12-28 | 0.5.0.3 | Łęgi Nyry MFS/AGES, współdzielone rybołówstwo, 29/29 Node PASS; D030 | ../WORLD-EXPANSION-0.5.0.3.md |

| 2026-12-28 | 0.5.0.4 | Strażnica MFS/AGES, 2 kontenery, bandyci, 4 wyjścia, poprawa Łęgów; 31/31 Node PASS | ../WORLD-EXPANSION-0.5.0.4.md |

| 2026-12-28 | 0.5.0.5 | Szlak Las–Strażnica DEV, wspólny zapis, atomowe przejścia, AGES; 32/32 Node PASS; CI otwarte | ../WORLD-EXPANSION-0.5.0.5.md |

| 2026-12-28 | 0.5.0.6 | Jaskinia Źródeł DEV, AGES, złoża, wilki, mgła i izolowany zapis; 34/34 Node PASS, CI otwarte | ../WORLD-EXPANSION-0.5.0.6.md |

| 2026-12-28 | 0.5.0.7 | Przedpole–Jaskinia wspólny DEV, AGES, regresja overview; 39/39 Node PASS; CI otwarte | ../WORLD-EXPANSION-0.5.0.7.md |

| 2026-12-28 | 0.5.0.8 | Katakumby DEV, AGES, FTL, szkielety, łupy i eksploracja; 40/40 Node PASS; CI otwarte | ../WORLD-EXPANSION-0.5.0.8.md |

| 2026-12-29 | 0.5.0.9 | Zachodni szlak (3 mapy, 4 bramy), zapis drużyny, 43/43 Node PASS; CI otwarte | ../WORLD-EXPANSION-0.5.0.9.md |

| 2026-12-29 | 0.5.0.10 | Kopalnia AGES, 6 złóż/3 rudy, 3 szkielety, 2 pojemniki; 47/47 Node PASS; CI otwarte | ../WORLD-EXPANSION-0.5.0.10.md |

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

| 2026-12-31 | 0.5.1.6 | Warunkowa rezerwacja mieszkania i finansowanej dostawy, rzeczywiste depozyty i zwrot; trwała migracja otwarta | ../DNS-3-0-0516.md |

2027-01-01 · 0.5.1.7 · Pilotaż trwałego transferu i dostawy, zachowanie identyfikatora, adresu, zasobów i escrow; S2 wykonania dostawy poza mapą otwarte. [Raport](../DNS-3-0-0517.md).

2027-01-01 · 0.5.1.8 · Migrant S1/S2, ponowna dostawa, źródła zaopatrzenia i rezerwacje; proces D031. Testy celowane i release/offline PASS; CI przed scaleniem. [Raport](../DNS-3-0-0518.md).

2027-01-02 · D032 bez bumpu · PR #34 12/12 CI PASS i scalony. Kompaktowy generator, QA shards, cache Chromium, szybki status. Próba izolowana i --check PASS. CI narzędzi przed scaleniem.

2027-01-02 · 0.5.1.9 · PR #35 (D032) 13/13 CI PASS i scalony. Wydanie DNS: piętra MFS, wspólne stanowiska, pilot piekarni, agregacja regionalna S3; 56/56 lokalnych testów i 941 URL offline. CI przed scaleniem. [Raport](../DNS-3-0-0519.md).
