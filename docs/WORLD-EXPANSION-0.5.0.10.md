# Alpha 0.5.0.10 — Kopalnia Żelaznego Grzbietu (DEV)

## Zakres
- Zachowano oryginalny prototyp MFS 46×32 (mapy underground_mine_001). Nowy kandydat _r1 (review, previewOnly), ten sam układ komór/korytarzy, 723 dostępne kratki w jednej składowej, start (4,26), skala 1:1. Atlas iron-ridge nadal planowany, bez rejestracji w world.json.
- AGES v9 (alpine, seed 48261), ściany skalne i alpejskie podłoże, bez roślinności naziemnej, wiatru/pogody; mgła podziemna i oświetlenie bohatera. Dziesięć wyposażonych punktów: wózek, dwie podpory, skrzynie i sześć lamp. Dwa nowe zarządzane rodzaje OTL (mine_cart/mine_support, 6 wariantów SVG); użyte istniejące lampy/skrzynie, bez dodatkowego renderera.
- Istniejący system M17: sześć nieodnawialnych złóż (42 jednostki żelaza, 28 miedzi, 18 srebra); różnicowanie barw proceduralnego renderera rudy. Dwa nowe surowce (miedź/srebro) i indywidualne ikony PNG 96×96; 127 definicji przedmiotów. Parametry i ceny testowe, bez nowych receptur przetapiania. Wydobycie wymaga wyposażonego kilofa, zużywa czas, energię i narzędzie, daje XP; nie odnawia opróżnionego złoża.
- Trzy szkielety, osiem węzłów zbieractwa, dwa skończone pojemniki (wózek i skrzynie), zakres istniejącej walki i łupu. Start DEV: kilof, miecz i dwa bandaże. Osobny zapis kingdoms-side-iron-ridge-v1; stan złóż, fauny, zasobów, łupu i eksploracji zachowany. Wózek nie jest pojazdem i nie ma nowego systemu transportu.
- Brak aktywacji kampanii i fizycznego połączenia, odbiór grafiki/MDS otwarty. Kolejna partia: kryjówka lub przedpole i połączenie kopalni.

## Odbiór
- 050009: 12/12 różnych workflow CI PASS (push + pull_request).
- 47/47 lokalnych zestawów Node PASS. Test side-mine.mjs: MFS 0 ERROR/0 WARNING; cała nawigowalna przestrzeń osiągalna; wiązania ATL/OTL/NTL, 6 złóż bez kolizji, wydobycie wszystkich rud, wyczerpanie, odmowa bez narzędzia, zachowanie łupu, zasobów i pokonanych przeciwników po zapisie. Katalog 257 OTL / 771 SVG, 127 odrębnych ikon. Browser AGES Wild zawiera start, grafikę, faunę, mgłę, zapis/reload i izolację; nie wykonano lokalnie (brak działającego Chromium / Node Playwright). Nowe CI oczekuje.
- Release 050010: 101 synchronizowanych modułów, 816 dokładnych URL offline.
