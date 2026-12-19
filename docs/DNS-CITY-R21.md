# DNS-CITY R21 · Praca w młynie i piekarni

Alpha 0.3.212 · Miasto 1, rewizja 2

## Obserwacja w grze

W DEV obserwuj statystyki mieszkańców po pierwszej przespanej nocy. Gdy pojawi się informacja o przemiale lub wypieku, wejdź do młyna z magazynem albo piekarni z salą sprzedaży. Kliknięcie pracownika pokazuje etap zadania i pozostałe minuty gry. Animacja korzysta z klipu work. Podczas wizyty w warsztacie rozmowa i przekazywanie zapasów są wyłączone.

| Pracownik | Odbiór | Stanowisko | Czas gry | Przetwarzanie |
| --- | --- | --- | --- | --- |
| Młynarz | Spichlerz | Żarna w młynie b038 | 12 minut | Zboże na mąkę |
| Piekarz | Młyn | Piec w piekarni b022 | 18 minut | Mąka na bochenki |

Czasy są wartościami do dalszego balansu. Dostawa zboża, import wody i przewóz bochenków do hali nadal korzystają z dotychczasowych punktów dostaw. Sam wypiek zwiększa liczbę bochenków w piekarni. Dopiero handlarz przenosi je do sprzedaży.

## Przebieg i rozliczenia

1. Po odbiorze zlecenia NPC idzie pod właściwy budynek. Końcowy odcinek jest udostępniany jednej osobie naraz. Pierwszeństwo ma bliższa postać, a przy remisie decyduje jej identyfikator. Dotyczy to również osób odbierających dostawy.
2. Pracownik sprawdza drzwi i miejsce wejścia. Warsztat pozostaje zajęty do wyjścia poprzednika. Wewnątrz postać szuka drogi do pola obsługi urządzenia. Jeśli gracz blokuje trasę, próbuje ponownie.
3. Zegar pracy rusza dopiero przy urządzeniu. Powtórzenie aktualizacji w tej samej minucie nie przyspiesza produkcji. Zapis przechowuje etap, pozycję i czas pozostały przy stanowisku. Zapisu sprzed R21 nie trzeba konwertować.
4. Surowce są wspólne dla miasta. Przed odbiorem zlecenia system odejmuje od dostępnej wielkości produkcji limity partii innych specjalistów, którzy odebrali już zlecenia tego samego rodzaju na dziś. Jeśli nie ma już dla kogoś pracy w warsztacie, może wykonać zwykłą dostawę. Sam odbiór zlecenia nie zmienia stanu magazynu. Przy zakończeniu gra ponownie sprawdza zasoby, miejsce i wynagrodzenie. Wielkość partii ograniczają dostępny surowiec, wolna pojemność do 256 jednostek i kompetencje pracownika. Początkowy limit wynosi 32. Jedna jednostka wejściowa daje jedną wyjściową.
5. Udane rozliczenie jednocześnie zmienia stan magazynów, wypłaca pensję z kasy miasta i nalicza praktykę. Obowiązuje dotychczasowy limit jednego płatnego zlecenia dziennie. Przerwanie przez alarm, krytyczną potrzebę, koniec zmiany o 18.00 lub brak środków nie przyznaje częściowej wypłaty. Kolejna próba wymaga pełnego czasu.
6. Mieszkaniec wraca do drzwi. Przy zablokowanym wyjściu czeka. Odwołanie alarmu nie powoduje powtórnego rozliczenia pracy.

## Weryfikacja

- `node tests/city-npc-r21.mjs` sprawdza oba stanowiska, kolejki czterech pracowników każdego zawodu, przerwanie, zapis w trakcie pracy i po wypłacie, wyczerpanie zasobów, blokadę drzwi i brak podwójnego rozliczenia.
- `node tests/city-npc-panel.mjs` sprawdza informacje o stanowisku i blokadę interakcji w modelu DOM.
- `node tests/city-npc-audit.mjs --month` i `node tests/city-npc-audit.mjs --quarter` sprawdzają gospodarkę oraz mieszkańców w dwóch scenariuszach dostępności studni.

Do sprawdzenia na urządzeniu pozostają czytelność animacji przy piecu i żarnach oraz obsługa dotykiem. Ten etap nie wprowadza jeszcze zatrudniania pracowników ani konkurencji między pracodawcami.
