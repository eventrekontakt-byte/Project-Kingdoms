# 0.4.9.1 — RPG Integration: dialog, cele i nagrody
D029, druga partia integracji, bez nowej fabuły. Poprzedni 040075: 11/11 CI PASS, w tym RPG Integration (Node i browser).

- Gogos i zadania Koronogrodu: oparcie dostępności rozmów o rzeczywisty stan M13. Zadanie zawieszone nie pozwala oddać towaru ani kontynuować szkolenia; pełny dziennik nie pozwala rozpocząć nowego zlecenia. Brzezina: analogiczna ochrona przy nowych zadaniach dialogowych.
- Próbna transakcja rozmowy na kopiach: brak zapisu dialogu, brak many lub nieaktualny wybór nie zużywa many, nie uczy zaklęcia na zapas, nie zabiera przedmiotów, nie płaci nagrody i nie zwiększa liczników rozmów. Stan dopiero po powodzeniu. Nie zmieniono parametrów zaklęć ani cen.
- Szkolenie u Gogosa dawało 100 XP z rozmowy i dodatkowe 45 z M13; zachowano jawną, autorską nagrodę 100 XP (jednorazową). Nie korygujemy wcześniejszych zapisów ani nie odbieramy zdobytego XP. Szkolenie pozostaje opcjonalne, główna kampania kończy się przy pierwszym spotkaniu.
- Śledzenie zadań: po sukcesie, porzuceniu, zawieszeniu lub wczytaniu zamkniętego wpisu czyszczony jest wskaźnik śledzenia; następna główna misja przejmuje go tylko wtedy, gdy nadal aktywna.
- Wydanie 040076: chapter-city ma własną wersjonowaną kopię, importowaną przez grę i tablicę. 87 synchronizowanych modułów, 735 aktywnych adresów offline. SAVE_SCHEMA pozostaje 10.

Walidacja: 34/34 ukierunkowanych Node PASS, m.in. kompletna ścieżka prolog–Brzezina–młyn–Gogos na rzeczywistych danych map, zadania, dialogi i negocjator, walka, rozwój, towarzysze, tablica, rynek zleceń i zapis. Dodatkowe przypadki: pełna pamięć dialogowa, brak many, pełny rejestr zadań, zawieszenie, wznowienie, dokładnie 100 XP i brak powtórki nagrody. Release check, aktywny moduł story i offline-shell PASS. CI 040076 oraz ręczny odbiór urządzeń jeszcze do potwierdzenia.

Odbiór 040076: 10/11 CI PASS. Offline readiness FAIL na sprawdzeniu generowanej listy; naprawiono i zweryfikowano lokalnie w 040077.
