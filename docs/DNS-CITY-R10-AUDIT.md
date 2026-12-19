# DNS-CITY R10 — Alpha 0.3.201

Audyt i instrukcja odbioru modułu NPC Miasta 1 (mapa MFS city_001, rewizja 2). Stan gałęzi rozwojowej. Ten moduł obejmuje 24 przechodniów, poziom L0. Pozostałe moduły NPC (w tym postacie fabularne i DNS starszej mapy) są odrębne.

## Symulacja

- Każdy przechodzień ma stały ID, imię, odrębny profil wyglądu CTL, 10 osi osobowości, 7 parametrów stanu, pamięć rozmów, przysług i zasłyszanych informacji.
- Trasy obejmują 5791 pól publicznych, ograniczonych strefami N3/N4, geometrią kolizji, dozwoloną różnicą wysokości oraz wyłączeniem prywatnych parceli i wejść. NPC poruszają się pojedynczym krokiem. Limit to 2 lokalne plany i 8 kroków na aktualizację co 220 ms. W promieniu dwóch sektorów 16×16 od sektora gracza ruch jest szczegółowy. Ruch odległy jest uproszczony (maks. jeden krok na trzy minuty gry), bez teleportacji i bez odległych rezerwacji usług. Symulacja czasu potrzeb jest aktywna w mieście, także we wnętrzach miasta. Po opuszczeniu lokacji nie nadrabia czasu.
- Sytość, nawodnienie i wypoczęcie spadają odpowiednio o 3, 5, 4 jednostki na godzinę przy normalnej aktywności, z mnożnikiem 0,75 przy uproszczonej aktywności. Niskie wartości spowalniają ruch. Pozostałe parametry są podstawą dalszej implementacji i nie symulują pełnej choroby czy śmierci.
- NPC reagują na porę dnia i potrzeby. Stanowiska na rynku to jedna studnia (3 min, +25 nawodnienia), jedna ławka (60 min, +12 wypoczęcia i odnowienie energii) oraz trzy kramy (5 min oglądania, bez żywności). Stanowiska współdzielą NPC i gracz. Podejście musi być dostępne. Gracz stojący na polu podejścia blokuje usługę. Ruch przerywa czynność gracza. Potrzeba sama nie wytwarza produktów.
- Rozmowy między sąsiadami pomijają pola podejść. Zwykła rozmowa trwa 3 min. Potrzeby mogą ją przerwać. Dla tej samej pary następna rozmowa najwcześniej po 180 min (720 min w razie niechęci), z innymi po 30 min. Krótka prośba o pomoc trwa 1 minutę, gdy nie ma dostępnej odpowiedniej czynności. Nie przyznaje przedmiotów ani punktów relacji.
- Sympatia w zakresie −100…100 i zaufanie 0…100 są kierunkowe. Reakcja zależy od cech obu rozmówców. Pamięć kontaktów obejmuje ostatnią rozmowę i ich liczbę. Gracz buduje znajomość przez przywitanie lub przekazanie rzeczywistej porcji z ekwipunku. Punkty za pomoc przy potrzebie ≤50 przyznawane są maksymalnie co 180 min dla każdego rodzaju pomocy. Sama rozmowa z graczem nie generuje punktów.
- Pytania dotyczą potrzeb, znajomych, własnych doświadczeń i zasłyszanych wiadomości. Ujawnienie imion wymaga zaufania 3 lub 5 zależnie od ufności, a informacji o stosunku do znajomego — 10. Szczegóły liczbowe pozostają w DEV.
- R10: ukończone spotkanie może przekazać jedną aktualną informację w każdym kierunku. Źródłem jest rzeczywiste wcześniejsze skorzystanie z rynku lub otrzymanie pomocy. Odbiorca zapisuje rodzaj, minutę zdarzenia, minutę otrzymania, ścieżkę źródeł i wiarygodność. Utrata 10–20 pkt wiarygodności przy każdym przekazaniu zależy od jego zaufania do rozmówcy. Limit to 6 aktualnych wiadomości na NPC, 3 przekazania i 48 godzin. Brak powtórzeń i powrotu do źródła. Jeśli nowe przekazanie ma większą wiarygodność, może zastąpić poprzednie. Zasłyszana wiadomość nie staje się własnym doświadczeniem. Nie ma jeszcze fabrykowania fałszywych plotek.
- Zapis kampanii schema 10 obejmuje tożsamość, stan, pozycję, rezerwacje i pozostały czas, relacje, cechy, pomoc i wiadomości. Brakujące starsze pola dostają wartości domyślne. Krótkie ścieżki i animacje są odtwarzane dynamicznie. Nieprawidłowe pozycje, rezerwacje, wartości i rekordy są naprawiane lub odrzucane.

