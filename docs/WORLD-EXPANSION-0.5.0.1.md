# Alpha 0.5.0.1 — World Expansion: lokacje poboczne

## Zakres
Atlas Doliny Koronnej, rewizja 4: 17 punktów, w tym 14 planowanych, 18 połączeń; 12 profili pobocznych. Nazwy robocze dobrane produkcyjnie. Nie zmieniono przebiegu Nyry, aktywnych przejść, głównej fabuły ani schematu zapisu 10.

| Miejsce | Typ | Planowane aktywności |
|---|---|---|
| Las Zachodni | las | polowanie, wilki, grzyby, jagody, drewno |
| Bór Koronny | las | polowanie, dziki i wilki, zioła i drewno |
| Las Południowy | las | polowanie, wilki i dziki, maliny i grzyby |
| Zagajnik Podmiejski | las | króliki, sarny, zioła i grzyby |
| Łęgi Nyry | rzeka | połów, drobna zwierzyna, trzcina i mięta |
| Zakole Nyry | rzeka | połów, króliki, trzcina i skrzyp |
| Jaskinia Źródeł | jaskinia | eksploracja, wilki, kamień, mech |
| Skalna Grota | jaskinia | eksploracja, wilki, ruda żelaza |
| Katakumby Zapomnianych | ruiny | szkielety, eksploracja, kamień |
| Kryjówka przy trakcie | obóz | bandyci, eksploracja |
| Kopalnia Żelaznego Grzbietu | kopalnia | szkielety, wydobycie żelaza |
| Stara strażnica (istniejąca rezerwacja) | ruiny | bandyci, kamienie i gałęzie |

Cztery istniejące, nieodebrane prototypy MFS: underground_cave_001, underground_catacomb_001, underground_hideout_001, underground_mine_001. Powiązanie to rezerwacja produkcyjna, nie aktywacja przejścia.

## Wdrożenie i ograniczenia
- Atlas ma filtry ogólne, osad i traktów, lokacji pobocznych oraz rodzajów terenu; symbole i panel profilu pokazują planowane aktywności, faunę, wrogów, zasoby i ryzyko.
- Identyfikatory zasobów/fauny/wrogów z istniejących katalogów. Walidacja geometrii, profili i tras; nowe odgałęzienia nie tworzą nowych przepraw ani skrótów.
- Punkty planowane są widoczne w podglądzie/DEV, nie w atlasie kampanii. Brak nowych fizycznych map, spawnu, wydobycia i przejść. Nie oznaczać ich jako grywalnych bez odbioru MDS/MFS.
- Następny etap: pierwsze fizyczne mapy leśna i rzeczna; przejścia, kolizje, fauna, zasoby i zapis; testy PC/Android/PWA.

## Odbiór
22/22 lokalnych zestawów Node PASS, w tym atlas, integracja, kampania, zapis, offline, interakcje i regresje rozdziału 1. Release 050001: 95 modułów. Testy browser rozszerzono, ale brak działającego lokalnego Chromium; nowy CI oczekuje. PR #4 jest zależnością; na main pozostawała 0.4.9.6 przy przygotowaniu.
