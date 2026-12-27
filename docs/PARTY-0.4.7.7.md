# Party 2.0 — 0.4.7.7
27.12.2026 · release 040067 · M11/M13

## Wdrożenie
- Lojalność 20–39: niezadowolenie i wskazówka w panelu. Lojalność <20 oraz morale <40: jawna odmowa Wspieraj/Broń bohatera; rozkazy Podążaj/Zostań/Wycofaj i dotychczasowe reakcje zdrowia/paniki zachowane. Odrzucony rozkaz nie zastępuje poprzedniego.
- Konflikt ma zapisany stan i 120 minut kampanii na poprawę relacji po pierwszym ostrzeżeniu. Czas nalicza się tylko poza walką, w aktywnej lokacji, nie podczas pauzy ani podróży strategicznej. Poprawa któregokolwiek progu kasuje odliczanie. Po przekroczeniu czasu bez odpowiedniego miejsca towarzysz nadal pozostaje w drużynie do bezpiecznego postoju.
- Rozmowa o zaufaniu: +6 lojalności i +12 morale, raz dziennie przy lojalności <40. Wymaga żywego aktywnego członka w bezpośrednim kontakcie poza walką, czystej linii, sytości/nawodnienia/wypoczynku ≥50. Nie kosztuje przedmiotów ani nie przyznaje XP. Wartości balansu alpha.
- Dobrowolne odejście: Marek w karczmie Brzeziny, Kuba/Marek w bezpiecznym Poligonie DEV, wyłącznie po ostrzeżeniu, pełnym okresie i w pobliżu bohatera. Członek zostaje wyłączony z ruchu, walki, kolizji i wsparcia; stan i wyposażenie zachowane w zapisie, nie ma duplikacji ani zwrotu przedmiotów. Otwarta osobista prośba wygasa bez dodatkowej kary. Jason jest chroniony przed odejściem niezależnie od konfliktu; nie zmieniono głównej fabuły.
- Pilotaż kampanii: odejście oznacza usunięcie z aktywnej symulacji, bez automatycznego powrotu do NPC w karczmie; możliwość ponownej rekrutacji w kampanii i zdrada pozostają do odrębnego zaprojektowania. W DEV dostępne są jawne narzędzia konfliktu, upływu ostrzeżenia i kontrolowanego powrotu Kuby bez resetowania ekwipunku.
- Naprawa testu prologue-map-browser: otwarcie ekwipunku przez I zamiast nieaktywnego ukrytego przycisku.

## Odbiór
Node PASS: prologue-map (wszystkie M11), party-autonomy, lab (rzeczywisty zapis po odejściu i kontrolowany powrót), party-missions, chapter-one, city-chapter, quest-system-2, quest-deadlines, audit-party, offline shell 728 URL i 77 modułów. Rozszerzony test browser DEV, nieuruchomiony lokalnie (brak Chromium).
CI 040066: 7/11 workflow PASS, w tym oba warianty Brzezina live NPC browser QA, 4 AGES, Brzezina r7 i map validation. Test browser osobistej misji DEV oraz kampanii PASS; City runtime zatrzymał się w prologue-map-browser na ukrytym przycisku ekwipunku. City NPC node PASS. Otwarte: City NPC dialog, offline dialog, panel obiektu Brzeziny DEV. Odbiór całej gry PC/Android/offline nadal otwarty.

## Następny etap
0.4.7.8: indywidualny rozwój towarzyszy, rzeczywiste uczestnictwo, przydział i zachowanie doświadczenia/umiejętności zgodnie z M11/M05, bez zmiany fabuły. Kolejne konsekwencje (ponowna rekrutacja/zdrada) wymagają bezpiecznego modelu.
