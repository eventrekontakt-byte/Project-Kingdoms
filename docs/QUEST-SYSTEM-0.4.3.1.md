# Alpha 0.4.3.1 — Quest System 2.0, fundamenty i dziennik

Punkt odniesienia: 0.4.2.20, zatwierdzony D029, HEAD a1c379399fb8d7d98a8149e5a6578cd565200e51. Release 040041, zachowany schemat zapisu 10, identyfikatory istniejących zadań, mapy i fabuła do Gogosa.

## Silnik M13
- Jawna opcjonalna zależność celu `requires` od innych celów w tym zadaniu. Walidacja wykrywa nieznane ID, cykle i duplikaty; kolejność definicji nie przesądza o kolejności oceny.
- `reveal` pozostaje regułą ujawniania, aby utrzymać możliwość wcześniejszego odkrycia dowodów w starych zadaniach. Ścisłe etapy zastosowano do zleceń tablicy i trzech liczników Brzeziny.
- Alternatywna grupa celów liczy się raz w postępie, spełniony wariant nie prowadzi znacznikiem do niewybranej alternatywy. Wstrzymane zadanie nie jest aktualnym celem; domyślny wybór uwzględnia priorytet.
- Myto na trakcie, Kolacja dla warty, Pieczęć straży korzystają z tych samych rekordów M13 również po przyjęciu w dialogu (a nie tylko z tablicy). Stare liczniki rekonstruują postęp; nagrody zachowuje dotychczasowa mechanika, bez dodatkowego XP za migrację. 
- Nie zmieniono scenariusza głównego, nagród ani liczb przedmiotów. Terminy, konsekwencje i nowe alternatywy pozostają zakresem następnych partii.

## Dziennik (J)
Lista wpisów z kategorią i stanem, filtr Bieżące / Ukończone / Nieudane / Wszystkie, wyszukiwanie i kategorie. Po wybraniu zadania osobna karta: źródło, lokacja gdy znana, opis gdy dostępny bez spoilerów, aktualny cel, widoczne etapy z datami, postęp i śledzenie. Historia zawiera także wykonane cele. Wiedza, kontakty, obietnice i menu bohatera (w tym mapa) zachowane. Oryginalna brązowo-złota oprawa Project Kingdoms; szeroki układ dwupanelowy, na wąskim ekranie lista nad opisem. Bez kopiowania cudzej grafiki/interfejsu.

## Odbiór
Node PASS: tests/quest-system-2.mjs, tests/notice-board.mjs, tests/chapter-one.mjs, tests/city-chapter.mjs, tests/prologue-map.mjs, tests/audit-runtime.mjs, tests/audit-content.mjs, tests/quest-feedback.mjs, tests/brzezina-life.mjs; kontrola aliasów i aktywnej listy offline PASS. Testy przeglądarkowe dostosowane do nowego układu, lokalnie brak działającego Chromium/Playwright. Ręczne PC/Android i realne offline wymagają odbioru; nie deklarować ukończenia całej 0.4.3.

Następny etap: 0.4.3.2 — alternatywne rozwiązania i konsekwencje (po odbiorze dziennika i krytycznych regresji).
