# Alpha 0.5.0.9 — World Expansion: Zachodni szlak (DEV)

- Release 050009: Las Zachodni ↔ Stara Strażnica ↔ Katakumby Zapomnianych: 3 mapy AGES v9, 4 bramy, kompatybilny wspólny zapis, zachowanie łupów i drużyny; poprawka normalizacji położenia towarzyszy. 43/43 Node PASS, 101 modułów/796 URL offline, CI otwarte. [Raport](../WORLD-EXPANSION-0.5.0.9.md).

- Release 050008: Adaptacja prototypu 42×32 do AGES v9: kamienne komory, 3 sarkofagi, relikwiarz, urna, 5 lamp, 4 szkielety, 8 zasobów, skończone łupy i mgła. 6 wariantów zarządzanych FTL, niezależny zapis DEV. 40/40 Node PASS, 101 modułów/796 URL offline, 12/12 CI PASS. [Raport](../WORLD-EXPANSION-0.5.0.8.md).

- Release 050007: Nowa mapa 48×40, AGES v9, 21 sosen, 182 detale, 10 zasobów, 4 zwierzęta; dwukierunkowe wejście E/Zbadaj, wspólny izolowany zapis powierzchni i podziemia. Korekta postoju widoku Skalistego Przesmyku. 39/39 Node PASS, 100 modułów/777 URL offline, 12/12 CI PASS. [Raport](../WORLD-EXPANSION-0.5.0.7.md).

- Release 050006: Adaptacja istniejącego prototypu podziemia 38×28 do AGES v9, dwa zbiorniki, 6 zasobów, 3 wyczerpywalne złoża żelaza, 2 wilki, skrytka, mgła i własny zapis DEV. Bez aktywacji kampanii. 34/34 Node PASS, 100 modułów/766 URL offline, 11/12 CI PASS (City r2 runtime FAIL — korekta 050007). [Raport](../WORLD-EXPANSION-0.5.0.6.md).

- Release 050005: Dwukierunkowe przejścia piesze Las Zachodni ↔ Stara Strażnica, istniejące MFS/AGES, wspólny stan obu map i niezależny slot zapisu. Brak aktywacji w kampanii. 32/32 Node PASS, 96 modułów/751 URL offline, 11/11 zarejestrowanych workflow CI PASS. [Raport](../WORLD-EXPANSION-0.5.0.5.md).


- Release 050004: Trzecia fizyczna mapa MFS (48×48), AGES v9, 10 fragmentów ruin, 31 drzew, 3 bandytów, 10 zasobów, 2 pojemniki z jednorazowym łupem, 4 zarezerwowane kierunki wyjścia. Korekta wiązań NTL Łęgów Nyry. 31/31 Node PASS, 750 URL offline, CI otwarte. [Raport](../WORLD-EXPANSION-0.5.0.4.md).

- Release 050003: Druga fizyczna mapa MFS (112×80), AGES v9 Mokradła, 91 drzew, 24 zasoby, 6 zwierząt, 88 punktów połowu w 4 niezależnych odcinkach. Wspólne zbieractwo, hydrologia i rybołówstwo, bez nowej przeprawy. 29/29 Node PASS; 739 URL offline, CI otwarte. [Raport](../WORLD-EXPANSION-0.5.0.3.md).

- Release 050002: Pierwsza fizyczna mapa poboczna w MFS (128×112), 305 drzew, 5 polan, 18 stabilnych zasobów, 9 zwierząt, wydzielony zapis DEV, mgła i odnawianie części zasobów. Rezerwacja atlasu pozostaje planowana do odbioru mapy. Test MFS i integracja pilota PASS. [Raport](../WORLD-EXPANSION-0.5.0.2.md).

- Release 050001: 11 nowych punktów Doliny Koronnej, 12 profili aktywności (wraz ze Starą strażnicą), 4 istniejące prototypy podziemi, 11 odgałęzień bez skrótów fabularnych, filtrowanie atlasu. Wszystkie nowe punkty pozostają rezerwacjami, nie grywalnymi mapami. 22/22 zestawów Node PASS; CI nowej wersji do odbioru. [Raport](../WORLD-EXPANSION-0.5.0.1.md).

