# Project Kingdoms — gałąź Alpha 0.4 (archiwalny plan)

**2026-12-26: starszy harmonogram zastąpiony decyzją D029.** Obowiązuje [harmonogram produkcyjny do 1.0](PRODUCTION-ROADMAP-1.0.md): 0.4.3 Quest System 2.0, 0.4.4 Item Expansion, 0.4.5 Combat 2.0. Kandydaci małych lokacji i aktywny atlas przeniesione do 0.5.0/0.5.4. Poniższe statusy historyczne, nie polecenie powtarzania wdrożeń. Zachować zaległe wymagania i odbiory.

Stan: propozycja zakresu, 22.12.2026. Podstawy: GMS M13/M15/M28, MDS 1.0, MFS 1.0 i Lore Bible v0.3. Decyzje geograficzne, nazwy robocze i nowe zadania wymagają odbioru; nie stają się automatycznie kanonem.

## 0.4.0 — baza techniczna i atlas regionalny
- Zachowujemy schemat zapisu 10 oraz ID/revizje wszystkich map i zadań.
- Pełny pakiet offline obejmuje aktywną wersję modułów, mapy Brzeziny i ikony; nie wysyła statusu gotowości przed zakończeniem obu etapów.
- Atlas Minarolu (DEV): plik `maps/atlas-region-v1.json`, wskazywany przez `maps/world.json`, jawne węzły i połączenia, draft skali, ścieżka wg kosztu marszu, kontrola przepraw. Nie zmienia pozycji ani czasu gracza.
- Szablon regionu nie przesądza o geograficznym położeniu kontynentów i państw. Docelowe granice Minarolu muszą odzwierciedlać kanon roku 427 IV Ery; udziały powierzchni lądowej wg Lore Bible, rozdz. 20: Orkowie 38%, Ludzie 24%, Krasnoludy 13%, Elfy Wysokie 8%, Elfy Leśne 8%, wolne miasta 4%, ziemie niczyje 5%. Nie są to udziały ludności.

## 0.4.1 — atlas kontynentu i Doliny Koronnej
- Dwie ilustracje dostarczone przez autora: mapa fizyczna i polityczna Minarolu. Powiększenie, przeciąganie, gest szczypania, klawiatura i reset widoku. Osobny szczegółowy widok lokalnego regionu z trasami.
- Zatwierdzony układ: Valden, początek w Skalistym Przesmyku między Nyrą i Górami Koronnymi; Brzezina na wschodnim brzegu, Miasto 1 na zachodnim. Położenie na ilustracjach i odległości lokalne są przybliżone, nazwy w warstwie fizycznej nadrzędne wobec różnic na mapie politycznej.
- Atlas dostępny podczas kampanii (M / Świat) i z menu DEV; nie przenosi bohatera, nie zmienia zapisu ani zegara; wcześniejszy prototyp podróży pozostaje DEV. Obie ilustracje w pakiecie offline.

## 0.4.1.3 — M04: ogólne doświadczenie i rozwój
- Poziom 1–100, oddzielne od praktyki umiejętności XP, krzywa i koszty zgodne z GMS. Ręczne wydawanie punktów atrybutu (maks. rozwijana baza 20), zachowanie profilu startowego; rzeczywiste nowe wartości stosowane w kondycji, walce, udźwigu, górnictwie i obserwacji.
- Punkty atutów naliczane co pięć poziomów, katalog atutów odłożony. Progi i punkty nie zależą od mapy. Przywracanie danych w schemacie zapisu 10: starszy zapis zaczyna poziom 1, bez retrospektywnych nagród.
- Pierwsze źródła: ukończone zadania M13 i trzy istniejące zadania Brzeziny, udane partie rzemiosła, rzeczywiste transakcje, pokonanie wroga z obsługiwanym zdarzeniem walki. Balans pilota: 5 XP za partię/handel, 25 za wroga, zadania zależnie od trudności. Dzienny anty-farming per identyczna receptura, kupiec lub wróg; procenty GMS z zachowaniem ułamkowej reszty XP. Nie zmieniono fabuły ani dialogów.
- Do wykonania: odkrywanie w M15, szkolenia, atuty, dodatkowe źródła XP i automatyczny rozwój M00; walidacja balansu w dłuższej kampanii.

