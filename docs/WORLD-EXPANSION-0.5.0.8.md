# World Expansion 0.5.0.8 — Katakumby Zapomnianych (DEV)

## Karta MDS i zakres
- Planowany punkt atlasu forgotten-ruins w Dolinie Koronnej. Scena underground_catacomb_001 42×32 m, wejście testowe (5,26), 447 osiągalnych kratek. Zachowano oryginalny prototyp w maps/underground_catacomb_001; osobny kandydat _r1 (review, previewOnly). Pierwotne komory i korytarze, bez rejestracji w world.json, bez dalszej fabuły.
- D030: istniejący AGES v9 (Góry, seed 93117), konfiguracja podziemnej architektury: ATL mur ciosowy i płyty kamienne, bez roślinności naziemnej i dekoracji osady; istniejąca mgła eksploracji (promień 7), przyciemnione oświetlenie, brak zewnętrznej pogody.
- FTL: 3 kamienne sarkofagi i 1 postument relikwii; 2 istniejące definicje FTL uzupełnione o 6 zarządzanych wariantów SVG (plain/artisan/ornate), zgodne z nominalnym footprintem 2×2. OTL: 1 urna i 5 dekoracyjnych lamp. Zmiana geometrii sarkofagów/postumentu w granicach komór wynika z footprintów FTL, nie blokuje dojścia. Brak nowego generatora.
- Wspólny resolver pojemników: 3 sarkofagi, postument i urna ze skończonym łupem (24 monety, pierścień, zapinka, pieczęć, kości). 4 szkielety z istniejącego regionalnego systemu walki i łupu, 8 zbieralnych węzłów (4 kamienie, 4 mchy). Brak automatycznego odtwarzania pokonanych wrogów/łupów przy wczytaniu.
- DEV → Katakumby Zapomnianych — pilotaż. Osobny zapis kingdoms-side-catacomb-v1; w nowym teście dodano miecz i dwa bandaże. Poprzednie zapisy niezależne, bez fizycznego połączenia i aktywacji w kampanii.

## Odbiór
- 050007: 12/12 różnych zarejestrowanych workflow CI PASS, w tym AGES Wild Valley i poprawiony City r2 runtime (overview Skalistego Przesmyku).
- 40/40 lokalnych zestawów Node PASS (test katalogu uwzględnia 144 SVG FTL zamiast 138). Test side-catacomb.mjs: MFS 0 ERROR/0 WARNING; wszystkie dostępne kratki w jednej składowej; wiązania ATL/FTL/OTL/NTL, nowe SVG i footprinty; walka, zbieractwo, pojemniki i zapis stanu. Browser test AGES Wild uzupełniony o start, grafikę, faunę, mgłę, zapis i reload oraz izolację pilotów. Lokalnego browser testu nie uruchomiono (brak Playwright/Chromium); CI do odbioru.
- Release 050008: 101 synchronizowanych modułów, 796 dokładnych URL offline.

Następne: potwierdzenie CI, odbiór graficzny/MDS, fizyczne połączenie Strażnica–Katakumby w izolacji DEV, dalsze lokacje; aktywacja kampanii wyłącznie po odbiorze.
