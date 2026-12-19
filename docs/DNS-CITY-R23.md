# DNS-CITY R23 · Kradzież i świadkowie

Alpha 0.3.214 · Miasto 1 · pierwszy scenariusz M24

## Jak sprawdzić w grze

Podejdź na sąsiednie pole do wolnego mieszkańca ulicy. Otwórz jego panel, rozwiń „Wrogie działanie · kradzież” i wybierz „Zabierz 1 chleb”. To jawne działanie. Ofiara rozpoznaje gracza zawsze. Dostępność wymaga tych samych warunków co powitanie, sąsiedztwa bokiem i co najmniej jednej porcji żywności w torbie NPC. Blokada ponownej kradzieży u tej samej osoby trwa 24 godziny gry.

Z torby mieszkańca znika jedna porcja. Gracz otrzymuje jeden chleb w zwykłym ekwipunku. Ofiara woła o pomoc. Po uspokojeniu porozmawiaj z nią oraz z pobliskimi przechodniami i zapytaj o opinię. Dobrym miejscem do porównań jest róg budynku.

## Kto reaguje

Żywa postać na tej samej ulicznej mapie musi widzieć zarówno ofiarę, jak i gracza. Gra sprawdza pola przecięte przez obie linie widzenia. Przeszkody blokujące ruch i zamknięte drzwi zasłaniają widok. Na narożniku sprawdzane są oba przyległe pola. Zasięg to suma odległości w pionie i poziomie od gracza, do 6 pól w dzień i 3 od 20.00 do 6.00. Kierunek spojrzenia i oświetlenie pochodni nie są modelowane.

Ofiara i świadkowie o odwadze poniżej 50 korzystają z mechanizmu ucieczki R19. Ucieczka przerywa rozmowę i zwalnia stanowisko. Pozostali świadkowie zapamiętują zdarzenie bez ucieczki. Okrzyk nie przekazuje automatycznie tożsamości sprawcy innym mieszkańcom.

| Źródło wiedzy | Zmiana opinii | Czas gry |
| --- | ---: | --- |
| Własna strata | −10 | 30 dni |
| Bezpośrednia obserwacja | −6 | 30 dni |
| Relacja zaufanej osoby | −2 | do 7 dni od czynu |

Stosowana jest najsilniejsza aktywna kara. Inne uczynki gracza nadal wpływają na wynik. Ofiara i naoczny świadek nie przyjmują nowych obietnic pomocy przez czas pamięci zdarzenia. Wcześniejsze zobowiązania pozostają w mocy.

## Jak rozchodzi się wiadomość

Po ukończonej rozmowie albo wymianie informacji w rodzinie ofiara lub naoczny świadek może przekazać wiadomość krewnemu lub znajomemu, który ma wobec źródła zaufanie co najmniej 5 i nieujemną sympatię. Odbiorca wie, że zna zdarzenie z relacji. Nie przekazuje go dalej. Pamięć zapisuje identyfikator ofiary, źródło, czas czynu i czas uzyskania informacji. Dla każdej ofiary przechowywana jest jedna relacja, z pierwszeństwem własnej obserwacji.

## Zakres weryfikacji

- `node tests/city-npc-r23.mjs` sprawdza transfer chleba, warunki odmowy, różne mapy, przeszkody, noc, reakcje, przekazywanie relacji, wygasanie konsekwencji i zapis.
- `node tests/city-npc-panel.mjs` sprawdza obsługę przycisku na modelu DOM, w tym pauzę i powtórne kliknięcie po zamknięciu.
- `node tests/city-npc-audit.mjs --quarter` bada normalną gospodarkę bez wymuszanych kradzieży.

R23 obejmuje jeden rodzaj czynu i konsekwencje społeczne. Nie ma jeszcze skrytej kradzieży, zgłoszeń straży, śledztw, sądów ani grzywien. Parametry widoczności i pamięci są roboczymi ustawieniami balansu.
