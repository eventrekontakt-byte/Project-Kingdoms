# 0.4.8.1 — Interaction 2.0 / Koronogród

D029, MFS §16, MDS §65–67. Rozszerzenie istniejących rutyn, bez nowej mapy, nowych przedmiotów ani rozwoju fabuły.

- RRS: klucze zasobów stanowiska obejmują identyfikator, konkretne pole podejścia i rzeczywiste pole mebla dla siedziska/snu. Dwa podejścia do tego samego siedziska nie tworzą dwóch miejsc; odrębne miejsca mebla pozostają niezależne.
- Publiczne studnie, ławy i kramy Koronogrodu: indeks weryfikuje aktualne MFS oraz aktywność aktora; wybór, odtworzenie i wykonanie rutyny uwzględniają kolizję kluczy. Przy konflikcie NPC pierwszeństwo ma wykonujący, następnie kolejność aktorów. Bieżące poprawne zadanie gracza blokuje nowe zamiary NPC.
- Rozpoczęcie zadania gracza jest jednorazowe i wymaga pełnego czasu, dostępności, zdrowia i poprawnego przedmiotu. W trakcie ruch, utrata dostępu, walka, ogłuszenie, powalenie lub tryb strategiczny anulują czynność bez efektu; pauza nie odlicza czasu. Wypełnienie bukłaka dotyczy jego UID. Nie ma dodatkowej serializacji ani rejestru roszczeń.
- Korekta testu progression: testowa scena warsztatu wymaga ID zgodnego z mapą bohatera; brak ID był błędem fixture, nie powodem do rozluźnienia resolvera.
- Node: progression, pełna seria city-npc-r1–r24 (R5A/R5B i RRS: podwójny start, fizyczne klucze, wzajemne roszczenie, ogłuszenie, usunięcie stanowiska, tryb strategiczny, efekt tylko raz), offline-shell: PASS. 85 niezmiennych modułów, 734 URL.
- CI 040070: 9 PASS, 1 FAIL fixture, 1 w trakcie ostatniego sprawdzania. Nowe CI i test przeglądarkowy 040071 jeszcze niepotwierdzone lokalnie. Brak lokalnego Chromium.
- Zakres ograniczony do istniejących publicznych stanowisk. Produkcja, prywatne warsztaty miasta i rozszerzenia animacji pozostają kolejną partią.
