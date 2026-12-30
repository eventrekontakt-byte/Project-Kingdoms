# Alpha 0.5.1.1 — DNS 3.0, proceduralne miasto S2

0.5.1.0 scalono (main 5e0a91c, 13/13 CI PASS po ponowieniu AGES Wild). Imienne populacje Brzeziny, Koronogrodu i MFS zachowują S2, rynek i kursor.

0.5.1.1: proceduralni mieszkańcy miasta (24) i dzielnice npcDistrict. S2 korzysta z istniejącego DNS-CITY R1–R24, realnych tras, przechodniości, drzwi, zasobów, rezerwacji i rynku. Krok kwartalny, uproszczone odcinki ruchu bez animacji; zachowane domy, rodziny, tożsamości i pamięć. Zapis cityBackgroundState.simMinute, stary zapis bez naliczania wstecz; symulacja po pierwszej wizycie, odtworzenie aktora w chwili kursora, porcje 360 min. Normalne S1 po rozliczeniu. [Raport](../DNS-3-0-0511.md).

74 zestawy Node PASS, release/offline --check PASS (103 moduły, 933 URL). Nowy test city-away i test viewportu city-r2-browser. CI tej partii do sprawdzenia; ręczny odbiór PC/Android pozostaje otwarty.

Następne 0.5.1.2: autonomiczne decyzje o zatrudnieniu i zmiana zawodu/pracodawcy, istniejące konto/umowy/kompetencje, zachować zasoby i kwalifikacje. Potem podróże/przeprowadzki, wspólne stanowiska i firmy, S3 zgodnie z D029. Nie rozszerzać fabuły poza Gogosa.
