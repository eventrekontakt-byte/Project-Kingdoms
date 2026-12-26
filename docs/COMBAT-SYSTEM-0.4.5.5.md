# Alpha 0.4.5.5 — Combat 2.0: obrona wrogów i balans

## Zakres
- Bandyta z toporem blokuje bronią (40% nominalnie), rzezimieszek paruje (koszt 8), zbrojny rozbójnik blokuje rzeczywistą tarczą (70% nominalnie, koszt 5). Wartości podstawowe mieszczą się w M08; stan sprzętu osłabia blok. Ciężki atak obniża ochronę bloku o połowę i przełamuje parowanie; kontra, atak z boku/tyłu, magia omijają tę fizyczną obronę. Tylko tarcza zatrzymuje część obrażeń pocisku.
- Po wykonanym ataku humanoid może wejść w widoczne okno obrony (1–1,5 s); obrona nie działa jednocześnie z zamachem, ma osobny zasób energii, krótki czas i zużywa rzeczywiste wyposażenie. Parowanie skraca odzyskanie gotowości do kolejnego zamachu. Zwierzęta i szkielety nie parują. HUD ujawnia postawę obronną celu. Zapis zachowuje okno, energię i stan wyposażenia; stary zapis migruje do neutralnej postawy.
- Gracz, którego atak zostaje sparowany, nadal ponosi właściwy koszt energii i zużycie uzbrojenia; nie otrzymuje XP za niepokonanego wroga. Mechanizm działa także przy atakach towarzyszy i strzelaniu. Wykrywanie przeszkód dla strzału/wydłużonego zasięgu obejmuje inne żywe postacie regionalne.
- Utrwalono aktualizację licznika odzyskania gotowości wrogów.
- Release 040055: 68 synchronizowanych modułów, 716 adresów offline.

## Audyt zakresu M08 (GMS 1.0)
- Obecne: 13 profili broni, koszty podstawowych akcji, pancerze i ich kary, rzeczywista amunicja, odzysk pocisków, ekwipunek, krytyki, ataki od tyłu, obrona i kontry gracza, selekcja celu, taktyka i rozkazy, obrażenia/statusy gracza i członków drużyny, regionalny HUD, XP, zapisy i normalizacja stanu.
- Częściowe: regionalna obrona i uzbrojenie (uproszczony profil bazowy); regionalni przeciwnicy nadal nie korzystają z broni dystansowej, nie mają kompletnego systemu morale/poddawania/jeńców jak aktorzy fabularni. Ucieczki istnieją. Pełne porównanie balansu i animacji wymaga odbioru rozgrywki.
- Otwarte: konna walka, walka dwiema broniami, pełny zakres autoataku/automatycznego rozstrzygnięcia i konfiguracji friendly fire z GMS. Nie oznaczać całego M08 jako ukończonego.

## Weryfikacja
15 zestawów Node: prologue-map, lab, audit-party, chapter-one, city-chapter, movement-combat, inventory, regional-combat, combat-ai, frontier, offline-shell, progression, combat-2, environment, estate-portals — PASS. Test regional-combat na fizycznych wersjonowanych modułach 040055 również PASS. Regresje obejmują aktywną obronę, zapis, parowanie, ciężki cios, zmianę pozycji, kontrę, strzały, magię, wygaśnięcie, zniszczoną tarczę i przesłonięcie innym wrogiem.
Próba automatycznego testu Chromium desktop zablokowana przed otwarciem strony: instalacja systemowa nie posiada pliku /usr/lib/chromium/chromium. Brak ręcznego odbioru PC/Android i potwierdzenia aktualizacji Pages.

## Kolejny krok
0.4.5.6: regionalne AI dystansowe i morale, końcowa regresja aktualnego zakresu. Następnie 0.4.6 Character Progression wg harmonogramu. Fabuła główna do Gogosa bez zmian. Balans obrony jest wstępny, do testu użytkownika.
