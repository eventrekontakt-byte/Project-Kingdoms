# 0.4.9.5 — RPG Integration: wydajność i odbiór
D029, końcowa planowana partia implementacji 0.4.9, bez nowej fabuły i zmiany schematu zapisu (10).

- GMS M15/M24/M28 i MFS §21: zachowano zasięg, przeszkody, trzy stany wiedzy, krawędzie mgły i odczyt NPC. Zamiast ponownie dekodować i kodować całą mapę w każdym kroku, explorer kopiuje poprzedni stan odkrycia, modyfikuje tylko nowe bity i przekazuje granice obserwacji. W miastach zachowano pełną wcześniejszą wiedzę o terenie. Poprzedni wynik pozostaje niemutowany; zamiana zapisu, kampanii, sceny lub pominięcie obserwacji wymusza pełne odtworzenie w rendererze. Zapis uwzględnia istniejące identyfikatory MFS zawierające kropki; dotychczasowe limity 1024 i 64 rekordów niezmienione.
- Maska świata (Canvas) i minimapa używają trwałego bufora. Aktualizacja kolejnej obserwacji ograniczona do sumy poprzedniego i nowego prostokąta, w masce głównej z zapasem potrzebnym do featheringu. Zliczanie widocznych/odkrytych pól zachowane. Geometria, kolory oraz piksele porównane z pełnym renderowaniem, także przy pominiętej klatce.
- Posiadłość: numer rewizji geometrii istnieje wyłącznie w runtime. Po przebudowie, usunięciu lub odtworzeniu wnętrza czy zewnętrznego portalu odświeża się raster minimapy i lista miejsc, także przy aktywnym ograniczeniu częstotliwości. Nieaktualny znacznik miejsca usuwany, pozostałe rekordy zachowują stan. Eksploracja respektuje zmiany geometrii.
- Release 040080: 92 synchronizowane moduły, w tym immutable fog-of-war, 716 aktywnych URL offline. Generator i kontrola PASS.

## Pomiar porównawczy (Node v24.24.0, syntetyczny Canvas bez GPU)
Ten sam scenariusz 80 obserwacji, promień 12 pól, identyczny układ przeszkód i warunków; 040079 kontra 040080. Nie jest to pomiar FPS ani wydajności fizycznego urządzenia.

| Siatka | 040079 piksele putImageData | 040080 piksele | Czas 040079 → 040080 |
|---|---:|---:|---:|
| 256×256, miasto | 83 886 080 | 2 005 504 | 851 → 90 ms |
| 512×512, teren | 20 971 520 | 321 952 | 881 → 50 ms |

Liczba aktualizowanych pikseli maski spadła odpowiednio o 97,6% i 98,5%. Są to pojedyncze pomiary CPU/logiki z atrapą kontekstu Canvas, nie gwarancja płynności gry. Test performance-integration niezależnie porównuje wynik piksel po pikselu z pełnym przeliczeniem; obejmuje też zapis wnętrz, rewizje, ponowne użycie bufora i pominiętą klatkę.

## Odbiór
138/138 skryptów Node nieprzeglądarkowych PASS, 14 skryptów browser nie uruchamiano lokalnie; dodatkowo release check, offline-shell i aktywna składnia PASS. W tym pełna ścieżka do Gogosa, MFS/MTL, zadania, walka, przedmioty, drużyna, remonty, portal i zapis. CI 040079 11/11 workflow PASS, w tym wcześniejszy F8 i przeglądarkowy test małych ekranów, offline oraz kampania. CI 040080 oczekuje. Ręczny odbiór Android/PC/PWA oraz pomiary FPS/pamięci urządzenia pozostają otwarte. Zakres implementacyjny RPG Integration gotowy do końcowego automatycznego odbioru, bez deklaracji pełnego odbioru urządzeń. Następna faza po potwierdzeniu CI: 0.5.0 World Expansion, zgodnie z D029, bez rozszerzania głównego wątku.
