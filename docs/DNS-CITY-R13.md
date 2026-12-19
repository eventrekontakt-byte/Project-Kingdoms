# Alpha 0.3.204 · Miasto 1 · Praca i zaopatrzenie

W R13 24 mieszkańców ma po jednej stałej specjalizacji wyznaczanej z identyfikatora. Na każdą przypadają cztery osoby. Przy braku materiału lub miejsca w magazynie pracownik może podjąć zwykłe zlecenie kurierskie. Panel postaci pokazuje zawód i bieżące zadanie. Stany magazynowe i portfel są dostępne w trybie deweloperskim.

| Zawód | Trasa | Skutek ukończenia |
|---|---|---|
| Kurier | Dwa punkty miejskie | Przesyłka bez zmiany zapasów |
| Dostawca zboża | Magazyn → spichlerz | Dostawa z regionu |
| Młynarz | Spichlerz → młyn | Zboże na mąkę |
| Piekarz | Młyn → piekarnia | Mąka na pieczywo |
| Handlarz | Piekarnia → hala targowa | Pieczywo trafia do sprzedaży |
| Woziwoda | Magazyn → hala targowa | Dostawa wody z regionu |

## Reguły uproszczonej symulacji

Pracownicy idą po mapie do obu punktów. Przetwarzanie i wypłata następują razem po dotarciu do drugiego punktu. Partia obejmuje najwyżej 32 jednostki. Stan wejściowy i miejsce na produkt są sprawdzane ponownie po dotarciu. Jeżeli inny pracownik wyprzedził dostawcę i nie ma już surowca, zadanie nie daje wynagrodzenia ani produktu. Przerób jest 1 do 1 w umownych porcjach. Limit zapasu zboża, mąki i pieczywa przed sprzedażą to po 256, a żywności i wody na rynku po 3000.

Przyjęte parametry balansu to 16 jednostek wynagrodzenia przy kasie co najmniej 3000, a poniżej tego progu 14. Miasto nie wypłaca pieniędzy, których nie ma. W zapisie R12 wcześniejszy zarobek odtwarzany jest z liczby zleceń i dawnej stawki 16. Historia produkcji zaczyna się przy migracji. Starsze przesyłki zachowują charakter kurierski.

To model miejski. Regionalne dostawy zboża i wody wymagają ukończenia trasy, ale zasoby regionu, koszt importu, uprawy, praca wewnątrz budynków i czas produkcji nie są symulowane. Studnia nie zasila regionalnego importu. Gospodarstwa nadal kupują przy powrocie do domu. Rynek NPC jest oddzielony od handlu gracza.

## Testy

Uruchom node tests/city-npc-audit.mjs --quarter. Dwie próby trwają po 90 dób aktywnej symulacji miasta, od godziny 8.00. Kontrolne odtworzenie zapisu co dwie godziny nie przerywa bieżącego przebiegu.

| Wynik | Studnia zajęta | Studnia wolna |
|---|---:|---:|
| Wykonane zlecenia | 2135 | 2135 |
| Sprzedane porcje chleba | 7829 | 7847 |
| Sprzedane porcje wody | 7720 | 7617 |
| Pozostały chleb | 2907 | 2904 |
| Pozostała woda | 2904 | 2907 |
| Kasa miejska | 3313 | 3298 |
| Odtworzenia zapisu | 1080 | 1080 |

W obu próbach na końcu wszystkie 24 postacie miały sytość, nawodnienie i wypoczynek powyżej 50 oraz 90 ukończonych nocy. Pomiar końcowy nie wyklucza chwilowych niedoborów. Suma portfeli i kasy wyniosła 6960. Test sprawdza również zgodność wielkości dostaw, sprzedaży i pozostałych zapasów.

Uruchom node tests/city-npc-r13.mjs. Test obejmuje konkurencję o jedną partię, częściowe przetwarzanie, wygaśnięcie zlecenia, zapis w trasie i niski stan kasy. Osobny test 365 rozliczeń dziennych zaczyna z pustym rynkiem i pełnym zapasem domowym po 12 porcji. Przy narzuconym spożyciu po cztery porcje każdego produktu na osobę dziennie rynek sprzedał po 35 040 porcji każdego rodzaju. Ten test wywołuje bezpośrednio obsługę obu przystanków. Nie obejmuje ruchu, potrzeb ani kolizji.

Test panelu korzysta z uproszczonego DOM. Pełny test przeglądarkowy pozostaje osobnym zadaniem CI.
