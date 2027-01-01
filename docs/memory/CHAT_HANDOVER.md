# Alpha 0.5.1.7 — DNS 3.0: trwała migracja NPC i wykonywanie pracy

0.5.1.6: PR #31 scalony; 13/13 CI PASS, main 407866e, zgodne drzewo lokalne 389bb88. 93 zestawy Node + offline PASS.

Mieszkaniec Koronogrodu może osiedlić się w Brzezinie po podpisaniu i weryfikacji umowy. Zwalnia miejskie mieszkanie, zachowuje ID, portfel i zapasy, korzysta z istniejącego harmonogramu oraz otrzymuje płacę za rzeczywiście wykonaną dostawę. Pilotaż jednego migranta; dalsza wielokondygnacyjność i firmy w kolejnych partiach. [Raport](../DNS-3-0-0517.md).

Zachowano jeden canonical cityBackground, 24 pierwotne ID, spadek populacji miasta do 23 oraz wzrost Brzeziny do 24 z gośćmi. Stały migrant wyłączony z miejskiej symulacji; używa native scheduler, istniejącego rynku, własnej kasy i zapasów. Zaliczka dla gospodarza, płaca wyłącznie po fizycznej dostawie lub S2 poza mapą. Jedno dodatkowe zlecenie/dzień, wygasły depozyt płacy bez ładunku zwracany. Zapisy obejmują pozycję, towar, środki i relacje.

Testy migration-residence i brzezina-npc-visibility PASS; release/offline --check PASS (112 modułów, 937 URL). 94 zestawy regresji Node PASS (+ osobny test offline), końcowe powtórzenie migracji i rejestru PASS. Pełne CI i ręczny odbiór PC/Android/PWA otwarte.

Dalej: 0.5.1.8 harmonogram wielokondygnacyjny i dostępność stacji; następnie firmy, kontrakty, wspólne stanowiska i S3, obsługa zmiany pracy i niedostarczonego ładunku. D029, bez poszerzania fabuły poza Gogosa.
