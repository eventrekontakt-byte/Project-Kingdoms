# Alpha 0.4.3.4 — dynamiczne zlecenia gospodarcze
26.12.2026 · release 040044 · schema 10

## Rzeczywista potrzeba
Źródłem zadań jest silnik `npc-market`, który odczytuje bieżące receptury, stan surowców i limit wyrobu gotowego. Zlecenie może pojawić się na tablicy Brzeziny tylko, jeśli brakuje surowca do co najmniej jednej partii produkcji, istnieje dostateczny zapas zdatnego towaru u innych kupców lub gracza, a kasa zleceniodawcy wystarcza na zapłatę. Kwota wynika z istniejącego modelu skupu. Ilość i cena są utrwalane przy powstaniu oferty; przed przyjęciem ponownie walidowane są potrzeba, dostępność i pieniądze.

## M13 i transakcje
Zlecenia mają własne trwałe ID epizodu niedoboru, stan M13 i cele w kolejności: rozmowa ze zleceniodawcą, dostawa. Dwa dni czasu gry, reputacja +1 przy sukcesie, −2 po upływie, −1 po porzuceniu; dotychczasowe zasady dziennika i XP. Przy pobraniu ogłoszenia kwota jest odjęta od rzeczywistej kasy i zabezpieczona w kontrakcie. Przy dostawie akceptowane są wyłącznie legalne, niezałożone towary co najmniej zwykłej jakości i w stanie 100%. Przenoszone są partie wraz z metadanymi do magazynu NPC; monety z zabezpieczenia trafiają do gracza. Brak podwójnej zapłaty, duplikacji przedmiotów i tworzenia pieniędzy. Przy porażce/porzuceniu/wycofaniu zamówienia zapłata wraca do kasy kupca. Wszystko utrwalane w dotychczasowym zapisie.

Epizod nie powtarza się po anulowaniu lub niepowodzeniu, dopóki potrzeba rzeczywiście nie ustąpi. Nowy niedobór po uzupełnieniu zasobu może stworzyć nowe ID. Limit bezpieczeństwa 192 epizodów na zapis (bez usuwania historii); brak automatycznego resetu. Wstępny balans: ilość do minimum jednej partii receptury, dwa dni, ocena dostępności na podstawie aktualnych zapasów.

## Konkurencja NPC
Istniejąca symulacja produkcji, pakowania i dostaw NPC zapisuje faktyczne przybycie towaru do odbiorcy oraz ilość po przyjęciu. Jeśli rzeczywista dostawa skutecznie pokryje niedobór, przyjęte zlecenie może zostać rozwiązane przez NPC (stan npc_resolved, imię dostawcy w dzienniku). Gracz nie otrzymuje zapłaty, XP ani kary. Oferta nieprzyjęta znika. Jeśli potrzeba zniknie inną drogą (np. zwykły handel lub pełny magazyn wyrobu), zlecenie zostaje wycofane bez kary. Nie dodano udawanych dostaw ani nowych tras NPC. Mechanika wykorzystuje istniejące sześć tras Brzeziny; nie działa jeszcze jako dowolne autonomiczne przyjmowanie misji przez mieszkańców.

Dziennik, filtrowanie Dynamiczne, znaczniki zleceniodawcy na mapie lokalnej i HUD korzystają z bieżącego katalogu. Tablica pozostaje w stylistyce Project Kingdoms. Wątek główny do Gogosa nietknięty.

## Odbiór
Nowe testy tests/dynamic-contracts.mjs: brak zleceń bez niedoboru, dostępność i finansowanie, zapłata jednorazowa, legalne partie, zachowanie sumy monet z escrow, zapis, rzeczywiste skierowanie dostawy NPC przez settle, historia, porzucenie, termin i drugi epizod niedoboru. Regresje M13, statystyk, tablicy, Brzeziny, NPC i kampanii. Wydanie i offline shell zweryfikowane. Ręczny odbiór przeglądarkowy/Android nadal otwarty. Kolejna partia M13: dalsza integracja z NPC/regionami, dynamiczne tablice i znaczniki w pozostałych osadach, audyt całego etapu 0.4.3 przed przejściem do 0.4.4.
