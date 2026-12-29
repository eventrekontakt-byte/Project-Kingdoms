# World Expansion 0.5.0.7 — przedpole Jaskini Źródeł i połączony DEV

## Karta MDS i zakres
- Spring-cave pozostaje jednym planowanym punktem atlasu w Górach Koronnych; nowa scena wejściowa `spring_cave_approach_001` 48×40 m to część tej samej lokacji, nie niezależny punkt świata. Brak rejestracji obu scen w world.json, bez dalszej fabuły.
- Stała geometria MFS: północna ściana skał, skalna wnęka przy (24,8), górski trakt, 2 zagajniki, polany, sadzawka i obozowisko. 1377 osiągalnych kratek.
- D030: AGES v9 (Góry, seed 28431), 21 zarządzanych sosen, 182 automatycznie rozmieszczone detale, 10 punktów zbieractwa, 4 zwierzęta (królik, sarna, lis, wilk). ATL naturalna skała zamiast muru, NTL dotychczasowe zasoby, OTL zarządzana wnęka i ognisko; brak nowego generatora.
- DEV → **Przedpole ↔ Jaskinia Źródeł — połączony DEV**. Nowa rozgrywka startuje na przedpolu (24,12). E/Zbadaj na (24,8) przenosi do (5,23) jaskini, E/Zbadaj na (4,23) przenosi na (24,9) przedpola. Nie ma przypadkowej zmiany mapy przez zwykły krok. Wejście do kampanii nadal nieaktywne.
- Uogólniono istniejący planer szlaku: ten sam stan obu map, atomowe rozmieszczenie towarzyszy, blokada przy walce/niedostępnym miejscu, grafika obu map przygotowana przed startem. Oddzielny slot `kingdoms-side-cave-route-v1`, testowy kilof, nie zmienia poprzedniego samodzielnego zapisu jaskini ani wspólnego szlaku Las–Strażnica. Pozostałe granice pozostają zablokowane.

## Regresja 050006
- GitHub CI: 11/12 zarejestrowanych różnych workflow PASS (w tym AGES Wild Valley z jaskinią); City r2 runtime FAIL: `prologue-map-browser.mjs`, asercja "overview should not animate at rest".
- Skorygowano omijanie istniejącej polityki quietPrologueOverview przez symulację regionalnej fauny oraz zbędny dirty flag ruchu NPC. Symulacja nadal działa, komunikaty, obrona, jawne akcje, ruch i walka odświeżają widok; nie zmieniono asercji. Potwierdzenie w nowym CI wymagane.

## Odbiór
- 39/39 lokalne zestawy Node PASS. `cave-approach.mjs`: MFS 0 ERROR/0 WARNING; kompletne zasoby AGES, dostępność progu, blokada błędnego przejścia, atomowość przy zablokowanym celu, drużyna, trwałość fauny i zasobów po zapisie.
- Rozszerzenie browser testu AGES Wild: dojście do wejścia, E, zapis, reload w jaskini, powrót mobilnym Zbadaj, izolacja pilotów; lokalny Playwright/Chromium niedostępny.
- Release 050007: 100 modułów / 777 dokładnych URL offline; nowe CI do odbioru.

Następne: potwierdzenie CI, odbiór graficzny/MDS; adaptacja prototypu Katakumb Zapomnianych do AGES, następnie dalsze połączenia DEV bez aktywacji kampanii.
