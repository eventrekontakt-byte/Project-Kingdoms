# Rejestr decyzji
Inicjalizacja: 2026-11-25. Nie jest kopią wszystkich decyzji GDD; pełne ustalenia zachowują moc w dokumentach źródłowych. Nie odtwarzano nieznanych ustaleń czatu (3).

| ID | Status | Decyzja | Podstawa |
|---|---|---|---|
| D-001 | potwierdzona | Produkcja hybrydowa; samodzielne repo Project Kingdoms, Universal Engine jako odniesienie techniczne. | zatwierdzenie GDD, README |
| D-002 | udokumentowana | DNS wstrzymany do akceptacji i stabilizacji mapy referencyjnej. | README, checkpoint 0.3.39 |
| D-003 | udokumentowana | Galeria MTL i rewizje archiwalne pozostają review-only do odbioru; walidacja techniczna nie zastępuje akceptacji MDS. | Pass I |
| D-004 | zatwierdzona przez użytkownika | Stała pamięć produkcyjna w docs/memory/ aktualizowana po każdym zakończonym etapie; w razie ryzyka utraty kontekstu wcześniej. | czat (4), 2026-11-25 |
| D-005 | zatwierdzona przez użytkownika | Orientacyjny monitor obciążenia w każdej odpowiedzi produkcyjnej; bez fikcyjnych procentów. | czat (4), 2026-11-25 |

Nowe wpisy: data, ID, treść, status (propozycja/zatwierdzona/odrzucona/zastąpiona), źródło, wpływ. Nie przedstawiać propozycji asystenta jako zatwierdzonych decyzji użytkownika. W razie sprzeczności wskazać ją i stosować najnowsze potwierdzone ustalenia, nie nadpisując samowolnie GDD/MDS/MFS.

## D006 — wyposażenie i dekoracje
Data: 2026-11-25; status: zatwierdzone, źródło: bezpośrednie polecenie użytkownika w czacie (4). Kontynuując MTL, stale dodawać funkcjonalne wyposażenie, meble i tematyczne dekoracje; nie ograniczać się do geometrii. Wymagane kontrole dostępności i wizualne przed odbiorem. Dotyczy także wcześniejszych kandydatów r15.

## D007 — rejestr obciążenia rozmów
Data 2026-11-25; użytkownik zatwierdził regularny zapis obciążenia. CHAT_LOAD_LOG.md przechowuje mierzalne wskaźniki zastępcze i szacunki, nie fikcyjne wartości limitu. Utrzymać D005: brak dokładnego licznika, użytkownik decyduje o zmianie czatu.

## D008 — zakończenie ogólnego meblowania i ukierunkowane korekty
Data 2026-11-25; użytkownik zaakceptował skorygowane podejście po wskazaniu powielania etapów, polecił ostatni przegląd wszystkich modeli i raport. Nie powtarzać B11d/e/f; poprawiać wyłącznie rzeczywiste braki i niezgodności. Wykonany przegląd nie zastępuje IDS/MFS ani odbioru użytkownika. Źródło: czat (5), ../MTL_FINAL_REVIEW_0.3.44.md.

## D009 — CMS 1.0
2026-11-25; użytkownik zaakceptował audyt i wdrożenie CMS. Odczyt warstwowy, bieżące migawki zamiast kronik, jedna partia na polecenie, krótkie wyniki narzędzi. Szczegóły CMS_1.0.md; cele znakowe są regułą operacyjną, nie telemetrią. GDD/MDS/MFS bez zmian.

