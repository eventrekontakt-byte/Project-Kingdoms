# Aktywny backlog — 0.5.0.9 / D029–D030 · 2026-12-29

Kolejność i zakres przyszłych wersji: [PRODUCTION-ROADMAP-1.0](../PRODUCTION-ROADMAP-1.0.md). Wersja 0.4.2.20 istnieje; nie powtarzać wdrożenia tablicy/zakupu/remontów. Zawsze porównać aktywną implementację (w tym wersjonowane importy) ze stanem poniżej.

| Priorytet | Zadanie |
|---|---|
| P0, przed rozbudową | Sprawdzić HEAD, CI i regresje aktywnego wydania; ręczny odbiór PC/Android/offline ścieżki fabularnej do Gogosa oraz 0.4.2.19 remontów i 0.4.2.20 tablicy. Krytyczne błędy pierwsze. |
| P0, 0.5.0.9 | Zachodni szlak 3 mapy, 4 bramy, zgodność zapisu i drużyny; CI/grafika/MDS, dalsze lokacje. |
| P0, 0.5.0.8 | Katakumby DEV AGES, 12/12 CI PASS; odbiór grafiki/MDS. |
| P0, 0.5.0.7 | Przedpole–Jaskinia wspólny DEV, 12/12 workflow CI PASS (overview poprawiony). |
| P0, 0.5.0.6 | Jaskinia Źródeł DEV, 11/12 CI PASS (AGES Wild PASS); City r2 runtime do odbioru w 050007. |
| P0, 0.5.0.5 | Szlak Las–Strażnica DEV, wspólny zapis; 11/11 zarejestrowanych workflow CI PASS. |
| P0, 0.5.0.4 | Strażnica DEV, 31/31 Node PASS; 12/12 różnych workflow CI PASS. |
| P0, 0.5.0.3 | Łęgi Nyry DEV (AGES v9, istniejące fishing), 29/29 Node PASS. Odbiór CI, grywalne przejścia po akceptacji MDS, kolejny kandydat Stara strażnica. Wszystkie nowe lokacje: AGES oraz istniejące katalogi (D030). |
| P0, 0.5.0.2 | Las Zachodni gotowy w DEV; odbiór CI i wizualny; mapa Łęgi Nyry, fizyczna bramka po odbiorze strażnicy, odnowienie populacji w 0.5.3. |
| P0, 0.5.0.1 | Atlas: 11 nowych rezerwacji i 12 profili. Następne: odbiór CI, pierwsza fizyczna mapa leśna i rzeczna oraz realne bramki, zasoby i fauna; brak nowych grywalnych lokacji. |
| P0, kontynuacja | 0.5.0.0: atlas kampanii, 22/22 Node PASS, CI 050000 oczekuje. Następne: realne punkty i bramki traktu, aktywna podróż, zatwierdzane mapy MDS/MFS i PMG. 0.4.9.6: render/HUD/SFX, 39/39 Node PASS, 716 URL / 95 modułów; 11/11 różnych workflow CI PASS; odbiór automatyczny 0.4.9 zakończony, PR #3 scalony do main b460100. 0.4.9.5: wydajność maski mgły, minimapy i rewizja geometrii, 138/138 Node PASS; CI 040080 10 PASS / 1 anulowany; brakujący workflow PASS w 040081. Następne: 0.5.0 World Expansion po publikacji; urządzenia fizyczne otwarte. 0.4.9.4: F8, UI/sterowanie, 34/34 Node PASS, 11/11 CI PASS. 0.4.9.3: świat i przejścia, 31/31 Node PASS, 370 miejsc przybycia; CI 040078 9 PASS, 1 FAIL F8, 1 oczekuje przy odczycie. 0.4.9.2: spójność wyposażenia i transferu drużyny, 34/34 Node PASS; 11/11 CI PASS. 0.4.9.1: atomowe dialogi, nagrody i śledzenie wdrożone; 10/11 CI PASS (offline naprawiony lokalnie w 040077). 0.4.9.0: izolacja zapisu, 11/11 CI PASS. 0.4.9: RPG Integration — odbiór i regresja fundamentów, stabilizacja wątku do Gogosa, PC/Android/PWA i kompatybilność zapisu. 0.4.8.4: zakres implementacji Interaction 2.0 zamknięty. 0.4.8.3: wyposażenie ciała/głowy/dłoni, narzędzia i animacje produkcji. 0.4.8.2: produkcja NPC Koronogrodu, rezerwacja, przerwanie i koniec animacji. 0.4.8.1: miejskie stanowiska publiczne i cykl rezerwacji/przerwania wdrożone. 0.4.8.0: wspólny resolver i istniejące roszczenia aktorów. 0.4.7.9: praktyka pozabojowa i ponowna rekrutacja Marka wdrożone. 0.4.7.8: indywidualny rozwój towarzyszy wdrożony. 0.4.7.7: konflikt, ostrzeżenia, odmowa, odbudowa zaufania i odejścia. Odrębnie zdrada i dalsze kategorie. 0.4.7.6: osobiste prośby Marka i Kuby DEV. 0.4.7.5: mag, specjalista. 0.4.7.4: zwiadowca, negocjator; 0.4.7.3 logistyk, dowódca; 0.4.7.2 lojalność/morale; 0.4.7.1 indywidualne rozkazy/medyk. |
| Zamknięte CI 0.4.8 | 040074: 11/11 workflow PASS, w tym oba renderery Brzezina DEV browser i offline. Ręczny odbiór urządzeń oraz pełnej kampanii w 0.4.9. |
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
