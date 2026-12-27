# Party 2.0 — 0.4.7.3
27.12.2026 · release 040063 · M11

## Wdrożenie
- 6 z 10 ról M11 aktywnych. Logistyk poza walką dzieli się własnym jedzeniem i wodą z sąsiadem potrzebującym pomocy (≤35, bez własnych użytecznych zapasów). Najpierw autozaopatrzenie z własnych zasobów. Darczyńca zachowuje rezerwę potrzeb (>60); obaj muszą ufać drużynie (lojalność ≥20), mieć włączone autozapasy, być żywi na tej samej mapie i kondygnacji. Rozkazy Zostań/Wycofaj wykluczają darczyńcę; wymagana dostępna sąsiednia kratka. Rzeczywista porcja, bez przekazywania bukłaka i bez zasobów bohatera.
- Dowódca wspiera jednego potrzebującego członka (morale ≤55) w walce lokalnej i regionalnej. Zasięg 4, bez ścian i zamkniętych drzwi, koszt 6 energii, 12 ticków cooldownu; +8 morale maks. dwa razy dziennie na odbiorcę, niezależnie od liczby dowódców. Wymaga rozkazu Wspieraj/Broń, zaufania obu stron, morale dowódcy ≥40, zdolności działania. Nie usuwa paniki ani ciężkich obrażeń. Samodzielne role wsparcia nie wymuszają ataku przy rozkazie Wspieraj.
- Pomoc logistyczna +3 morale (maks. dwa razy dziennie); dzienniki relacji i liczniki obu zdarzeń utrwalane w dotychczasowym zapisie. Migracja relacji idempotentna (puste liczniki pozostają puste).
- Panel towarzyszy, 2 scenariusze na wspólnym Poligonie DEV. Kampania i główny wątek bez zmian.
- Naprawa wcześniejszych regresji CI: adapter wspólnego dialogu używa rzeczywistych funkcji zatrudnienia, kwalifikacji i szkolenia; test atutów obejmuje obecne dziewięć grup, a stan relacji jest stabilny przy powtórnej normalizacji.

## Odbiór
Node: party-support, party-bonds, party-roles, polish-002/003, city-npc-panel, brzezina-life, prologue-map, chapter-one, city-chapter, lab, offline-shell i generatory wydania. Testy automatyczne obejmują koszty, pauzę, przeszkody, zachowanie zasobów, progi zaufania, cooldown, limit dzienny i zapis.
Przeglądarka lokalnie niedostępna (wrapper Chromium bez binarnego programu); ręczne PC/Android i pełna symulacja offline pozostają otwarte. CI poprzedniego HEAD miało też niezależne błędy testów przeglądarkowych (blokowanie kliknięcia ekwipunku, panel obiektu Brzeziny, oczekiwana liczba wpisów mieszkańców). Wymagają reprodukcji oraz odbioru.

## Następny etap
0.4.7.4: dalsze role (zwiadowca, mag, specjalista, negocjator) i osobiste zadania/konsekwencje relacji. Trwałe odejścia/zdrada wymagają osobnego wdrożenia bez ryzyka blokady fabuły. Wartości balansu alpha.
