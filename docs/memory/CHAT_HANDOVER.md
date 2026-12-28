# Alpha 0.4.9.0 — RPG Integration | checkpoint 2026-12-28

- Release 040075: pierwsza partia integracji, izolacja pól bohatera i zegara po zmianie kampanii, odłączone migawki, kontrola zegara oraz błędu serializacji. Schemat zapisu 10 bez zmiany. [Raport](../INTEGRATION-0.4.9.0.md).
- Bazowy commit 7ca583d; 040074: 11/11 CI PASS, oba renderery Brzeziny PASS; implementacja 0.4.8 zamknięta.
- Node: 133/133 bazowa regresja, 61/61 po zmianach, offline PASS (734 URL / 86 modułów). Testy obejmują chapter-one, city-chapter i campaign-polish.
- Nowe workflow RPG Integration: zestaw Node + istniejący campaign-browser z asercją legacy → kampania. CI 040075 oczekuje; lokalny Chromium niedostępny.
- Następne 0.4.9: odbiór wyników CI, spójność fabuły od prologu do Gogosa, pełna regresja walki/drużyny/zadań/zapisu/majątku i wydajność PC/Android/PWA. Bez nowych mechanik lub fabuły.
- Obowiązuje [D029](../PRODUCTION-ROADMAP-1.0.md), [BACKLOG](BACKLOG.md), [WORK_RULES](WORK_RULES.md). 0.9.X wyłącznie QA, poprawki, balans i optymalizacja.
