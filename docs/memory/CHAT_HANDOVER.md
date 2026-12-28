# Alpha 0.4.8.4 — Interaction 2.0 | checkpoint 2026-12-28

- Release 040074: zakończony zakres implementacji i automatyczny odbiór 0.4.8. Proceduralne warstwy akcesoriów i ubioru CTL, aktualne lokalne stanowiska i utrata dostępu do siedzenia, synchronizacja testu połowu. [Raport zamknięcia](../INTERACTION-0.4.8.4.md).
- Bazowy commit 2eb438f. 040073: wyposażenie ciała/głowy/dłoni, narzędzia/animacje; 040072: żarna/piec; 040071: publiczne stanowiska Koronogrodu; 040070: jeden resolver Brzeziny.
- Następne 0.4.9 RPG Integration: odbiór i regresja fundamentów 0.4.3–0.4.8, PC/Android/PWA, główny wątek do Gogosa oraz zapis, bez nowych mechanik poza naprawą integracji. CI 040074: 11/11 PASS. P0: odbiór integracyjny.
- Node PASS: object-use (612 + 252 klatki CTL, sprzęt i żywe MFS), station-access (utrata prawa/siedzenia), city runtime/cache, pełna seria City R1–R24, offline 734 URL / 86 modułów. CI 040073: 10 PASS; Brzezina DEV browser FAIL obu rendererów na 4. F przed końcem poprzedniej animacji; test czeka na rzeczywisty stan. CI 040074: oba renderery PASS, 11/11 workflow PASS. Ręczny odbiór urządzeń pozostaje w 0.4.9.
- Główna fabuła kończy się u Gogosa. Bez rozbudowy do czasu zgody.
- Obowiązuje [D029](../PRODUCTION-ROADMAP-1.0.md), [BACKLOG](BACKLOG.md), [WORK_RULES](WORK_RULES.md). 0.9.X wyłącznie QA, poprawki, balans i optymalizacja.
