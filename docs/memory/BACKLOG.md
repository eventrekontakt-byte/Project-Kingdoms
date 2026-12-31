# Alpha 0.5.1.5 — DNS 3.0: rozpoznanie warunków migracji

- P0: CI i odbiór ręczny 0.5.1.5. PR #29 (0.5.1.4) scalony po poprawce testu, main 54790ad.
- 0.5.1.6: udzielanie zgody gospodarstwa na zakwaterowanie oraz finansowana umowa pracy, atomowa rezerwacja łóżka i pracy, trwały transfer adresu i zasobów, bez duplikacji ID. Rutyny wielokondygnacyjne, potem firmy, kontrakty, wspólne stanowiska i S3.
- Podróże i rozpoznanie migracji bazują na jednej populacji i istniejącym rynku; nie pozorować trwałej migracji do prywatnego domu bez zgody ani finansowania płac z drugiej kasy.

# Alpha 0.5.1.4 — DNS 3.0: autonomiczne podróże NPC

- P0: PR #29, 11/13 CI PASS, poprawiono kontekst VM i dodano regresję gościa w brzezina-npc-visibility (lokalny PASS); ponowny CI i odbiór ręczny 0.5.1.4. PR #28 (0.5.1.3) scalony, 13/13 CI PASS.
- 0.5.1.5: migracja między osadami, rzeczywiste miejsca pracy i domy, rezerwacja łóżek, transfer zasobów, bez duplikacji ID; potem firmy, kontrakty, wspólne stanowiska i S3.
- S2, kariery, przeprowadzki w obrębie osady i pilot podróży wdrożone w 0.5.1.0–0.5.1.4. Nie powielać rynku, umów, populacji i pętli czasu.

# Alpha 0.5.1.3 — DNS 3.0: przeprowadzki NPC

- P0: CI i odbiór ręczny 0.5.1.3. 0.5.1.2 scalono PR #27 (main fb9c94b, 13 wymaganych przebiegów CI PASS).
- 0.5.1.4: autonomiczne podróże między istniejącymi osadami, trasa atlasu/czas/prowiant, absencja, zachowanie ID, potem przeprowadzki między osadami, firmy, umowy, wspólne stanowiska i S3.
- S2, autonomiczne kariery i przeprowadzki w obrębie osady wdrożone w 0.5.1.0–0.5.1.3. Nie powielać rynku, umów, populacji i pętli czasu.

# Alpha 0.5.0.20 — Walka na szlaku

W sześciu zagrożeniach gracz może stanąć do walki. Na fragmencie mapy AGES walczy z jednym napastnikiem. Może użyć ciosu, silnego ciosu, bloku, odczekać lub wycofać się. Przed atakiem nadal może wybrać próbę cechy lub obejście.

# Alpha 0.5.0.19 — Zagrożenia na szlaku

Pula obejmuje 30 spotkań. Fałszywi poborcy, szarża dzika, wataha, zasadzka na brodzie, głazy nad traktem i nocny napad dają po dwie opcje zależne od postaci oraz bezpieczne obejście za 25 minut.

# Alpha 0.5.0.18 — Spotkania na drodze

Pula wzrosła z 6 do 24 wydarzeń. Losowanie pomija ostatnie cztery spotkania w danej kampanii, także te odrzucone. Częstotliwość spotkań i limit jednego na podróż pozostają bez zmian.

# Alpha 0.5.0.17 — Podróże i wydarzenia na szlaku

Bohater kampanii maszeruje po mapie Doliny z aktualnym wyglądem CTL. Wybór „Pomiń marsz” skraca animację, lecz zatrzymuje podróż przy spotkaniu. Droga do Starego Młyna korzysta ze szkicu, ponieważ młyn nie ma punktu w atlasie.

# Alpha 0.5.0.16 — Wyprawy w kampanii

Po przebudzeniu bohatera otwórz atlas (M), wybierz Dolinę Koronną, następnie cel i Wyrusz. W terenie powrót odbywa się przez wskazanie miejsca rozpoczęcia wyprawy. Gra zapisuje podróż w aktywnej kampanii. Poligon zachowuje własne zapisy.

Sprawdzić CI i ręcznie odebrać mapy na PC i Androidzie.

Kolejność i zakres przyszłych wersji: [PRODUCTION-ROADMAP-1.0](../PRODUCTION-ROADMAP-1.0.md). Wersja 0.4.2.20 istnieje; nie powtarzać wdrożenia tablicy/zakupu/remontów. Zawsze porównać aktywną implementację (w tym wersjonowane importy) ze stanem poniżej.

| Priorytet | Zadanie |
|---|---|
| P0, przed rozbudową | Sprawdzić HEAD, CI i regresje aktywnego wydania; ręczny odbiór PC/Android/offline ścieżki fabularnej do Gogosa oraz 0.4.2.19 remontów i 0.4.2.20 tablicy. Krytyczne błędy pierwsze. |
| P0, 0.5.0.13 | Trakt i kryjówka połączone w DEV. Odbiór MDS i CI. |
| P0, 0.5.0.11 | Przedpole kopalni, wspólna trasa DEV. 12/12 CI PASS. Odbiór MDS otwarty. |
| P0, 0.5.0.10 | Kopalnia DEV AGES, 6 złóż, 3 szkielety; CI/grafika/MDS, dalsze połączenia i kryjówka. |
| P0, 0.5.0.9 | Zachodni szlak 3 mapy, 4 bramy, 12/12 CI PASS; odbiór grafiki/MDS. |
| P0, 0.5.0.8 | Katakumby DEV AGES, 12/12 CI PASS; odbiór grafiki/MDS. |
| P0, 0.5.0.7 | Przedpole–Jaskinia wspólny DEV, 12/12 workflow CI PASS (overview poprawiony). |
| P0, 0.5.0.6 | Jaskinia Źródeł DEV, 11/12 CI PASS (AGES Wild PASS); City r2 runtime do odbioru w 050007. |
| P0, 0.5.0.5 | Szlak Las–Strażnica DEV, wspólny zapis; 11/11 zarejestrowanych workflow CI PASS. |
| P0, 0.5.0.4 | Strażnica DEV, 31/31 Node PASS; 12/12 różnych workflow CI PASS. |
| P0, 0.5.0.3 | Łęgi Nyry DEV (AGES v9, istniejące fishing), 29/29 Node PASS. Odbiór CI, grywalne przejścia po akceptacji MDS, kolejny kandydat Stara strażnica. Wszystkie nowe lokacje: AGES oraz istniejące katalogi (D030). |
| P0, 0.5.0.2 | Las Zachodni gotowy w DEV; odbiór CI i wizualny; mapa Łęgi Nyry, fizyczna bramka po odbiorze strażnicy, odnowienie populacji w 0.5.3. |
| P0, 0.5.0.1 | Atlas: 11 nowych rezerwacji i 12 profili. Następne: odbiór CI, pierwsza fizyczna mapa leśna i rzeczna oraz realne bramki, zasoby i fauna; brak nowych grywalnych lokacji. |
| P0, kontynuacja | Atlas 0.5.0.0, prawdziwe trakty, PMG, odbiór MDS/MFS. 0.4.9.6: main b460100, CI 11/11 PASS; odbiór urządzeń i kampanii otwarty. Wcześniejsze mechaniki 0.4.3–0.4.9 wdrożone częściami; [szczegóły poprzedniego backlogu](https://github.com/eventrekontakt-byte/Project-Kingdoms/blob/796f9371eaa35fadfec0dd4e048bdfb8d81bd42a/docs/memory/BACKLOG.md), harmonogram D029. |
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
