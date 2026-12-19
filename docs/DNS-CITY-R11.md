# DNS-CITY R11 · Alpha 0.3.202

## Miasto 1

Każdy z 24 mieszkańców ma własny dom. Przy starcie wybiera najbliższy wolny dom według odległości po ulicach. Mapa daje 37 odpowiednich budynków z miejscem do spania i osobnym punktem na ulicy obok wyjścia. Starszy zapis bez gospodarstwa dostaje jednorazowe wyposażenie. Wczytanie istniejącego gospodarstwa zachowuje także zerowe stany magazynowe.

Od 21.00 do 5.00 mieszkaniec z wypoczynkiem poniżej 80 może rozpocząć powrót po zakończeniu bieżącego zajęcia. Idzie do domu w ramach budżetu ruchu. Wnętrze jest symulowane poza ulicą, bez fizycznego ruchu po pokojach. Sen trwa 480 aktywnych minut, dodaje 12 pkt wypoczynku na godzinę przed odliczeniem kosztów potrzeb. Gdy wyjście jest zajęte, NPC czeka. Licznik nocy rośnie przy wyjściu. Poza aktywną symulacją miasta czas gospodarstwa nie jest nadrabiany.

Na początku NPC nosi 5 porcji chleba i 5 wody. W domu ma dodatkowo 30 i 35 porcji. Przy wejściu przenosi zapasy do torby do limitu 5 każdego rodzaju. Co kwadrans wolna postać może zjeść chleb przy sytości do 70 lub napić się przy nawodnieniu do 65. Efekty pochodzą z katalogu gry. Przyciski „Daj na później” pojawiają się przy wolnym miejscu i odpowiednim przedmiocie gracza. Przekazanie przenosi jedną porcję bez premii do zaufania i bez natychmiastowego wpływu na potrzeby. Bukłak pozostaje przy graczu.

## Weryfikacja

Uruchom node tests/city-npc-r11.mjs oraz node tests/city-npc-panel.mjs. Test panelu używa uproszczonego DOM. Pełny test przeglądarkowy pozostaje osobnym zadaniem CI.

Uruchom node tests/city-npc-audit.mjs bez parametru, z --week oraz z --fortnight. Każdy wariant obejmuje gracza na studni i obok niej. Co dwie godziny następuje kontrolny zapis i odtworzenie stanu. Wyniki dotyczą końca symulacji przy starcie o 8.00.

| Doby | Odtworzenia łącznie | Sytość ≤50 | Nawodnienie ≤50 | Wypoczynek ≤50 |
| --- | --- | --- | --- | --- |
| 2 | 48 | 0/24 | 0/24 | 0/24 |
| 7 | 168 | 0/24 | 0/24 | 0/24 |
| 14 | 336 | 24/24 | 24/24 | 0/24 |

W obu ustawieniach wyniki potrzeb były takie same. Test czternastodniowy potwierdza wyczerpanie prowiantu. Nie jest testem samowystarczalności. Kramy nadal nie sprzedają NPC chleba, a pojedyncze wizyty przy studni nie wystarczają do nawodnienia całej populacji. Kolejny etap wymaga źródła dostaw, rozliczania zakupów i dostępu do wody także poza sąsiedztwem gracza. Nie rozszerzono symulacji na inne mapy.
