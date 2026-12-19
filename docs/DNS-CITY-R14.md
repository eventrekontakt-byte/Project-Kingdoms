# Alpha 0.3.205 · Miasto 1 · Praktyka zawodowa

## Co zauważy gracz

Po przywitaniu wybierz „Jak ci idzie w pracy?”. Mieszkaniec opowiada o swoim fachu, podjętej dostawie albo zakończonej zmianie. Od 10 punktów zaufania podaje stopień zawodowy i może wspomnieć o braku pieniędzy. Dokładne saldo i wynik kompetencji widać w trybie deweloperskim.

Przykład z testu R14. Nela i Ilva pieką chleb. O 11.00 przy pustym magazynie mąki i 40 jednostkach w portfelu Nela czeka na pracę w piekarni, a Ilva przyjmuje przesyłkę. Przy saldzie 23 Nela może wziąć przesyłkę już o 8.00. Chodzenie z przesyłkami nie rozwija piekarstwa.

## Reguły symulacji

* Start o 8.00–11.00 zależy od identyfikatora postaci. Poniżej 24 jednostek w portfelu zmiana zaczyna się o 8.00. Przy sumie ambicji i cierpliwości co najmniej 110 specjalista bez presji finansowej czeka na pracę w swoim fachu do południa. Każdy nadal może ukończyć najwyżej jedno zlecenie dziennie.
* Sześć progów M06 to 0, 20, 40, 60, 80 i 100. Startowe kompetencje 20–39 wynikają deterministycznie z identyfikatora. Wszyscy zaczynają jako uczniowie. Trzy ukończone zlecenia we własnym zawodzie dają jeden punkt, maksymalnie do 100. Zapis R13 nie rozróżniał rodzajów ukończonych prac, więc po migracji licznik praktyki zaczyna od zera. Zarobki i poprzednie zlecenia pozostają zachowane.
* Przyjęte parametry balansu są tymczasowe. Czeladnik, specjalista, mistrz i arcymistrz mają odpowiednio limity 36, 40, 44 i 48 porcji na kurs zamiast 32. Nadal obowiązują dostępność surowców i pojemność magazynu. Przy kasie miejskiej powyżej 4000 fachowe zlecenie daje odpowiednio 1, 2, 3 albo 4 dodatkowe jednostki. To uproszczona umowa akordowa. Zmiana zawodu i pełny model rynku pracy M06 pozostają poza tym etapem.
* Po rozpoczęciu powrotu do domu przechodzenie przez pole usługowe nie inicjuje ponownego odpoczynku. Zapis zachowuje zamiar powrotu. Wcześniej w próbie tygodniowej Aldan trzykrotnie siadał na ławce i o 8.00 nadal spał z nawodnieniem 41.

## Kontrola

Uruchom node tests/city-npc-r14.mjs oraz node tests/city-npc-panel.mjs. Testy obejmują indywidualne decyzje, próg zaufania, praktykę, awans, wypłatę, migrację i wczytanie na polu przy ławce. Panel wykorzystuje uproszczony DOM. Test w Chromium wymaga osobnego uruchomienia.

Audyty node tests/city-npc-audit.mjs z opcjami --week, --month i --quarter obejmują gracza przy studni i na jej polu. Pomiary potrzeb dotyczą końca próby. Roczny test R13 obejmuje rozliczenia bez chodzenia po mapie.

| Po 90 dobach | Studnia zajęta | Studnia wolna |
|---|---:|---:|
| Zlecenia | 2136 | 2134 |
| Przespane noce na osobę | 90 | 90 |
| Odtworzenia zapisów | 1080 | 1080 |
| Zapas chleba | 2903 | 2907 |
| Zapas wody | 2907 | 2906 |
| Kasa | 3310 | 3304 |
| Mieszkańcy z dowolną z trzech potrzeb na poziomie 50 lub niżej | 0 | 0 |
