# 0.4.9.0 — RPG Integration: integralność zapisu
D029, pierwsza partia odbioru fundamentów 0.4.3–0.4.8. Bez rozbudowy fabuły, świata i mechanik.

## Naprawy
- Wczytanie kampanii/DEV zastępuje wszystkie pola bohatera i zegara danymi zapisu, zachowując tożsamość obiektu używanego przez kontrolery. Poprzednio ręczna lista usuwanych pól pozwalała na przenikanie dodatkowych danych między kampaniami.
- Serializacja jest odłączoną migawką, także dla zagnieżdżonych pól (np. profilu/pozycji NPC). Błąd serializacji w saveGame zwraca false, nie nadpisuje ostatniego zapisu.
- Wczytanie odrzuca zniekształcony zegar (dzień dodatni, godzina 0–23, minuta 0–59), zamiast przenosić błędne wartości do symulacji. Nie usuwamy oryginalnego zapisu.
- Wersja schematu pozostaje 10, metadane app mają aktualną wersję 0.4.9.0-alpha. Nie wykonano migracji wstecznej ani zmiany formatu danych.
- Nowe workflow RPG Integration: testy kampanii, zadań, zapisu, rozwoju, drużyny i interakcji oraz osobny test przeglądarkowy. Dodatkowa asercja izolacji legacy → kampania w dotychczasowym E2E.

## Walidacja
- Szeroka regresja bazowa: 133/133 skryptów Node PASS; po zmianach 61/61 ukierunkowanych testów PASS (w tym nowy test). Osobna ponowna symulacja rynku Brzeziny również PASS.
- Test save-integration: migawka niezależna w obie strony, przykładowe zapisy schematów 1–10, nieprawidłowy zegar, przełączenie kampanii, zachowanie ostatniego zapisu po wyjątku.
- Wydanie 040075: 86 zsynchronizowanych modułów, 734 aktywne adresy offline. CI 040075: 11/11 workflow PASS, w tym RPG Integration campaign-state i campaign-browser.
- Lokalny Chromium nie ma pliku wykonywalnego (wrapper istnieje), więc automatyka przeglądarkowa powierzona CI. Fizyczny PC/Android/PWA i pełna kampania do Gogosa nadal do odbioru.
