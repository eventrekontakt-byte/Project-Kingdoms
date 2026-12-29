# Alpha 0.5.0.9 — Zachodni szlak (DEV)

## Zakres
- Rozszerzenie istniejącego szlaku Las Zachodni ↔ Stara Strażnica o Katakumby Zapomnianych; zachowano mapy, ich rewizje, AGES v9 i dotychczasowe bramy.
- Dwie nowe bramy logiczne tworzą dwukierunkowe połączenie: południowe istniejące wyjście Strażnicy (40,47) → próg Katakumb (5,26), z powrotem z (4,26) na (40,46). Na powierzchni krok na południe lub E/Zbadaj; w podziemiu E/Zbadaj. Walidacja kompilowanych warstw, nawierzchni, wolnych miejsc i sąsiedztwa. Bez nowego renderera, nowych map i zmian kanonu.
- Wspólny zapis nadal kingdoms-side-route-v1, bez migracji i nadpisywania niezależnych pilotów. Zapis z 050005–050008 może być wznowiony na pierwszych dwóch mapach; stan Katakumb powstaje przy pierwszej wizycie. Gra blokuje bezpośredni skrót Las–Katakumby i przejście w walce / na zajęte pole. Preload trzech map i grafik przed rozpoczęciem szlaku.
- Naprawiono normalizację zapisu towarzyszy na zarejestrowanych mapach MFS pilotów pobocznych (w tym Las 128×112). Poprzednio limit 96 i domyślna mapa prologu odrzucały lub przenosiły aktorów. Zapis zachowuje poprawną pozycję, kondycję i rozkaz, a nieprawidłowe położenia odrzuca.
- Bez aktywacji kampanii; atlas wciąż planowany, odbiór MDS i wizualny pozostaje otwarty.

## Odbiór
- 050008: 12/12 różnych workflow CI PASS (push + pull_request).
- 43/43 lokalnych zestawów Node PASS, MFS dla 3 map 0 ERROR/0 WARNING. Test western-route.mjs: 3 mapy, 4 bramy, wszystkie progi osiągalne; starszy format zapisu, drużyna, blokada atomowa, skończony łup, zasoby i pokonani wrogowie przy powrocie i po wczytaniu. Browser AGES Wild zawiera nowy przypadek (fixture starego zapisu na przedpolu bramy, rzeczywiste kroki, reload Katakumb, powrót mobilnym Zbadaj i izolacja slotów). Lokalna przeglądarka niedostępna (brak wykonywalnego Chromium i modułu Node Playwright); nowe CI do odbioru.
- Release 050009: 101 synchronizowanych modułów, 796 dokładnych URL offline.
