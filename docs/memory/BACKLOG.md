# POLISH-003 — odbiór
- Przegląd pierwszej rozmowy (I, bandaż, wznowienie), panel skrzyni na PC/Android, nawigacja zakładek i zakup atutów, reakcje Jasona. Testy Node PASS, browser do potwierdzenia.

# Aktualizacja POLISH-002
- QA: realny most przy szerokim viewport, ekran porażki i powrót z żywego zapisu, balans Jasona w obozie. Node PASS; Chromium/Android do odbioru. Stary zapis martwego bohatera wymaga innego checkpointu lub nowej kampanii.
- CI 260257e: wszystkie cztery Brzezina PASS; city runtime czeka na ponowny test po aktualizacji selektora Esc → DEV.

# Aktualizacja POLISH-001

- QA: zrzut i test przeglądarkowy menu ESC, paska i panelu interakcji; sprawdzenie przejść Jasona i marszu czterech ocalałych do karczmy na rzeczywistej mapie r7, nocne drzwi i narzędzia.
- Dalsze: fizyczne klucze/rozbudowana własność domów i indywidualne przypisania slotów.

# Aktywny backlog — CMS 1.0

Archiwalny checkpoint 2026-12-18 | Alpha 0.3.194 | DNS-CITY R4 31379ab — R3.1 komplet sześciu CI PASS; R4 lokalny Node rzeczywistej mapy PASS, dedykowany 50304436822 Node+Chromium PASS, full 50304437101 w toku, pozostałe 1/4 PASS, reszta w toku. D026: najpierw DNS Miasta 1, potem Brzezina R4A.
Szczegóły zamkniętych partii: DEVELOPMENT_LOG i historia Git (573b47b).

