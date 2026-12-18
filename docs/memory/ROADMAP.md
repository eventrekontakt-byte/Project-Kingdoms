# Plan produkcji — CMS 1.0
2026-11-25. Plan operacyjny, nie nowy zakres gry.
- [x] Alpha 0.3.44 Pass I / r14 — audyt techniczny.
- [x] Pass II-A — triage 67/67.
- [x] Pass II-B1–B12 — przygotowanie kandydatów, końcowy przegląd B11 i zamknięcie listy 33 (14 wyjątków zatwierdzonych z warunkami).
- [x] B13 — r15 zintegrowana jako review.
- [x] B14 — zapisany profil final pozytywny; 16 decyzji projektowych zatwierdzonych (D010).
- [x] Zamknięcie prac katalogowych r15 jako zamrożona referencja / review (nie pełny odbiór produkcyjny).
- [x] CITY-001a — 01–04 zatwierdzone; D016: pozostałe decyzje bez mikroakceptacji, zrealizowana mapa r1 i organiczna r2 w review.
- [ ] Pełny odbiór MTL wg MDS/MFS: zaległe warunki, wizualne i techniczne bramki przed produkcyjną integracją; zachować archiwum.
- [x] CITY-001b — podstawowa integracja r2, wyjścia i migracja zapisów, zachowany fallback legacy; Node i Chromium mobile smoke pozytywne.
- [ ] Pełne F3, odbiór r2, Android/offline/Pages, DNS i pozostałe bramki MDS/MFS.
- [ ] Integracja i stabilizacja mapy referencyjnej.
- [ ] Wznowienie DNS — D026 aktywne dla Miasta 1 r2, przed Brzeziną R4A. Odbiór mapy nadal otwarty.
Ogólny plan z README: 0.1 fundamenty → 0.2 świat i eksploracja → 0.3 postać i walka → 0.4 gospodarka → 0.5 budownictwo → 0.6 żyjący świat → 0.7 wojsko i polityka → 0.8 magia i religia → 0.9 integracja → 1.0 wydanie. Numeracja 0.3.x odbiega od planu przez rozbudowę MFS/MTL; nie dowodzi ukończenia funkcji.

## Priorytet D018 (2026-12-09)
- [ ] DIALOGUE-001 — grafy autorskie i modułowe rozmowy NPC (M12).
- [ ] INVENTORY-001 — przedmioty, ekwipunek i wyposażenie (M07); potem warunki startowe 001D.
- [ ] INTERACTION-001 — kontekstowa obsługa świata, obiektów i pojemników.
- [ ] QUEST-001 i integracja fabuły po podstawach powyżej; PARTY/COMBAT/TUTORIAL według zależności.

## D023 — AGES-001 (plan techniczny)
- [ ] A — kontrakt i ekstrakcja wspólnego rdzenia, Brzezina jako pilot.
- [ ] B — profile, materiały, dekoracje i wyjątki.
- [ ] C — wspólny runtime/Viewer, LOD/cache/offline/QA.
- [ ] D — drugi typ lokacji i odbiór przed domyślnym użyciem w nowych mapach.
Szczegóły: [AGES_1.0.md](AGES_1.0.md). Nie blokuje niezależnego odbioru Brzeziny i transferu R4B.

## D025 — Brzezina funkcjonalna przed R4B (2026-12-16)
- [ ] R1A: zbieractwo, persystencja i QA (0.3.179, Node PASS).
- [ ] R1B: rzeczywiste siadanie i stanowiska MFS.
- [ ] R1C: odrastanie zasobów, M05/M28.
- [ ] R2–R4: wyposażenie, czynności zawodowe i natura, współdzielone stanowiska/NPC, uprawnienia.
- [ ] R5: odbiór funkcjonalny Brzeziny, Android/offline/QA; dopiero potem STORY-001B R4B.
Szczegóły: [program interakcji](../BRZEZINA_INTERACTIONS_1.0.md). D025 zmienia kolejność, nie zatwierdzony warunek fabularny D022.

## D026 — DNS-CITY (2026-12-16)
- [ ] R1 — publiczny ruch, wydajność, trwałe ID/snapshot i QA (0.3.191 lokalny Node i komplet sześciu CI PASS).
- [ ] R2 — wygląd i stabilne profile CTL (0.3.192, Node lokalny/dedykowany PASS, Chromium PASS, full i 4 regresje PASS); R3 — potrzeby M10 0.3.193.1, lokalny i pierwszy dedykowany CI PASS, hotfix 50302439584 i pozostałe CI PASS; R4 — publiczny dynamiczny plan dnia (0.3.194, lokalny Node PASS, 50304436822 Node+Chromium PASS); R5 — praca/stanowiska, NPC–NPC, osobowość, dialog i pamięć, reakcje, integracja.
- [ ] Wspólny fundament zastosować w Brzezinie R4A; D025/R5 i warunek D022 bez zmian.
