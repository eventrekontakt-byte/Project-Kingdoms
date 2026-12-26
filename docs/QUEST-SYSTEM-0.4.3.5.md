# Alpha 0.4.3.5 — tablica Koronogrodu, dynamiczne kontrakty i audyt M13
26.12.2026 · release 040045 · schema 10

## Tablica i zadania
Tablica Koronogrodu ma stabilne ID city_001.noticeboard i mieści się przy wejściu do hali targowej (99,109), bez kolizji z drzwiami i istniejącymi obiektami. Współdzieli interfejs tablicy Brzeziny, obsługuje kliknięcie z bliska i interakcję klawiszem E. Pokazuje sześć dotychczasowych zadań Koronogrodu, trzy dostawy i trzy sprawy mieszkańców, aktualne kontrakty dynamiczne oraz lokalne informacje i kalendarz urodzin (wstępne daty czterech mieszkańców). Przyjęcie ogłoszenia nie rozpoczyna drugiego zadania: ten sam identyfikator pozostaje dostępny z rozmowy bezpośredniej. Pierwszy cel prowadzi do zleceniodawcy; następne cele wymagają uzyskania zlecenia. Po ukończeniu ogłoszenie znika. Stare ukończone zadania nie są restartowane, a potwierdzona wcześniejsza rozmowa jest wyświetlana jako wykonany cel.

Zadania miejskie w DEV działają przez tablicę bez odblokowywania fabuły i magii. W kampanii obowiązuje istniejący warunek dotarcia do Koronogrodu; główny wątek nadal kończy się pierwszą rozmową z Gogosem.
Dostawy miejskich zadań fabularnych wymagają legalnego, zdatnego i niezałożonego towaru. Wynik rozmowy musi zostać zapisany przed przekazaniem zapłaty. Usunięto podwójny XP tych sześciu zadań (pozostaje nagroda 30 XP z dotychczasowego dialogu, bez dodatkowego XP M13). Dotychczasowe stałe nagrody monet są zachowane jako nagrody autorskie; nie należy mylić ich z finansowanymi z kasy kontraktami dynamicznymi.

## Gospodarka i autonomiczne dostawy
Wspólny silnik dynamicznych epizodów niedoboru obsługuje teraz także Koronogród. Odczytuje prawdziwy miejski magazyn używany przez harmonogram NPC i handel, a nie odrębną symulację. Pieniądze zabezpieczane w kasie, faktyczna rejestracja partii towaru, terminy i porzucanie działają tak samo jak w Brzezinie, z oddzielną reputacją Koronogrodu w karcie postaci. Identyfikatory są odrębne (side.city-supply.*.v1 vs side.supply.*.v1). Limit 192 epizodów na osadę; dotychczasowe limity zapisu zachowane.
Hagan może, poprzez faktyczną produkcję, transport i dostawę mąki, zaspokoić potrzebę piekarni i rozwiązać kontrakt przed graczem. W tej sytuacji nie tworzy się nagrody dla gracza. Mechanizm rozwiązywania zadań przez NPC opiera się na faktycznych istniejących trasach, nie losowym przydziale dowolnych zadań. Nie rozszerzano jeszcze harmonogramu o samodzielne przyjmowanie wszystkich typów zadań przez NPC.

## Znaczniki i zapis
Znacznik miejskiego zadania z tablicy wskazuje najpierw zleceniodawcę, następnie rozmówcę lub adresata dostawy. Korzysta z aktualnego położenia NPC; między wnętrzami wskazuje portal, pomijając przejścia zamknięte na klucz. Zadania lokalne nie wskazują obcych NPC na innej mapie. Zapis cityEconomy zachowuje kontrakty, reputację i autorytatywny stan rzeczywistego rynku. Po wczytaniu ten sam obiekt rynku jest używany przez normalny runtime mieszkańców. Stare zapisy bez cityEconomy korzystają z wcześniejszego zapisanego rynku przy uruchomieniu populacji.

## Audyt 0.4.3
- M13: kolejność, warunki, alternatywy, walidacja katalogu, filtrowanie, zapisy i jednorazowe nagrody: PASS Node.
- M05: efektywne statystyki, testy społeczne, nieudana próba, nowe dowody, praktyka: PASS Node.
- Terminy, porażka, zawieszenie, porzucenie, migracja, reputacja: PASS Node.
- Tablice Brzeziny i Koronogrodu: rzeczywiste mapy, odległość, deduplikacja, pierwszy kontakt, legalna dostawa: PASS Node.
- Gospodarka: escrow, rzeczywiste partie towaru, pokrywanie niedoboru przez Hagan/Idę, zapis i drugi epizod: PASS Node.
- Zgodność kampanii, NPC, panelu rozmów, reakcji Jasona, Klejnotów Adanosa: PASS Node.
- Aliasowanie, offline shell: PASS statyczny; ręczny odbiór przeglądarkowy, Android, pełna autonomia poza istniejącymi trasami i testy długoterminowe pozostają otwarte. Nie deklarować kompletnego odbioru QA.

Kolejny planowany etap 0.4.4: audyt i rozbudowa istniejącego katalogu przedmiotów, grafiki, jakość, pochodzenie, zużycie i naprawy. Dalsza autonomiczna delegacja i znaczniki między regionami pozostają w backlogu M13.