| ID | Priorytet | Otwarte zadanie / kryterium |
|---|---|---|
| INTERACTION-001 | P0 aktywne | 0.4.2.3: indeks obiektów/dekoracji, 25 animacji CTL, storage/sen/ogień wg stacji, mycie/modlitwa. Node PASS; CI/Android i natywne RRS, brakujące funkcje wyposażenia, odbiór animacji narzędzi. Priorytet przed Miastem 1. |
| CH1-SIDE-001 | Kod i QA zamknięte | 0.4.2.2: 7 zadań, Node PASS; cca4508 4/4, c067411 Brzezina/Chromium PASS z realnym smoke Wery. Odbiór fizycznego Androida i balans do sprawdzenia. |
| M05 — rozwój | P0 aktywne | Alpha 0.4.1.5: 8 atutów, 27 specjalizacji i 5 stopni, skuteczna praktyka, premia konkretnej czynności; testy lokalne PASS, nowy CI i balans. Dalej szkolenia realnych NPC (czas/koszt/warunki), specjalizacje zbieractwa i obrony. |
| DNS-CITY R4/R5 | P0 aktywne | R4: publiczny plan dnia, realne źródło wody/ława/kram, ograniczona ścieżka, zapis i QA. R5: prawdziwe stanowiska RRS, współdzielone prawa/rezerwacja, rzeczywiste zapasy/czas, animacje i praca bez fikcyjnych zawodów/domów. Następnie NPC–NPC, osobowość, dialog/pamięć, reakcje i integracja. |
| BRZEZINA-INTERACTION R4A | P0 po DNS-CITY | NPC i zajętość stanowisk, prawa dostępu do obiektów/pomieszczeń, rezerwacja/zwalnianie, wspólne akcje, handel i produkcja z rzeczywistych zapasów, dostawy rudy do kuźni, odroczone czynności/przerwania i zapis. Najpierw pilot, bez fikcyjnych NPC i zasobów. |
| BRZEZINA-INTERACTION R5 | P0 po R4A | Audyt 442 stanowisk i pozostałych sensownych obiektów, PC/Android/offline, save, balans, animacje, ergonomia i odbiór. D025 przed transferem. |
| MINING / M05 | Odłożone | Autorskie złoże/ID, właściciel/prawo, dostęp, narzędzie, zużycie, czas M28, skończona ilość i zapis. NTL grafiki nie tworzą złoża. |
| STORY-001B R4B | P0 odbiór | WIP 0.4.2.0: rzeczywisty transfer z prologu do Brzeziny i dwa questy, Node PASS; runtime/Android/CI oraz fizyczne odprowadzenie ocalonych do sprawdzenia. |
| CH1-002 | P0 odbiór | WIP 0.4.2.1: MFS r1, skrzynia i M09 pilot, Jason/Gogos; Node PASS. Odbiór browser/Android/AGES i CI. |
| CH1-003 | P0 odbiór | WIP 0.4.2.7 Koronogród, 10 imiennych NPC + tłum, 6 zadań, Gogos, 2 czary, Node PASS. Odbiór PC/Android, balans. |
| CH1-004–005 | P0 kolejna partia | Pełne M09, klasztor górski, próby, powrót Jasona i kryształ. ../story/CHAPTER_I.md. |
| BRZEZINA-001 P3–P7 | Po interakcjach | Transfer, gospodarka, 1 MQ/6 SQ, 12 generatorów, nadanie i budowa. R7 previewOnly; P2 zrealizowane do odbioru. |
| PERF-001/QA-002 | P0 | Realny Android FPS/frametime, DPR, pamięć/cache, cold-load, offline oraz Pages; R2 według pomiarów, starsze zapisy. |
| ENVIRONMENT-001 | P0 | R1 kalendarz/pogoda/minimapa; maska Przesmyku, mapa świata i wiedza; sezony/klimat, mechanika M28/AI/transport. |
| DIALOGUE-001B / QUEST | P0 wg zależności | Negocjacje/M05/wiedza, terminy M28, dynamiczne zadania i skutki. |
| INVENTORY-001A/B | P0 | Fizyczne pojemniki/transfer/drop, quicksloty/zestawy/warstwy, skutki obciążenia, item Asset Manager, 001D po podstawach. |
| PARTY/COMBAT/TUTORIAL | P1 wg D019 | R26: odbiór paces/kapitulacji/bufora, NPC cywilne pace, rozbudowa walki regionalnej, Android. |
| GAMEPLAY-001D/E | P1 | Realne kontakty/majątek nieprzenośny i warunki startowe; płeć/wiek/portrety, różnice rasowe, modyfikatory GMS. |
| MAP-START-001 | Odbiór | 5 RDS WARNING, PROGRAM_TARGET, kanciaste drogi, zimne sektory, Android i final MFS, wyjścia. AGES w DEV, nie kampanii. |
| QA-001/MTL-006 | P0 przed integracją MTL | Node tests/mtl-r14.mjs/r15, E01–E14/C01–C02 (D010), maska E04, wizualny i techniczny odbiór; r15 zamrożona, bez masowego audytu. |
| MTL-001–005 | P1 | IDS_PROGRAM/MDS_MANUAL, dojazdy/dostawy/wybiegi, większe jednostki/RDS_VEHICLES, B8 portale, C01/C02, SP_PORT, 9 urządzeń, dostęp/NPC/odbiór podziemi. |
| CITY-001b/CITY-VIS-001 | P1 | R2 w runtime, pełny F3, road017, wizualny odbiór, Android/wydajność/pełny MFS; r1 zachowana. DNS wznowiony, D026. |
| AGES/ASSET-010+ | P1 | Odbiór AGES/NTL/stylistyki, pozostałe FTL/infrastruktura, portrety, ekwipunek, pack R2 wg potrzeb. D024. |
| SAVE | P1 | IndexedDB, historia, Ironman, import/eksport; schema10 kompatybilny, nie nadpisywać legacy. |
| AUDIO-003 | WIP | Odsłuch PC/Android, naturalne kroki, mapowanie powierzchni/ambience. |
| QUEST-HUD/JASON-REACT/TUTORIAL-001 | WIP | QA markerów, reakcji, Android i pomocy; pending reakcji tylko w sesji. |
| BOOT-RECOVERY/MENU-002/CREATOR-002 | WIP | Aktualizacja starszego cache i boot PC/Android, odbiór menu, docelowe tło, niezależne kolory sylwetek i kombinacje zarostu, starsze zapisy. |
| RENDER-SEAM R1 | WIP | Linie w ruchu, DPR i zoom PC/Android. |
