# 0.4.9.3 — RPG Integration: świat i przejścia
D029, czwarta partia integracji, bez nowej fabuły i zmiany schematu zapisu (10).

- Poprawiono odczyt pola obiektu, drzwi i portalu MFS: współrzędne poza granicami, ułamki i niewłaściwe piętro nie wskazują już przypadkowo innego pola tablicy.
- Wspólny resolver wejścia dla ruchu przez portal i interakcji E sprawdza poprawną lokację, wolne pole, drzwi i aktorów na właściwym piętrze. W Brzezinie, młynie i Koronogrodzie miejsca przybycia drużyny są planowane na kopiach i zatwierdzane razem z pozycją bohatera; brak miejsca odrzuca przejście. Towarzysze na rozkazie „czekaj”, pokonani, uciekający lub nieobecni nie są przenoszeni. Reguła dotychczasowych rodzin map zachowana; nie rozszerzano transportu drużyny na historyczne mapy.
- Udane przejście zamyka okno interakcji, przerywa gest i zadanie stanowiska, odświeża eksplorację oraz cele. Podróż do miasta wymaga obecnego aktywnego Jasona; przy podróży do młyna i miasta pomijani są nieobecni towarzysze. Przy automatycznym śledzeniu celu po podróży wymagany aktywny status.
- Uciekający ocaleni nie przemieszczają się dalej do karczmy; zamknięte drzwi sprawdzane również na samym progu.
- Release 040078: 89 modułów, w tym po raz pierwszy immutable world i campaign-polish. 715 dokładnych adresów aktywnej listy offline, generacja i kontrola PASS.

Walidacja: 31/31 skryptów Node PASS, w tym world-integration, zapis, kampania, 370 rzeczywistych punktów docelowych portali Brzeziny i Koronogrodu, szerokie portale, budynki własne, city-r2-runtime i audyty. Nowy test sprawdza blokadę niepoprawnego/zajętego pola, piętra, wspólne planowanie, rozkaz czekania i zapis. CI 040077: 11/11 workflow PASS, w tym offline, RPG Integration i oba renderery przeglądarkowe. CI 040078 oczekuje; ręczny odbiór Android/PC nadal otwarty. Następne: audyt interfejsu/sterowania, odporność na zmianę rozmiaru, optymalizacja i urządzenia.

Odbiór 040078: 9/11 workflow PASS, 1 FAIL (City r2 runtime, timeout na ponownym F8 w party-mission-browser), 1 w trakcie przy odczycie. Poprawka cyklu dialogu w 040079; ponowna walidacja CI wymagana.
