# Party 2.0 — 0.4.7.9
27.12.2026 · release 040069 · M11/M05/M12

## Praktyka pozabojowa
- Logistyk: 5 XP za każdą rzeczywiście przekazaną i zużytą porcję własnych zapasów. Brak XP za własne posiłki, niedozwolony transfer lub podgląd.
- Negocjator: 12 XP za rzeczywiście rozstrzygniętą próbę perswazji/retoryki, gdy jego bonus został użyty (Myto na trakcie, Kolacja dla warty). Sukces i porażka są praktyką, nie ma XP za samo otwarcie dialogu ani powtarzanie niedostępnych prób.
- Specjalista: 8 XP za partię rzeczywiście ukończonego rzemiosła, maks. 40 XP za jedną transakcję; niedostępna receptura, anulowanie, brak materiałów lub podgląd nie przyznają nagrody. Dotychczasowy koszt, wynik i kwalifikacje zachowane.
- Zwiadowca: 2 XP na rzeczywisty krok, który odsłania przynajmniej jedno wcześniej nieodkryte pole poza bazowym promieniem widzenia. Bez XP za render, przewijanie, już odkryty teren, osady z pełną wiedzą, przejście lokacji i nieuprawnione wsparcie. Wspólne malejące nagrody dzienne M05, osobne źródła i aktorzy. Liczby alpha.

## Ponowna rekrutacja
- Marek opuszczający drużynę w karczmie wraca do istniejącej reprezentacji gościa (nie tworzony jest drugi aktor), na legalne wolne pole. Ponowne spotkanie przez dotychczasowe dialogi gościa. Od następnego dnia kampanii można zaprosić go z powrotem, tylko jawnie, z wolnym miejscem w drużynie, obok i poza walką/pauzą, bez przeszkody.
- Zachowane ID, ekwipunek, HP, XP, atrybuty, tryb rozwoju, role, potrzeby i ukończone/zamknięte zadania; wyczyszczony konflikt, lojalność i morale do min. 40. Żadnego automatycznego leczenia ani odświeżenia nagród. Poległy nie wraca. Stary zapis odejścia bez daty dopuszcza powrót od razu; widoczność gościa jest naprawiana na podstawie stanu aktora.
- Jason nadal chroniony; Kuba zachowuje kontrolowany powrót DEV. Nie wdrażano zdrady, następców ani pozostałych typów towarzyszy, które wymagają późniejszej produkcji/akceptacji konsekwencji. Brak zmian fabuły.

## Regresje
- Offline browser: obowiązkowe użycie bandaża w teście jak w campaign-browser, bez pomijania samouczka.
- Koronogród: kliknięcie sąsiedniego mieszkańca w pauzie dostępne tylko do istniejącej diagnostyki DEV (akcje wstrzymane); zwykły ruch i interakcje pozostają wstrzymane. Poprzedni test celowo oczekiwał odczytu w pauzie.
- Brzezina: dostępne stanowisko baru ma pierwszeństwo przy E; panel baru pozwala również porozmawiać z sąsiednimi NPC. Zapobiega przechwyceniu zamówienia przez pobliskiego gościa.

## Odbiór
Node PASS: prologue-map z M11, party-autonomy, party-support, party-recon, crafting, social-quests, polish-004 (rzeczywista karczma, migracja i zapis, ponowna rekrutacja i wyposażenie), lab, chapter-one, city-chapter, audit-party, offline shell 731 URL / 78 modułów. CI 040068: 6/10 PASS; w City runtime przed awarią R3 PASS osobista misja, panel rozwoju i autonomia browser. Cztery niezaliczone workflow: offline test bandaża, dwa workflow miasta przez kliknięcie w pauzie, Brzezina DEV (bar) — poprawki przygotowane, ponowne CI oczekuje. Brak lokalnego Chromium; nie deklarujemy pełnego odbioru.

## Następny etap
0.4.8 Interaction 2.0 / RRS zgodnie z D029. Najpierw wyniki CI, potem przegląd istniejących czynności, dostępu, stanowisk, rezerwacji i animacji. Główna fabuła nadal kończy się u Gogosa.
