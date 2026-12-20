# Brzezina r7 · życie wsi R1

Alpha 0.3.216, osobny zapis DEV. W menu DEV otwórz Brzezinę r7. Jeśli wczytujesz rozpoczętą grę, użyj zapisu DEV. Ręczne zapisanie utrwala postęp zadań, pozycje przechodniów, zdrowie, przedmioty i stan trwającej potyczki. Stary zapis bez danych wsi zaczyna trzy zadania od początku.

## Pierwsze kroki

Po wejściu od zachodu Lena czeka dwa pola na wschód od punktu startowego. Dotknij jej albo podejdź na sąsiednie pole i użyj E lub Zbadaj. Pola stykające się rogiem nie wystarczą. Wybierz „Przekażę ostrzeżenie”. W „Sprawach wsi” kliknięcie imienia wyznacza drogę pod postać. Po dojściu ponownie wybierz postać lub użyj E. Jeśli na miejscu można też np. łowić, użyj listy pobliskich celów.

## Trzy zadania

- **Myto na trakcie**. Lena wysyła do Dobromira. Przyjęcie sprawy u sołtysa ujawnia Kruka. Pokonaj go, żeby ujawnić Sęka. Olek przy tartaku podpowiada, jak uniknąć drugiej walki. Wróć do Dobromira po trzy chleby i dwa bandaże.
- **Kolacja dla warty**. Wera daje wędkę i trzy ziarna. Stań na brzegu (15, 53), użyj interakcji i złów rybę. Wera przyjmuje jedną legalnie zdobytą surową rybę i daje dwie pieczone. Zostaw sobie przynętę i sprawną wędkę do czasu połowu.
- **Pieczęć straży**. Zabierz list od Jaromira do Radka, wróć z odciskiem i porównaj znaki u kowala. Otrzymasz dwa bandaże. List i odcisk są etapami zadania, nie zajmują miejsca w plecaku.

Po obu zadaniach pobocznych Sęk ustąpi po okazaniu dowodu i wezwaniu warty. Możesz też walczyć. Wybór rozstrzyga los poborców, zmienia wypowiedzi mieszkańców i pozostaje w zapisie.

## Potyczki

Kruk ma 18 PŻ, Sęk 30. Atak zadaje 6 obrażeń, sprawny przedmiot w głównej ręce dodaje 3. Blok zatrzymuje cios i dodaje 6 do następnego ataku. Kolejne bloki nie sumują premii. Wróg odpowiada po każdym niezabójczym ataku. Zwykłe cięcie odbiera 5 PŻ, ciężki cios 15. Ostrzeżenie pojawia się przed wyborem akcji. Po porażce zostaje 1 PŻ. Nadzieja przywraca pełne zdrowie. Wycofanie lub odejście resetuje starcie, samo zamknięcie okna pozwala do niego wrócić.

## Mieszkańcy i zakres testów

Siedem postaci ma stałe stanowiska na zewnątrz. Dwunastu przechodniów wybiera sąsiednie pola dróg i placów, unika drzwi, innych postaci i najbliższych kroków bohatera. Rozmówca stoi w miejscu. Od 21 do 6 mieszkańcy poruszają się rzadziej. Ich komentarze zależą od postępów. Nie mają jeszcze domów ani zmian pracy we wnętrzach.

Uruchom `node tests/brzezina-life.mjs` z katalogu projektu. Test używa mapy r7, wyszukiwania drogi, łowienia, ekwipunku i zapisu gry. Przyciski sprawdza na uproszczonym modelu DOM. Do kontroli na urządzeniu pozostają czytelność nazw, dotyk, przewijanie panelu, przejścia przez drzwi i ponowne otwarcie gry po aktualizacji pamięci podręcznej. Potyczki to lokalne tury dialogowe. Przejście z prologu oraz walka drużynowa w kampanii pozostają poza tym wydaniem.
