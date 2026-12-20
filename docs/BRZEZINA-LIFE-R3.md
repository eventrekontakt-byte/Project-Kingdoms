# Brzezina R3 · handel i gospodarka

Alpha 0.3.218, środowisko DEV. Poprzedni zapis R2 otrzymuje początkowe stany sklepów i portfele przy pierwszym wejściu. Późniejsze zapisy zachowują pieniądze, magazyny, ładunki, posiłki i rozliczone zmiany.

## Pierwsza transakcja

Około 8 rano otwórz „Sprawy wsi”, wybierz Werę i po dojściu użyj E lub Zbadaj. Pod dialogiem znajdziesz kasę karczmy, własne monety i ceny. Możesz sprzedać surową rybę albo kupić chleb. Zostaw jedną rybę na „Kolację dla warty”. Jeden przycisk przenosi jedną sztukę. Liczba w nawiasie pokazuje dostępny zapas. Gdy kupiec jest w drodze, śpi albo je, handel jest zamknięty. Na zmianę godzin wpływa [plan dnia](BRZEZINA-LIFE-R2.md).

Kupcy skupują tylko pozycje swojego asortymentu, legalne, niezałożone, bez własnej nazwy, zwykłej jakości i w stanie 100%. Cena wynika z wartości katalogowej i stosunku początkowego zapasu całej wsi do bieżącej podaży (ograniczenie 0,5–3). Zakup ma narzut 15%, skup stosuje 75% wartości po przyjęciu sztuki i minimum jednej monety. Każda kasa oraz magazyn są osobne. Gra przelicza cenę przed zatwierdzeniem i odrzuca przeterminowaną ofertę. Obciążenie obejmuje też ciężar monet.

## Gdzie szukać towarów

| Sprzedawca | Miejsce lub specjalizacja | Towary |
|---|---|---|
| Milan | Spichlerz | Ziarno |
| Ida | Młyn | Ziarno, mąka |
| Gaja | Piekarnia | Mąka, chleb |
| Wera | Karczma | Chleb, ser, ryby |
| Jarek | Drwal | Drewno |
| Olek | Tartak | Drewno, deski |
| Jaromir | Kuźnia | Deski, żelazo, topory |
| Olga | Apteka | Rumianek, len, maść |
| Nadzieja | Uzdrowicielka | Rumianek, len, maść, bandaże |
| Wanda | Rzeka | Surowe ryby |
| Wojmir | Sklep | Między innymi żelazo, deski, wędki, lina i len |

## Obieg towarów i monet

Ziarno trafia ze spichlerza do młyna, mąka do piekarni, a chleb do karczmy. Pozostałe trzy trasy prowadzą od drwala do tartaku, od zielarki z apteki do uzdrowicielki oraz znad rzeki do karczmy. W miejscu pracy dostawca pobiera ładunek z magazynu. Gdy dotrze do punktu dostawy przy odbiorcy, jego firma otrzymuje zapłatę, a kupujący zwiększa zapas. Bez gotówki lub miejsca pozostała część ładunku czeka na kolejny kurs.

Pierwsze dotarcie do pracy rano i po południu uruchamia produkcję do limitu zapasu. Młyn zużywa jedno ziarno na mąkę, piekarnia jedną mąkę na dwa chleby, tartak dwa drewna na deskę. Topór wymaga deski i dwóch sztabek żelaza. Rumianek i dziki len dają maść przywracającą 12 PŻ. Po wyczerpaniu żelaza albo lnu można dostarczyć potrzebne surowce osobiście. „Sprawy wsi” pokazują niedobory oraz ostatnie rozliczenia.

Każdy z 19 mieszkańców ma własny portfel. Pierwsza praca danego dnia uprawnia do trzech monet ze wspólnego systemu płac. Wypłatę finansuje aktualnie najzasobniejsza kasa. Posiłek kosztuje jedną monetę. Karczma rozlicza również jedzenie w domach. Chleb daje cztery porcje, ser i pieczona ryba po dwie. Przy braku jedzenia lub pieniędzy rośnie licznik pominiętych posiłków.

## Granice symulacji i testy

To lokalny model DEV. Zbiór ziarna, drewna, rumianku i ryb jest okresowy i nie wyczerpuje zasobów mapy gracza. Brak posiłku nie powoduje jeszcze obrażeń. Pominięte całe zmiany po skoku zegara nie są naliczane wstecz. Godziny, płace i marże są robocze.

Uruchom `node tests/brzezina-market.mjs`, `node tests/brzezina-life.mjs` i `node tests/brzezina-day.mjs`. Testy obejmują pięć dni obiegu gotówki, sześć tras, odtworzenie zapisu, ceny, braki, wypłaty, płatność z kilku stosów, sprzedaż, zużycie maści i przyciski na uproszczonym modelu DOM. Widok telefonu wymaga osobnego sprawdzenia.
