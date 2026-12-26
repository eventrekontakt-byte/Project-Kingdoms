# Alpha 0.4.5.4 — Combat 2.0: AI drużynowe, wyposażenie i nagrody

## Zakres
- Wyborowi celu podlega żyjący bohater albo członek drużyny w tej samej lokacji, w pobliżu bohatera. AI ocenia dostępne pola ataku, przeszkody, odległość i rozmieszczenie innych napastników. Przy remisie preferuje bohatera.
- Zamach zapamiętuje identyfikator celu i jego pole; nie przenosi się na inną postać w momencie trafienia. Ruch celu, śmierć, brak kontaktu czy opuszczenie zasięgu przerywają cios. Stary zapis bez identyfikatora celuje w bohatera.
- Towarzysze otrzymują obrażenia, efekty trafienia i zużycie pancerza. Rozkaz ochrony pozwala przygotowanemu towarzyszowi zablokować cios kosztem energii i stanu uzbrojenia. HUD pokazuje rzeczywiste imię zaatakowanego członka drużyny; blok i parowanie bohatera nie przechwytują ciosów na innych aktorów.
- Bandyta używa rzeczywistej broni z własnej listy łupów. Typ trafienia i mnożnik stanu wynikają z tej broni; zużycie pozostaje po zapisie i na łupie. Po zniszczeniu przechodzi na słabszy cios bez broni.
- XP za pokonanie zależy od gatunku (wilk/dzik 20, rzezimieszek 25, szkielet/bandyta 30, zbrojny rozbójnik 40), zgodnie z mechaniką malejących zysków za powtarzanie. Przyznanie jest związane z przejściem HP > 0 do 0, nie z animacją ani otwarciem łupu; działa dla broni wręcz, łuku, magii i towarzyszy. Bierna fauna nie daje nowych nagród XP. Wcześniej pokonani wrogowie nie są nagradzani wstecz.
- Release 040054: 68 synchronizowanych modułów, 716 adresów offline.

## Weryfikacja
12 zestawów Node: prologue-map, lab, audit-party, chapter-one, city-chapter, movement-combat, inventory, regional-combat, combat-ai, frontier, offline-shell, progression — PASS. Test regional-combat sprawdzony również na wersjonowanych modułach 040054. Nowe regresje: cel drużynowy, zapis zamachu, przerwanie przez ruch, pokonanie towarzysza, XP dokładnie raz po wczytaniu, łuk/magia/towarzysz, trwałość i UID broni oraz przejście na cios bez broni.

## Granice
Bazowe obrażenia wrogów nadal wynikają z profilu gatunku; rzeczywista broń zmienia typ i stan, nie definiuje jeszcze pełnej statystyki. Regionalni wrogowie nie mają jeszcze własnego aktywnego bloku/parowania ani kompletu dynamicznych taktyk i ekwipunku. Wartości XP i balans są wstępne. Nie przeprowadzono ręcznych testów PC/Android ani weryfikacji publikacji Pages. Fabuła główna do Gogosa bez zmian.
