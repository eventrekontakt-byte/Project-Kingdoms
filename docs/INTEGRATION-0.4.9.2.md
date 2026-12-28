# 0.4.9.2 — RPG Integration: wyposażenie i drużyna
D029, trzecia partia integracji, bez nowej fabuły i zmiany schematu zapisu (10).

- Jeden resolver wyposażenia dla walki, obrony, ochrony, rysowania CTL i normalizacji zapisu: poprawny slot, istniejący UID, jedna sztuka, dodatnia skończona trwałość. Broń dwuręczna wymaga obu dłoni; uszkodzone i niepełne wyposażenie nie uczestniczy w walce ani nie jest rysowane.
- Transfer przedmiotów: tylko żywy, obecny członek drużyny, w tej samej lokacji i na tym samym piętrze, w zasięgu 2 pól, poza walką i mapą świata. W zarejestrowanych scenach MFS sprawdzana jest fizyczna droga widoczności (ściany i zamknięte drzwi); poza MFS pozostaje dotychczasowe sprawdzanie odległości. Nieobecny/uciekający towarzysz nie otrzymuje rozkazu ani nie uczestniczy w lokalnej drużynie.
- Dwa testy walki poprawiono w konfiguracji łuku (obie dłonie), bez zmiany mechaniki. Nowy test integracyjny sprawdza skutki w walce, wyglądzie, zapisie, otwieraniu drzwi i zachowaniu liczby przenoszonych przedmiotów.
- CI 040076: 10/11 workflow PASS; Offline readiness odrzucony na porównaniu listy zasobów, nie na teście przeglądarkowym. Release 040077 generuje listę automatycznie: 714 dokładnych aktywnych URL, 87 zsynchronizowanych modułów. Usunięto nieaktywne odwołania.

Walidacja: 33 dotychczasowe testy Node + equipment-integration = 34/34 PASS, release-engine i offline-shell PASS. Test dołączony do CI RPG Integration. Wyniki CI 040077 i ręczny odbiór urządzeń jeszcze do potwierdzenia. Następna partia: spójność stanów świata, przejść, zadań i interakcji; następnie urządzenia i wydajność. Fabuła kończy się u Gogosa.

Odbiór 040077: GitHub Actions 11/11 workflow PASS, w tym RPG Integration, offline i przeglądarkowa kontrola rendererów.
