# Nieruchomości i remonty — 0.4.2.19

Po ukończeniu zadania w starym młynie wróć do Brzeziny i porozmawiaj z sołtysem Dobromirem. W rozmowie zapytaj o miejsce do zamieszkania. Otworzy to dostęp do nabywania nieruchomości przez B.

| Działka | Oferta | Cena |
|---|---|---|
| p030 | Opuszczona chata z uszkodzonymi ścianami, drzwiami, podłogą, łóżkiem i skrzynią | Nadanie |
| p012 | Pusta działka z materiałami na budowę (5 drewna, 6 desek) | 40 monet |
| p031 | Skromna chata z podłogą, łóżkiem i skrzynią w pełnym stanie | 110 monet |

Oferty są widoczne na mapie i w panelu działek. Domy otwierają się po nabyciu. Własność oraz flaga odblokowania zapisują się w kampanii. W DEV oferty są dostępne bez wątku fabularnego (p012 pozostaje bezpłatną działką testową). Możesz w przyszłości nabywać kolejne nieruchomości.

## Remont

1. Wejdź na działkę lub do domu. W panelu B znajdź sekcję „Stan techniczny i remont”.
2. Wybierz naprawę danej ściany, drzwi, podłogi lub konkretnego mebla. Zobacz koszt uzależniony od uszkodzenia i wielkości.
3. Dostarcz drewno i deski. Odbierz lub kup narzędzia budowlane. Podejdź do wskazanego elementu i użyj F albo przycisku pracy. Każde użycie trwa 10 minut czasu gry i stopniowo zwiększa stan techniczny.
4. Stan 100% oznacza pełną sprawność. Łóżko i dodatkowy magazyn skrzyni wymagają przynajmniej 25%. W czasie użytkowania stan pogarsza się o jeden punkt na tydzień gry, poza trwającymi pracami. Elementy z uszkodzeniami mają widoczne ślady na mapie.

Podłoga, łóżko i skrzynia mogą zostać rozmontowane po potwierdzeniu. Demontaż wymaga pracy i narzędzi, a odzyskane materiały zależą od dotychczasowego stanu. Po usunięciu elementu możesz zbudować nowy. Do rozbiórki całego budynku opróżnij magazyn, usuń warsztaty i wyprowadź drużynę. Działka pozostaje twoja, a przestrzeń jest ponownie dostępna pod budowę.

Każda ściana ma własny stan. Rozbiórka konstrukcji odbywa się na poziomie całego domu; ściany i drzwi można naprawiać osobno. Obecny system nie ma odrębnych części konstrukcyjnych dla okien. Stan stanowisk warsztatowych jest obsługiwany przez istniejący system produkcji.

## Testy

```sh
node tests/estate-renovation.mjs
node tests/estate-audit.mjs
node tests/estate-portals.mjs
node tests/estate-production.mjs
node tests/lab.mjs
node scripts/release-engine.mjs --check
node scripts/offline-shell.mjs --check
```