## D010 — indywidualne wyjątki IDS i klasyfikacje r15
2026-11-25; status: zatwierdzone przez użytkownika, źródło: bezpośrednia odpowiedź MTL-006. E01–E14 oraz C01–C02 (wszystkie 16/16) zatwierdzone zgodnie z rekomendacją i warunkami odbioru; uwagi: brak. Szczegółowy zakres i indywidualny rejestr: [pakiet decyzji r15](../MTL_R15_DECISIONS_0.3.44.md). Wyjątki dotyczą tylko określonych modeli/poziomów/typów/kotwic; C01 deposit_house przy shop, C02 military_command przy hall z warunkami BDS/FDS. Nie zmieniać standardów globalnie. Zgoda projektowa nie jest końcowym odbiorem r15 ani zaliczeniem bramek, uprawnień, logistyki czy mechanik runtime. Użytkownik polecił zapisać decyzje i nie rozpoczynać kolejnej partii.

## D011 — zamknięcie zakresu katalogowego r15
2026-11-25; źródło: polecenie użytkownika zakończyć r15 i przejść następnie do projektowania Miasta 1. Decyzja operacyjna: zamrożona biblioteka referencyjna r15 / review; kolejna partia koncepcyjna miasta. Nie interpretować polecenia jako zwolnienia z MDS/MFS, zatwierdzenia nieprzeprowadzonych testów lub zgody na produkcyjną publikację; zaległości pozostają otwarte przed produkcyjną integracją. [Protokół](../MTL_R15_CLOSURE_0.3.44.md). Bez zmian map/kodu; projektowania nie rozpoczęto.

## D012 — CITY-001a.01 karta Miasta 1
2026-11-25; użytkownik zatwierdził: średnie miasto, 192×192, 96 działek, populacja docelowa 400, specjalizacja handlowo-rzemieślnicza, F3 + twierdza; uwagi brak. MDS §17/70: 72/24 (75%); zgodność dokumentacyjna §3.1, 6, 19, 37, 43–44, 70–73. Nie oznacza odbioru mapy, pojemności ani akceptacji topografii. Polecenie przejść do 02 bez programowania i mapy. [Karta](../CITY_001a_01_CONCEPT.md).

## D013 — CITY-001a.02 topografia Miasta 1
2026-11-25; G01–G08 zatwierdzone (8/8), uwagi brak: miasto nadrzeczne w strefie umiarkowanej; rzeka E, nurt N–S, 5–8 kafli; wyniesiona platforma i wzgórze 5–6 m; twierdza NW; główne kierunki W/E/S; most E bez portu handlowego; średnia twierdza 36×44; łąki, pola, pastwiska, zadrzewienia, ograniczone przedmieścia. [Dokument](../CITY_001a_02_TOPOGRAPHY.md). Akceptacja koncepcyjna, nie odbiór mapy ani geometrii. Polecenie rozpocząć 03 bez kodu/mapy.

## D014 — CITY-001a.03 program funkcjonalny
2026-11-25; F01–F09 zatwierdzone 9/9, uwagi brak: osiem przenikających się obszarów, rynek i osobna twierdza, luźniejsze zachodnie i gęstsze północne mieszkania, rzemiosło SE z warunkowym młynem/garbarnią, logistyka E/S z ograniczeniem ciężkiego ruchu przez rynek, wymagane instytucje + szkoła/apteka/łaźnia/cech i łączone funkcje biblioteki/sądu, twierdza poza 96, przedmieścia bez osobnej wsi, priorytet mieszkalnictwa i 72/24. [Program](../CITY_001a_03_FUNCTIONAL_PROGRAM.md). Polecenie 04 bez kodu/mapy. Nie zatwierdzono konkretnych modeli, pojemności ani obwiedni.

## D015 — CITY-001a.04 bilans Miasta 1 i NPC tła
2026-11-25; B01–B07 zatwierdzone 7/7: struktura 40/8/10/4/4/5/1, podział dzielnicowy 96, wykaz nieruchomości i specjalizacje, klasy i obwiednie P1–P6, 24 wolne w tym 4 w centrum, cele pojemności 5/8/16/5 z późniejszym dostosowaniem/odbiorem wnętrz, rezerwa 16 664 kafle z obowiązkiem późniejszej kontroli geometrii. Uwaga: część NPC będzie tylko tłem. Rozróżnić populację docelową i pełnoprawną/uprośczoną symulację; proporcje, zasady i powiązanie z miejscami snu w 08; nie uznawać za zmianę zatwierdzonych celów ani zgodę na implementację. [Bilans](../CITY_001a_04_PARCEL_BUDGET.md). STOP użytkownika, 05 nie rozpoczynać; nowy czat, bez programowania i mapy.

