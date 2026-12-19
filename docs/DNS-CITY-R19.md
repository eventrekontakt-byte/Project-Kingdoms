# DNS-CITY R19 · Alarm na ulicach Miasta 1

Alpha 0.3.210. W DEV wejdź na ulicę Miasta 1, podejdź do grupy mieszkańców, otwórz zakładkę testów i wybierz „Miasto 1 · włącz / odwołaj alarm (10 min)”. Wróć do gry i wznów czas. Alarm pozostaje w punkcie aktywacji przez 10 minut zegara gry. Kolejne kliknięcie odwołuje go wcześniej. Panel postaci pokazuje alarm, statystyki DEV podają liczbę reagujących mieszkańców.

## Decyzja mieszkańca

1. Zdarzenie wymaga zgodności mapy i poziomu ulicy. Zasięg w polach to 8 minus zaokrąglona w dół odwaga podzielona przez 25. Dystans liczymy jako sumę różnic poziomej i pionowej, bez sprawdzania widoczności. Przy odwadze 0 zasięg wynosi 8 pól, przy 100 wynosi 4.
2. Alarm kończy rozmowę obu uczestników bez naliczenia korzyści i zwalnia stanowisko. Gracz nie może wtedy rozpocząć rozmowy ani przekazać zapasów. Potrzeby, własny prowiant i terminy obietnic działają nadal. Śpiący czekają w domu.
3. Na ulicy mieszkaniec wybiera wolne pole dalej od zagrożenia i preferuje szersze przejścia. Gdy brakuje takiego pola, sprawdza do 240 węzłów i zapamiętuje obejście. Przy całkowitej blokadzie ponawia próbę. Wspólne limity wynoszą 8 ruchów i 2 wyszukiwania na aktualizację. Osoby na skraju strefy mogą przesunąć się dalej, aby przepuścić innych.
4. Od ostatniego kontaktu z zagrożeniem mieszkaniec potrzebuje od 2 do 6 minut gry na uspokojenie (zasięg minus 2). Następnie ponownie wybiera zajęcie. Kurier zachowuje ładunek, a zwykłe terminy pracy nadal obowiązują. Przerwaną czynność na stanowisku trzeba zacząć od początku.
5. Zapis przechowuje u każdej postaci ostatnie współrzędne i czas wygaśnięcia reakcji. Starszy zapis bez tego pola działa normalnie. Alarm DEV i tymczasowa trasa znikają po wczytaniu.

## Integracja i ograniczenia

Ostatni opcjonalny argument stepCityBackground i advanceCityBackgroundRoutines przyjmuje jedno zdarzenie z map, floor, x i y. Przekazuj to samo aktywne źródło do obu wywołań. Obecny combatActive obsługuje tylko prolog. W R19 źródłem w mieście jest przycisk DEV. Zwykła kampania nie generuje jeszcze walk miejskich. Brakuje obsługi kilku jednoczesnych zagrożeń i rozpoznawania źródeł za ścianą.

## Powtarzalne sprawdzenie

Uruchom z katalogu projektu w Node 24.

- `node tests/city-npc-r19.mjs` sprawdza izolację map, odwagę, przerwanie rozmowy i picia, zapis i odczyt, kuriera, sen, odwołanie alarmu i blokadę w kampanii. W scenariuszu przy (126, 21) od kroku 31 przy odstępie 220 ms wszystkie 24 osoby są poza swoim zasięgiem do końca próby. To czas symulowany dla tego ustawienia.
- `node tests/city-npc-panel.mjs` sprawdza panel na modelu DOM.
- `node tests/city-npc-audit.mjs --quarter` sprawdza 90 dni zwykłego życia bez alarmu.

Do weryfikacji w przeglądarce pozostają animacje, obsługa dotyku i przeładowanie PWA po aktualizacji.
