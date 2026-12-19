# Alpha 0.3.203 · Miasto 1 · Zlecenia i zaopatrzenie

W R11 po dwóch tygodniach wszyscy mieszkańcy mieli sytość i nawodnienie na poziomie najwyżej 50. W R12 domy mogą kupować prowiant, a mieszkańcy zarabiają na dostawach. Model L0 obejmuje wyłącznie aktywne Miasto 1.

## Dzień mieszkańca

Po pierwszej przespanej nocy każdy z 24 NPC może podjąć jedno zlecenie dziennie. Start przypada między 8.00 a 11.00 zależnie od identyfikatora. Stan dowolnej potrzeby poniżej 25 wstrzymuje pracę. Kurier idzie ulicami do punktu odbioru, a potem do innego punktu spośród ośmiu przy budynkach handlowych, magazynach i obiektach produkcyjnych. W panelu można śledzić cel. Przesyłka jest zapisem zlecenia, bez fizycznego przedmiotu w ekwipunku.

Po dostarczeniu kurier otrzymuje 16 jednostek z miejskiej kasy. Zlecenie wygasa o 18.00. Brak środków lub niedostępny cel uniemożliwia wypłatę. Wieczorny powrót rozpoczyna się od 20.00. Gdy NPC wchodzi do domu, stałe zamówienie uzupełnia łączny zapas w torbie i domu do 12 porcji każdego rodzaju w granicach stanu magazynu i portfela. Rozliczenie występuje najwyżej raz danego dnia. Dostawa do domu jest uproszczona, bez animacji i bez powiązania konkretnego zamówienia z trasą kuriera.

## Bilans i zapis

Przyjęte parametry testowe to 40 na mieszkańca, kasa 6000 oraz 3000 porcji chleba i 3000 wody. Chleb kosztuje 3 według katalogu, woda 1. Saldo kasy i 24 portfeli wynosi łącznie 6960. Ceny i stawki są stałe. Rynek NPC jest oddzielony od handlu gracza. Widok deweloperski ujawnia portfel, wydatki, wykonane zlecenia i stan miasta. Starsze zapisy bez danych ekonomicznych otrzymują stan początkowy. Zerowe salda zostają zachowane.

## Wyniki bez pomocy gracza

| Doby | Ustawienie gracza | Zlecenia | Chleb | Woda | Kasa |
|---|---|---:|---:|---:|---:|
| 2 | blokada punktu dostaw | 18 | 3000 | 3000 | 5712 |
| 7 | na studni | 144 | 2958 | 3000 | 3822 |
| 7 | obok studni | 144 | 2952 | 3000 | 3840 |
| 14 | na studni | 312 | 2299 | 2413 | 3698 |
| 14 | obok studni | 312 | 2299 | 2429 | 3682 |
| 30 | na studni | 696 | 804 | 919 | 3533 |
| 30 | obok studni | 696 | 801 | 953 | 3508 |

Na końcu każdej próby o 8.00 wszystkie trzy potrzeby każdej postaci przekraczały 50. Każdy miesięczny przebieg obejmował 360 kontrolnych odtworzeń stanu. Wynik końcowy nie wyklucza przejściowych spadków w trakcie doby.

Testy można powtórzyć poleceniami node tests/city-npc-r12.mjs i node tests/city-npc-audit.mjs z pojedynczą opcją --depot, --week, --fortnight lub --month. Panel jest testowany na uproszczonym DOM. Test w przeglądarce jest osobnym zadaniem CI.

Brakuje odnawiania miejskich zapasów przez produkcję i import. Woda w miejskim magazynie jest niezależna od studni. Długotrwałe wyczerpanie zasobów pozostaje możliwe.
