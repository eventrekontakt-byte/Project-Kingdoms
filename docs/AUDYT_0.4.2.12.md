# Project Kingdoms · audyt Alpha 0.4.2.12

24 grudnia 2026 · źródło Alpha 0.4.2.11, commit edb72a2799d68da74f24edbdd8531d61bbe5db79 · lokalna gałąź audit/stabilizacja-04212

**Rekomendacja — pozostawić wersję w testach do czasu sprawdzenia interfejsu w przeglądarce i na Androidzie.** Bez zmian fabuły, geografii, cen bazowych ani schematu zapisu 10. Projekt obejmuje Skalisty Przesmyk, Brzezinę, stary młyn i Koronogród. Podstawą oceny są GDD 1.0, MDS 1.0, MFS 1.0, GMS 1.0, Lore Bible 0.3 oraz późniejsze decyzje w historii projektu, CHAPTER_I i CHAT_HANDOVER do POLISH-004. Zakres docelowy GMS nie oznacza, że wszystkie funkcje są już dostępne.

## Najważniejsze ustalenia

| Priorytet | Jak odtworzyć problem w wersji bazowej | Zmiana i weryfikacja |
|---|---|---|
| Wysoki | Zrekrutuj Marka i udaj się do Koronogrodu. Po zmianie mapy brakowało obsługi jego podróży i odtworzenia miejsca zapisu. | Członkowie drużyny podążają według rozkazu. Jason zostaje we wsi. Test obejmuje również powrót, pozostanie na miejscu i zapis pozycji powyżej współrzędnej 95. |
| Wysoki | Ustaw drugiego sojusznika bliżej orka niż bohatera. Kod wyboru celu, zbroi i oczekującego ataku wskazywał Jasona. | Atak odnosi się do ID uczestnika. Test symuluje drugiego sojusznika w prologu oraz odłączenie go w trakcie przygotowania ciosu. W kampanii Marek dołącza później. |
| Wysoki | Podejdź do Sambora, wybierz handel. Kupiec miał sklep, lecz kwalifikowali się tylko pracujący mieszkańcy. | Oddzielono gości od listy płac. Zakup bandaża, odrzucenie nieaktualnej oferty, zapis stanu sklepu i symulacja pięciu dni. Gość handluje, gdy jest obecny i dostępny obok bohatera. Nie nadano mu osobnego grafiku pracy. |
| Wysoki | Zajmij kolejne pole po rozpoczęciu automarszu. Gra od razu porzucała trasę. | Do trzech ponownych prób dla tej samej końcówki trasy. Test sterownika korzysta z podstawionej przeszkody i zegara. Gdy nie ma obejścia, marsz kończy się. |
| Średni | Otwórz skrzynię i porównaj dwa przyciski pobrania całości oraz dwie akcje zamknięcia. | Jeden przycisk pobrania całości, wyłączony po opróżnieniu. Zamknięcie kończy widok. Fizyczny stan pojemnika jest osobny. Odrzucenie zdarzeń ze starych przycisków i transferów podczas walki. |
| Średni | Zostaw Jasona z tyłu, wykonaj kilka celów i rozpocznij walkę. Po walce mogła pozostać wcześniejsza reakcja. | Priorytet nowszego celu, usuwanie zaległych kwestii przy wejściu w starcie, kontrola bliskości i członkostwa. Kolejka powiadomień ma limit, usuwa powtórki i resetuje się przy przejściu. Odbiór ekranowy pozostaje otwarty. |

## Pokrycie 18 obszarów

