# Alpha 0.5.0.3 — World Expansion: Łęgi Nyry (DEV)

## Karta lokacji
ID river_nyra_east_001, rewizja 1 (review, previewOnly, pilot testowy), atlas nyra-wetlands. 112×80 m, wschodni brzeg Nyry, powiązanie z Brzeziną; bez osady, parceli, fortów, budynków, wnętrz i zwykłych NPC. Ścieżka R5 od północnej granicy (42,0), spawn (42,3), 91 trwałych drzew, cztery łęgi, meandrujący brzeg i wschodnie podwyższenie. Zachodnia krawędź pokryta wodą (1777 pól), brak mostu i przeprawy. 7092 osiągalne pola. Wyjście do Brzeziny zarezerwowane, nieaktywne do akceptacji MDS.

## AGES — wymaganie właściciela (D030)
Obie mapy poboczne używają tego samego istniejącego AGES v9, katalogów ATL/NTL/OTL i renderera, nie tworzymy osobnego generatora. Łęgi: profil wetland, seed 6317; Las Zachodni: forest-deciduous, seed 7413. Spójna hydrologia (nurt, głębokość wizualna, kamienie brzegowe), organiczny grunt i roślinność. MFS jest autorytatywną, autorsko przygotowaną geometrią, drzewami blokującymi i zasobami; AGES komponuje wygląd. Test dwóch seedów potwierdza różny dressing i identyczną geometrię. Stały seed pilota stabilizuje zapis. PMG nie jest AGES.

## Mechaniki
- 24 ręcznie ustalone węzły trzciny, mięty i dzikiego lnu; istniejący system zasobów, 2 dni gry do odnowy, grafiki z NTL; rezerwacja komórek w AGES.
- 6 zwierząt (4 króliki, 2 sarny), istniejąca fauna, mgła, pogoda. Brak odradzania populacji (0.5.3).
- Rozszerzenie istniejącego registerFishing, zachowanie ID Brzeziny i niezależne ID fish:river_nyra_east_001:reach:0–3. 88 dostępnych pól brzegu, 4 zapasy po 3 ryby, 24 h odnowy; wędka, ziarno, 30 min gry, zużycie i XP jak w Brzezinie. DEV dostaje wędkę i 12 ziaren, bez automatycznego zakładania wędki.
- Menu DEV → mapy AGES → Łęgi Nyry — pilotaż. Osobny slot kingdoms-side-nyra-east-v1. Odbiór graficzny i aktywacja kampanii otwarte, bez zmiany fabuły.

## Regresja
0.5.0.2: AGES Wild Valley FAIL w porównaniu całych slotów po autozapisie podczas wyjścia z poprzedniego testu (zmiana savedAt); nowy Las uruchomił się i zapisał. Przesunięto snapshot porównawczy po wyjściu. Test przeglądarkowy dodatkowo sprawdza Łęgi, izolację zapisu, rybołówstwo i wznowienie. Nie uruchomiono lokalnie z powodu braku Chromium. CI 050003 do odbioru.

29/29 lokalnych zestawów Node PASS, MFS 0 błędów/ostrzeżeń, w tym testy fishing w Brzezinie i Łęgach, izolacja łowisk, odnowa i zapis. Release 95 modułów / 739 URL offline.
