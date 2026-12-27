# Party 2.0 — 0.4.7.6
27.12.2026 · release 040066 · M11/M13

## Wdrożenie
- Pierwsze indywidualne prośby: Marek — „Zapasy na dalszą drogę” (2 chleby i ser), Kuba DEV — „Zapas na naprawy” (deska). Autorstwo nowych krótkich zadań, bez rozszerzenia głównej fabuły ani zmiany wątku Jasona.
- W panelu wybranego członka drużyny: treść, dostępność, przyjęcie, przekazanie, zamknięty status. Akceptacja wymaga lojalności ≥40, żywego aktywnego członka w zasięgu 2 poza walką, z dostępem przez teren. Przekazanie wymaga nadal kontaktu i rzeczywistych legalnych, zdatnych przedmiotów. Zmiana lojalności po przyjęciu nie blokuje pomocy.
- Korzysta z M13 (kategoria osobiste, cele, śledzenie, zapis, standardowe XP 45/35 tylko raz) oraz M07 — fizyczny transfer z ekwipunku gracza do towarzysza. Brak duplikacji przy ponownych kliknięciach, brak częściowej dostawy w przypadku błędu. Nie odbiera się z góry przedmiotów; stan gotowości jest czystym podglądem.
- Wykonanie: +8 lojalności, +10 morale; porzucenie po przyjęciu w dzienniku z potwierdzeniem: −5/−6, jeżeli towarzysz żyje. Wartości ograniczone do 0–100; brak ponownego przyjęcia lub nagrody, wpis w historii relacji. Brak wymuszonej utraty członka i brak blokady głównych zadań. Nieprzyjętą prośbę można zignorować. Nieobecny towarzysz nie może odebrać przedmiotów; zadanie można porzucić.
- Znacznik śledzonej prośby jest związany z aktualną pozycją widocznego towarzysza, nie stałym punktem. F8 na Poligonie DEV: „Kuba • prośba osobista” przenosi do stanowiska testowego i zapewnia deskę — nie resetuje stanu ukończenia.
- Regresje: harmonogram NPC Brzeziny ignoruje portal do sceny spoza własnego pakietu, zamiast dereferencji undefined; regresja testowana pełnym dniem. Panel rozkazów zamyka się po wydaniu rozkazu (poprzedni CI kampanii zatrzymał się na ponownym otwieraniu). Usunięto nieaktualny opis niedostępności maga/specjalisty.

## Odbiór
Node PASS: prologue-map z wszystkimi M11, party-missions, lab (rzeczywisty zapis przed i po), chapter-one, city-chapter, quest-system-2, quest-deadlines, brzezina-day w dwóch interwałach; 77 modułów i 728 odnośników cache. Nowy test rzeczywistej ścieżki UI Poligonu w CI, brak lokalnego Chromium.
CI 040065: 6/11 workflow PASS (cztery AGES, Brzezina r7 i walidacja mapy); City NPC node PASS. Przeglądarkowe timeouty: Brzezina obiekty i warsztat, miasto dialog, offline dialog, kampania rozkazy. Naprawiono stack NPC z portalu oraz rozkazy; ponowny odbiór wymaga CI. Pełny odbiór PC/Android/offline nadal otwarty.

## Następny etap
0.4.7.7 — bezpieczne konsekwencje relacji, ostrzeżenia, odmowa i dobrowolne odejście bez blokowania kampanii; później rozwój towarzyszy. Główna fabuła kończy się u Gogosa.
