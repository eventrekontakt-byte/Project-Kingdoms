# Alpha 0.5.0.4 — World Expansion: Stara Strażnica (DEV)

## Karta lokacji i MDS
- ID watchtower_001, rewizja 1 (review, previewOnly, pilot testowy), atlas watchtower. 48×48 m, opuszczona placówka na zachodnim brzegu Nyry. Brak czynnych budynków, wnętrz, parceli, NPC osadniczych i czynnych fortyfikacji (F0). 10 nieczynnych odcinków murów stanowi stałe przeszkody terenowe, z przerwami po zniszczeniach.
- Kamienny dziedziniec, skraje lasu, ścieżki R5 i 4 zarezerwowane wyjścia: zachód (0,25) – Las Zachodni, wschód (47,25) – Przeprawa pod Olszą, południe (24,47) – Koronogród, południowy wschód (40,47) – Katakumby Zapomnianych. Spawn (3,25). Wszystkie wyjścia osiągalne; 2131 pól osiągalnych, trzy kierunki nie prowadzą do jeszcze nieodebranych lokalnych map.
- Zachodnie wyjście zgodne ze wschodnim wyjściem Lasu (127,63); sprawdzona dostępność lądowania po drugiej stronie i istniejący planner drużyny. To nadal rezerwacja, **nie aktywna podróż** ani rejestr kampanii. MDS akceptacja i odbiór graficzny otwarte.
- AGES v9 forest-deciduous, seed 5821; wykorzystano istniejący ATL Mur z kamieni polnych (trzy warianty), istniejące NTL/OTL i generator roślinności, bez nowych grafik ani generatora. 31 drzew oraz dwa zestawy skrzyń i wygasłe ognisko; wszystkie powiązania katalogowe istnieją.

## Mechaniki
- 3 rzezimieszków z istniejącego runtime fauna/frontier, konkretne punkty startowe w ruinach, walka, łup, XP i zapis pokonania; bez automatycznego odrodzenia.
- 10 węzłów gałęzi i kamieni, wyczerpywane zgodnie z obecnym zbieractwem; rozszerzona obsługa istniejącego zasobu rock_small z grupy default.
- 2 kontenery w OTL wood_crates_outdoor (jawne container:true, bez nadawania tej funkcji innym obiektom). Jednorazowe zasoby: łącznie 12 monet, bandaż, racja, lina. Istniejący interfejs kontenerów i zapis, bez dodatkowego ledgeru.
- DEV → menu map AGES → Stara Strażnica — pilotaż. Osobny zapis kingdoms-side-watchtower-v1.

## Korekta poprzedniego CI
0.5.0.3 AGES Wild Valley FAIL w uruchomieniu Łęgów (timeout na status ready). Olsza nie ma własnego zasobu NTL, Topola miała zasób, ale brakowało wiązania. Zmieniono wyłącznie nazwy 29 olsz na wierzby, bez zmian geometrii; dodano obsługę Topoli z istniejącego NTL. Test rzeki sprawdza teraz wszystkie wiązania drzew i kompletność materiałów. Test browser rozróżnia status partial od timeout, rozszerzony o Strażnicę. Wynik CI nowej wersji do odbioru.

## Odbiór
MFS 0 błędów/ostrzeżeń; 31/31 lokalnych zestawów Node PASS, release 95 modułów / 750 URL offline, test łupu po zapisie, kolizji, odcinków muru, wyjść i zasobów. Brak lokalnej przeglądarki; nie deklarować odbioru graficznego. Następna partia: rzeczywisty pilotaż przejścia forest–watchtower w izolacji DEV, po sprawdzeniu CI; aktywacja kampanii po odbiorze MDS.
