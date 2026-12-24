# Alpha 0.4.2.18 — finał dostępnej fabuły
24.12.2026 · baza 0.4.2.17 · schema zapisu 10 · release 040038.

## Kampania
- Punkt końcowy: pierwsza właściwa rozmowa z Gogosem w Koronogrodzie (przedstawienie się jako wysłannik Jasona). Zaliczenie celu i automatyczny zapis; brak kolejnego zadania głównego. Można nadal eksplorować miasto, wykonywać zadania poboczne i wrócić do Brzeziny.
- Wcześniejsze etapy: Skalisty Przesmyk, pomoc ocalałym, Brzezina, stary młyn, odkrycie magii, skierowanie przez Jasona do Koronogrodu. Po młynie Jason nie odsyła ponownie do młyna podczas skierowania do miasta.
- Gogos zachowuje opcjonalne nauczanie Iskry i Opatrzenia. Zadanie treningowe odkrywane dopiero po dobrowolnym rozpoczęciu nauki, nie jako kontynuacja główna.
- Znacznik celu uwzględnia rzeczywiste portale i wnętrza. Zadaniowa rozmowa z Gogosem jest możliwa również w trakcie jego pracy, ale nie we śnie. Powrót zachodnią bramą możliwy bez rozmowy z Oskarem.
- Zgodność obecnych zapisów: dotychczasowe wybory, ukończone lekcje i magia pozostają zachowane; brak zmiany schematu.

## Podgląd i prolog
- Imię nie unieważnia grafiki. Poprzedni portret pozostaje widoczny aż do zdekodowania kolejnego; wyniki nieaktualnych żądań są odrzucane. Bufor ostatnich 32 wyglądów.
- Preload ilustracji z dekodowaniem do pamięci; zmiana obrazu dopiero po przygotowaniu kolejnego, animacja przenikania 500 ms. W trybie ograniczonej animacji przejście natychmiastowe bez migotania. Jeśli art nie wczyta się, zostaje ostatni poprawny obraz.

## Weryfikacja
- Node: chapter-one (w tym pełna ścieżka testowa od prologu poprzez młyn i rzeczywisty zarejestrowany Koronogród, Gogos, zapis i powrót), city-chapter, city-r2-runtime, city-npc-audit, polish-005, hero, prologue, quest-feedback, audit-runtime, narrative-transitions, offline-shell — PASS.
- Release: 57 zsynchronizowanych aliasów, 655 URL aktywnej powłoki.
- Brak sprawnej binarki Chromium w środowisku testowym; nie wykonano manualnej rozgrywki, testu wizualnego na realnej przeglądarce ani Androidzie. Test przejść wykorzystuje kontrolowane obiekty DOM oraz opóźnione dekodowanie; test kampanii wykorzystuje rzeczywiste mapy i funkcje silnika, lecz nie klikanie w interfejs.
- Nie zmieniano repozytorium GitHub, którego dostępna gałąź była starsza od paczki bazowej.
