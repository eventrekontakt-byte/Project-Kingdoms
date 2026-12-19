# Alpha 0.3.209 · Miasto 1 · Cele mieszkańców

Po przywitaniu wybierz „Jakie masz plany?”. Rozmówca może mówić o pilnej potrzebie, trwającym zleceniu albo długoterminowym celu. Konkretną kwotę zdradza dopiero przy efektywnym zaufaniu co najmniej 10. Szczegóły deweloperskie pokazują postęp. Nowy i starszy zapis bez celu otrzymuje pierwszy plan po powrocie do domu i rozliczeniu zakupów.

## Decyzje

Przyjąłem trzy spośród dziesięciu kategorii M21. Siłę dążenia do awansu wyznacza ambicja, do gromadzenia pieniędzy odwrotność rozrzutności, a do pomocy rodzinie średnia lojalności i altruizmu. Cel rodzinny wymaga wspólnego adresu. W razie remisu pierwszeństwo ma zawód, następnie oszczędności.

| Cel | Progi | Wpływ na decyzję |
|---|---|---|
| Awans | 40, 60, 80 i 100 kompetencji | Fachowiec czeka do południa na pracę w zawodzie, jeśli brak surowców lub miejsca na produkt. |
| Oszczędności | 80, 120 i 160 monet | Szukanie pracy od 8.00, bez oczekiwania na pracę w zawodzie. |
| Rodzina | 12 monet własnego wkładu | Praca od 8.00 i odkładanie do 6 monet z nadwyżki ponad 48 zamiast do 4 ponad 60. |

Pilny brak pieniędzy ma pierwszeństwo przed czekaniem na pracę. Potrzeba poniżej 25 wstrzymuje pracę. Aktywna przesyłka zachowuje adres. Progi i wagi są parametrami testowymi. Osiągnięcie progu nie tworzy nagrody pieniężnej. Wieczorem po zakupach NPC zachowuje niezrealizowany cel lub zapisuje osiągnięte progi i wybiera kolejny. Raz uznany próg zostaje w historii po późniejszych wydatkach. Brak automatycznej zmiany zawodu i rezygnacji z celu po dłuższym zastoju.

## Szacunek prac po R18

Dla grywalnego Miasta 1 proponuję sześć większych etapów. Zakres może zostać podzielony inaczej w zależności od testów. To ocena planistyczna na podstawie GMS M06, M21 i M22 oraz istniejącego kodu.

| Etap | Warunek odbioru |
|---|---|
| Zagrożenia i zdrowie | Mieszkaniec przerywa rutynę, unika zagrożenia, a po jego ustaniu wraca do działania bez podwójnego rozliczenia. |
| Wnętrza i dostęp | NPC wchodzi do właściwego pomieszczenia, respektuje wejścia prywatne i zachowuje tożsamość po zmianie mapy. |
| Stanowiska pracy | Zajęte stanowisko wymusza czekanie lub alternatywę. Produkcja wymaga ukończonej pracy, także po wczytaniu. |
| Rynek pracy | Bezrobotny porównuje dostępne oferty, kwalifikacje i wynagrodzenie, może zmienić pracę. |
| Świadkowie i pamięć krzywd | Wiadomość o zdarzeniu ma źródło, a reakcje rodziny i straży zależą od wiedzy oraz wiarygodności. |
| Testy odbiorcze | Sprawdzone PWA, dotyk, wydajność, zapis przy zmianie sceny, długie próby oraz zachowanie po powrocie gracza. |

Pełne DNS obejmuje jeszcze pozostałe kategorie celów, organizacje, przedsiębiorstwa i własność, migracje, symulację regionów, demografię, rodziny wielopokoleniowe i awans do kategorii ważnej postaci. Próby na jednej mapie nie mierzą ich gotowości.

## Weryfikacja

Uruchom node tests/city-npc-r18.mjs, node tests/city-npc-panel.mjs i node tests/city-npc-audit.mjs --quarter. W kontrolnej próbie wyboru przy początkowych parametrach 12 osób wybrało oszczędności, 10 awans i 2 rodzinę. Panel korzysta z uproszczonego DOM. Pełny test w Chromium pozostaje niepotwierdzony.

| Po 90 dobach | Studnia zajęta | Studnia wolna |
|---|---:|---:|
| Zlecenia | 2122 | 2120 |
| Zakończone noce na osobę | 90 | 90 |
| Odtworzenia zapisu | 1080 | 1080 |
| Chleb na rynku | 2905 | 2912 |
| Woda na rynku | 2908 | 2909 |
| Osoby z sytością, nawodnieniem lub wypoczynkiem do 50 na końcu próby | 0 | 0 |
