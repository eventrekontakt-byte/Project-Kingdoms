# 0.4.9.4 — RPG Integration: interfejs i sterowanie
D029, piąta partia integracji, bez nowej fabuły i zmiany schematu zapisu (10).

- 040078: CI City r2 runtime — Node PASS, przeglądarkowy test party-mission-browser zatrzymał się na ponownym F8 po zamknięciu Poligonu. Usunięcie dialogu było odroczone do zdarzenia close, więc następny F8 mógł zobaczyć zamknięty węzeł i nie otworzyć nowego. W 040079 wspólne synchroniczne zamknięcie i usunięcie węzła dla przycisków, Escape i F8; jeden aktywny handler czynności. Dodano regresję zamknij/otwórz w tej samej kolejce zdarzeń.
- Główna mapa i minimapa: wspólne rozróżnienie tapnięcia od przesunięcia od punktu startowego, także małe szybkie ruchy; tylko jeden aktywny palec. Nieaktualne gesty po utracie capture/fokusu, zmianie mapy lub wymiaru minimapy nie wyznaczają tras.
- Joystick/D-pad: ignorowanie przycisku innego niż główny, jedno przechwycenie wskaźnika, zwolnienie capture po zmianie trybu, anulowaniu i ukryciu/utracie fokusu. Normalne zwolnienie nie zjada zaplanowanej pojedynczej akcji. Klawiatura i obrona resetowane po utracie fokusu/ukryciu.
- Resize: unikanie ustawiania identycznego rozmiaru bufora canvas, anulowanie gestu i wejścia przy rzeczywistej zmianie wymiarów. Panel drużyny ograniczony do wysokości viewportu gry, przewijany w miejscu. Test przeglądarkowy rozszerzony o 853×394 i 394×853.
- Release 040079: 91 modułów, w tym immutable controls oraz wspólny pointer-gesture. 716 aktywnych URL offline, wygenerowana i zweryfikowana lista.

Walidacja: 34/34 ukierunkowanych Node PASS, w tym input-integration, stan drużyny, kampania, zapis, portale i city-r2-runtime. Release check, offline-shell i test offline PASS; składnia aktywnych modułów oraz zmienionego testu browser PASS. Próba lokalnego uruchomienia Playwright z systemowym Chromium nie powiodła się — brak /usr/lib/chromium/chromium. Nie przypisujemy lokalnego wyniku testom przeglądarkowym, geometrii CSS ani Androidowi. CI 040078 w momencie odczytu: 9 PASS, 1 FAIL (powyżej), 1 oczekuje; CI 040079 oczekuje. Następne: potwierdzenie wszystkich CI, odbiór urządzeń, audyt wydajności i zamknięcie 0.4.9.

Odbiór 040079 (HEAD 1fd70f4): wszystkie 11/11 workflow GitHub Actions zakończone sukcesem, w tym City r2 runtime i regresja F8, RPG Integration, offline i oba renderery Brzeziny. Odbiór ręczny urządzeń nadal otwarty.
