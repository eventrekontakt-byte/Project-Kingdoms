# Brzezina R2 · dzień mieszkańców

Alpha 0.3.217. Otwórz Brzezinę r7 w DEV. Dotknij „Sprawy wsi”, żeby znaleźć mieszkańca. W budynku zobaczysz nazwę miejsca, na zewnątrz współrzędne. Lista pokazuje stan w chwili otwarcia. Jeśli postać wyruszyła w drogę, otwórz listę ponownie, żeby sprawdzić, dokąd dotarła.

## Jak odszukać mieszkańca

Przykładowo o 8 rano Lena pracuje przy zachodniej drodze. Po zmroku wraca do domu przy starym trakcie. Wybierz jej imię, by wyznaczyć trasę. Gdy cel jest w innym budynku, gra prowadzi do najbliższego przejścia. Po zmianie mapy wybierz imię ponownie. Zamknięte drzwi otwórz przez E lub Zbadaj. Z piętra zejdź najpierw na parter.

Rozmowa zatrzymuje wybraną postać. Po zamknięciu panelu wraca ona do bieżących zajęć. Śpiący nie wydają zadań, nie leczą i nie przyjmują przedmiotów. Zadania i ich nagrody opisuje [wersja R1](BRZEZINA-LIFE-R1.md).

## Rozkład dnia

Każdy z 19 mieszkańców ma własne łóżko i stałe przesunięcie godzin o 0–45 minut. Podane pory oznaczają początek drogi do celu. Długość drogi i zamknięte przejścia wpływają na godzinę dotarcia.

| Początek | Czynność |
|---|---|
| 05.45 | Pobudka i śniadanie w domu |
| 06.45 | Wyjście do pracy |
| 12.00 | Godzinna przerwa na obiad w pobliżu miejsca pracy |
| 13.00 | Powrót do pracy |
| 17.30 | Powrót do domu i odpoczynek |
| 19.00 | Kolacja |
| 20.00 | Odpoczynek |
| 21.30 | Sen przy przypisanym łóżku |

Dwunastu mieszkańców tła dodatkowo wychodzi rano i po południu po zaopatrzenie. Piekarka odwiedza okolicę karczmy, młynarka piekarnię, a zielarka izbę uzdrowiciela. Siedem postaci fabularnych pracuje w znanych miejscach na zewnątrz. Kruk i Sęk pojawiają się według fabuły.

## Zasady symulacji

Mieszkańcy korzystają z lokalnego wyszukiwania drogi i przejść mapy r7. Czekają na otwarcie drzwi i omijają gracza. Gra zachowuje ich mapę oraz współrzędne w zapisie DEV. Po wczytaniu odtwarza cel z zegara i ponownie wyznacza trasę. Starszy zapis bez pozycji R2 otrzymuje pozycje odpowiednie do pory dnia. Po dużym skoku czasu mieszkańcy podejmują aktualne zajęcie bez odtwarzania każdej pominiętej minuty. Symulacja działa w Brzezinie i jej wnętrzach.

Posiłki, odpoczynek i praca zmieniają miejsce, zachowanie oraz pozę postaci. Nie rozliczają zapasów, pensji ani produkcji. Przy zajętym celu NPC może czekać, a po zmianie pory dnia ruszy do następnego celu.

## Kontrola

Uruchom w katalogu projektu `node tests/brzezina-day.mjs`, następnie `node tests/brzezina-day.mjs 250` i `node tests/brzezina-life.mjs`. Dwa przebiegi pełnej doby sprawdzają ruch, przejścia, posiłki, sen, pracę, odpoczynek, zaopatrzenie i odczyt czterech zapisów. Dodatkowe przypadki obejmują zamknięte drzwi, wznowienie drogi i rozmowy we wnętrzach. Na urządzeniu pozostaje sprawdzić dopasowanie animacji do mebli oraz wygodę przewijania listy i wybierania mieszkańców dotykiem.
