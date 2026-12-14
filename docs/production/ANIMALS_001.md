# ANIMALS-001 — specyfikacja wykonawcza Alpha
Status R1A WIP. GMS M05 (łowiectwo), M07 (fizyczne przedmioty), M08 (walka), M16 (zasoby stworzeń bez ponownego losowania), M28 (symulacja), MFS (scena/kafle/kolizje).
## Zakres
Skalisty Przesmyk, prologue_001, 96×96. Fauna lokalna, nie humanoidalna. Trwałe ID, kampanie i DEV odrębne. Początkowa populacja 4 króliki, 3 sarny, 3 kruki. Punkty referencyjne katalogu są kotwicami, wybór najbliższego legalnego siedliska przy inicjalizacji; bez ingerencji w geometrię mapy, aktorów fabularnych, save schema10.
| Gatunek | HP | Alarm (Manhattan) | Zasoby |
|---|---:|---:|---|
| Królik | 12 | 4 | 1 mięso, 1 skóra |
| Sarna | 42 | 7 | 4 mięsa, 1 skóra |
| Kruk | 8 | 5 | 3 pióra, 1 mięso |
Wartości Alpha; zasoby inicjalizowane raz, nie przy otwarciu łupu, bez regeneracji/odradzania. Mięso surowiec, nie gotowa żywność. Nie przesądzamy legalności polowania. R1A nie pozwala jeszcze na atak/pozyskanie zasobów. Bez losowej rzadkości i arbitralnych magicznych nagród.
## Zachowanie i rendering R1A
Idle, ruch, ucieczka; kruk animowana imitacja lotu (na razie ograniczona do kafli naziemnych). Reakcja na zbliżenie żywych aktorów. Królik ucieka z przerwą co drugi tick, sarna i kruk mogą zmieniać kafel co tick. Zweryfikowane punkty startowe 10/10 na rzeczywistej mapie (wszystkie legalne kafle meadow); docelowe rozmieszczenie przy zaroślach, wrakach i skałach wymaga odbioru wizualnego. Tylko lokalnie, brak ruchu w pauzie i poza mapą. Limity zasięgu 24 pola od bohatera i promienia siedliska. Ruch kardynalny, respektuje blokady, obiekty, portale i wysokość. Małe zwierzęta nie blokują bohatera w R1A. Odrębny renderer we wspólnym depth order, markery LOD, tymczasowe wektorowe sylwetki i animacje kodowe (bez udawania docelowych CTL). Nie zmieniać statycznego MFS.
## Kolejne partie
R1B: pełna integracja celów zwierząt z M08 (w tym rzeczywista amunicja, obrażenia, XP, zwłoki, transfer łupów M07, brak duplikacji); osobne animacje trafienia/śmierci, grafika kierunkowa i rejestr Asset Managera, HUD i obsługa Android. Kruk: decyzja o polowaniu i rzeczywistym locie po odbiorze. R2: dzik (neutralny/terytorialny, reakcja na prowokację, szarża). R3: wilk (drapieżnik, pościg i współpraca). Reprodukcja/ekosystem, prawo, obróbka surowców i oswajanie poza R1.

## R1B1 — mechanika polowania
Wybór żywego zwierzęcia przez dotknięcie w zasięgu albo selektor interakcji. Lekki/ciężki atak lub strzał/celowany strzał: wspólne M08 profile broni, zasięg, linia, obrażenia, amunicja/odzysk, energia, cooldown, zużycie, praktyka broni. Fauna nie uruchamia walki humanoidalnej i nie kontratakuje. Tusza dostępna przy 1 polu, istniejące M07 otwarcie i transfer, jednorazowe zasoby, pochodzenie zachowane, legalność unknown. Bez łowiectwa M05, reakcji na statusy, pełnej animacji i docelowych sprite'ów; te pozostają następne.

## R1B2 — atlasy grafiki
3 atlasowe SVG 256×1280 (64×64, 4 kolumny, 20 wierszy: 5 klipów × 4 kierunki), 12 statycznych grafik idle, status review. Katalog CTL fauna współdzielony przez runtime i Asset Manager, bez kopiowania grafik do odrębnej biblioteki. Klipy idle/walk/flee/hit/death; flee kruka przedstawia lot wizualny, nie zmianę kolizji. Trafienie i śmierć odtwarzane jednorazowo, zapis martwego zwierzęcia nie powtarza animacji. Interpolacja pozycji 180 ms, pause clock, LOD i awaryjna grafika R1A. Asset Manager: wyszukiwanie CTL→Zwierzęta, zakładka Postacie z odtwarzaczem; import/edycja całego atlasu nie jest dostępna w UI. Odbiór graficzny, ikony lootów i M05 nadal otwarte.
