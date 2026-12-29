# Alpha 0.5.0.14 — Siedem map Doliny Koronnej

Poligon DEV zawiera teraz prototypy 14/14 planowanych lokacji pobocznych. Siedem nowych map ma własne zapisy, profile AGES v9 i ręcznie zaprojektowany teren MFS. Kampania i graf atlasu pozostają bez zmian.

| Mapa | Rozmiar | Zbiory | Zwierzęta i wrogowie | Charakterystyka |
|---|---|---|---|---|
| Bór Koronny | 112×96 | 22 | 9 | Sosny, polany, dziki i wilki |
| Las Południowy | 144×112 | 28 | 10 | Ścieżki, maliny, grzyby |
| Zagajnik Podmiejski | 80×80 | 16 | 6 | Pętla wokół stawu, króliki i sarny |
| Zakole Nyry | 96×80 | 20 | 5 | Łowiska, trzcina i skrzyp |
| Skalna Grota | 48×40 | 9 | 3 | Cztery żyły żelaza, skrytka i wilki |
| Zagroda przy trakcie | 36×36 | 10 | 3 | Otwarte podwórze, studnia, siano i skrzynia zapasów |
| Przeprawa pod Olszą | 48×48 | 12 | 4 | Bród, łowiska i rzezimieszek |

W menu DEV wybierz mapę AGES. Do połowu załóż wędkę, do wydobycia kilof. Sprzęt trafia do ekwipunku na odpowiednich mapach. Zapis kingdoms-side-<mapId>-v1 jest osobny dla każdej nowej mapy.

Lokalnie przeszło 36 zestawów integracyjnych Node oraz world-atlas i offline-shell. Test valley-seven sprawdza m.in. kompletność powiązań drzew i rekwizytów, zbieranie, pokonanie aktora, połów, wydobycie i ponowne wczytanie stanu. Walidator MFS nie zgłosił błędów ani ostrzeżeń. Lokalny Chromium nie ma binarnego pliku przeglądarki. Sprawdzić wynik AGES Wild Valley w CI, obrazy, czytelność i sterowanie na PC oraz Androidzie. Następnie odbiór MDS, bramy i połączenia z kampanią według D029/D030. Nie odblokowywać automatycznie planowanych punktów atlasu.