- Release 050000: atlas kampanii, aktualna pozycja, odkrycie, blokada roboczej trasy, Koronogród; 22/22 Node PASS, 95 modułów / 716 URL, CI oczekuje. [Raport](../WORLD-EXPANSION-0.5.0.0.md).
- Release 040081: wspólna pętla renderowania NPC/drużyny, HUD, prefetch, leniwy SFX i singleton audio; 39/39 Node PASS, 716 URL / 95 modułów; 11/11 różnych workflow CI PASS, brak lokalnego Chromium i pomiaru FPS. [Raport](../INTEGRATION-0.4.9.6.md).
- Release 040080: inkrementalna mgła/minimapa, rewizje, zapis wnętrz; 138/138 Node PASS, 716 URL / 92 moduły; 10 PASS / 1 anulowany; brakujący workflow zaliczony na 040081. [Raport](../INTEGRATION-0.4.9.5.md).
- Release 040079: F8, sterowanie, bufor, flyout; 34/34 Node PASS, 716 URL / 91 modułów; 11/11 CI PASS, lokalna przeglądarka niedostępna. [Raport](../INTEGRATION-0.4.9.4.md).
- Release 040078: granice MFS, wspólny plan przejścia drużyny, aktualizacja eksploracji i zadań; 31/31 Node PASS, 370 miejsc przybycia, offline 715 URL / 89 modułów PASS; 9 PASS, 1 FAIL (F8), 1 oczekuje przy odczycie. [Raport](../INTEGRATION-0.4.9.3.md).
- Release 040077: resolver wyposażenia, ochrony wymiany drużyny, regeneracja offline 714 URL / 87 modułów; 34/34 Node PASS; 11/11 CI PASS. [Raport](../INTEGRATION-0.4.9.2.md).
- Release 040076: atomowe dialogi i szkolenie, blokada zawieszonych zadań, 100 XP jednorazowo, czyszczenie śledzenia; 34/34 Node PASS; 10/11 CI PASS, offline FAIL naprawiony lokalnie w 040077. [Raport](../INTEGRATION-0.4.9.1.md).
- Release 040075: izolacja kampanii, zapis jako odłączona migawka, ochrona przy błędzie i walidacja zegara; schemat 10, CI integracji 11/11 PASS. [Raport](../INTEGRATION-0.4.9.0.md).
- Release 040074: zakres implementacyjny i automatyczny odbiór Interaction 2.0 zamknięte (11/11 CI PASS); warstwy pozostałych slotów, aktualny dostęp RRS, korekta QA; [raport](../INTERACTION-0.4.8.4.md). Odbiór całości 0.4.X w RPG Integration.
- Release 040073: warstwy wyposażenia CTL, wędka, narzędzia akcji, animacje młyna/pieca, cache wyglądu; [raport](../INTERACTION-0.4.8.3.md).
- Release 040072: rezerwacja fizycznych stanowisk produkcyjnych Koronogrodu, koniec animacji po przerwaniu, regresje; [raport](../INTERACTION-0.4.8.2.md).
- Release 040071: rezerwacje stanowisk Koronogrodu, atomowe rozpoczęcie i przerwanie, kontrola żywego MFS, bez dodatkowego ledgeru; [raport](../INTERACTION-0.4.8.1.md).
- Release 040070: wspólne stanowiska, zajętość/rezerwacja, ochrona siedzenia, regresje; [raport](../INTERACTION-0.4.8.0.md).
- Release 040069: rzeczywista praktyka pozabojowa, powrót Marka, poprawki baru, diagnostyki NPC i offline testu; [raport](../PARTY-0.4.7.9.md).
- Release 040068: indywidualne XP i atrybuty, tryb ręczny/auto, rzeczywista walka i pomoc; [raport](../PARTY-0.4.7.8.md).
- Release 040067: odmowa rozkazów, ostrzeżenie, odbudowa zaufania i dobrowolne odejścia opcjonalnych towarzyszy. [Raport](../PARTY-0.4.7.7.md).
- M11: dziesięć aktywnych ról — wojownik, obrońca, strzelec, medyk, logistyk, dowódca, zwiadowca, negocjator, mag, specjalista. Indywidualne rozkazy, potrzeby, ekwipunek, relacje, morale, reakcje, dwóch towarzyszy DEV. Pierwsze osobiste zadania. Otwarte: zdrada, następcy i pozostałe kategorie towarzyszy; odroczone.
- 0.4.6: nauczyciele, atuty (18 w 9 grupach), lektury, profesje (18), akord (8 pracodawców); 0.4.5: wspólne starcia, obrona, AI, morale i amunicja; 0.4.4: 125 przedmiotów, 58 receptur; 0.4.3: M13, alternatywy, terminy, tablice w dwóch osadach; 0.4.2.19/20: remonty i tablica.
- Istnieją m.in. dialogi, DNS, ekwipunek, walka, rozwój, handel, rzemiosło, rolnictwo, budowanie, warsztaty, remonty, atlas, pogoda, fauna, Poligon DEV.
- Główna fabuła kończy się u Gogosa. Nie rozszerzać bez zgody.
- Node PASS: M11, kampania, rozmowy i wydobycie. CI 040074: wszystkie 11 workflow PASS, w tym legacy/AGES browser i offline. Ręczny odbiór PC/Android/PWA pozostaje otwarty.
- Następna partia: 0.5.0 — odbiór atlasu, integracja prawdziwych traktów i bramek MFS, PMG według D029 według D029; fizyczny odbiór urządzeń pozostaje otwarty. Zob. [checkpoint](CHAT_HANDOVER.md) i [backlog](BACKLOG.md).
