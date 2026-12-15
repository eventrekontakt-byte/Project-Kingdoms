# PROLOGUE-001 — Na rozdrożu
Status: zatwierdzony kierunek przez autora projektu 2026-12-09; szczegóły produkcyjne robocze.
Źródło świata: Lore Bible v0.3, rozdz. 22–25 (bez spoilerów w kodzie gracza).
## Kanon otwarcia
Minarol, 427 IV Ery. Każdy bohater niezależnie od Lifepath i scenariusza podróżuje karawaną. Napad grupy Orków, utrata przytomności, ratunek przez Jasona Woolfa przejeżdżającego drogą. Po przebudzeniu bohater leży przy ognisku, Jason siedzi naprzeciwko, w pobliżu ciała napastników i podróżnych. Jason wyjaśnia sytuację, dołącza do drużyny. Razem badają okolicę, szukają ocalałych i walczą z napastnikami. Jason przebywa w Minarolu w ramach własnej misji; nie zdradza od razu jej szczegółów. Nie definiujemy całej rasy jako wrogiej.
## Sekwencja
1. Podróż, niepokój, zasadzka, upadek, nieznajomy, ciemność — 6 slajdów, tekst, docelowo autorskie ilustracje, głos narratora i dźwięk. Pauza, pominięcie, nawigacja.
2. Przebudzenie: dialog, leczenie, ruch.
3. Dołączenie Jasona: drużyna, podążanie, polecenia.
4. Wraki: odzyskanie bagażu według przeszłości, interakcje, ekwipunek.
5. Poszukiwania: ślady, ranny ocalały, decyzja o pomocy; podstawowe informacje niezależnie od PER.
6. Pierwsze starcie; Jason wspomaga gracza.
7. Obóz napastników: roboczo 5 Orków, 3 jeńców; różne metody rozwiązania w miarę wdrażania mechanik.
8. Wyjście z przesmyku po uratowaniu rannego, walce i uwolnieniu zakładników; wspólna podróż z Jasonem i uratowanymi do Brzeziny (D022).
## Mapa robocza
96×96 do weryfikacji MDS/MFS. 7 sektorów: ognisko, wraki, kryjówka, potok, pozycja orków, obóz, wyjście. Naturalny skalisto-leśny teren; rozmiar i liczebność robocze.
## Kolejność
PROLOGUE-001A silnik narracji; MAP-START-001 lokacja wspólnego startu; GAMEPLAY-001D dobytek i warunki bez zmiany miejsca startowego; 001E karta; PARTY-001; INVENTORY-001; DIALOGUE-001; QUEST-001; COMBAT-001; TUTORIAL-001 integracja; PROLOGUE-002 docelowe media. Wykorzystywać te same mechaniki w tutorialu i grze, bez osobnego uproszczonego silnika.
## Aktualna granica implementacji
Alpha 0.3.61: narracja po kreatorze, stan pending/complete osobno w kampanii. Wznowienie przerwanego intro od początku, pominięcie zapisuje ukończenie. DEV i wcześniejsze kampanie bez zmiany. Po slajdach przejściowo Miasto 1; NIE jest docelowym początkiem. Grafika CSS i opcjonalne TTS przeglądarki to rozwiązania robocze, nie finalna oprawa.

## R4 — Alpha 0.3.71
Nowa kampania zapisuje pozycję z manifestu prologue_001 (81,85) już przed narracją; pełne intro lub pominięcie prowadzi do tej samej sceny, ponowienie przerwanego intro nie zmienia pozycji. Kampanie utworzone przed R4 i DEV nie są migrowane. Mapa świata i testowe teleporty z nazwanej kampanii w przesmyku zablokowane do wdrożenia połączeń; Jason nadal statyczny CTL, dialog/leczenie/ekwipunek/drużyna następne etapy. Odbiór Alpha, nie finalna publikacja MFS.

## Zmiana kolejności D018
Najpierw DIALOGUE, INVENTORY, INTERACTION, potem QUEST i powiązanie z fabułą; 001D/001E i drużyna według zależności. DIALOGUE-001A wyłącznie przykładowe rozmowy, bez uruchamiania fabuły, zadań i rekrutacji.

## Alpha 0.3.128 — zatwierdzona narracja rozszerzona
0.3.128 CIN-INTRO-001 / PROLOGUE-002 R1: zatwierdzone teksty PL, 7+6 kart (165/105 s), 13 lokalnych SVG 1600×900, intro równolegle z bootem przy pierwszym uruchomieniu, replay w menu, prolog po kreatorze, bez lektora; pending/complete bez zmian, cache offline, regresje. CI/Pages pending; odbiór Android i docelowa oprawa malarska otwarte.
Scenariusz: story/intro.js oraz story/prologue.js. Grafiki: assets/cinematics/v1/. Bez zmian fabularnych po przebudzeniu ani migracji zapisów.

## D022 / STORY-001B
2026-12-15 | Alpha 0.3.148 STORY-001B R1 QA: 0.3.147 CI/Pages PASS 49547109739/49547106409. D022: prolog kończy się ratunkiem rannego, walką z napastnikami, uwolnieniem zakładników i wspólną podróżą do Brzeziny; nie opuszczać przed rozwiązaniem. Main Na rozdrożu auto po przebudzeniu, śledzenie, odkrywanie celów, wraki/bagaż/ślady, osobny dialog rannego, narracyjna pierwsza pomoc i relacja o uprowadzonych, cel zwiadowcy z realnego stanu walki. WIP: quest nie kończy się po zwiadowcy, eskorta/obóz/uwolnienie/wyjście i Brzezina jeszcze nieaktywne. DEV/legacy bez wymuszania. CI/Pages/Android otwarte.
