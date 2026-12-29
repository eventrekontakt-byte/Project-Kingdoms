# World Expansion 0.5.0.5 — szlak Las Zachodni ↔ Stara Strażnica

## Zakres
- DEV → mapa AGES → **Las Zachodni ↔ Stara Strażnica — połączony DEV**.
- Las: wschodni brzeg (127,63) → Strażnica (1,25); Strażnica: zachodni brzeg (0,25) → Las (126,63). Wyjście przez ruch w kierunku bramy albo E/Zbadaj na bramie. Pozostałe granice pozostają zablokowane.
- D030: geometria i bramy z istniejącego MFS, oba istniejące profile AGES, stałe seedy i plany zasobów. Oba zestawy grafiki przygotowane przed startem; przejście wybiera przygotowany zestaw, bez zastępczego generatora i bez resetu świata.
- Wspólny stan: ekwipunek, czas, rozwój, zadania, eksploracja, obiekty, łupy i populacja; odrębny klucz `kingdoms-side-route-v1`. Niezależne piloty i kampanie pozostają oddzielne. Inne teleporty DEV zablokowane w tym trybie.
- Użyto wspólnego planera rozmieszczenia drużyny. Brak miejsca, walka, śmierć lub zablokowane przejście odrzucają przejście; stojący na rozkaz i nieobecni nie są przenoszeni. Brak kosztu specjalnego dla bramki pomiędzy sąsiednimi mapami DEV.
- Nadal DEV: brak aktywacji trasy w atlasie kampanii i brak nowych wydarzeń fabularnych.

## Odbiór
- Poprzedni release 050004: 12/12 różnych workflow CI PASS (również AGES Wild).
- 32/32 zestawy Node PASS. Test jednostkowy/integracyjny `tests/side-route.mjs`: bramy, błędne kierunki, blokada przybycia, atomowość, drużyna, martwe zwierzęta i bandyci, zebrany zasób, roundtrip zapisu.
- Rozszerzenie browser testu AGES Wild: dojście do bramy, przejście, zapis, reload na drugiej mapie, powrót mobilnym Zbadaj, izolacja pilotów; lokalnie brak działającego Playwright/Chromium, CI do odbioru.
- Pakiet 050005: 96 zsynchronizowanych modułów, 751 dokładnych URL offline.

## Następne
Odbiór browser CI i grafiki; kolejna rzeczywista mapa boczna zgodna z MDS i AGES (jaskinia/ruiny), następnie kolejne bezpieczne połączenia i dopiero osobny odbiór aktywacji w kampanii.