## D016 — delegowanie realizacji miasta
2026-11-25; użytkownik polecił zakończyć mikroakceptacje i stworzyć mapę w pełni na bazie MTL i zatwierdzonych ustaleń. Realizować większe partie samodzielnie, zapisywać checkpointy bez przymusowej zmiany czatu; zgłaszać rzeczywiste blokery. D012–D015 pozostają. CITY-001 r1 zapisane w review; wybór modeli/położenia i konkretne korekty asystenta opisane w [raporcie](../CITY_001_R1_BUILD_REPORT.md). Nie jest to akceptacja nieprzeprowadzonych testów, zmiana MDS/MFS, automatyczna migracja ani publikacja produkcyjna.

## D017 — organiczne miasta
2026-11-25; użytkownik wskazał potrzebę organicznej urbanistyki, przecinających się ulic i wejść w różnych kierunkach, potwierdził realizację r2. Przyjęto zasadę różnorodnych kwartałów i frontów w czterech orientacjach, w granicach MFS/BDS; r1 zachowana. Szczegółowe wybory realizacyjne i otwarte testy w [raporcie r2](../CITY_001_R2_BUILD_REPORT.md). Nie jest to końcowy odbiór r2.

## D018 — kolejność mechanik przed integracją fabuły
2026-12-09; użytkownik polecił najpierw wdrożyć rozmowy NPC, ekwipunek i interakcje z otoczeniem, następnie połączyć z zadaniami i fabułą. M12/M07 bez zmian. Najpierw usunąć regresje R4. D018 zastępuje kolejność operacyjną PROLOGUE-001, nie zmienia kanonu.

## D019 — drużyna i walka przed integracją fabuły
2026-12-10; użytkownik polecił najpierw dokończyć mechaniki drużyny i walki, umożliwić przyłączenie Jasona i walkę z orkiem. PARTY/COMBAT przed STORY; M08/M10/M11 i kanon bez zmian. Pierwszy pilot na istniejących markerach Jasona i zwiadowcy, pozostałe markery zachowane. Parametry/wyposażenie robocze, pełny zakres M08/M11 nieuznany za zakończony.

## D020 — półotwarty prolog (wariant B)
2026-12-15; autor wybrał wariant B: początkowa sekwencja z Jasonem obowiązkowa, potem swobodny wybór zadań, metod działania i momentu opuszczenia lokacji. Nie wymuszać rozwiązania obozu. D019 nie unieważnia otwartych testów mechanik. Szczegóły sceny, konkretne dialogi, możliwość rozłączenia drużyny i połączenie świata pozostają do opracowania; decyzja nie zatwierdza jeszcze implementacji ani zmian kanonu.

## D021 — inscenizacja przebudzenia
2026-12-15; autor określił: po slajdach pełne wygaszenie do czerni, stopniowe odsłonięcie mapy z bohaterem leżącym na posłaniu, automatyczna animacja podniesienia, automatyczny dialog Jasona, sterowanie dopiero po zakończeniu rozmowy. Bez ingerencji podczas animacji. D020 pozostaje. Teksty i parametry zdrowia niezatwierdzone; szczegóły czasu i klipów robocze.

