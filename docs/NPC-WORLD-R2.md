# Wspólny system NPC R2 · Alpha 0.3.220

## Co zauważy gracz

W Brzezinie i na mapach z listą `npcs` podejdź na sąsiednie pole i użyj E lub Zbadaj. „Co słychać w okolicy?” dotyczy usłyszanych wiadomości. „Co o mnie myślisz?” dotyczy opinii rozmówcy. Kwestie fabularne i handel pozostają w tym samym oknie. Podczas rozmowy z graczem mieszkaniec przerywa swoją rozmowę z sąsiadem.

### Przykład pomocy

1. Porozmawiaj z głodnym lub spragnionym mieszkańcem. Gdy sytość albo nawodnienie wynosi najwyżej 50, po nawiązaniu kontaktu może pojawić się prośba o jedzenie lub wodę.
2. Przyjmij obietnicę. Termin w dzienniku przypada za 120 minut gry. Jeśli wrócisz dokładnie w ostatniej minucie, zdążysz. Po odejściu od rozmówcy zegar nadal biegnie.
3. Podaj porcję jedzenia albo wodę z bukłaka. Gra pobiera zasoby z ekwipunku. Skradzionych rzeczy nie zalicza jako pomocy. Jeśli NPC sam całkowicie zaspokoi daną potrzebę przed terminem, prośba wygasa bez nagrody.
4. Dotrzymanie słowa daje 4 punkty opinii za tę potrzebę, istotna pomoc bez obietnicy 2, złamane słowo oznacza −6. Spóźniona pomoc w ciągu kolejnej doby łagodzi ocenę do −1. Wpływ czynów maleje po tygodniu i wygasa po 30 dniach. W profilu miejskim źródłem próśb pozostają zapasy domowe.

### Wieści, zaufanie i handel

Postacie mogą porozmawiać, gdy są na sąsiednich polach tej samej sceny. Zwykła rozmowa w osadzie trwa trzy minuty gry. Przerwanie jej albo duży przeskok zegara nie daje wspólnego wspomnienia. Po zakończeniu każda strona ocenia spotkanie po swojemu. Minimalna przerwa między rozmowami to pół godziny, między spotkaniami tej samej pary trzy godziny, a przy wyraźnej niechęci dwanaście godzin.

Mieszkaniec może powtórzyć wiadomość o pomocy, nawet jeśli jeszcze nie ufa źródłu. Przy wyliczaniu własnej opinii bierze pod uwagę rodzinę i zaufanych rozmówców. Wieść o pomocy przechodzi najwyżej przez trzy osoby i utrzymuje się do dwóch dni. Każdy zachowuje do sześciu takich wiadomości.

Ceny detaliczne w sklepach zdefiniowanych w danych zależą od oceny konkretnego sprzedawcy. Modyfikator stosuje się po wyliczeniu ceny z zapasów. Kwoty zaokrąglane są w górę do pełnej monety, więc przy tanim towarze rabat może nie zmienić ceny. Stawka skupu się nie zmienia.

| Opinia | Warunki |
|---|---|
| Od 4 | 10% rabatu |
| Od 2 do poniżej 4 | 5% rabatu |
| Od 0 do poniżej 2 | Cena zwykła |
| Powyżej −6 do poniżej 0 | Dopłata 10% |
| −6 i mniej | Odmowa kupna i sprzedaży |

### Kradzież

W sklepie z dostępnym chlebem rozwiń „Wrogie działanie”. Kradzież przenosi jeden chleb z magazynu do ekwipunku. W profilu miejskim chleb pochodzi z gospodarstwa. Przedmiot jest oznaczony jako skradziony. Jednej osobie można zabrać chleb najwyżej raz na dobę gry.

Ofiara rozpoznaje gracza. Świadek musi widzieć zarówno gracza, jak i ofiarę. Zasięg wynosi sześć pól w dzień i trzy od 20.00 do 6.00. Ściany i zamknięte drzwi zasłaniają widok. Kara do opinii wynosi 10 punktów u ofiary, 6 u bezpośredniego świadka i 2 u osoby, która uwierzyła w doniesienie. Same pogłoski nie stanowią dowodu. Pościgi straży i grzywny nie są częścią tego wydania. Ucieczka w reakcji na zagrożenie pozostaje mechaniką profilu miejskiego.

## Konfiguracja nowej osady

Zachowaj [format mieszkańców z R1](NPC-WORLD-R1.md). Relacje i rozmowy uruchamiają się automatycznie. Jeśli dwie postacie mają być spokrewnione, przypisz im identyczne pole `"familyId": "rod_mlynarza"`. Obowiązuje ono w obrębie jednej osady. Samo współdzielenie domu nie oznacza pokrewieństwa. W starszych zapisach brakujące dane relacji zaczynają się od pustej historii.

## Weryfikacja

Uruchom `node tests/npc-social.mjs`, `node tests/npc-world.mjs` i zestawy regresji Brzeziny oraz miasta. Testy obejmują m.in. wczytanie niedokończonej rozmowy, zakup po zmianie ceny, upływ terminu, przekazywanie wieści oraz dzień na mapie Brzeziny. Testy okien dialogowych korzystają z uproszczonego DOM. Wygląd na telefonie wymaga osobnego sprawdzenia.
