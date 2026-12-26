# Alpha 0.4.4.4 — Item Expansion: ulepszanie, personalizacja i audyt M07

26.12.2026 · release 040049 · bez zmiany formatu zapisów.

## Ulepszanie
- W istniejącym warsztacie gracz wybiera zdjęty sprzęt z profilem naprawy. Wymagany stan minimum 90%, legalność oraz właściwe stanowisko.
- Jakość zwiększa się o jeden stopień: kiepska → zwykła → dobra → doskonała → mistrzowska. Wymagane poziomy profesji 0/20/45/75, 2/3/4/5 jednostek materiału, 20/30/40/50 minut i 4/6/8/10 energii. Opłata warsztatu rośnie z liczbą materiałów; własne stanowisko bez opłaty. Legendarna jakość i unikatowa rzadkość nie są tworzone tą operacją.
- Istniejące mnożniki jakości automatycznie oddziałują na broń, pancerz i cenę. UID, twórca, pochodzenie, legalność, stan oraz rzadkość pozostają bez zmian. Zapis 12 ostatnich modyfikacji (czas, stanowisko, stopień jakości lub nazwa/napis).
- Personalizacja: do 40 znaków własnej nazwy, do 64 znaków napisu (grawer/haft). 1 jednostka materiału, 10 minut, 2 energii, bazowa opłata. Można przywrócić nazwę bazową i usunąć napis. Brak bonusu statystyk; brak operacji bez zmiany. Kontrola długości i znaków sterujących, bez interpretacji HTML. Historia w szczegółach ekwipunku, napis w handlu, dokładny fingerprint oferty.
- Zasoby, pieniądze, czas i stan rozliczane atomowo po sprawdzeniu warunków; stary zapis bez nowych pól zachowuje działanie.

## Zawartość
91 definicji (77 przed 0.4.4), 91 unikalnych ikon, 30 receptur i 36 specjalizacji. Nowe lektury: Poradnik czeladnika (Wojmir), Notatki zielarki (Nadzieja), oba z własnymi ikonami i tekstami; dostępne również w zestawie DEV.

## Odbiór etapu
Testy Node: rzeczywiste warsztaty, limity poziomu/warunków, częściowy odzysk z masą, naprawa, ochrona ulepszonego hełmu, zapis i historia, handel/round-trip, 91 PNG, ekwipunek, rozwój, prolog, fabuła do Gogosa oraz 679 adresów aktywnego pakietu offline. Bez ręcznego odbioru przeglądarkowego. Koszty i poziomy to roboczy balans.

Etap 0.4.4 ma działające podstawy M07 w używanym zakresie. Nie oznacza kompletności całego docelowego M07: dalsze warstwy ubioru i grafiki CTL, transport, pełny zakres biżuterii, ulepszenia magiczne, usługi NPC oraz więcej przedmiotów/lektur pozostają w backlogu. Kolejny etap harmonogramu: 0.4.5 – Combat 2.0 (najpierw audyt istniejącej walki, AI, uzbrojenia i reakcji; brak rozszerzenia fabuły poza Gogosa).
