# Alpha 0.5.1.7 — DNS 3.0: przeprowadzka i pierwsza dostawa

0.5.1.6: PR #31 scalony, HEAD 407866e, 13/13 workflow runs SUCCESS na 4382d3c.

0.5.1.7: transfer jednego oryginalnego NPC po kolejnej wizycie, rewalidacja domu/pracy, wyłączenie z miejskiej symulacji, nowy adres oraz fizyczna dodatkowa dostawa i rozliczenie escrow. Zapis markerów, pozycji i ładunku, zwrot po terminie. Wspólne ścieżki NPC i rzeczywisty rynek. Bez zmian map i fabuły. [Raport](../DNS-3-0-0517.md).

Test migration-settlement PASS (transfer, dostawa, monety, zapis, zwrot); testy umów i adaptera PASS, release/offline --check PASS (112 modułów; 937 URL). Ręczny PC/Android/PWA otwarty.

Ograniczenia: aktywny runtime Brzeziny, jeden migrant, jedna dostawa; po niej sen/odpoczynek, bez automatycznych odnawialnych kontraktów i zakupów. Następnie rzeczywiste rozliczenie i przemieszczanie poza mapą, odnawialne umowy, zaopatrzenie i współdzielone stanowiska, piętra, firmy, S3. Nie poszerzać fabuły poza Gogosa.
