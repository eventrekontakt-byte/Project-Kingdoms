# Alpha 0.3.208 · Miasto 1 · Obietnice i opinia o graczu

## Jak zagrać

Przywitaj się z mieszkańcem i wybierz „Co o mnie myślisz?”. Gdy ma najwyżej dwie porcje wody lub jedzenia w torbie, może pojawić się osobny przycisk obietnicy. Wybierany jest mniejszy zapas, przy remisie woda. Kliknięcie składa obietnicę. Termin w dzienniku i czas pozostały w panelu odnoszą się do zegara kampanii.

Dostarcz właściwy produkt przez „Daj na później” lub skutecznie nakarm albo napój postać. W obu przypadkach gra pobiera prawdziwą porcję z wyposażenia. Termin 120 minut jest włącznie z ostatnią minutą. Pełna torba przy sprawdzaniu przed upływem terminu anuluje zobowiązanie bez kary. Po rozliczeniu obietnicy ponowna deklaracja u tej osoby jest możliwa po dobie.

## Zasady przyjęte w R17

* Liczy się najnowsze osobiste doświadczenie dla każdego z dwóch rodzajów zaopatrzenia. Skuteczna pomoc przy potrzebie na poziomie do 50 daje +2, dotrzymanie obietnicy +4, niedotrzymanie −6. Dostawa do doby po terminie zastępuje −6 wynikiem −1. Zwykła pomoc nie generuje kolejnego wpisu tego samego rodzaju częściej niż raz na dobę.
* Po siedmiu dobach wpływ własnego doświadczenia maleje o połowę, po trzydziestu wygasa. Pozostaje osobna historia wizyt i przekazanych porcji z R8. Mieszkaniec przechowuje do 12 własnych zdarzeń i po jednej wiadomości od każdego informatora.
* Po ukończeniu rozmowy na ulicy lub przy powrocie do domu, gdy krewny jest już wewnątrz, postacie wymieniają się najnowszym własnym doświadczeniem z ostatniego tygodnia. Powtórzenie nie przesuwa daty. Nie przekazują dalej cudzych słów. Krewny wpływa o ±2, inny rozmówca o ±1 przy zaufaniu co najmniej 5 i nieujemnej sympatii. Wpływ wygasa siedem dób od czynu.
* Lokalna opinia mieści się w zakresie od −10 do +10. Wpływa na powitania i wypowiedzi. Ujemna opinia ogranicza dostęp do prywatnych informacji. Dodatnia nie zastępuje osobistego zaufania. Dawne zapisy zaczynają z pustą historią R17.
* Zakres zdarzeń obejmuje pomoc i obietnice zaopatrzenia. Przestępstwa, inne krzywdy i świadkowie niezwiązani z odbiorcą pozostają poza tym etapem.

## Kontrola

Uruchom node tests/city-npc-r17.mjs i node tests/city-npc-panel.mjs. Testy obejmują dostawę w ostatniej minucie, spóźnienie, utratę i odzyskiwanie wiarygodności, północ, prywatność, zapis, błędne wpisy, rozmowy i rodzinę. Panel i dziennik sprawdzono na uproszczonym DOM. Pełna próba Chromium pozostaje niepotwierdzona.

Dwa przebiegi node tests/city-npc-audit.mjs --quarter bez interwencji gracza sprawdzają regresje symulacji. Wykonano 2136 i 2135 zleceń oraz po 1080 kontrolnych odtworzeń stanu. W obu próbach każda postać ukończyła 90 nocy, a na końcu wszystkie trzy potrzeby przekraczały 50. Obietnice gracza sprawdzono osobno w testach R17.
