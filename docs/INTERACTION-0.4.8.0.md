# Interaction 2.0 — 0.4.8.0
27.12.2026 · release 040070 · D029, MFS §16, MDS §65–67

## Etap 1 — wspólna kontrola stanowiska
- Rozszerzenie istniejącego kodu: jeden resolver station-access dla siedzisk, wyposażenia (sen/skrzynie), stołów/baru, palenisk, rzemiosła i dodatkowych akcji (mycie, czytanie, modlitwa). Używa rzeczywistego obiektu i stanowiska MFS, identyfikatora, pola podejścia, pojemności, kolizji, drzwi i portali, stanu aktywności bohatera. Dane przekazane przez interfejs nie zastępują danych sceny.
- Statusy wolne, zajęte, zarezerwowane, niedostępne odczytywane z faktycznej pozycji, aktywnego celu rutyny i pozy meblowej NPC oraz pozycji żywych członków drużyny. Nie powstaje drugi zapis rezerwacji: źródło aktorów jest sesyjne, istniejące harmonogramy stanowią źródło prawdy. Zmiana celu, oczekiwanie/przerwanie i odejście zwalniają roszczenie; różne fizyczne miejsca ławki są niezależne, alternatywne podejście do tego samego miejsca nie dubluje go.
- Akcje nadal sprawdzają własność, zasoby, koszty, kwalifikacje i własne warunki. Preview nie przyznaje zasobów. Walidacja przed rozliczeniem. Odrzucone siadanie nie wywołuje sukcesu ani animacji. Panel siedzenia pokazuje zajęcie/rezerwację; NPC Brzeziny czeka zamiast zająć fizyczne miejsce, na którym siedzi bohater. Wstanie zwalnia miejsce.
- Zakres pilota: istniejące stanowiska Brzeziny i Poligonu DEV. Nie jest to jeszcze pełna globalna rezerwacja RRS dla wszystkich typów NPC (w tym rolnictwa, górnictwa, łowienia i miasta), rozpoznawanie pokoju po remoncie ani zarządzanie awariami i zasobami. Koronogród zachowuje działający własny system stanowisk do etapowej integracji. Brak zmian fabuły i map.

## Regresje
CI 040069: 7/10 PASS, w tym Offline readiness i City r2 runtime (poprzednie naprawy potwierdzone), Brzezina live NPC. Trzy niezaliczone workflow: Brzezina r7 oraz City NPC R1-R24 — adaptery VM nie miały nowych symboli (naprawiono, realne testy Node PASS); Brzezina DEV — test wycinki importował historyczny moduł z niezarejestrowanym WeakMap (zmieniono na aktywny release). W tym wydaniu także brzezina-meals i station-access objęte wspólną generacją immutable/cache.

## Odbiór
Node PASS: station-access (rezerwacja/zajęcie, zwolnienie, dwa miejsca, alias podejścia, nieudana interakcja bez zmiany, drzwi/portale/pauza, towarzysz), object-use (612 SVG klatek), brzezina-life, city-npc-panel, crafting, brzezina-r7 (0 błędów walidacji, 10 istniejących ostrzeżeń MDS), lab, prologue-map. Release 80 modułów, offline 733 URL. Test RRS podpięty do Brzezina r7 w CI. Browser nowej wersji oczekuje; lokalnego Chromium brak.

## Następny etap
0.4.8.1: dalsze realne stanowiska i wspólny cykl rezerwacji/przerwania (w szczególności istniejące miejskie zadania i stanowiska produkcji), weryfikacja CI; następnie animacje i aktualizacja RRS po zmianie wyposażenia.
