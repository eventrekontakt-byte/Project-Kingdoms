# Raport z audytu mieszkańców Miasta 1

Alpha 0.3.215 · Node 24.24.0 · [Przewodnik po zachowaniach NPC](DNS-CITY-R24.md)

## Wynik

Lokalnie zakończyło się powodzeniem 31 uruchomień testowych. Są to 24 zestawy etapowe R1–R24 (R5 oznaczony jako R5A), panel na modelu DOM oraz sześć wariantów audytu. Oddzielny test przeglądarkowy nie wystartował. Lokalny import Playwright w module ESM nie znalazł pakietu, a próba przez dostępny moduł CommonJS potwierdziła brak wykonywalnego Chromium. Brak wyniku dla rzeczywistego dotyku, grafiki, płynności na telefonie i instalacji offline. Kontrola odwołań do modułów w pliku service-worker.js nie zastępuje testu uruchomienia PWA.

## Co naprawiono i przyspieszono

- Po przełączeniu kampanii silnik zachowuje tablicę mieszkańców i podmienia jej zawartość. Jeśli czas, populacja i saldo były takie same, nabór mógł pominąć pierwszą ocenę nowej grupy. Teraz sprawdza również tożsamość rynku.
- Ponowne przetworzenie kwadransa mogło powtórzyć posiłek. Dom przechowuje identyfikator ostatniej obsłużonej pory posiłku także po wczytaniu. Odrzucane są niepoprawne odstępy czasu w aktualizacji czynności.
- Przy niedoborze miejsc ocena kandydata jest liczona raz na nabór zamiast przy każdym porównaniu. Kasa poniżej jednej dniówki nie wymaga sortowania.
- Niezmienne połączenia pól są zapamiętywane na czas życia mapy. Lokalny pomiar 200 przejść po 5791 polach w czterech próbach dał 56–58 ms przed zmianą i 7–17 ms po zmianie. Każda próba zliczyła 3 996 000 połączeń. Pomiar dotyczy wyłącznie odczytu sąsiadów, bez renderowania i wyszukiwania całej trasy.

## Dwie symulacje po 90 dni

| Metryka | Studnia zajęta | Studnia wolna |
| --- | ---: | ---: |
| Aktualizacje ruchu | 589 091 | 589 091 |
| Kroki i zmiany scen | 2 068 688 | 2 102 259 |
| Zakończone czynności publiczne | 3584 | 3639 |
| Spotkania | 3726 | 3796 |
| Pary przyjaciół na koniec | 47 | 48 |
| Opłacone zlecenia | 2135 | 2135 |
| Kontrole zapisu | 1080 | 1080 |
| Noce na mieszkańca | 90 | 90 |
| NPC z sytością, nawodnieniem lub wypoczęciem do 50 na końcu | 0 | 0 |
| Saldo miasta na koniec | 3307 | 3316 |

Każdy wariant objął 24 mieszkańców. Sprawdzono bilans gotówki miasta, portfeli i rezerw oraz przepływy ziarna, mąki, chleba i wody. Wynik końcowy potrzeb nie wyklucza przejściowego głodu w ciągu dnia. Kontrole kwartalne odtwarzają kopię stanu i porównują ją z oryginałem. Osobny test R24 kontynuuje grę na wczytanych danych.

## Test łączony i próby szczególne

R24 rozpoczął się kradzieżą, później uruchomiono drugi alarm. Przez 48 godzin gry co dziesięć minut zapis odtwarzano w tej samej tablicy postaci. Wszystkie 288 porównań stanu było zgodnych. Sprawdzono unikalność pozycji przy każdej kontrolowanej minucie, zachowanie chleba w ekwipunku, pamięć ofiary, dwie noce, 39 zleceń i końcowy bilans 6960 monet. Test sprawdza również dwukierunkowość połączeń mapy oraz wersje odwołań do modułów NPC.

W dwudniowym wariancie z zajętym punktem dostaw ukończono 19 zleceń. Przy niedoborze prowiantu test odnotował dzielenie się zapasami. R13 zawiera oddzielny roczny test księgowania bez ruchu po mapie. Nie jest to roczna symulacja całej gry.

## Powtórzenie

W katalogu głównym repozytorium z Node 24 można uruchomić poniższe polecenia w Bash.

```bash
set -e
for f in tests/city-npc-r*.mjs tests/city-npc-panel.mjs; do
  node "$f"
done
node tests/city-npc-audit.mjs
for scenario in week month quarter depot shortage; do
  node tests/city-npc-audit.mjs "--$scenario"
done
```

Weryfikacja wizualna wymaga przeglądarki. Poza scenariuszem tests/city-r2-browser.mjs trzeba obejrzeć ruch na schodach, ułożenie postaci przy łóżkach i piecu, reakcje tłumu oraz panel kradzieży na ekranie dotykowym. Nie zweryfikowano większych populacji ani innych miast.
