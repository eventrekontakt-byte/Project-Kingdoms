# DNS-CITY R22 · Praca na dniówki

Alpha 0.3.213 · Miasto 1

## Jak działa nabór

Miasto jest jednym pracodawcą. Od 8.00 do 18.00 sprawdza kandydatów co minutę gry oraz przy zmianie salda kasy. Zgłasza się mieszkaniec po pierwszej nocy, który nie śpi, nie reaguje na zagrożenie i ma co najmniej 25 punktów nawodnienia, sytości i odpoczynku. Osoby z ładunkiem zachowują pierwszeństwo. Godzina rozpoczęcia danej pracy wciąż zależy od profilu mieszkańca.

Liczba dostępnych miejsc to saldo miasta podzielone przez podstawową dniówkę, zaokrąglone w dół. Podstawa wynosi 14 monet przy saldzie poniżej 3000 i 16 od 3000. Premie zawodowe nadal zależą od kompetencji i zasobności miasta. Przydział jest aktualizowany do momentu odebrania ładunku. Wypłata następuje dopiero po ukończeniu pracy. Maksimum to jedna wypłata na mieszkańca dziennie.

Przy niedoborze miejsc o kolejności decydują kolejno odebrany ładunek, liczba kolejnych zgłoszonych zmian bez zarobku, stan portfela poniżej 24 monet, dostępne zlecenie w zawodzie oraz wcześniejsze przyjęcie na tę zmianę. Remisy rozstrzyga mniejszy portfel, potem identyfikator. Pracownik bez przydziału nie odbiera ładunku. Może nadal realizować zwykłe potrzeby.

O 18.00 gra zamyka zgłoszenia. Przy pominięciu końca zmiany zamyka poprzednie zgłoszenie przy następnej aktualizacji. Dzień bez zgłoszenia nie powiększa licznika. Udana wypłata zeruje go. Brak zarobku obejmuje także niedokończone zlecenie. Pierwszeństwo nie gwarantuje pieniędzy, jeśli kasa pozostaje pusta.

## Co widzi gracz

Pytanie o pracę pozwala usłyszeć o oczekiwaniu na zlecenie lub dniu bez zarobku. DEV pokazuje przyjętych, oczekujących i opłaconych oraz indywidualny status w szczegółach NPC. Przyjęty może jeszcze czekać na swoją godzinę rozpoczęcia. Zapis przechowuje dni zgłoszenia i zamknięcia, serię zmian bez zarobku i przydział. Starsze zapisy zaczynają z pustą historią naboru.

## Testy

- `node tests/city-npc-r22.mjs` sprawdza brak środków, ponowny nabór, ochronę odebranego ładunku, limity, wypłaty, dialogi i migrację zapisu. W izolowanym teście co rano przyznano budżet 56 monet. W 12 dni każdy z 24 kandydatów otrzymał po dwie wypłaty. Osobny test ruchu po mapie obejmuje jedną zmianę z czterema wypłatami.
- `node tests/city-npc-panel.mjs` sprawdza rozdzielenie widoków gracza i DEV na modelu DOM.
- `node tests/city-npc-audit.mjs --quarter` sprawdza 90 dni w zwykłej gospodarce, z zajętą i wolną studnią.

W tej wersji nie ma stałych etatów, zmiany pracodawcy ani zasiłków. Zawody pozostają przypisane do postaci. Zwykła dostawa nadal może zastąpić brak zamówienia specjalistycznego.
