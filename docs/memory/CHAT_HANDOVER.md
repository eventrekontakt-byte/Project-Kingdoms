# Alpha 0.5.1.5 — DNS 3.0: rozpoznanie warunków migracji

0.5.1.4 scalono PR #29 (main 54790ad, identyczne drzewo z poprawionym head e02f04a). Początkowe 11/13 CI PASS; dwa Brzezina r7 nie przeszły przez niepełny kontekst VM testu brzezina-npc-visibility. Rozszerzenie testu przeszło Node i wszystkie 5 ponownie uruchomionych przebiegów CI PASS. Ręczne PC/Android nadal otwarte.

0.5.1.5: rozpoznanie migracji (D029 M21/M22/M19/M28). Przyjezdny po wejściu do Brzeziny raz na wizytę sprawdza MFS, mieszkańców, live rynek i realny pathfinding; wybiera propozycję mieszkania + pracy, zachowuje travel.prospect w zapisie, rozmawia o niej z graczem. Pięć wolnych łóżek (2 parter; 3 piętro bez obsługi przez obecny harmonogram), 6 istniejących dostaw. Brak przydziału prywatnego łóżka, umowy, transferu monet lub trwałej migracji. [Raport](../DNS-3-0-0515.md).

93 zestawy Node PASS (92 w regresji równoległej i osobny brzezina-market), test migracji, rejestr Brzeziny i aktywne ścieżki 050105 PASS; release/offline --check PASS (110 modułów, 935 URL). Pełny CI przed scaleniem, odbiór ręczny PC/Android/PWA nieprzeprowadzony.

Dalej: rzeczywista zgoda gospodarstwa na zakwaterowanie + umowa zatrudnienia z istniejącej kasy, rezerwacja, transfer adresu i pojedynczego ID, zmiana populacji źródła/docelowej, harmonogram wielokondygnacyjny. Potem firmy, kontrakty, wspólne stanowiska i S3. D029; bez rozszerzenia fabuły poza Gogosa.
