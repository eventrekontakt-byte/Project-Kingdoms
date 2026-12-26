# Alpha 0.4.5.6 — Combat 2.0: łucznicy i morale

## Zakres
- Bandyta z toporem otrzymuje dodatkowo krótki łuk i sześć strzał; używa łuku przy czystym strzale z odległości 2–6 pól, preferuje walkę wręcz w kontakcie. Po zużyciu amunicji lub zniszczeniu łuku nadal ma topór.
- Celowanie trwa cztery ticki (1 s), zapisuje identyfikator celu i jego pole. Przemieszczenie celu, unik, przeszkoda, brak amunicji lub przerwanie atakiem anulują strzał przed jego wykonaniem. Cel może być dowolnym żyjącym członkiem drużyny w pobliżu.
- Strzał zużywa rzeczywistą strzałę i stan łuku, wykorzystuje dotychczasową szansę trafienia oraz efekt pocisku i częściowy odzysk strzał. Obrażenia bazowe pozostają z profilu wroga; stan łuku i strzały je modyfikują. Tarcza może osłonić przed trafieniem, parowanie i blok samą bronią nie zatrzymują strzał. HUD pokazuje celowanie.
- Migracja starego zapisu dodaje zestaw dystansowy tylko żywemu bandycie, który nie dostał go jeszcze. Martwi nie otrzymują nowego łupu; po migracji brak strzał pozostaje brakiem strzał. Wersjonowany frontier stanowi część wydania.
- Morale inteligentnych regionalnych wrogów spada od doznanych ran (proporcjonalnie do utraconego HP) i pokonania pobliskiego humanoidalnego sojusznika (25 punktów, w promieniu 6 pól). Morale 20 lub mniej, albo 35 lub mniej przy HP do 45% wywołuje odwrót; bandyta nie atakuje ani nie paruje, szuka oddalenia od drużyny. Po uzyskaniu bezpiecznej odległości morale może powoli wrócić do 55; ciężko ranny nie podejmuje ponownej ofensywy. HP nie regeneruje się; brak nagrody za samo wycofanie. Morale i odwrót są zachowane w zapisie.
- Release 040056: 69 synchronizowanych modułów, 717 adresów offline.

## Weryfikacja
15 zestawów Node: prologue-map, lab, audit-party, chapter-one, city-chapter, movement-combat, inventory, regional-combat, combat-ai, frontier, offline-shell, progression, combat-2, environment, estate-portals — PASS. Nowe regresje regionalne: zapowiedź i zapis strzału, tarcza, pocisk, zużycie łuku/amunicji, unik, przeszkoda, brak amunicji i fallback wręcz, migracja żywego/martwego, morale pobliskiego sojusznika, odwrót i zachowanie zdrowia, celowanie w członka drużyny. Testy wersjonowanych modułów 040056 zakończone pozytywnie.

## Zamknięcie partii Combat 2.0
Zrealizowano główny zakres 0.4.5 według harmonogramu: wspólne reguły starć, obronę, regionalne AI, uzbrojenie i reakcje. Nie jest to ukończenie wszystkich elementów M08. Regionalne poddanie i wzięcie jeńca (obecne w systemie fabularnym), konfiguracja friendly fire, zaawansowane style dystansowe, walka konna/dwiema broniami i pełne automatyczne rozstrzygnięcie pozostają otwarte. Nie przeprowadzono odbioru ręcznego PC/Android ani aktualizacji Pages; balans wymaga doświadczenia w grze. Następny etap 0.4.6.1 Character Progression, rozszerzenie istniejących systemów, nie odtwarzanie od zera. Fabuła po Gogosie pozostaje zamrożona.
