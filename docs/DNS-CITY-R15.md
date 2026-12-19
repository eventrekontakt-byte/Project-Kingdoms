# Alpha 0.3.206 · Miasto 1 · Przyjaźń, konflikt i pomoc

## Co zauważy gracz

Po przywitaniu pytanie „Kogo tu znasz?” może ujawnić przyjaźń lub konflikt, gdy zaufanie rozmówcy do gracza osiągnie 10. „Co u ciebie słychać?” uwzględnia ostatnią pomoc na równi z innymi wydarzeniami z ostatnich dwóch dób. Imię drugiej osoby pozostaje ukryte do osiągnięcia progu zaufania 3 lub 5 zależnie od nieufności. Gracz może też usłyszeć rozmowę dwóch znajomych na ulicy.

## Reguły R15

* Para musi ukończyć co najmniej trzy spotkania. Przyjaźń wymaga sympatii co najmniej 15 i zaufania co najmniej 8 w obu kierunkach. Przy wyborze spośród dostępnych sąsiadów przyjaciel dostaje 12 dodatkowych punktów. Stan znajomości wynika z ocen obu osób i może się zmienić.
* Konflikt wymaga wzajemnej niechęci na poziomie −10 lub niższym. W zwykłej rozmowie cierpliwość i uczciwość jednej osoby o łącznym wyniku co najmniej 120 oraz otwartość drugiej na zaufanie co najmniej 35 pozwalają złagodzić jej niechęć o 5 punktów w kierunku zera. Każdy kierunek jest rozpatrywany osobno. System nie przechowuje historii konkretnych krzywd.
* Przy prośbie o pomoc odbiorca ma najwyżej 50 sytości lub nawodnienia i pustą odpowiednią przegródkę w torbie. Dawca musi mieć co najmniej trzy porcje, sytość i nawodnienie ponad 50 oraz nie odczuwać niechęci. Suma altruizmu i hojności z premią 75 za przyjaźń musi sięgać 90.
* Przyjaciele mogą się dzielić także bez prośby. Wymagany wynik wynosi 115, zapas odbiorcy najwyżej dwie porcje i różnica co najmniej dwie porcje. Pomoc trafia do torby. Zjedzenie chleba lub wypicie wody następuje według planu potrzeb.
* Po ukończeniu rozmowy jedna porcja zmienia właściciela, a odbiorca zyskuje 4 punkty zaufania i 3 sympatii wobec darczyńcy w granicach skali. Obie osoby czekają 1440 minut gry przed kolejną wymianą z kimkolwiek. Zapis przechowuje ostatnią pomoc każdej pary. Wczytanie nie powtarza transferu.

## Wyniki lokalne

| Po 90 dobach | Studnia zajęta | Studnia wolna |
|---|---:|---:|
| Rozmowy | 3284 | 3199 |
| Pary przyjaciół na końcu | 45 | 40 |
| Pary z zapamiętaną pomocą | 2 | 2 |
| Odtworzenia zapisu | 1080 | 1080 |
| Osoby z sytością, nawodnieniem lub wypoczynkiem do 50 na końcu | 0 | 0 |

Liczba par nie oznacza liczby wszystkich transferów. W teście niedoboru ośmiu mieszkańców zaczyna z sytością 46 i bez chleba w torbie. Zapasy domowe pozostają dostępne. W każdej z dwóch prób w ciągu 48 godzin jedna para przekazała sobie pomoc. Spotkania nadal wymagają sąsiedztwa na ulicy w aktywnym obszarze miasta.

Testy można powtórzyć poleceniami node tests/city-npc-r15.mjs, node tests/city-npc-audit.mjs --shortage i node tests/city-npc-audit.mjs --quarter. Test panelu używa uproszczonego DOM. Wynik pełnego testu w przeglądarce pozostaje niepotwierdzony.
