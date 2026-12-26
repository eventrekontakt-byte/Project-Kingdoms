# Alpha 0.4.3.3 — terminy i niepowodzenia zadań
26.12.2026 · release 040043 · schema zapisu 10

Rozszerzenie istniejącego M13 zgodnie z GMS, bez osobnego silnika. Terminy są zapisanymi datami świata gry, liczą się od przyjęcia ogłoszenia lub rozmowy z NPC. Termin upływa wraz z osiągnięciem wskazanej minuty; na granicy nie można już przekazać towaru. Wstrzymanie zadania nie zatrzymuje czasu. Przy przeskoku czasu wygasłe zobowiązania rozliczane są w kolejności terminów, a data zakończenia to rzeczywisty termin, nie chwila odświeżenia. Stare aktywne zapisy bez terminu dostają pełny nowy okres od pierwszej aktualizacji. Ukończone zadania nie otrzymują wstecz nagród ani kar.

| Zadanie | Termin (dni świata) | Stan po upływie | Reputacja przy niedotrzymaniu |
|---|---:|---|---:|
| Zioła dla rannych | 2 | expired | −3 |
| Belki na zimę | 4 | expired | −2 |
| Ogień w kuźni | 3 | expired | −3 |
| Deski do warsztatu | 3 | expired | −2 |
| Mąka dla piekarni | 2 | expired | −3 |
| Wieści z sadu | 1 | failure | −2 |

Terminowe wykonanie daje +2 reputacji Brzeziny obok istniejącego jednorazowego XP; porzucenie po potwierdzeniu daje połowę kary za przekroczenie terminu (zaokrąglenie do zera). Anulowanie/wygaśnięcie nie zużywa przedmiotów, nie przyznaje XP i usuwa śledzenie. Zadanie pozostaje w historii, nie wraca na tablicę. Zleceniodawca może skomentować niedotrzymane zobowiązanie. Dziennik wyświetla termin, pozostały czas, ostrzeżenie w ostatnich sześciu godzinach, rezultat i wpływ na reputację. Tablica oraz oferta NPC informują o limicie przed przyjęciem.
 
Reputacja < −3 blokuje nowe zamówienie na deski u Witka; tablica i rozmowa wyjaśniają warunek. Przyjęte już zamówienie nie zostanie przez to anulowane. Inne zobowiązania pozwalają odbudować reputację. Główna fabuła i trzy dotychczasowe zadania związane z mytem, rybą i pieczęcią pozostają bez limitu czasowego, aby nie tworzyć blokad głównej ścieżki.

Testy: tests/quest-deadlines.mjs (granica, przeskok, wstrzymanie, zapis, migracja, brak podwójnych kar i utraty przedmiotów, zamknięte dialogi, porzucenie, reputacja). Testy regresji i release/offline shell osobno. Balans terminów i reputacji wstępny. Brak ręcznego odbioru PC/Android. W tej partii nie symulujemy jeszcze wykonania zadania przez NPC ani rzeczywistych dostaw gospodarczych — to kolejny etap 0.4.3.
