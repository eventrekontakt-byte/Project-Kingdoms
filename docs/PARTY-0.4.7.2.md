# Party 2.0 — 0.4.7.2
27.12.2026 · release 040062 · M11

## Wdrożenie
- Lojalność 0–100: sześć progów GMS (0–19, 20–39, 40–59, 60–79, 80–99, 100).
- Morale 0–100, niezależne od lojalności. Przy morale ≤20 towarzysz samodzielnie wycofuje się z walki; przy lojalności <20 i morale <40 odmawia wsparcia bojowego. Rozkazy Zostań/Podążaj zachowują priorytet, poza paniką.
- Pomoc bohatera (+2 L, +8 M; maks. 2 dziennie) tylko po realnym użyciu leku i odzyskaniu ≥5 HP lub zatrzymaniu krwawienia. Odpoczynek (+1 L,+5 M; raz dziennie) jeśli towarzysz był zmęczony i faktycznie odpoczął blisko gracza.
- Faktyczny wkład w pokonanie wroga (+1 L,+6 M; 3 dziennie), tylko żywy uczestnik blisko bohatera w chwili rozstrzygnięcia. Wkład z tego samego dnia/mapy; również strzały oraz regionalna fauna bojowa. Medyk leczący innego członka (+1 L,+3 M; raz dziennie).
- Ciężkie potrzeby: −4 M za 60 min, −1 L za 180 min. Zaspokojone potrzeby poza walką: +3 M za godzinę. Obrażenia proporcjonalnie zmniejszają morale, upadek pobliskiego towarzysza −15 M.
- Panel indywidualny pokazuje poziom relacji, morale oraz ostatnie rzeczywiste zmiany. DEV: trzy ustawienia Kuby do testów odwrotu i odmowy. Starsze zapisy otrzymują pustą historię bez resetowania lojalności.
- Dzienny limit, liczniki ekspozycji i historia zapisywane z aktorem. Brak dodatkowego silnika drużyny.

## Odbiór
Automatyczne regresje: tests/party-bonds.mjs, tests/prologue-map.mjs, tests/lab.mjs, tests/offline-shell.mjs, skrypty wydania/offline.

## Otwarte
Wartości są balansem alpha. Faktyczne trwałe odejścia/zdrada oraz osobiste misje i pozostałe role wymagają dalszych prac; próg ryzyka nie usuwa automatycznie członka fabularnego. Duże skoki czasu przybliżają ekspozycję liniowo, limity dodatnich zdarzeń używają dnia rozstrzygnięcia. Ręczny odbiór przeglądarkowy PC/Android pozostaje otwarty. Nie rozszerzać głównej fabuły poza Gogosa.
