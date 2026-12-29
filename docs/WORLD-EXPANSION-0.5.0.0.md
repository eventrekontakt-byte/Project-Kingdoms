# 0.5.0.0 — World Expansion: atlas kampanii
Pierwsza partia D029 §5 / GMS M15, MFS §21. Baza b460100 (0.4.9.6 scalona); bez nowej fabuły i zmiany schematu zapisu 10.

## Audyt stanu
- Regionalny atlas jest systemem podglądu: 6 punktów, 7 połączeń, 3 proponowane mapy (zagroda, przeprawa, strażnica). Graf i położenia wciąż robocze. Nie są zatwierdzonymi lokacjami gry.
- Istnieją rzeczywiste mapy prologu, Brzeziny r7, Starego Młyna i Koronogrodu r2, ich wnętrza i fabularne przejścia. Stary Młyn nie ma zarejestrowanego punktu w atlasie regionalnym: nie nadano mu współrzędnych bez zatwierdzenia.
- Starszy świat strategiczny 120×84 ma własne współrzędne, osady i koszty kroków. Nie jest grafem Doliny Koronnej i nie może zostać podłączony przez proste przemapowanie współrzędnych. Nie udostępniać jego teleportów w kampanii.
- MFS i AGES obejmują wczytywanie/walidację i ilustrację map, nie kompletny PMG. PMG wymaga osobnego generatora danych kompatybilnego z MFS, trwałych ID, rejestru, walidacji i wersjonowania, a nie odtworzenia AGES.

## Implementacja
- Atlas w kampanii otrzymuje aktualne dane przy otwarciu (po zakończeniu asynchronicznego ładowania). Pozycja z mapy MFS, także wnętrz, oddzielona od wyboru początku i celu trasy. Nieznana mapa nie wskazuje fałszywie przesmyku.
- Odkryte lokacje wyprowadzamy z istniejącej eksploracji, aktualnego pobytu i bramek fabuły; osobno znane i odwiedzone. W trybie kampanii lista, znaczniki, linie i regionalne fakty ograniczone do znanych lokacji. DEV/menu zachowuje pełny podgląd 6 punktów.
- Planer grafu może ograniczyć trasę do zbioru znanych punktów. Nie pozwala zasugerować przejścia przez brakującą planowaną przeprawę. Widok DEV wyraźnie oznacza trasę przez proponowane mapy jako niedostępną. Nadal podgląd (bez teleportacji, automatycznej zmiany czasu i zapisów); faktyczne podróże fabularne bez zmian.
- Aktualna nazwa Koronogród w regionalnym i globalnym atlasie; ID i współrzędne niezmienione. Rewizja danych regionalnych 3, konturów 2.
- Release 050000: 95 modułów, 716 URL offline. Zachowano aliasy 040081.

## Walidacja
22/22 skryptów Node PASS, generator release i offline check PASS, składnia zmienionych testów browser PASS. Regresje atlasu: rodzic MFS, odrębne aktualne położenie, znane i odwiedzone, izolacja planowanych punktów, odmowa trasy przez nieznany węzeł, brak mutacji zapisu. Rozszerzono testy browser kampanii i offline; lokalnie nieuruchomione (Chromium nieobecny), oczekują CI. Nie deklarujemy ręcznego odbioru Android/PC.

## Kolejne partie 0.5.0
1. Odbiór CI, dobór prawdziwych punktów i bramek traktu istniejących lokacji, rejestr MFS i rzeczywiste przejścia bez teleportacji.
2. Projekt nowych map Doliny wg MDS i odrębna procedura odbioru; nie zatwierdzać automatycznie kandydatów.
3. Kontrakt PMG i deterministyczny pilot na Poligonie DEV, walidacja MFS, zapis/odtworzenie i test dostępności.
4. Aktywna podróż, koszt czasu/kondycji, spotkania i przerwania; dopiero na zaakceptowanej geografii.
