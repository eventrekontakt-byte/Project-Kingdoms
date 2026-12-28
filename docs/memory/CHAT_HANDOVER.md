# Alpha 0.4.9.4 — RPG Integration | checkpoint 2026-12-28

- Release 040079: synchroniczne zamknięcie Poligonu DEV, pojedynczy handler, gest głównej mapy/minimapy, zwalnianie dotyku i klawiatury, bufor canvas, przewijany flyout drużyny w obrębie gry. [Raport](../INTEGRATION-0.4.9.4.md). Schemat zapisu 10.
- Bazowy commit f0dc9fc; 040078: 9 PASS, 1 FAIL (party-mission-browser F8 w City r2 runtime), 1 w trakcie podczas odczytu. 040079: 34/34 Node PASS, 716 URL / 91 modułów, release i offline PASS; CI oczekuje. Lokalny Playwright nie uruchomił Chromium (brak binarnego pliku). Browser/Android niepotwierdzone.
- Następne 0.4.9: odbiór CI, PC/Android/PWA (szczególnie flyout w pionie/poziomie i F8), wydajność i zamknięcie RPG Integration. Fabuła kończy się u Gogosa; nie rozszerzać bez zgody.
- Obowiązuje [D029](../PRODUCTION-ROADMAP-1.0.md), [BACKLOG](BACKLOG.md), [WORK_RULES](WORK_RULES.md). 0.9.X wyłącznie QA, poprawki, balans i optymalizacja.
