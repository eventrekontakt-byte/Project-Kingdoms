# World Expansion 0.5.0.6 — Jaskinia Źródeł (DEV)

## Karta i geometria MDS
- Stałe podziemie, atlas: spring-cave / underground_cave_001, 38×28 m, skala 1 kratka = 1 m. Położenie w Górach Koronnych i stan planowany bez zmian. Wejście testowe (4,23), niezależna scena; brak fizycznego połączenia z kampanią.
- Zachowano oryginalny prototyp w `maps/underground_cave_001/`. Kandydat w odrębnym katalogu `underground_cave_001_r1/`: pierwotne komory, korytarze, dwie sadzawki, głaz jako przeszkoda terenowa, 435 osiągalnych kratek.
- D030: istniejący renderer AGES v9 (profil górski, seed 19371), zarządzane ATL: skała dla ścian, rumosz górski dla podłogi; OTL: skrzynie i ognisko; NTL: zasoby. Bez roślinności naziemnej i dekoracji osady. Hydrologia z AGES. Stałe przygaszone światło i istniejąca mgła eksploracji (promień 7), bez pogody i światła dnia na mapie podziemnej.
- Zasoby: 3 kamienie i 3 mchy, 3 wyczerpywalne złoża żelaza (12/18/24 jednostki; łącznie 54), dotychczasowe górnictwo i zużycie kilofa. W nowym slocie DEV kilof dla testu. 2 wilki wspólnego systemu fauny; jedna skrytka z monetami, bandażami i racją; bez ponownego generowania zabitych wrogów/łupu przy wczytaniu. Wygasłe obozowisko przy wejściu.
- Wybór: menu → DEV → mapa AGES → Jaskinia Źródeł. Niezależny slot `kingdoms-side-spring-cave-v1`; brak zmian zapisów kampanii, pozostałych pilotów i wspólnego szlaku.
- Brak zatwierdzenia wizualnego MDS i aktywacji wejścia w kampanii. Nie rozbudowano fabuły poza Gogosa. Kolejny krok: odbiór graficzny, obszar wejścia w Górach Koronnych i połączenie w osobnym DEV.

## Odbiór techniczny
- Poprzednia 0.5.0.5: 11/11 zarejestrowanych różnych workflow CI PASS, w tym przeglądarkowy test połączonego szlaku.
- 34/34 lokalne zestawy Node PASS. Nowy test `side-cave.mjs`: MFS 0 ERROR/0 WARNING; dostępność, kompletne wiązania ATL/NTL/OTL i hydrologii, 6 węzłów, 3 złoża, wydobycie z zużyciem kilofa, dwie wilcze pozycje, stan łupu, zasobów, fauny i mgły po zapisie.
- Rozszerzenie browser testu AGES Wild: otwarcie jaskini, gotowy AGES, fauna, mgła, kilof, zapis, reload i izolacja poprzedniego szlaku. Lokalny Playwright/Chromium niedostępny, nowe CI oczekuje.
- Release 050006: 100 synchronizowanych modułów, 766 dokładnych URL offline.
