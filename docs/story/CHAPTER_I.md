# Rozdział I — Iskra pośród popiołów

2026-12-22 · Zaakceptowany przez autora kierunek fabuły. Etapy dalsze są planem produkcyjnym, nie ukończonymi funkcjami.

## Partia 1 (Alpha 0.4.2.0)
- Zachować D020–D022, film prologu, przebudzenie, drużynę, istniejące 14 celów głównych oraz zadanie osobiste Ślady zasadzki. Dodać rzeczywiste przybycie jako piętnasty cel główny.
- Ocalały ujawnia, że napastnicy wybrali jedną skrzynię. Potwierdzenie podróży u Jasona jest nadal oddzielne od rzeczywistego wyjazdu; wyruszenie możliwe wyłącznie przy FINALE_READY, z całą grupą. Robocze cztery godziny na podstawie atlasu (~10 km z rannym); balans do odbioru.
- Brzezina, r7: spawn 29,55, pięciu aktorów zajmuje wolne pola; Jason podąża za graczem na zewnątrz. Zachować osadę, jej mieszkańców, Myto, Kolację i Pieczęć. Nie zmieniać statusu review manifestu, nie wprowadzać do world.json. Nazwana kampania może wczytać r7 tylko po ukończeniu prologu.
- Schronienie nad Nyrą: rozmowy z Werą (nocleg), Nadzieją (opatrunek), Dobromirem (zgłoszenie napadu). Ocaleni nadal stoją przy wejściu; fizyczne odprowadzenie ich do karczmy wymaga dalszej symulacji.
- Młyn, który umilkł: Ida (czynny młyn, nie ruina) widziała ludzi ze skrzynią, wskazuje dawny młyn poza osadą; rozmowa z Jasonem. Stary młyn jest osobną przyszłą lokacją old_mill_001; quest pozostaje in_progress, nie przyznaje XP przed wykonaniem. Nie tworzyć fikcyjnej mechaniki magii w dialogu.

## Partia 2 (Alpha 0.4.2.1)
- Rzeczywista mapa old_mill_001 r1: 48×48, brzeg rzeki, trakt, 27 brzóz, budynek starego młyna 6×8, wnętrze 12×16. Wykorzystano istniejący model oraz meble z katalogów. MFS: 0 błędów, 1 ostrzeżenie o manualnym odbiorze. Review/previewOnly; dostęp wyłącznie fabularny. AGES forest-deciduous v9, seed 42721.
- Opcja u Jasona po relacji Idy. Podróż 30 min w każdą stronę, czas roboczy. Ocaleni pozostają w Brzezinie; Jason czeka przy wejściu, gdy gracz wchodzi. Możliwość wcześniejszego powrotu i ponownego wyjścia.
- Runiczna skrzynia: badanie, skupienie na pieczęci, błysk z dłoni, odskoczenie wieka (koszt 8 MP, rzeczywisty trwały stan obiektu), lektura karty przewozowej w dzienniku M12. Nie przyznaje kryształu ani nauczonego zaklęcia. Potencjał średni na podstawie GMS M09 (roboczy wybór dla ścieżki fabularnej), regeneracja many zgodna z M09. Quest kończy rozmowa z Jasonem: cel poszukiwań Kryształów Adanosa, skierowanie do Gogosa w Mieście 1. Powrót do Brzeziny i zadanie Droga do Gogosa; miejski transfer / NPC / szkolenie jeszcze niegotowe.
- Node PASS w obu partiach (realne mapy, portal, dostęp, brak zdalnego/ponownego zaklęcia, zapis, mana, dziennik, powrót). AGES plan wiąże młyn i 27/27 drzew. Browser/Android i wizualny odbiór nowego młyna otwarte.

