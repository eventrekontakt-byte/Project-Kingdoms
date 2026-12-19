# DNS-CITY R20 · Powrót do domu

Alpha 0.3.211 · Miasto 1, rewizja 2

## Co robi mieszkaniec

Wieczorem NPC idzie ulicą do publicznego pola przy swoim domu. Sprawdza stan drzwi i wolne miejsce po drugiej stronie. Przy zamkniętych drzwiach lub zajętym wejściu czeka. Rozliczenie zapasów następuje dopiero po uzyskaniu dostępu do domu.

Wejście przenosi postać na pole wejściowe parteru. Mieszkaniec szuka najkrótszej dostępnej trasy do punktu obsługi swojego łóżka. Porusza się w czterech kierunkach, omija ściany, blokujące meble, gracza i innych mieszkańców. Przejście na kolejne piętro wymaga dojścia do schodów. Po zajęciu kolejnego pola przez inną osobę NPC sprawdza trasę ponownie. Przy całkowitej blokadzie ponawia próbę po 880 ms lub później, zależnie od częstotliwości aktualizacji gry.

Dopiero po dojściu do łóżka zaczyna się 480 minut snu. Gra wykorzystuje animację sleep przy punkcie obsługi łóżka. Rano mieszkaniec wraca do wejścia na parterze i sprawdza drzwi, zagrożenie przy domu oraz dostępność pola na ulicy. Licznik nocy wzrasta po wyjściu. Rodzina korzysta ze wspólnych drzwi, każda postać ma własne przypisanie do łóżka.

## Co widzi gracz

W domu widać mieszkańców przebywających na bieżącym piętrze. Panel rozróżnia drogę do łóżka, sen i wychodzenie. W tym czasie rozmowy i przekazywanie zapasów są zablokowane. Wchodzenie przez zajęte przejście jest sprawdzane przy ruchu oraz przy użyciu interakcji. Po wejściu gracza do budynku symulacja ulic działa w trybie odległym.

## Zapis i zgodność

W pamięci map, x i y wskazują faktyczne położenie NPC. W zapisie x i y pozostają współrzędnymi progu ulicznego, a room opisuje piętro, pole i etap dojścia. Wczytanie starszego zapisu śpiącego mieszkańca umieszcza go przy przypisanym łóżku, jeśli pole jest wolne. Trasa jest obliczana ponownie po wczytaniu. Jednoczesny brak miejsca przy łóżku, wejściu i sąsiednich polach przy naprawie wadliwego zapisu pozostawia awaryjny tryb snu poza sceną.

## Testy

- `node tests/city-npc-r20.mjs` sprawdza trasy w obu kierunkach dla 260 stanowisk w 37 domach, w tym 136 stanowisk powyżej parteru. To liczba przetestowanych stanowisk w danych mapy. Populacja pozostaje równa 24.
- `node tests/city-npc-r11.mjs` sprawdza regenerację dopiero po dojściu do łóżka, nocny zapis, zablokowane wyjście i zapasy.
- `node tests/city-npc-panel.mjs` sprawdza stany panelu na modelu DOM.
- `node tests/city-npc-audit.mjs --quarter` symuluje 90 dni przy wolnej i zajętej studni.

Do sprawdzenia wizualnego w przeglądarce pozostają pozycja animacji przy łóżku, zasłanianie przez meble oraz obsługa dotyku. Obecny zakres obejmuje nocny powrót domowników. Dzienne prace domowe i odwiedziny pozostają poza tym etapem.