| Obszar | Dowód i granice weryfikacji |
|---|---|
| 1. Ruch | movement-combat, audit-runtime, audit-party. Skos, zamiana miejsc w korytarzu, czas kroku, wyczerpanie i ograniczenie prób. Brak pomiaru rzeczywistej płynności przy różnych FPS. |
| 2. Drużyna | Wspólny ruch, taktyka, cele, ekwipunek, rozkazy, wejścia i powroty. Sprawdzone 0, 1 i 2 osoby w różnych scenariuszach. Panel ma miejsce dla dwóch obecnie dostępnych postaci. Brak testu liczniejszej drużyny. |
| 3. NPC | Brzezina ma 19 mieszkańców z harmonogramem i 4 gości. Dwie dodatkowe postacie zależą od etapu zadań. Koronogród ma 24 stałe postacie tła i 10 imiennych. Sprawdzono harmonogram, pamięć, rejestrację, widoczność oraz zmianę map. |
| 4–5. Interakcje i łup | prologue-map, object-use, inventory. Ograniczenie do sąsiedztwa, własność, ilości, zapis, zwłoki i izolacja kampanii. Nowe zabezpieczenia wymagają prób szybkiego dotyku na urządzeniu. |
| 6. Ekwipunek | 76 definicji, zgodność kluczy, kategorii i slotów, dostępność wskazanych ikon. Testy obejmują stosy, zużycie, dwuręczność, transfer i zapis. Brak pełnego przeglądu wszystkich opisów i przedmiotów potencjalnie potrzebnych w przyszłości. |
| 7. Walka | prologue-map, polish-002, story-camp. Zasięg, linia strzału, zużycie amunicji, parowanie, kapitulacja, jeńcy, łupy, porażka i ochrona zapisu. Test symulacyjny dodatkowego członka w audit-party. |
| 8. Rozwój i magia | 99 progów awansu i 8 atutów. Pieczęć młyna ujawnia potencjał i kosztuje 8 MP. U Gogosa siedem etapów nauki, Iskra i Opatrzenie. Testy obejmują brak wiedzy, manę i przeszkody. |
| 9. Zadania | Katalog 19 zadań, w tym 7 pobocznych przed miastem i 6 w mieście. chapter-one, city-chapter, prologue-map obejmują zmiany kolejności, powroty, zużycie zasobów, pojedyncze nagrody i zapis. Nie wyczerpują wszystkich kombinacji decyzji. |
| 10–11. Fabuła i rozmowy | Karawana, niepamięć, Jason, ocaleni, Brzezina, młyn i skierowanie do Gogosa. Testowano 24 węzły otwarcia, 6 wariantów pochodzenia i 648 kombinacji stanów w teście dialogów wsi. Wymagana osobna redakcja wszystkich kwestii. |
| 12. Mapy | Walidacja czterech map i test 372 pól przejść. Zob. niżej. |
| 13. Atlas | world-atlas sprawdza 46 obszarów, 6 lokalizacji atlasu, 7 traktów, Nyrę, kadrowanie, granice zoomu i zmianę rozmiaru. Brak wizualnego porównania każdego konturu z grafiką wzorcową. |
| 14–15. Interfejs | Wspólne style nagłówków, przycisków, przewijania, fokusu, stanów wyłączonych i ograniczenia animacji. Obsługa warstw drużyny, łupu, dialogu i walki. Sprawdzono kod i wybrane zdarzenia na atrapach DOM. Układ i faktyczne działanie dotyku pozostają do weryfikacji. |
| 16. Komunikaty | audit-runtime sprawdza kolejność, deduplikację i usunięcie starych wiadomości. W walce kolejny komunikat zastępuje poprzedni. Szczegóły starcia pozostają w logu. |
| 17. Handel | brzezina-market, item-trade, quality-trade. 12 sklepów w testowanej wsi, 95 wypłat, 285 posiłków, 6 tras dostaw, zachowanie pieniędzy i własności, wycena jakości i trwałości. Brak pełnej oceny balansu wszystkich cen. |
| 18. Czas i zdarzenia | Zakres przyjęty z urwanej końcówki zlecenia. Pauza, zmiana doby, efekty, krwawienie, regeneracja, harmonogramy, nocne drzwi i podróż. Nie sprawdzono usypiania aplikacji przez Androida. |

## Mapy i przejścia

| Mapa | Sceny | Pola przejść wewnętrznych w audit-content | Ostrzeżenia MFS |
|---|---:|---:|---:|
| Skalisty Przesmyk | 1 | Osobny test prologue-map | 6 |
| Brzezina | 41 | 92 | 10 |
| Stary młyn | 2 | 2 | 1 |
| Koronogród | 128 | 278 | 1 |

MFS zgłosił 0 błędów i 18 ostrzeżeń. 15 dotyczy przekrojów dróg, 2 indywidualnych założeń lokacji, 1 początkowego zasiedlenia Brzeziny względem celu 50%. Szczegóły są w pliku walidacja.txt w pakiecie. Nie przesuwano dróg, budynków ani granic. Test przejść potwierdza istnienie celu, dostępne pole lądowania, połączenie powrotne do źródłowej sceny oraz 744 ustawienia towarzyszy bez ruchomego tłumu. Nie rozstrzyga, czy każda para drzwi jest fabularnie właściwa.

## Ustalenie nazwy artefaktów

24 grudnia autor potwierdził nazwę „Klejnoty Adanosa”. Jason i Gogos stosują ją w rozmowach. Dziennik aktualizuje nazwę we wcześniejszych wpisach przy wczytaniu gry. Zachowano nazwy zwykłych dekoracji i dotychczasowe warunki zadań.

## Stan testów i odbiór

105 skryptów Node.js zakończonych kodem 0, w tym audit-content, audit-party i audit-runtime. Wersja Node.js 24.24.0. Po końcowych poprawkach ponowiono zestawy zależne od zmienianych modułów. 56 modułów wydania 040032 i 645 adresów pakietu offline zgodnych z generatorami. To kontrola spójności plików. Tryb samolotowy wymaga jeszcze próby z działającym service workerem.

12 scenariuszy przeglądarkowych pozostaje bez wyniku. Lokalny program uruchamiający Chromium nie miał binarnego pliku przeglądarki. Zdalna przeglądarka nie uzyskała dostępu do serwera deweloperskiego. Przed wydaniem sprawdzić w szczególności poniższe przypadki.

1. Na ekranach 394 × 853, 853 × 394 i 1280 × 800 przejść od nowej gry przez bandaż Jasona do pierwszej walki. Sprawdzić powrót do właściwej kwestii i brak ruchu pod oknami.
2. Po ostatnim orku przeszukać ciało, dwa razy szybko nacisnąć pobranie, zamknąć okno, zapisać i ponownie wczytać. Porównać liczbę sztuk, przyznane XP i widoczność HUD.
3. Z Markiem i Jasonem wejść do zatłoczonej karczmy, zmienić rozkaz jednego, otworzyć oba plecaki i przejść przez drzwi. Powtórzyć przy zamknięciu nocnym oraz po wznowieniu z tła.
4. Odbyć podróż do Koronogrodu z Markiem, sprawdzić ikonę, dialogi i ekwipunek przy nieobecnym Jasonie. Wrócić do wsi i sprawdzić ustawienie drużyny.
5. Otwierać kolejno atlas, dziennik, handel, pauzę i zapis. Sprawdzić Escape, obrót telefonu, przejście offline i powrót z tła.

Wersja lokalna. Repozytorium zdalne i gra dostępna publicznie pozostają bez zmian.
