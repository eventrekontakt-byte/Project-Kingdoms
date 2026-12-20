# Brzezina — posiadłości R1 (Alpha 0.3.221)

## Uruchomienie

Otwórz Brzezinę r7 w środowisku DEV. Na ulicy wybierz „Posiadłość” w HUD zadań lub w panelu narzędzi DEV. Działkę p012 w pobliżu startu można odebrać bezpłatnie z jednorazową pulą budowlaną (5 drewna, 6 desek). Pozostałe działki kosztują zaokrągloną w górę połowę liczby pól w monetach. Pula startowa jest używana wyłącznie na tej działce i nie trafia do ekwipunku.

- Wybierz działkę. „Idź do wjazdu” wyznacza trasę poprzez istniejący system ruchu.
- Wybierz projekt i ustaw go na siatce. W oznacza wjazd, romb oznacza drzwi. Można obrócić projekt lub wybrać inne pole początkowe.
- Zatwierdzaj kolejne etapy. Każdy zużywa określone materiały oraz przesuwa zegar gry. Materiały kupisz m.in. w tartaku.
- Zmień pokrycie dachu lub nazwę posiadłości. Po wykończeniu wybierz łóżko lub skrzynię i umieść je na planie wnętrza w skali 2×.
- Podejdź do własnej działki lub jej wjazdu, aby odłożyć lub zabrać materiały i odpocząć na łóżku.
- Rozbiórka wymaga potwierdzenia, opróżnienia magazynu oraz 30 minut gry. Nie odzyskasz zużytych materiałów, działka pozostaje twoja.

## Projekty

| Budynek | Wymiary zewnętrzne | Drewno | Deski | Czas budowy | Pojemność |
|---|---|---:|---:|---:|---:|
| Chata | 4 × 3 | 5 | 4 | 195 min | 8 |
| Spichlerz | 3 × 3 | 3 | 3 | 135 min | 32 |
| Dwór | 6 × 5 | 12 | 11 | 360 min | 20 |

Łóżko kosztuje 2 deski, skrzynia 1 deskę i zwiększa pojemność o 16 jednostek. Każdy nowy mebel wymaga 15 minut. Przeniesienie mebla i zmiana koloru są bezpłatne.

## Zasady techniczne

Moduł engine/estate.js korzysta z istniejących scen, granic parcel, kolizji, ekwipunku i zegara. ui/estate.js obsługuje siatkę, polecenia i rendering. Konstrukcje od etapu fundamentów zajmują rzeczywiste pola mapy. Wymagany jest wolny dostęp do wjazdu, a postać gracza lub NPC na planowanym obrysie powstrzymuje budowę. Nie można kupić zabudowanej parceli ani parceli publicznej. Stan jest zapisywany w buildingEdits.estatesV1 w dotychczasowym zapisie DEV. Ponowne załadowanie odtwarza kolizje; rozbiórka przywraca podłoże. Edytor zawiesza automatyczny ruch i upływ czasu, a działania budowlane przesuwają zegar zgodnie z kosztami.

Dane lokalne zostały ograniczone do Brzeziny. Reguły i panel są oddzielone od jej kodu NPC, jednak część ustawień (dotacja, kolorystyka, ceny) jest na razie przypisana do Brzeziny.

## Zakres tej wersji

Jedna budowla na działkę, trzy rodzaje budynków, dwa meble, magazyn materiałów. Wyposażenie edytuje się na rzucie, bez osobnej mapy wnętrza dostępnej podczas spaceru. Budowa i edycja projektu są zarządzane z panelu. Odpoczynek i magazyn wymagają dojścia do parceli. Brak podłączenia właściciela do kampanii fabularnej, ogrodzeń, rozbudowy istniejących fundamentów, pracowników, podatków i pełnej gospodarki posiadłości. Ceny, dotacja i czasy są wartościami testowymi.

## Weryfikacja

node tests/brzezina-estate.mjs — rzeczywista mapa, 20 parceli, zakup, kolizje, drogi, zasoby, etapy, zapis, odbiór i rozbiórka, obsługa przycisków na modelu DOM oraz wywołania rysowania. Testy regresji Brzeziny i Miasta 1. Pełny test graficzny w przeglądarce wymaga działającego środowiska Chromium.