## D022 — zakończenie prologu i Brzezina
2026-12-15; autor określił: prolog kończy uratowanie ocalałego, walka z napastnikami i uwolnienie zakładników, po czym bohater z Jasonem i uratowanymi podróżnymi wyrusza do wsi Brzezina. Zmienia warunek wyjścia D020: swobodna eksploracja/metody pozostają, ale nie przejście fabularne przed rozwiązaniem ratunku. Brzezina ma uczyć gospodarki, produkcji i handlu etapami; geografia, mapa, mieszkańcy i mechaniki do osobnych partii. Kapitulacja może być wynikiem walki, nie narzucać zabijania. Szczegóły ratunku i przejścia, balans oraz ewentualne sytuacje porażki do opracowania; nie wprowadzać miękkiej blokady głównej fabuły.

## D023 — automatyczna warstwa wizualna map (AGES)
2026-12-16; autor określił kierunek: mapy, teren, działki i budynki nadal projektowane ręcznie, gra automatycznie dobiera grafiki podłoża oraz mniej istotne elementy tła. Wniosek techniczny: deterministyczna kompozycja z bibliotek, bez zmian logiki MFS. Nazwa AGES, profilowanie, etapy i zasady techniczne są propozycją w [AGES_1.0.md](AGES_1.0.md). Brak migracji istniejących map bez odbioru.

## D024 — zasoby AGES w Asset Managerze
2026-12-16: autor wymaga dostępności grafik wykorzystywanych przez AGES w Asset Managerze. Wniosek techniczny: rejestrować każdy samodzielny asset w bibliotekach ATL/NTL/OTL/FTL/CTL, używać zarządzanych katalogów i audytować ścieżki; nie utożsamiać proceduralnych efektów z plikami. Szczegóły [AGES_1.0.md](AGES_1.0.md).

## D025 — funkcjonalna Brzezina przed R4B
2026-12-16: autor chce najpierw zakończyć Brzezinę i rozbudować możliwie powszechne interakcje gracza z otoczeniem (m.in. siadanie, zbieranie ziół i grzybów). R4B odłożone do odbioru funkcjonalnej Brzeziny. Wniosek wykonawczy: wspólne akcje kontekstowe oparte o MFS i stabilne ID, niezależne od AGES; rzeczywiste skutki i stan M07/M05/M28, zachować zapisy. Etapowanie, nazwa programu oraz balans robocze: [BRZEZINA_INTERACTIONS_1.0.md](../BRZEZINA_INTERACTIONS_1.0.md).

## D026 — modernizacja NPC Miasta 1 przed Brzeziną R4A
2026-12-16: autor polecił najpierw modernizować już istniejący system NPC dla Miasta 1. Wniosek wykonawczy: wznowienie DNS na MFS r2, etapowanie wg zatwierdzonego DNS 2.0, wspólny fundament dla kolejnych lokacji. Brzezina R4A czeka; D025 i D022 (transfer po odbiorze) bez zmian. Nie oznacza akceptacji końcowej mapy r2 ani rezygnacji z MDS/MFS. [DNS](../DNS-ARCHITECTURE.md).

## D027 — Rozdział I, ograniczony transfer kampanii (WIP)
2026-12-22: autor zatwierdził kierunek głównej fabuły (Brzezina, odkrycie magii, Gogos w Mieście 1, klasztor górski i wyprawa z Jasonem po klejnot Adanosa) i polecił wdrożenie z istniejącymi mapami/mechanikami. D022 zachowane. W ramach checkpointu testowego włączono kontrolowane przybycie do r7 po pełnym ratunku i potwierdzeniu, bez zmiany manifestu review/previewOnly, bez ogólnej akceptacji mapy i bez zastępowania roboczego odbioru D025. Dalsza podróż i nowe lokacje pozostają zamknięte do wdrożenia. Zachować dawny DEV oddzielnie. Szczegóły [Rozdział I](../story/CHAPTER_I.md).

## D028 — Klejnoty Adanosa
2026-12-24: autor potwierdził nazwę „Klejnoty Adanosa”. Obowiązuje w dialogach Jasona i Gogosa oraz w dzienniku.