## Testy regresji

Uruchomione lokalnie polecenia:

- node tests/city-npc-r1.mjs do r10.mjs (R5: r5a.mjs)
- node tests/city-npc-audit.mjs
- node tests/city-npc-panel.mjs (rzeczywiste funkcje interfejsu, uproszczony DOM)
- node --check dla zmienionych modułów i testu przeglądarkowego

Dwa warianty symulacji po 48 godzin gry, 24 NPC. Gracz stoi obok studni albo na polu podejścia. Nie udziela pomocy. Każdy wariant obejmuje 13 091 cykli ruchu, 24 porównania zapisu z ponownym odtworzeniem. Asercje sprawdzają legalność pól, pojedyncze kroki, brak kolizji, jeden właściciel stanowiska, wykluczenie równoczesnej czynności i rozmowy, spójność par, granice potrzeb, limity informacji oraz zachowanie aktywności w drugiej dobie.

Stanowiska zajęte i wolne nie mogą dawać równoważnych efektów. Zablokowana studnia pozostaje niedostępna. Test długoterminowy ujawnił ograniczenie ekonomii NPC. Nie ma źródła pokarmu i pełnej obsługi snu, a jedno stanowisko wody i odpoczynku nie obsługuje potrzeb całej populacji w każdym scenariuszu. Po dwóch dobach wszyscy są głodni, większość spragniona, wszyscy zmęczeni. Krótkie rozmowy o pomoc i uproszczony ruch ograniczają zastój, nie zaspokajają potrzeb.

## Odbiór w grze (test do potwierdzenia po uruchomieniu wersji)

1. Otwórz wersję Alpha 0.3.201 na gałęzi rozwojowej, wybierz DEV i Miasto 1, przybliż mapę do ok. 100%.
2. Wznów grę. Podejdź do przechodnia na sąsiednie pole i kliknij go. Zobacz portret, stan, czynność, osobowość i znajomości. Jeśli jest zajęty lub daleko, poczekaj lub podejdź.
3. Przedstaw się. Sprawdź cztery pytania. Nieznajomy nie musi ujawniać znajomych.
4. Przekaż wodę lub jedzenie z rzeczywistego ekwipunku. Porcja znika, potrzeba rośnie. Zapisz grę, wczytaj ją i ponownie porozmawiaj.
5. Obserwuj rozmawiające pary. Zapytaj o wieści w mieście po kilku spotkaniach NPC. Nie każdy zna wiadomości, imiona zależą od zaufania.
6. Stań przy studni lub ławce. Sprawdź blokadę, czas czynności, przerwanie ruchem i wznowienie zapisu. Sprawdź też pauzę i przejście na inną mapę.

Workflow .github/workflows/city-npc-r1.yml obejmuje regresje i pełny scenariusz Playwright. W środowisku roboczym brak wykonywalnego Chromium. Renderowania, geometrii dotyku, pełnego uruchomienia gry, offline PWA i wyników CI nie potwierdzono.

## Dalsze etapy

Priorytet to działające zaopatrzenie żywnością i wodą, sen w przypisanych miejscach, zawody, realne zapasy, wydatki i długotrwała symulacja poza lokacją. Potem pełna demografia M21, rodziny, organizacje, pozostałe wymiary relacji i wdrożenie na innych mapach. Gałąź główna nie została zmieniona.
