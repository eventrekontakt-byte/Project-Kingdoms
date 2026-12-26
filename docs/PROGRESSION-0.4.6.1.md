# Alpha 0.4.6.1 — Character Progression: nauczyciele

## Audyt wejściowy (GMS M03–M06)
Istniejące mechanizmy zachowane: poziom ogólny 1–100, krzywa XP M04, koszty atrybutów, 8 atutów, 64 specjalizacje, 24 umiejętności w czterech wdrożonych grupach (8 bojowych, 7 rzemieślniczych, 6 pozyskiwania, 3 społeczne), praktyka, testy społeczne i szkolenie fabularne Gogosa. GMS zakłada docelowo 80 umiejętności w 10 grupach i 48 profesji. Nie deklarować ich pełnego wdrożenia. Nie zastępować istniejących silników.

## Zakres
- 12 nauczycieli w Brzezinie i 6 w Koronogrodzie, 28 ofert kursów (część powtarza umiejętności z wyższym limitem). Przykłady: Radek uczy broni jednoręcznej i tarcz, Jaromir kowalstwa/hutnictwa, Witek stolarstwa, Hanka krawiectwa, Milan rolnictwa, Wanda rybołówstwa, Nadzieja zielarstwa, Mira perswazji/retoryki, Oskar i Radosz w Koronogrodzie uczą na wyższym poziomie.
- Steve na poligonie umożliwia naukę wszystkich 24 istniejących umiejętności do 100. W świecie kursy mają limity 25–55 odpowiadające roli nauczyciela. Istniejące dwie ścieżki zielarstwa (zbiór i wyroby) rozróżniono etykietą, nie scalono danych.
- Lekcja przez dialog, w kontakcie z dostępnym nauczycielem: jedna ranga umiejętności (zużywa lukę w dotychczasowym XP), 30 minut, 5 energii, 6+2×floor(poziom/5) legalnych monet. Maksymalnie jedna lekcja danej umiejętności i trzy lekcje dziennie. Pora 6–22, wymagane podstawowe potrzeby. Brak nauki podczas walki, przy śpiącym NPC, poza zasięgiem lub bez monet. Podgląd nie pobiera opłaty. Nie przyznaje XP ogólnego ani praktyki specjalizacji.
- Monety trafiają do istniejącego konta miejskiego lub osobistej kasy wsi, gdy dostępna; dla gości/DEV bez kasy zachowany osobny przychód w rejestrze szkoleń. Rejestr dnia i kursów zapisany w standardowym stanie obiektów; brak nowego schematu zapisu.
- Karta postaci ma rozwijany katalog nauczycieli wraz z poziomem bohatera i limitem nauki. Nie wprowadzano niezrealizowanych umiejętności ani możliwości trenowania na odległość.
- Release 040057: 70 synchronizowanych modułów, 718 adresów offline.

## Weryfikacja
14 zestawów Node: training, prologue-map, lab, audit-party, chapter-one, city-chapter, inventory, regional-combat, offline-shell, progression, social-quests, crafting, brzezina-market, city-npc-r1 — PASS (training i prologue-map po korekcie testu rejestracji mapy; bez zmiany mechaniki). Test szkolenia na wersjonowanych modułach 040057 oraz rzeczywistej serializacji/wczytaniu gry — PASS. Pełny pięciodniowy test gospodarki Brzeziny — PASS.

## Granice i kolejny krok
Koszty i limity są propozycją balansu. Nie rozwijano bezpośrednio atrybutów przez szkolenia, formalnych tytułów profesji ani pełnej bazy M05. Atuty, nauka z ksiąg, źródła XP i kariery to kolejne partie 0.4.6.2+. Brak ręcznego odbioru dialogów PC/Android i potwierdzenia aktualizacji GitHub Pages. Wątek główny pozostaje zakończony rozmową z Gogosem.
