# 0.4.8.4 — zamknięcie implementacji Interaction 2.0

D029 / MDS §65–67 / MFS. Celem 0.4.8 jest uzupełnienie istniejących czynności, dostępów, stanowisk i animacji, a nie wdrożenie pełnej symulacji całego przyszłego świata.

| Zakres D029 | Wdrożenie | Testy |
|---|---|---|
| Czynności kontekstowe | 040070 wspólny station-access, meble, sen, skrzynie, posiłki, ogień i rzemiosło; istniejące zbieractwo, kopalnia i łowisko | object-use, crafting, mining, progression |
| Dostęp i rezerwacja RRS | 040070–040071 rzeczywiste podejścia, fizyczne pola siedzisk, rezerwacje i zajęcie, przerwanie, wczytanie istniejących zadań | station-access, R4/R5A/R5B |
| Produkcja i stanowiska | 040072 żarna/piec, realne MFS, przerwanie drogi/pracy bez rozliczenia, odtworzenie po zmianie | R21, estate-production |
| Animacje i narzędzia | 040073 CTL, wędka, topór, kilof, kowadło, mill/cook; animacja zależna od czynności i aktualnego wyposażenia | object-use (612), city-r2-runtime |
| Pozostałe warstwy oraz aktualizacja dostępów | 040074 rękawice/karwasze, spodnie/nagolenniki, buty, płaszcz, pas/bukłak/sakiewka, medaliony/pierścienie i pikowanie; żywe lokalne wyposażenie, unieważnienie siedzenia po utracie praw | object-use (252 dodatkowe klatki, 21 sylwetek × 4 kierunki × 3 klipy), station-access |

Warstwy są drobnym proceduralnym trimem istniejącego CTL, nie osobnymi assetami AGES. Akcesoria mogą być zasłonięte przez kierunek lub rękawice, nie zmieniają mechaniki. Model nie jest jeszcze pełną unikalną sylwetką każdego przedmiotu w wysokiej rozdzielczości. Nie zmieniono geometrii map, fabuły, ekonomii ani zapisu. Czynności nadal rozliczają się zgodnie z dotychczasową mechaniką; krótkie animacje są wizualnym potwierdzeniem (nie dodatkowym niezależnym zegarem).

0.4.8.4: indeks lokalnych obiektów odrzuca zniknięte rekordy i znajduje nowe rzeczywiste sąsiednie stanowiska; siedzenie weryfikuje aktualne prawa i drzwi bez przerywania pauzy. Stanowiska miejskie sprawdzają również fizyczne klucze z aktualnej geometrii. Dynamiczna przebudowa całego świata i dodatkowa ekonomia NPC pozostają dalszym harmonogramem (nie dodano drugiego ledgeru).

CI 040073: 10/11 workflow PASS, oba renderery DEV Brzeziny timeout po trzech próbach połowu. Przy 1800 ms animacji plus asynchronicznym przygotowaniu klatek test wysyłał następną akcję przed zwolnieniem blokady. Test 040074 czeka po każdej faktycznie wyświetlonej animacji na zwolnienie blokady; zachowano asercje nasycenia łowiska, łupu, trwałości, XP i zapisu. Nie obniżono wymagań. Odbiór 040074 z 2026-12-28: wszystkie 11 workflow GitHub Actions zakończone sukcesem, w tym [Brzezina DEV browser QA](https://github.com/eventrekontakt-byte/Project-Kingdoms/actions/runs/52142533351) — jobs legacy i AGES obydwa PASS. Testowany commit: `d81aec1ad33c7daf4706465a74c6e9b668b3e3b3`.

Node PASS: object-use z nowymi klatkami, station-access, city-r2-runtime, pełna seria City R1–R24, offline-shell 734 URL / 86 modułów. Automatyczny odbiór przeglądarkowy CI PASS; ręczny odbiór na PC/Android/PWA nie był wykonany.

**Status:** implementacja i automatyczny odbiór 0.4.8 zamknięte; nie jest to finalny odbiór 0.4.X. Następny etap 0.4.9 RPG Integration ma sprawdzić spójność całych fundamentów RPG, wydajność, zapis, PC/Android/PWA i rozdział do Gogosa, bez rozszerzenia fabuły lub nowych funkcji poza integracją.
