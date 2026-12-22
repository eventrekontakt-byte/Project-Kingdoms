# Rozdział I — Iskra pośród popiołów

2026-12-22 · Zaakceptowany przez autora kierunek fabuły. Etapy dalsze są planem produkcyjnym, nie ukończonymi funkcjami.

## Partia 1 (Alpha 0.4.2.0)
- Zachować D020–D022, film prologu, przebudzenie, drużynę, istniejące 14 celów głównych oraz zadanie osobiste Ślady zasadzki. Dodać rzeczywiste przybycie jako piętnasty cel główny.
- Ocalały ujawnia, że napastnicy wybrali jedną skrzynię. Potwierdzenie podróży u Jasona jest nadal oddzielne od rzeczywistego wyjazdu; wyruszenie możliwe wyłącznie przy FINALE_READY, z całą grupą. Robocze cztery godziny na podstawie atlasu (~10 km z rannym); balans do odbioru.
- Brzezina, r7: spawn 29,55, pięciu aktorów zajmuje wolne pola; Jason podąża za graczem na zewnątrz. Zachować osadę, jej mieszkańców, Myto, Kolację i Pieczęć. Nie zmieniać statusu review manifestu, nie wprowadzać do world.json. Nazwana kampania może wczytać r7 tylko po ukończeniu prologu.
- Schronienie nad Nyrą: rozmowy z Werą (nocleg), Nadzieją (opatrunek), Dobromirem (zgłoszenie napadu). Ocaleni nadal stoją przy wejściu; fizyczne odprowadzenie ich do karczmy wymaga dalszej symulacji.
- Młyn, który umilkł: Ida (czynny młyn, nie ruina) widziała ludzi ze skrzynią, wskazuje dawny młyn poza osadą; rozmowa z Jasonem. Stary młyn jest osobną przyszłą lokacją old_mill_001; quest pozostaje in_progress, nie przyznaje XP przed wykonaniem. Nie tworzyć fikcyjnej mechaniki magii w dialogu.

## Plan dalszych partii
1. Zaprojektować osobny stary młyn wg MDS/MFS, zbadać skradziony ładunek, zdarzenie niekontrolowanego użycia magii; system magii musi realnie zapisywać odblokowane umiejętności.
2. Jason wyjaśnia swój cel — poszukiwanie Kryształów Adanosa. Kieruje bohatera do Gogosa w istniejącym Mieście 1 (nazwa do ustalenia). Zarejestrować rzeczywiste przejście kampanii na sprawdzoną mapę, nie do starego prototypu.
3. Gogos przyjmuje bohatera ze względu na Jasona. Podstawy magii: nauka, trening, czas, zasoby i praktyczne zadania; powiązać z M05, M28 i zasadami GMS. Przekazuje skierowanie do klasztoru.
4. Klasztor górski: odrębna mapa, mistrzowie, adepci, próby, zadania służące doskonaleniu magii i wybory moralne. Rywalizacja między adeptami, nie tylko powtarzalny grind. Nauka i próby muszą wynikać z realnych mechanik.
5. Spotkanie z Jasonem po ukończeniu szkolenia; wyprawa po jeden z kryształów Adanosa jako zakończenie rozdziału. Szczegóły miejsca, artefaktu, konfliktu i następnych rozdziałów do zatwierdzenia przed wdrożeniem.

## QA partii 1
Node chapter-one: realny bundle r7 (41 scen), blokada wyjazdu bez potwierdzenia, żywa grupa i miejsce na mapie, brak mutacji poprzedniego snapshotu, zachowanie orkowych aktorów, zegar, questy, zapis/odczyt schema10, brak wielokrotnego XP; PASS. Story-camp, release-engine, offline-shell test i kontrola grafu URL PASS. Runtime przeglądarkowy, klient Android i publikacja Pages do odbioru. Ochrona oddzielnych zapisów DEV pozostaje obowiązkowa.
