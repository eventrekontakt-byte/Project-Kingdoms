# Project Kingdoms 0.4.2.15 • Audyt budowania, wnętrz i pól

Punktem odniesienia była wersja 0.4.2.14. Audyt obejmuje posiadłości w Brzezinie, powiązane przejścia, ruch, zapisy i ekwipunek. Sprawdziłem kod i wykonałem 20 zestawów testów w Node.js. Wszystkie zakończyły się powodzeniem. Nie przeprowadziłem rozgrywki w przeglądarce. Chromium nie ma pliku wykonywalnego, a lokalny serwer graficzny dla WebKit nie mógł otworzyć gniazd. Testy panelu korzystają z uproszczonego modelu dokumentu. Test rysowania sprawdza wywołania funkcji, bez porównania obrazu.

## Wykryte problemy i poprawki

| Obszar | Problem | Zmiana |
|---|---|---|
| Drzwi | Własny budynek otwierał panel z oddzielnym sterowaniem. | Ukończony dom otrzymuje mapę wnętrza i dwukierunkowe przejście MFS. Przekroczenie otwartego progu uruchamia zwykły ruch bohatera. E otwiera panel drzwi. |
| Zamek | Oddzielny widok omijał stan drzwi i kontrolę progu. | Obie strony używają tego samego identyfikatora oraz uprawnień właściciela. Zamknięcie wymaga wolnego progu po obu stronach. |
| Drużyna | Osobny widok pomijał przechodzenie towarzyszy. | Gra wywołuje wspólną funkcję przejścia z drużyną. Przy braku miejsca anuluje ruch. |
| Zapis | Pozycja z panelu wnętrza nie trafiała do zapisu. Sprawdzenie pozycji przed odtworzeniem mapy odrzuciłoby zapis z nowego wnętrza. | Mapa powstaje przed sprawdzeniem pozycji. Nieudany odczyt przywraca układ aktywnej rozgrywki. Wczytanie starszego zapisu zachowuje jego rzeczywistą pozycję. |
| Budowa | Część operacji w silniku dopuszczała zmianę projektu i rozbiórkę spoza działki. | Silnik sprawdza położenie gracza i blokuje zmianę dachu po rozpoczęciu budowy. Plac nie ma czynnego przejścia. |
| Wyposażenie | Ostatni krok montażu mógł zablokować postać. | Przed naliczeniem czasu gra sprawdza, czy bohater lub inna postać stoi na miejscu mebla. Rezerwuje też wejście oraz drogę do wolnych pól. |
| Rozbiórka | Nowe wnętrza wymagają usuwania starych powiązań. | Rozbiórka jest niedostępna z wnętrza oraz przy pozostawionej w środku postaci. Usuwa próg i stan zamka. Przywraca teren. |
| Rolnictwo | Lokalne współrzędne domu mogłyby zostać odczytane jako pozycja na polu. | Gra sprawdza mapę i położenie na konkretnej grządce. Weryfikuje zapis upraw i poprawność bukłaka. |

## Wyniki

- 20 działek × 4 projekty × 4 kierunki dały 320 kombinacji. Algorytm znalazł 284 ustawienia. W 36 kombinacjach nie znalazł legalnej pozycji. Test sprawdza pierwszą zaproponowaną pozycję, a nie wszystkie możliwe przesunięcia.
- W każdym znalezionym ustawieniu sprawdziłem wejście i powrót, dostępność progu, wyszukanie drogi, otwieranie, zamykanie, ryglowanie, ruch towarzysza i wycofanie niepoprawnego układu. Dodatkowo po jednoczesnym postawieniu 20 spichlerzy wszystkie drzwi były osiągalne z punktu startowego.
- Sprawdziłem częściowe dostawy, odmowę pracy na pauzie, dokładne zużycie drewna i desek, wznowienie prac, zajęty próg, zapis w zamkniętym domu, blokadę montażu na postaci i rozbiórkę.
- Dla 4 roślin i 3 wielkości pól sprawdziłem koszt siewu, wzrost, wczytanie przed zbiorem, odmowę zbioru z oddali oraz powtórnego zbioru. Osobny test sprawdza podlewanie zboża, zużycie wody i premię.
- Porównałem pełny wynik testu brzezina-r7 z poprzednią wersją. Wyniki są identyczne. Walidator zwrócił 0 błędów oraz 10 ostrzeżeń. Dziewięć dotyczy przekrojów dróg, jedno początkowej zabudowy odbiegającej od celu 50%. Nie zmieniałem bazowej mapy.
- Kontrole wydania potwierdziły zgodność 56 modułów i listy 648 adresów zasobów offline. Nie testowałem instalacji PWA na telefonie.

## Odtworzenie testów

Uruchom w katalogu gry w powłoce Bash z Node.js 24.

```bash
set -e
node scripts/release-engine.mjs --check
node scripts/offline-shell.mjs --check
for suite in brzezina-estate estate-portals estate-audit estate-production brzezina-map brzezina-r7 brzezina-life brzezina-day brzezina-market brzezina-npc-visibility audit-party campaign-polish campaigns movement-combat chapter-one quest-feedback inventory item-layout item-trade offline-shell
do
  node "tests/$suite.mjs"
done
```

## Pozostałe ograniczenia

Wnętrza gracza mają własne wykończenie i używają wspólnych funkcji rysowania kafli i mebli. Ruch i drzwi korzystają z silnika Brzeziny. Panel B nadal służy do projektowania, obsługi warsztatów, odpoczynku i magazynu. Wersja obsługuje jedną pracę budowlaną na działce. Po dostarczeniu materiałów nie można anulować pracy ani odzyskać dostawy. W warstwie zgodności pozostały wcześniejsze operacje budowy etapowej i ustawiania mebli używane przez testy starszych danych. Interfejs gracza uruchamia ręczne prace przez F.
