# Alpha 0.5.1.4 — DNS 3.0: autonomiczne podróże NPC

0.5.1.3 scalono PR #28 (main 07516cf, 13/13 CI PASS, zgodność drzewa). Przeprowadzki wewnątrz osady są zakończone.

0.5.1.4: pilot podróży NPC Koronogród–przeprawa–Brzezina (121 min w każdą stronę + 90 min wizyty). Kurierzy i dostawcy samodzielnie decydują o wyjeździe; maksymalnie jeden wyjazd naraz; fizyczne dojście do wyjścia, realne zapasy, absencja w pracy, zachowana tożsamość i adres, ten sam obiekt w Brzezinie, dialog i zapis faz. Gość pozostaje przy wejściu, bez roamingu i handlu. Po poznaniu Brzeziny działa także przy niezaładowanej mapie. [Raport](../DNS-3-0-0514.md).

Test dedykowany PASS: S1/S2, zapis w tranzycie i podczas wizyty, zator, brak duplikacji; naturalne 8 dni S2: 4 wyjazdy, 4 powroty, 6960 monet, 24 niezmienne ID. Release/offline --check PASS (109 modułów, 934 URL). PR #29: 11/13 przebiegów CI PASS; dwa przebiegi Brzezina r7 nie przeszły przez niepełny kontekst VM testu brzezina-npc-visibility. Uzupełniono test rzeczywistego adaptera: gość miasta jest tym samym obiektem w rejestrze i renderze wsi, znika przy powrocie, brak duplikacji. Test lokalny PASS; ponowny CI przed scaleniem. Ręczny odbiór PC/Android otwarty.

Następne: międzyosadowe przeprowadzki z rzeczywistym mieszkaniem, miejscem pracy i transferem zasobów; rozszerzyć wizyty na lokalną aktywność dopiero po integracji. Następnie firmy, kontrakty, wspólne stanowiska i S3. D029; nie rozszerzać fabuły poza Gogosa.
