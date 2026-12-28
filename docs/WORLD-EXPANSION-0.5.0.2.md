# Alpha 0.5.0.2 — World Expansion: Las Zachodni (DEV)

## Karta lokacji / odbiór MDS
- ID forest_west_001, rewizja 1 (review, previewOnly, typ pilota testowego), atlas: western-forest.
- 128×112 m, zachodni brzeg Nyry, powiązanie ze Starą strażnicą. Funkcja: leśna eksploracja, zbieractwo, polowanie, wilki; brak osady, parceli, fortyfikacji, budynków, wnętrz i zwykłych NPC.
- Pięć polan (północno-zachodnia, centralna, południowo-zachodnia, południowo-wschodnia, północno-wschodnia), północne wzgórze oraz ścieżka R5 od wschodniej granicy (127,63) do centralnej polany. Punkt startowy (123,63).
- MFS: warstwy jawne w maps/forest_west_001_r1. Położenie 305 drzew zapisane jako pojedyncze blokujące geometrie; układ z utrwalonej kompozycji autorskiej (nie generowany w runtime), AGES wyłącznie warstwa wizualna. Profil lasu liściastego, seed 7413.
- Przejście do strażnicy **zarezerwowane**, nie aktywne. MDS wymaga odbioru projektu przez użytkownika, strażnica również jest jeszcze planowana. Nie dodano połączenia do kampanii ani rejestru world.json.
- 18 jawnych punktów: grzyby, jagody, gałęzie; zasoby wykorzystują istniejące NTL, ekwipunek, animacje zbieractwa, zegar gry, XP i zapis. Grzyby 1 dzień, jagody 3 dni, gałęzie bez automatycznego odnowienia. Drwalstwo nie jest częścią pilota.
- 9 aktorów z istniejącego systemu (2 sarny, 3 króliki, 2 lisy, 2 wilki). Bez nowego systemu walki, łupu ani odradzania zwierząt.
- DEV → menu map AGES → Las Zachodni — pilotaż. Osobny slot zapisu kingdoms-side-forest-west-v1; wczytanie i zapis odizolowane od kampanii. Mgła i pogoda korzystają ze wspólnego runtime.
- Następne: odbiór graficzny PC/Android, kandydat Łęgi Nyry, fizyczne bramki po odbiorze strażnicy i atlasu.

## Testy
MFS 0 ERROR/0 WARNING; 14 031 dostępnych pól, wszystkie węzły i wyjście osiągalne; test odnowienia i zapisu martwego wilka, brak duplikacji node, rezerwacja komórek w AGES, katalog zasobów. 27/27 zestawów Node PASS (w tym atlas, integracja, kampania, zapis, AGES, fauna, offline). Release 95 modułów / 728 URL. Browser rozszerzony o uruchomienie, zapis i wznowienie pilota; lokalny Chromium niedostępny, CI oczekuje.
