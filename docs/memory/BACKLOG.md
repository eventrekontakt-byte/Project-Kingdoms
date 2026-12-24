# Alpha 0.4.2.18 — finał dostępnej fabuły · 24.12.2026
Punkt końcowy kampanii: pierwsza rozmowa z Gogosem w Koronogrodzie. Szkolenie dostępne osobno jako opcjonalna czynność. Poprawiono kierowanie znaczników do wejść, dostępność rozmowy z Gogosem, podgląd wyglądu i przejścia ilustracji. Baza pełna 0.4.2.17; schema 10, release 040038. Testy Node PASS, bez manualnego testu Chromium/Android. Raport: docs/POLISH_0.4.2.18.md.

# Aktualny checkpoint 0.4.2.17
- Ręczny odbiór drogi do Brzeziny, Kruka/Sęka, nocnego oświetlenia, pozycji zegara i ikon potrzeb na PC/Android.
- Dalsze rozszerzenie rolnictwa o wielopolowe uprawy własnościowe i prawdziwe umowy z NPC poza dotychczasowym polem pilotażowym.
- Synchronizacja paczki z nowszym repozytorium po potwierdzeniu właściwej bazy.

# POLISH-004 — odbiór
- QA Chromium/Android, rozbudowa walki i podróży kolejnych towarzyszy.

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
| CH1-004–005 | P0 kolejna partia | Pełne M09