# Wspólny system NPC · Alpha 0.3.219

## Jak dodać ludność do mapy MFS

Wybierz jeden z dwóch profili w pliku manifest.json zarejestrowanej mapy. Rejestr przypina populację do całego zestawu scen mapy, również jej wnętrz. Przy każdym wczytaniu gry stan jest odtwarzany oddzielnie dla każdej lokacji. Dodanie samego wpisu NPC nie tworzy mapy ani przejścia do niej.

### Konkretni mieszkańcy

Do manifestu dodaj pole `npcs`. Minimalny przykład dla mapy z dostępnymi polami (4, 4) i (12, 9) wygląda tak.

```json
{
  "npcs": [
    {
      "id": "marta",
      "name": "Marta",
      "role": "Piekarka",
      "home": {"x": 4, "y": 4},
      "job": {"x": 12, "y": 9}
    }
  ]
}
```

[Pełny przykład z handlem i dostawą](../tests/fixtures/npc-outpost.json) działa w teście bez zmian w silniku. Marta piecze chleb, przewozi go do Jana i dostaje zapłatę po dotarciu. Aby dodać kolejną osobę, dopisz wiersz z własnym ID do tej samej tablicy.

| Pole | Znaczenie |
|---|---|
| id | Stały identyfikator w obrębie mapy. Używaj liter łacińskich, cyfr, kropek, podkreśleń i myślników. Nie zmieniaj przy zmianie imienia. |
| name, role, line | Imię, profesja i opcjonalna kwestia dialogowa. |
| home | Punkt odpoczynku na zewnątrz lub pełny identyfikator sceny parteru z łóżkiem typu bed_single i stanowiskiem snu. |
| bed | Numer łóżka od zera, domyślnie 0. Przy wspólnym domu przydziel różne łóżka. |
| job | Punkt x i y lub obiekt z polem map wskazującym scenę pracy. |
| station | Opcjonalny typ mebla, np. stove. Silnik szuka wolnego pola przy meblu. |
| offset | Przesunięcie rozkładu dnia od 0 do 45 minut. |
| errand | Opcjonalny punkt na zewnątrz odwiedzany rano i po południu. Przy dostawie wskaż punkt przy odbiorcy. |
| shop | Opcjonalny sklep. Pole stock określa początkowe liczby sztuk od 1 do 99 dla identyfikatorów z katalogu gry. |
| shop.recipe | Tablica zawierająca surowce, produkt, wielkość partii, limit zapasu i opcjonalną liczbę partii na zmianę. |
| shop.delivery | Tablica zawierająca ID odbiorcy, towar, maksymalny ładunek i cenę hurtową za sztukę. Wymaga errand oraz towaru w obu sklepach. |
| npcKitchen | Pole manifestu obok npcs. Wskazuje ID sprzedawcy wydającego posiłki. Bez niego posiłki są symulowane bez zużywania zapasów. |

Wybieraj osiągalne miejsca. Punkty są wskazówkami do doboru wolnego pola w promieniu sześciu kroków. Przydział uwzględnia m.in. kolizje, drzwi i strefę N0. Harmonogram obsługuje teren zewnętrzny oraz partery bezpośrednio połączone z terenem. Nie planuje przejść przez dowolną liczbę pięter.

### Populacja miejska

Na mapie z dostępnymi strefami N3 lub N4 z ambientSpawn, publicznymi dojściami, mieszkaniami i łóżkami ustaw np. `"npcDistrict": 12`. Nie dodawaj jednocześnie pola npcs. Limit wynosi 24. Profil uruchamia istniejącą symulację miejską z kontami i gospodarstwami. Przy niedostatecznej liczbie miejsc rejestr zgłosi problem w konsoli. Wyposażenie i funkcje zabudowy decydują o dostępnej pracy. Specjalne panele Miasta 1 i fabuła Brzeziny pozostają lokalne.

## Istniejące lokacje

- [Brzezina](../engine/brzezina-residents.js) ma jeden spis postaci wraz z planami, sklepami i recepturami. Pole anchor ustawia stałą postać w pobliżu drogi. Dwie postacie bez domu są sterowane zadaniem. Zwykłego mieszkańca dopisz z home i job. Unikaj zmiany ID używanych przez zadania.
- Miasto 1 zachowuje rozbudowaną symulację i dotychczasowe dane zapisu. Brzezina zachowuje lokalne zadania, potyczki i wcześniejszy stan rynku. Obie korzystają z rejestru scen, wykrywania postaci, kolizji, rysowania, obsługi interakcji i aktualizacji. Brzezina otrzymała także potrzeby, pamięć rozmów, pomoc i reputację z modułów miejskich.
- Prolog i starsze mapy spoza tych profili zachowują własne mechanizmy fabularne. Nowe reguły fabularne, unikatowe zawody i nowe mechaniki wymagają ich napisania.

## Stan i kontrola

[npc-world.js](../engine/npc-world.js) zarządza rejestrem i pamięcią, [npc-day.js](../engine/npc-day.js) harmonogramami i trasami, a [npc-market.js](../engine/npc-market.js) produkcją, wypłatami i handlem. Pole npcPopulations przechowuje stan według ID i rewizji mapy. Zmiana rewizji pomija poprzedni stan wspólnego modułu tej mapy. Stare zapisy bez pola są obsługiwane. Błędne dane jednej nowej lokacji wyłączają jej populację i zapisują przyczynę w konsoli.

Uruchom `node tests/npc-world.mjs`. Test tworzy dwie niewielkie mapy, uruchamia profil miejski na kopii danych Miasta 1 z innym ID i sprawdza Brzezinę. Te mapy testowe nie trafiają do kampanii. Test interfejsu używa uproszczonego DOM. Nie potwierdza wyglądu gry ani sterowania na ekranie dotykowym.
