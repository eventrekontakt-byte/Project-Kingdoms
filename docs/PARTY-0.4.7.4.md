# Party 2.0 — 0.4.7.4
27.12.2026 · release 040064 · M11

## Wdrożenie
- Zwiadowca: +2 pola do rzeczywistego promienia obserwacji bohatera na mapie zewnętrznej, wyłącznie poza walką. Wymaga żywego, zaufanego członka na tej samej mapie i kondygnacji w zasięgu 3, z dostępną linią, odpowiednimi potrzebami, energią, morale i rozkazem Wspieraj/Podążaj/Broń. Mgła nadal respektuje przeszkody, a odkryte pola zachowują pamięć. Bonus nie kumuluje się.
- Negocjator: +6 pkt proc. do perswazji/retoryki, +8 przy lojalności ≥80, w istniejących testach Kruka, Sęka i Wery w Brzezinie. Zasięg 2; brak wsparcia za ścianą, podczas walki, przy lojalności <40, morale <35, energii <10, ciężkich potrzebach ≤25, panice/ogłuszeniu/przewróceniu, rozkazie Zostań/Wycofaj. Brak bonusu zastraszania; wybór najlepszego dostępnego NPC bez kumulacji. Podgląd i rozstrzygnięcie korzystają z identycznej reguły, bez dodatkowych prób.
- 8 z 10 aktywnych ról, zapis i UI, dodatkowy scenariusz na Poligonie DEV. Nie rozszerzano fabuły.
- Ekwipunek: jawna wysokość wierszy siatki, aby puste komórki nie zasłaniały przycisków; zachowane kontrolki drag/drop i pięć/sześć kolumn. Dodano samodzielny test Playwright siatki na trzech rozmiarach okna, przed kampanią w CI; odbiór przeglądarkowy oczekuje.
- Poprawiono nieaktualną konfigurację testu wydobycia (zablokowano dalsze receptury kowala w teście izolowanego wytopu, sprawdzono rzeczywistą liczbę sztabek) oraz asercje testu NPC z aktualnego katalogu atutów i specjalizacji.

## Odbiór
Node: prologue-map, social-quests, mining, party-roles, party-bonds, party-support, party-recon, chapter-one, city-chapter, lab, audit-party, brzezina-life, city-npc-panel, offline-shell, world-atlas, polish-002/003; wydanie 76 modułów, 727 odnośników cache. Testy dowodzą rzeczywistej zmiany wyniku rozmowy i widoczności.
Poprzednie CI 040063: City NPC Node PASS, AGES 4 PASS; awarie przeglądarkowe (ekwipunek, panel obiektu Brzeziny, rozmowa w mieście, dialog offline i nieaktualna liczba atutów) oraz test mining. Test mining poprawiony i lokalnie PASS; siatka i asercje przeglądarkowe zmienione, lecz niezweryfikowane lokalnie z powodu braku Chromium. Pozostałe trzy awarie browser wymagają dalszej reprodukcji. Wartości balansu alpha.

## Następny etap
0.4.7.5: mag i specjalista (realne umiejętności, zasoby), osobiste zadania i bezpieczne konsekwencje relacji w kolejnych partiach. Nie usuwać automatycznie Jasona z głównego wątku. Ręczny odbiór PC/Android/offline nadal otwarty.