## Partia 3 — zadania poboczne (Alpha 0.4.2.2)
Zadania są opcjonalne, zapisują się w M13, obserwacje i rzeczywiście usłyszane wypowiedzi w M12. Śledzenie z dziennika; bez zmiany map, bez wymogu ukończenia dla głównego wątku. Nagroda M13: 35 XP (trudność 1) / 45 XP (trudność 2).
- **Pamięć o poległych** — zbadaj dwa różne ciała podróżnych i kryjówkę, 35 XP.
- **Ci, których zabrano** — zbadaj broń i klatkę albo wypytaj rozbrojonego jeńca o rolę i zasadzkę, 45 XP. Nie wymusza pojmania. Niedokończone zadania prologu wygasają po jednokierunkowym wyjeździe.
- **Zioła dla rannych** — Nadzieja, 3 porcje rumianku, zbieranie lub zakup, 35 XP.
- **Belki na zimę** — Olek, 3 sztuki drewna, zakup lub pozyskanie toporem, 35 XP.
- **Ogień w kuźni** — Jaromir, 2 porcje węgla drzewnego, rzemiosło lub handel, 35 XP. Nie dodano fikcyjnego złoża w r7.
- **Wieści z sadu** — Wera prosi o bezpieczniejszą porę dostawy; rozmowa z Adą i powrót do Wery, 45 XP.
- **Młyn, który pamiętał** — znaki na żarnach i worku, powrót do Idy, historia jej rodziców (robocze imię ojca Maksym), 45 XP. U Jasona można wrócić do młyna po zakończeniu głównego zadania, bez ponownego odkrywania magii.
- Dostawy przyjmują legalny i zdatny zapas; zużycie realnego ekwipunku dokładnie raz, nie symulujemy późniejszego wykorzystania materiałów przez NPC. Zachowano dawne misje Brzeziny. CI: pełne 4/4 na cca4508; dedykowany Chromium AGES i legacy (51178499226) PASS. Rzeczywista nazwana kampania: Wera → przyjęcie zadania → dziennik → śledzenie → zapis; PASS. Ręczny odbiór na Androidzie i balans pozostają do sprawdzenia. Miasto 1 jeszcze nie otwierane.

## Plan dalszych partii
1. Wdrożone w partii 2: mapa starego młyna, skrzynia, pierwszy impuls i realna mana; odbiór przeglądarkowy/Android otwarty.
2. Jason wyjaśnia swój cel — poszukiwanie Kryształów Adanosa. Kieruje bohatera do Gogosa w istniejącym Mieście 1 (nazwa do ustalenia). Zarejestrować rzeczywiste przejście kampanii na sprawdzoną mapę, nie do starego prototypu.
3. Gogos przyjmuje bohatera ze względu na Jasona. Podstawy magii: nauka, trening, czas, zasoby i praktyczne zadania; powiązać z M05, M28 i zasadami GMS. Przekazuje skierowanie do klasztoru.
4. Klasztor górski: odrębna mapa, mistrzowie, adepci, próby, zadania służące doskonaleniu magii i wybory moralne. Rywalizacja między adeptami, nie tylko powtarzalny grind. Nauka i próby muszą wynikać z realnych mechanik.
5. Spotkanie z Jasonem po ukończeniu szkolenia; wyprawa po jeden z kryształów Adanosa jako zakończenie rozdziału. Szczegóły miejsca, artefaktu, konfliktu i następnych rozdziałów do zatwierdzenia przed wdrożeniem.

## QA partii 1
Node chapter-one: realny bundle r7 (41 scen), blokada wyjazdu bez potwierdzenia, żywa grupa i miejsce na mapie, brak mutacji poprzedniego snapshotu, zachowanie orkowych aktorów, zegar, questy, zapis/odczyt schema10, brak wielokrotnego XP; PASS. Story-camp, release-engine, offline-shell test i kontrola grafu URL PASS. Runtime przeglądarkowy, klient Android i publikacja Pages do odbioru. Ochrona oddzielnych zapisów DEV pozostaje obowiązkowa.
