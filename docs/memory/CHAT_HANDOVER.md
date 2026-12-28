# Alpha 0.4.9.5 — RPG Integration | checkpoint 2026-12-28

- Release 040080: wspólne renderowanie ruchu NPC/drużyny, ograniczenie HUD w ładowaniu wnętrza, prefetchu w pauzie i menu, leniwa kolekcja aktorów SFX, jedna instancja audio. [Raport](../INTEGRATION-0.4.9.5.md). Schemat zapisu 10.
- Bazowy commit 1fd70f4 (040079): 11/11 CI PASS, w tym F8, oba renderery i offline. 040080: 38/38 skryptów Node PASS, 716 URL / 94 moduły, release i offline PASS; CI nowej wersji do sprawdzenia. Chromium lokalnie niedostępny; brak pomiaru FPS i ręcznego odbioru Android/PC.
- Następne: CI 040080, profil wydajności i ręczne PC/Android/PWA (kampania do Gogosa, remonty, tablica, F8, flyout, offline). Nie deklarować zamknięcia 0.4.9 bez odbioru; nie rozszerzać fabuły.
- Obowiązuje [D029](../PRODUCTION-ROADMAP-1.0.md), [BACKLOG](BACKLOG.md), [WORK_RULES](WORK_RULES.md). 0.9.X wyłącznie QA, poprawki, balans i optymalizacja.
