# Aktywny backlog — 0.4.8.3 / D029 · 2026-12-27

Kolejność i zakres przyszłych wersji: [PRODUCTION-ROADMAP-1.0](../PRODUCTION-ROADMAP-1.0.md). Wersja 0.4.2.20 istnieje; nie powtarzać wdrożenia tablicy/zakupu/remontów. Zawsze porównać aktywną implementację (w tym wersjonowane importy) ze stanem poniżej.

| Priorytet | Zadanie |
|---|---|
| P0, przed rozbudową | Sprawdzić HEAD, CI i regresje aktywnego wydania; ręczny odbiór PC/Android/offline ścieżki fabularnej do Gogosa oraz 0.4.2.19 remontów i 0.4.2.20 tablicy. Krytyczne błędy pierwsze. |
| P0, następna planowana partia | 0.4.8.4: końcowy audyt luk RRS/CTL, pozostałe warstwy wyposażenia i animacji, regresja przed 0.4.9. 0.4.8.3: wyposażenie ciała/głowy/dłoni, narzędzia i animacje produkcji. 0.4.8.2: produkcja NPC Koronogrodu, rezerwacja, przerwanie i koniec animacji. 0.4.8.1: miejskie stanowiska publiczne i cykl rezerwacji/przerwania wdrożone. 0.4.8.0: wspólny resolver i istniejące roszczenia aktorów. 0.4.7.9: praktyka pozabojowa i ponowna rekrutacja Marka wdrożone. 0.4.7.8: indywidualny rozwój towarzyszy wdrożony. 0.4.7.7: konflikt, ostrzeżenia, odmowa, odbudowa zaufania i odejścia. Odrębnie zdrada i dalsze kategorie. 0.4.7.6: osobiste prośby Marka i Kuby DEV. 0.4.7.5: mag, specjalista. 0.4.7.4: zwiadowca, negocjator; 0.4.7.3 logistyk, dowódca; 0.4.7.2 lojalność/morale; 0.4.7.1 indywidualne rozkazy/medyk. |
| P0, zaległe CI | CI 040072: 10 PASS, w tym Brzezina r7 i City runtime; City NPC w toku ostatniego odczytu. 040073 oczekuje na CI; nowa asercja wędki w browser. Lokalny Playwright/Chromium niedostępny. |
| P1, 0.4.4 | Rozszerzenie istniejącej bazy przedmiotów; grafiki, jakość, pochodzenie, zużycie i naprawy. |
| P1, 0.4.5–0.4.8 | Rozszerzenie walki, towarzyszy, rozwoju, nauczycieli, interakcji i RRS; zweryfikować istniejące testy i funkcje, uzupełnić rzeczywiste braki. |
| P1, 0.4.9 / 0.5.0–0.5.1 | Zaległe bramki odbioru MTL/MFS/MDS, Koronogród r2 i Brzezina r7, AGES/legacy, DNS/RRS; nie zastępować map bez odbioru. |
| P1, 0.5–0.8 | Dalszy zakres według roadmapy; grafiki i naprawy niezbędne do bieżących funkcji realizować w ich etapach. |

## Zaległe wymagania techniczne do weryfikacji

- Wspólny runtime NPC i stanowisk (rezerwacja, uprawnienia, rzeczywiste zasoby, produkcja, animacje, zapis, przerwania).
- Funkcjonalne wnętrza i mapy: odbiór wariantów rendererów, poprawne portale/domowe drzwi, dostępność, aktualizacja offline, Android.
- Ręczny odbiór dialogów i eskorty, znaczników, walki Kruka/Sęka, łupu, potrzeb i zegara, interakcji w budynkach; źródła: [audyt](../AUDYT_0.4.2.12.md), [audyt budowania](../../AUDYT_0.4.2.15.md), [raport 0.4.2.18](../POLISH_0.4.2.18.md).
- Dalsze rolnictwo, wielopolowe uprawy własnościowe, rzeczywiste umowy z NPC: 0.6.5. Pełne M09: 0.8.0. Dalsza fabuła: 0.8.3 po zatwierdzeniu.
- Stare wpisy zawierające zakres już wykonany i historyczne wyniki testów zachowano w Git; [poprzedni backlog](https://github.com/eventrekontakt-byte/Project-Kingdoms/blob/a3949c61186f88bddf498ccad6864ecece1bb4bc/docs/memory/BACKLOG.md). Nie uznawać poprzednich statusów za aktualne bez weryfikacji.

0.9.X: wyłącznie testy, błędy, korekty statystyk, balans i optymalizacja. Bez dodawania funkcji.
