# Aktywny backlog — 0.4.7.2 / D029 · 2026-12-27

Kolejność i zakres przyszłych wersji: [PRODUCTION-ROADMAP-1.0](../PRODUCTION-ROADMAP-1.0.md). Wersja 0.4.2.20 istnieje; nie powtarzać wdrożenia tablicy/zakupu/remontów. Zawsze porównać aktywną implementację (w tym wersjonowane importy) ze stanem poniżej.

| Priorytet | Zadanie |
|---|---|
| P0, przed rozbudową | Sprawdzić HEAD, CI i regresje aktywnego wydania; ręczny odbiór PC/Android/offline ścieżki fabularnej do Gogosa oraz 0.4.2.19 remontów i 0.4.2.20 tablicy. Krytyczne błędy pierwsze. |
| P0, następna planowana partia | Następna partia 0.4.7.3 Party 2.0: dalsze role i konsekwencje relacji. 0.4.7.2: lojalność i morale z rzeczywistych wydarzeń, odwrót, odmowa i historia reakcji. 0.4.7.1: uniwersalny wybór członka, medyk, dodatkowy Marek DEV, poprawiony LDR. 0.4.6.4: praca akordowa u 8 pracodawców, produkcja, płaca, reputacja. 0.4.6.3: 18 profesji, egzaminy, reputacja zawodowa. 0.4.6.2: 18 atutów, nauka z sześciu ksiąg i regresje. 0.4.6.1: 18 nauczycieli, Steve, płatna nauka i katalog. 0.4.5.6: regionalne AI łuczników, ograniczona amunicja, morale i regresja; M08 otwarte elementy w raporcie. 0.4.5.5: blok, parowanie i widoczne okna wrogów regionalnych, ograniczenia i audyt. 0.4.5.4: cele drużynowe, rzeczywiste zużycie broni i XP 20–40 za pokonanie wroga. 0.4.5.3: regionalne akcje obrony, wspólny HUD, wybór celu i wsparcie drużyny. 0.4.5.2: osiągalne cele, manewry, telegraph i obrażenia regionalne. 0.4.5.1: wspólne kary pancerza, polowanie, drzwi i ochrona lokacji. 0.4.4.5: 34 nowe przedmioty i 28 receptur, biżuteria, produkcja i handel NPC. 0.4.4.4: ulepszanie, personalizacja, historia, lektury i audyt M07. 0.4.4.3: trzy znaleziska, lektura i demontaż. 0.4.4.2 wdrożyło 9 nowych definicji, 9 ikon, receptury, handel i ochronę wyposażenia. Naprawy sprzętu na stanowiskach wdrożone w 0.4.4.1; pełny zakres biżuterii, usług NPC i balans nadal otwarte. M13 0.4.3.5: dwie tablice, wspólny rynek i kontrakty obu osad, znaczniki lokalne. Delegacja dowolnych zadań NPC oraz znaczniki międzyregionowe pozostają w backlogu; testy ręczne otwarte. Terminy, porażka i porzucanie 0.4.3.3 wdrożone. Testy społeczne, alternatywne rozwiązania i konsekwencje 0.4.3.2 wdrożone w dwóch zadaniach. Fundamenty M13 i dziennik 0.4.3.1 wdrożone; odbiór przeglądarkowy otwarty. Nie tworzyć drugiego silnika zadań. Nie kontynuować głównej fabuły poza Gogosa. |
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
