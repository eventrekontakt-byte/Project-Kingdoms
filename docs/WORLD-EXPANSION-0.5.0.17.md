# Alpha 0.5.0.17 — Podróże i wydarzenia na szlaku

Bohater kampanii maszeruje po mapie Doliny z aktualnym wyglądem CTL. Wybór „Pomiń marsz” skraca animację, lecz zatrzymuje podróż przy spotkaniu. Droga do Starego Młyna korzysta ze szkicu, ponieważ młyn nie ma punktu w atlasie.

Wyprawy z atlasu i przejścia fabularne między Przesmykiem, Brzeziną, młynem i Koronogrodem korzystają z ui/journey.js. Poligon i wejścia do budynków zachowują dotychczasowe przejścia.

Na podróż przypada najwyżej jedno spotkanie. Szansa wynosi 26% plus jeden punkt procentowy na 3,6 minuty marszu, do 72%. Można pójść dalej bez zmiany czasu. Pomoc woźnicy, zielarce, rybakowi lub górnikom oraz spotkanie z myśliwym dają przedmioty za czas. Skrót oszczędza do 15 minut, najwyżej ćwierć drogi. Gra rozlicza decyzję w kopii stanu zapisywanej po dotarciu. Zamknięcie gry przed przybyciem pozostawia poprzedni zapis.

Test journey sprawdza 272 kierunki, szkic młyna i losowanie sześciu zdarzeń. Test campaign-browser sprawdza przerwanie marszu przy pomijaniu, obie decyzje i animację gracza w kampanii. Do ręcznego odbioru na urządzeniu pozostają czytelność i płynność.
