# Alpha 0.4.5.1 — Combat 2.0: wspólne zasady M08

26.12.2026 · release 040051 · bez zmiany formatu zapisów.

## Audyt
Implementacja bazowa ma już 13 typów uzbrojenia, realną amunicję i zużycie, efekty statusowe M08 (osiem rodzajów), siedem stylów AI, jednoczesne przygotowanie ataków, wybór celu, ucieczkę/poddanie, jeńców, rozkazy i strzelców drużyny. Nie tworzymy drugiego silnika ani nie powielamy mechanik. Docelowy M08 z GMS 1.0, sekcja 222–251, oraz roadmapa D029 wymagają dalszego ujednolicenia.

## Wdrożenie
- Klasy noszonego pancerza (bazowa suma ochrony, progi GMS z rozstrzygniętym nakładaniem): odzież 0–5, lekki 6–24, średni 25–49, ciężki 50–99, bardzo ciężki od 100. Ruch odpowiednio ×1/1/.95/.90/.80; regeneracja energii ×1/1/.90/.80/.70. Jakość i zużycie zmieniają ochronę, nie klasę. Obciążenie jest niezależne. Efekty sprzętu gracza, towarzyszy, ruchu przeciwników i odpoczynku energii; karta postaci pokazuje ochronę, klasę, kary i rzeczywistą prędkość. Wrodzony, skryptowy pancerz NPC (m.in. Jason) nadal oddzielny.
- Jeden mnożnik redukcji obrażeń z pancerza: 100/(100+P), również przy obrażeniach od regionalnych stworzeń.
- Jeden zegar akcji (250 ms) na każdej lokalnej mapie, bez podwójnego odliczenia podczas symulacji fauny. Łuk i kusza działają na mapach regionalnych, zużywają odpowiednią amunicję; zachowanie odzysku pocisków.
- Przed rozliczeniem akcji kontrola lokacji i piętra, także kontr, zagrożeń z kolejki i strzelców; usunięcie nieaktualnych intencji przed obsługą buforowanego wejścia. Przeciwnik z innej mapy nie może zwiększać lokalnego zasięgu walki. Ochrona widoku zagrożeń i komunikaty uwzględniają faktycznego wroga.
- Ściany i zamknięte drzwi blokują linie walki oraz strzałów. Strzał w przeszkodę może zużyć pocisk zgodnie z istniejącymi regułami; cios wręcz jest odrzucony. Nieobecny/uciekły aktor nie blokuje linii strzału.
- Regeneracja aktorów na innych mapach nie podlega lokalnej walce. Zachowano twardą blokadę interakcji z jeńcem/polowania aż do zakończenia starcia.
- Własne regresje w tests/combat-2.mjs włączone do istniejącej serii CI przez tests/prologue-map.mjs. Fizyczne aliasy fauny oraz rzucania zaklęć używają tej samej wersji w runtime.

## Zakres odbioru
Regresje ochrony, ekwipunku, zapisu, ruchu, polowań, amunicji, pasma akcji, lokalizacji, przeszkód, drzwi, towarzyszy, DEV i rozdziału I. 66 zsynchronizowanych aliasów i 714 adresów aktywnej powłoki offline. Brak ręcznego odbioru PC/Android. Wartości balansu robocze, progi klas uzgodnione z zakresami GMS. System regionalnych stworzeń nadal ma uproszczone, nieletalne uderzenia i nie zużywa pancerza od ich ataków; pełne ujednolicenie pozostaje następną partią, podobnie jak głębsza AI, dodatkowe rodzaje przeciwników, walki dwoma broniami i konne. Główna fabuła nie została rozszerzona poza Gogosa.
