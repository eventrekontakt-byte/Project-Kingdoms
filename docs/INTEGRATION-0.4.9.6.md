# 0.4.9.6 — RPG Integration: wydajność renderowania i audio
D029, uzupełniająca partia integracji, bez nowej fabuły i zmiany schematu zapisu (10). Baza 027b757 (040080), zachowana optymalizacja mgły, geometrii i minimapy. 040079 CI 11/11 PASS.

- Timery symulacji drużyny (25 ms) i NPC (40 ms) zachowują kadencję oraz zasady ruchu, ale zgłaszają potrzebę odświeżenia zamiast zlecać pełny render i HUD niezależnie od requestAnimationFrame. Bezpośrednie akcje gracza nadal malują natychmiast. Każde malowanie aktualizuje zegar ostatniej klatki i konsumuje żądanie odświeżenia, więc kolejna klatka animacji nie wykonuje niepotrzebnej pracy.
- Podczas przygotowania wnętrza animacyjny HUD ma już ten sam limit 250 ms co normalny renderer; jawne odświeżenia pozostają natychmiastowe. Rozgrzewanie pobliskiego wnętrza nie działa w menu, pauzie, ukrytej karcie i trybie strategicznym.
- SFX: lista aktorów budowana dopiero w skanowaniu co najmniej 80 ms, nie w każdej klatce. Zachowana zgodność wywołań z tablicą. Test sprawdza pominięte klatki, reset, rzeczywiste kroki i jedną tożsamość ESM w starcie, muzyce i grze. Wersjonowane SFX, menu-music i startup-intro zapobiegają podwójnej inicjalizacji zdarzeń i ustawień.
- Release 040081: 95 wygenerowane moduły, 716 dokładnych URL aktywnej listy offline; poprzednie aliasy fizyczne zachowane. Schemat zapisu 10.

Walidacja lokalna: 39/39 różnych skryptów Node PASS, release-engine i offline-shell check PASS, składnia zmienionych modułów PASS. /usr/bin/chromium nie uruchamia się (brak /usr/lib/chromium/chromium); nie wykonano lokalnego testu przeglądarkowego lub pomiaru FPS. Nowe CI oczekuje po publikacji. Nie stwierdzamy wzrostu FPS w procentach bez pomiarów.
Lista: sfx, performance-integration, input-integration, world-integration, equipment-integration, save-integration, campaigns, chapter-one, city-chapter, campaign-polish, narrative-transitions, prologue, tutorial, quest-system-2, quest-deadlines, social-quests, estate-renovation, city-notice-board, progression, party-progression, party-autonomy, object-use, station-access, city-r2-runtime, audit-runtime, audit-content, audit-party, npc-world, brzezina-life, brzezina-npc-visibility, party-missions, movement-combat, combat-2, combat-ai, environment, offline-shell, world-atlas, polish-002, polish-003.

Następne: potwierdzić CI 040081 (w tym przeglądarka, PWA, oba renderery), wykonać profil na rzeczywistym PC/Android i ręczny odbiór kampanii do Gogosa. Zamknąć 0.4.9 dopiero po odnotowaniu bramek; bez rozszerzenia fabuły.

W trakcie prac main przeszedł do 0.4.9.5 (027b757). Zmiany render/audio przeniesiono na tę bazę, ponownie wygenerowano aliasy i przetestowano 39 skryptów. Nie nadpisano 040080.
