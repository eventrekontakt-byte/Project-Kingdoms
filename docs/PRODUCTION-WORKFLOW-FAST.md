# Szybszy proces produkcji Project Kingdoms

**Decyzja właściciela z 01.01.2027:** większe pakiety funkcjonalne, równoległa realizacja niezależnych zadań, wczesne testy celowane i zbiorcze wydania. Nie jest to redukcja wymagań D029/GDD/GMS/MDS/MFS ani obietnica określonej szybkości.

## Jeden pakiet, jeden koordynator

1. Zweryfikuj main, ostatni CI i aktywne blokery. Wybierz spójny zakres z backlogu i zapisz kryteria odbioru. P0 wyprzedza rozszerzenia.
2. Przy pracy z agentami: koordynator przypisuje jednoznacznego właściciela każdemu obszarowi/plikowi, interfejsy komunikacji i testy. Do trzech niezależnych wykonawców równolegle, jeśli narzędzia są dostępne i jest na to zgoda właściciela. Bez dwóch autorów jednego pliku i niezależnej produkcji tych samych aliasów. Jeżeli narzędzia nie pozwalają na delegację, zachowaj pakiety i pracuj sekwencyjnie.
3. Kod źródłowy jest edytowany na gałęzi pakietu, bez bumpu wersji ani przebudowy aliasów po każdym podzadaniu. W razie potrzeby stwórz checkpoint WIP na gałęzi, wyraźnie oznaczony jako **nie wydanie** (main/GitHub Pages pozostają testowalnym wydaniem).
4. Wykonawcy sprawdzają własny zakres (w tym krytyczne inwarianty i zgodność zapisów), koordynator integruje oraz uruchamia testy powiązane. Nie ma obowiązku ponawiania niezmienionych testów map po każdej drobnej poprawce; zmiana współdzielonego API lub danych rozszerza zakres regresji.
5. Przy zamknięciu pakietu: jedno przygotowanie niezmiennego wydania, pełne bramki CI przewidziane dla wydania i weryfikacja publikacji. Nie scalaj, jeżeli istotna kontrola nie przeszła. Ręczne PC/Android/PWA i testy wizualne pozostają osobne (raportuj otwarte).
6. Jeden zbiorczy raport/aktualizacja pamięci na pakiet; w razie przerwania zapisz krótki checkpoint WIP z plikami, rewizją, testami i blokadami. Nie wprowadzaj zmian zakresu/kanonu bez zgody.

## Lokalne testy celowane

Skrypt uruchamia istniejące testy w odrębnych procesach Node, maksymalnie cztery niezależne testy jednocześnie, bez wspólnego stanu procesu. Nie uruchamia testów przeglądarkowych i nie zastępuje CI.

```sh
node scripts/qa.mjs --list
node scripts/qa.mjs --suite dns --plan
node scripts/qa.mjs --suite dns --jobs 3
node scripts/qa.mjs --suite dns --test migration-settlement --jobs 3
node scripts/qa.mjs --jobs 3 migration-admission migration-agreement
node scripts/qa.mjs --suite rpg-ci --jobs 3 --timeout 360
```

Dostępne grupy: dns, npc, world, inventory, combat, quests, save, pwa (tylko testy Node) oraz rpg-ci (aktualna jawna lista testów Node w workflow RPG Integration). Możesz wskazać nowe/nieujęte w grupie testy jawnie jako `--test`, `--tests a,b` lub nazwy pozycyjne; powtórzenia są pomijane. `--plan` sprawdza istniejące pliki, nie uruchamia testów. Domyślny limit pojedynczego testu 180 sekund; `--timeout` służy do jawnego wydłużenia. Podsumowanie i kod wyjścia odróżniają PASS od rzeczywistych błędów; timeout to FAIL. Dla testów korzystających ze wspólnych plików lub procesów wybierz `--jobs 1`.

Zasada doboru: dns/npc dla DNS i gospodarki mieszkańców; world dla podróży i map; inventory/quests/combat/save odpowiednio dla dotkniętych domen. Wątpliwość → szerszy zestaw, nie pomijanie testów. PWA uruchamiaj po przygotowaniu artefaktów wydania. Po integracji zachowaj pełne CI (łącznie z przeglądarkowym); zielona wybrana grupa nie oznacza gotowości całej gry.

## Przygotowanie wydania dopiero po integracji

```sh
node scripts/prepare-release.mjs 0.5.1.8 --plan
node scripts/prepare-release.mjs 0.5.1.8 --apply
# Nowy moduł, który trzeba objąć generatorem, rejestruje koordynator jawnie:
# node scripts/prepare-release.mjs 0.5.1.8 --register engine/new-module.js --apply
```

Skrypt aktualizuje zgodnie aktywną etykietę i identyfikator (HTML, SW, generator, aktywny import AGES i ścieżki testu przeglądarkowego), uzupełnia manifest i wykonuje `release-engine.mjs`, `offline-shell.mjs` oraz oba `--check`. Kopiuje aktualnie opublikowane warianty AGES i CSS podróży pod nową ścieżkę. Aktualna rodzina numeracji to `0.x.y.z`, każdy komponent od 0 do 99. Nie nadpisuje istniejącej ścieżki wersjonowanej, nie usuwa starych wydań, nie wykonuje push/commit. Uruchom go tylko przy wyłącznej kontroli artefaktów przez koordynatora (po zakończeniu edycji źródeł przez agentów). W razie błędu próbuje wycofać wyłącznie swój nieopublikowany build i przywrócić pliki sterujące. Weryfikuj diff i log przed commitem.

Jeżeli trzeba zmienić specjalne warianty (AGES lub CSS podróży) albo dodać nową rodzinę aliasów, koordynator uzgadnia źródło i regułę budowania; nie edytuje starej ścieżki opublikowanego wydania. Nie ograniczamy kompletności wymaganych modułów offline wyłącznie po to, aby uzyskać mniejszy diff. Oszczędność to **jedna pełna generacja na pakiet**, a nie pominięcie bramki lub zmiana pod dotychczasowym URL-em. Dalsza optymalizacja deduplikacji zależności jest osobnym zadaniem technicznym z testami PWA.

## Priorytety do 1.0

Realizuj grywalne, stabilne i rozszerzalne mechaniki, równolegle w niezależnych obszarach. Nie rozbudowuj bez końca małego pilota, jeśli jego ukończone bazowe wymagania pozwalają przejść do następnego etapu. Nie przesuwaj jednak P0, wymaganych bramek i mechanik 1.0 dla pozornej szybkości. 0.9.X to zamrożenie funkcji: QA, korekty, balans i optymalizacja. 2.0: pełna zawartość świata według planu; 3.0: rozszerzenia.