## D029 — harmonogram produkcyjny do 1.0
2026-12-26; status: zaakceptowany przez właściciela projektu (polecenie zapisania harmonogramu w dokumentacji dla przyszłych czatów). Źródło: audyt Alpha 0.4.2.20 na podstawie HEAD a3949c6 i GDD/GMS/MDS/MFS/Lore Bible; zatwierdzona roadmapa [PRODUCTION-ROADMAP-1.0](../PRODUCTION-ROADMAP-1.0.md). Kolejność: 0.4 fundamenty RPG (następna 0.4.3 Quest System 2.0), 0.5 żyjący świat, 0.6 gospodarka i majątek, 0.7 wojsko/polityka/dynastie, 0.8 magia/fabuła/oprawa, 0.9 beta wyłącznie testy/naprawy/statystyki/balans/optymalizacja, 1.0 wydanie. Minigry, czytelne książki, codzienne aktywności, transport i odzyskiwanie/renowacja wozów w 0.5. Rozbudowywać istniejące mechaniki, nie tworzyć duplikatów. Zastępuje wcześniejszy harmonogram wydawniczy, nie wymagania GDD/GMS/MDS/MFS, kanon ani warunki odbioru. Rozszerzone liczby zawartości pozostają celami roboczymi, konkretne projekty mechanik i fabuła do opracowania. Nie oznacza wdrożenia ani rozpoczęcia 0.4.3.

## D030 — AGES dla nowych lokacji pobocznych
2026-12-28: właściciel polecił wykorzystanie istniejącego systemu generowania otoczenia w każdej nowej lokacji pobocznej. Obowiązuje AGES oraz istniejące katalogi i profile biomów. MFS/MDS określa stałą geometrię, przejścia i kolizje; AGES tworzy wygląd, nie zmienia mechanik. PMG pozostaje osobnym zakresem D029.

## D031 — przyspieszenie produkcji i praca równoległa
2027-01-01: właściciel zatwierdził zmianę procesu produkcyjnego: niezależne moduły rozwijać równolegle pod nadzorem koordynatora; jedno polecenie obejmuje spójny pakiet prac, nie pojedynczą mikroaktualizację. Zachowywać źródłowe checkpointy WIP, nie publikować nowych aliasów i wersji PWA dla każdej części; generować wydanie po integracji pakietu. Testy celowane podczas implementacji, integracyjne po złożeniu, pełne CI i bramki wydania przed scaleniem. Raport zbiorczy na pakiet; zapis pamięci produkcyjnej przy checkpointach. Szybkość nie uchyla wymagań GDD/GMS/MDS/MFS, kanonu, stabilności zapisów, bezpieczeństwa gospodarki, kompatybilności i odbiorów. 1.0 nadal zawiera komplet głównych mechanik w ograniczonej zawartości; 2.0 ukończony świat/fabuła, 3.0 rozwój. [Proces produkcyjny](../PRODUCTION-WORKFLOW-FAST.md).

## D032 — optymalizacja wydania, QA i startu sesji
2027-01-02: właściciel polecił dalszą optymalizację procesu przed kolejnym etapem gry, bezpośrednio na GitHub. Kompaktowy generator reużywa wyłącznie istniejące dokładne bajty aliasów, przebudowuje zależnych importerów, zachowuje jeden URL na aktywny moduł i pełną listę offline. Pełny wariant awaryjny `--full`. CI rozdziela długie testy bez redukcji listy, cache Chromium wg wersji, anuluje zastąpione przebiegi tego samego refa/zdarzenia; pełna weryfikacja aktualnego SHA nadal konieczna. Szybki, lokalny, tylko odczytowy checkpoint `production-status.mjs` ogranicza odczyt kontekstu. Brak nowej wersji gry, zmiany fabuły, mechanik lub zakresu D029. [Procedura](../PRODUCTION-WORKFLOW-FAST.md).