## 0.4.2 — ciągłość głównej fabuły (wstrzymana do opracowania przez autora)
Najważniejsza luka: `prologue.crossroads.v1` ma już finał rozmowy o Brzezinie, lecz jest odroczony; nie ma jeszcze rzeczywistego przejścia kampanii do tej mapy. Brzezina r7 jest rewizją w odbiorze. 
1. Zatwierdzić miejsce wyjścia w Przesmyku i wejścia w Brzezinie oraz reguły podróży grupy. Zakończenie prologu wymaga faktycznego skompletowania grupy i finalnej rozmowy; żadnego sukcesu przy samym kliknięciu "idź".
2. Przenieść kampanię, zachowując persystencję świata, członków drużyny, zdrowie, przedmioty, historię rozmów, obserwacje i zegar. Przy błędzie wczytania nie wycofywać ani nie usuwać zapisu.
3. Roboczy rozdział I: bezpieczne dotarcie ocalałych, znalezienie schronienia u Wery, rozmowa z Jasonem o dalszej drodze; sprawa myta jako lokalny konflikt, a nie obowiązkowy filler. Zadania nie ujawniają przedwcześnie pochodzenia Jasona ani jego pełnego celu.
4. Motyw przewodni: poszukiwanie Klejnotu Formistów i odbudowa Zakonu. Nie ustalamy jeszcze głównego antagonisty, dokładnego miejsca ukrycia Klejnotu, losu Gogosa ani mechaniki finału.

## 0.4.3 — zadania poboczne i dziennik
Obecne zadania Brzeziny (`Myto na trakcie`, `Kolacja dla warty`, `Pieczęć straży`) mają odrębne liczniki pilota. Należy włączyć je w wspólny M13, zachować dotychczasowe wybory i nagrody, dodać cele obowiązkowe/alternatywne, zapamiętywać konsekwencje i zapobiec podwójnej nagrodzie podczas wczytywania.
- Myto: negocjacje, dowody, straż, walka; sprawdzić, czy pokojowa ścieżka nie wymaga wcześniejszej obowiązkowej walki.
- Kolacja: ścieżka połowu lub legalnego zakupu ryby; rzeczywiste wydanie zasobu.
- Pieczęć: poprawne śledzenie rozmów i dokumentów; przeniesienie dowodu do innych zadań.
- Nowe zadania projektować lokalnie, a nie generować bez celu. Powiązać z relacjami, harmonogramami NPC i ekonomią. Każde ma odbiór testowy normalnej, alternatywnej i nieudanej ścieżki.

## 0.4.4 — pierwsze małe lokacje
Kandydaci w atlasie (nie gotowe mapy, nazwy robocze):
- Zagroda przy trakcie (36×36), gospodarstwo z NPC, domem, zasobami i zadaniem.
- Przeprawa pod Olszą (48×48), przeprawa, ruch i spór o przejazd.
- Stara strażnica (48×48), ruina z eksploracją, ryzykiem i śladami historii.
Projekt według MDS: funkcja/topografia → rezerwy i działki → drogi → budynki i wnętrza → NPC/infrastruktura → walidacja. Wspólny silnik, zero kopii kodu systemów dla każdej mapy. Przed włączeniem do kampanii zatwierdzona geometria i manifest MFS.

## 0.4.5 — aktywna mapa świata
Rozwinąć atlas, zachowując rozdział skali lokalnej i strategicznej. Odkrywanie lokacji, jawne przejścia, zakazy przejścia przez wodę bez przeprawy, koszt czasu i kondycji, planowana trasa oraz przerwanie podróży. Stare prototypowe mapy pozostają w środowisku testowym; nie migrujemy współrzędnych automatycznie. Region i kontynent nie są tym samym; cała geografia Minarolu wymaga osobnego odbioru.

## Kryteria wydania kolejnych aktualizacji
- Kontrola zapisu z 0.3.236 i istniejących kampanii, brak utraty przedmiotów/NPC.
- Graph/story validation: brak niemożliwych celów, powtórzeń nagród i nieodwracalnego zablokowania rozdziału.
- Symulacja ekonomii i cyklu dnia, testy obu rendererów, odświeżenie offline, dotyk i klawiatura.
