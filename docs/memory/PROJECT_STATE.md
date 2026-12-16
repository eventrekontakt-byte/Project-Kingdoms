# Stan produkcji — Project Kingdoms

2026-12-16 | AGES-002 WIP, Alpha 0.3.168: organic rural-temperate v2 (v1 zachowany). Wspólna wizualna maska materiałów, ciągłe wagi 4 sąsiadów z narożnikami i warp <=0.13m/oś, bank/silt, most bez spill, 4m atlas mieszanych tekstur, relief po filtrze 5×5 i interpolacji, 22 finish cells w masce zamiast roundRect, 4 podłużne koleiny z medialnych linii dróg zamiast NTL pasków; woda FX tylko wnętrze rzeki. Chunk 16×16, 24px/m detail, 12px/m overview, cache <=12. MFS/save/mapa r1 bez zmian; Brzezina/legacy bez opt-in. Node 49766946650 PASS: 0 ERROR/3 WARNING/1 INFO, 989 dekoracji seed123456, 993 blended samples/297 shore, max delta relief .000067; v1 i determinism PASS. Browser podstawowy 49766946650 PASS (zrzuty 16982303610 obejrzane); rozszerzony 49767005027 pixel seam 27648 px/0 różnic PASS i wejście b001, FAIL wyjście przed końcem loading. Test czeka na overlay.hidden; nagłówek wersji poprawiony. Retry 49767539485 PASS (45 kroków, portal w obie strony, rzeka portrait, seam 0/27648, save/seed); artefakt 16983911401 obejrzany. Brzezina 49767539459 PASS; pełny CI 49767539479 w toku. Commit 0f06790. Poprzedni full CI 0.3.167 49764461487 PASS. Pages/art/Android/offline otwarte; następnie QA i odbiór autora.

2026-12-16 | AGES-TEST-001A–D WIP, Alpha 0.3.167: ages_test_001 r1 manual/review, 112×96, meandrująca dolina, 8 wysokości, 3 drogi/866 kafli, 3 działki, 4 budynki/4 wnętrza, 27 brzóz, 39 stanowisk, 726 wody/42 mostu, pole 126 i pastwisko 80 m². Osobny loader final MFS + rural; brak world.json. AGES rural-temperate v1 przez wspólne parametryzowane renderery Brzeziny: seed tekstur/NTL/wariantów ATL/NTL, relief, przejścia, cienie/woda/LOD, deterministyczny plan; legacy seed 0. Menu DEV nowy seed/ten sam/wznów, osobny zapis i diagnostyka. Node CI 49764461517 job 153307298659 PASS: 0 ERROR/3 WARNING/1 INFO, 5 scen, seed 123456 1022 dekoracje/87 obrazów/22 wykończenia, różne seedy bez mutacji danych. Chromium 49764461517 PASS (nowy/ten sam seed, ruch, własny save/reload, overview, izolacja; artefakt 16983200437); pełny CI 49764461487 w toku. Commit 05243d9. Pages, realny Android/offline, odbiór art i uniwersalny rdzeń/profilowanie nadal otwarte.

2026-12-16 | D023 / AGES-001: autor chce ręcznie projektowanych map logicznych z automatycznym doborem podłoży i drugorzędnego tła. Kontrakt proponowany w AGES_1.0.md (profile/seed/wykluczenia/override/cache); Brzezina pilot, bez zmian MFS i migracji zapisów. P2F3 0.3.166 Node 49761053353, Chromium 49761098385 i pełny CI 49761107885 PASS. AGES jeszcze nie wdrożony; następny AGES-001A audyt i ekstrakcja wspólnego rdzenia, odbiór art/Pages/Android otwarte.

2026-12-16 | BRZEZINA P2F3 WIP, Alpha 0.3.166: 34 budynki/37 progów wg portali, 37 tras do dróg <=8 kroków (w tym wejścia przy drodze), 144 kafle wykończeń (approach/threshold/apron) tylko na darni, bez obcych działek/obiektów/stacji, 89 statycznych cieni (34 budynki/55 drzew). Warstwa wizualna w cache; NTL 1297 dekoracji po odsunięciu od wejść, 42 SVG; mapa/kolizje/save bez zmian. Node 49761053353 PASS (final MFS 0 ERROR/10 WARNING/1 INFO; rzeczywista przechodniość tras). P2F2 pełny CI 49760319035 PASS. Commit 40b4361; browser 49761098385 PASS i pełny CI 49761107885 PASS. Pages/Android/art/offline/teren Viewer otwarte. Następnie QA P2F3, odbiór art i korekty, P3/R4B po odbiorze.

2026-12-16 | BRZEZINA P2E3 WIP: OTL 1.5, 64/64 obiekty (8 modeli), 7 studni, 3 kramy, 2 ławy, koryto, 7 stogów, 30 płotów/231 m/86 segmentów (15 poziomych i 15 pionowych), 14 narzędzi/stanowisk pola. Wariant plain, ścisły typ/footprint/blocking, segmenty w obrysie, wspólne obrazy, fallback, inspekcja i tryby Viewer; 50 blokujących i 26 stanowisk bez zmian. P2E2 pełny CI 49751656957 PASS. Commit c2a2e0b, Brzezina CI 49753605379 PASS (Node r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, OTL 64/64, 86 segmentów, 26 stanowisk); pełny CI 49753625161 otwarty. Pages/Android/art otwarte. Następnie P2E4 runtime, P2F odbiór, P3 transfer.

2026-12-16 | BRZEZINA P2E2 WIP: NTL 1.1, 55 istniejących brzóz (3 warianty), 14 pól/6 gatunków i 18 grafik growing, 21 unikalnych obrazów; deterministyczne warianty, kotwica drzewa, margines/rowSpacing/clip pól, LOD z<3 proceduralny, fallback, wspólny cache obrazów. MFS/kolizje/mapa/save bez zmian; brak krzewów w danych r7, bez dosadzania. P2E1 CI 49749991828 FAIL na powrocie z wnętrza; przywracamy zapamiętany tryb zewnętrzny. Nowe testy Node i Chromium; commit 65b4d1e, Brzezina CI 49751629971 PASS (Node r6/r7: 0 ERROR/10 WARNING/1 INFO, rural 0, NTL 55/55, 14/14, 589 kafli, 21 obrazów); pełny CI 49751656957/Pages/Android/art otwarte. P2E3 OTL potem P2E4 runtime.

2026-12-16 | BRZEZINA P2E1 WIP: ATL 1.4 binding 34/34 brył r7, 25 unikalnych, orientacje 0/90/180/270=12/9/8/5; exact MTL id@version + footprint, v1, fallback techniczny, deduplikacja obrazów i tryby Graficzny/Hybrydowy Map Viewer; r6 i geometria/save bez zmian. Regresje r6/r7 (14 pól, 1 pastwisko r7), transformacje Canvas i test Chromium przełączania scen. QA1 campaign-browser przeszedł, CI 49748064524 FAIL stare liczniki OTL/ATL/NTL; poprawiono 245/79/95 z katalogów. Commit P2E1 378966e, CI Brzezina 49749967017 PASS (Node r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, ATL 34/34 i 4 orientacje); CI runtime 49749991828 nadal otwarty. Pages, rzeczywisty render/Android i art review otwarte. P2E2 OTL/NTL i runtime dopiero po QA.

2026-12-16 | ASSET-EXP-001 R1C QA1 WIP: CI 49662122258/49662195832 FAIL; log campaign-browser: Beta utworzony z hair=long, stara asercja beard. Poprawiono jedną asercję, zachowano pełne deepEqual, runtime/save bez zmian. Commit 1cee16a, odczyt main potwierdza poprawkę; CI 49748064524 w toku przy kontroli. Pages R1C/QA art/Android/P2E otwarte. Najpierw pełny CI, następnie R2 i P2E, P3 po odbiorze.
2026-12-15 | Alpha 0.3.161 | main | CMS 1.0.
Pełna historia i poprzednie wersje dokumentu w Git (0.3.73 5475a1bba83334fcae78a9776083d9edbe697a62) oraz DEVELOPMENT_LOG. GDD/GMS/MDS/MFS na żądanie; Lore Bible pełne niedostępne, zatwierdzony kontrakt prologu docs/story/PROLOGUE_001.md.

## MTL / Miasto 1 / świat
MTL II-A 67, II-B11 163 modele, II-B12 33 pozycje (19 korekt, 14 wyjątków), II-B13 r15 zintegrowana, II-B14 final MFS 0 ERROR/0 WARNING/1 INFO; nie pełny odbiór. 163 modele/229 kondygnacji/628 pomieszczeń/2585 obiektów/5164 dekoracji/2906 stanowisk/191 definicji mebli. R15 zamrożona, maps/review.json, r1–r14 zachowane. D010: E01–E14, C01–C02 zatwierdzone warunkowo; E04 198-18=180 wyjaśnione statycznie. [Raport](../MTL_R15_CLOSURE_0.3.44.md), [decyzje](../MTL_R15_DECISIONS_0.3.44.md). Pozostałe warunki: maska E04, dojścia, logistyka pionowa, konie, garbarnia, dostęp, IDS_PROGRAM/MDS_MANUAL, RDS_VEHICLES/NPC_RUNTIME, realny Node r14/r15, wizualny odbiór. Bez ponownego masowego audytu.
CITY-001a D012–D017, [r2](../CITY_001_R2_BUILD_REPORT.md): 192×192, 96 działek (72/24), 79 budynków, 127 kondygnacji, 400 deklarowanych miejsc snu, 22 drogi, 77 stref NPC, 4 bramy i 3 wyjścia, 24 NPC tła. R1 zachowana; MFS runtime, schema10 migracja z kopią legacy, kolizje/portale/wnętrza/rezerwacje działek, mapa świata. Odbiór road017, pełny F3, DNS, logistyka i prawa dostępu otwarte. DNS wstrzymany do stabilizacji. UI DEV/GRACZ, sterowanie D-pad/joystick/klawiatura, kamera, minimapa, ścieżki, zegar, lokalne zapisy.
## Asset Manager
FTL/ATL/OTL/CTL/NTL współdzielone; ASSET-001–010D, Viewer 2.0, Manager 3.0, warianty i override, grafika wnętrz i natury, cache/offline. NTL 1.0 71 typów/297 SVG (26 z wariantami zbioru). Brak pełnych portretów/ekwipunku, odbiór stylistyki otwarty. Nie tworzyć drugiej biblioteki.
## Kampanie / prolog
GAMEPLAY-001A–C-R3: 20 lokalnych slotów, autozapis 300s, DEV/legacy oddzielne; 7 ras/21 sylwetek, 36 opcji Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2; brak pełnego IndexedDB, Ironman, eksport/import, wieku/płci i pełnych modyfikatorów. 001D R1 bagaż, 001E R1 karta.
PROLOGUE-001A: Minarol 427 IV, karawana, zasadzka Orków, ratunek Jasona; 6 slajdów/TTS roboczo, pending/complete. MAP-START-001 R1–R4: Skalisty Przesmyk 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING dla review r2, dostęp 1×1 i 2×2; final MFS nadal otwarty. Odbiór Alpha 8 zrzutów, nie final; drogi kanciaste i zimny sektor CPU 43,6 ms. Render ATL/FTL/OTL/CTL/NTL, LOD overview 1152², cache 12 chunków, pan 12→4 alokacji. R4 nowe kampanie spawn 81,85, wcześniejsze bez migracji, mapa świata/teleporty w kampanii zablokowane, DEV osobno. Wyjście i symulacja NPC prologu niezaimplementowane.
D018: najpierw DIALOGUE, INVENTORY, INTERACTION, potem QUEST i STORY; PARTY/COMBAT/TUTORIAL i 001D/001E według zależności. DIALOGUE-001A/B: grafy autorskie, Jason/cywile, pamięć kampanii i warunki; stare rozmowy zachowane; bez questów. 0.3.73: CTL prewarm, modal rozmowy, kamera 460 ms, SW bez auto-reload.
## Źródła
[BACKLOG](BACKLOG.md), [ROADMAP](ROADMAP.md), [DECISIONS](DECISIONS.md), [DNS](../DNS-ARCHITECTURE.md). Nie powtarzać zamkniętych partii; fizyczny Android, odbiór artystyczny i final MFS otwarte.

0.3.75–89: dialogi M12, inventory M07, potrzeby M10, Lifepath, karta, obserwacje, quest M13 i dziennik; CI/Pages success.

0.3.90–99: drużyna, walka, yield, joystick, A*, HUD, CTL, loot, gear, leczenie, crit/AI; CI/Pages success.

0.3.100 COMBAT-001G R1: łuk/strzały/LOS/odzysk/assist, CI/Pages success; legacy bow/arrow fix 0.3.101.

0.3.103: DEV reset osobno, spawn 81,85, cache/chord fix; historia testów w Git.

0.3.104–105 POLISH: bufor joystick/D-pad, keyboard guards, cache, CI/Pages PASS 0.3.105.

0.3.116: włócznia/halabarda, DEV/CTL, CI/Pages PASS.

0.3.117–123: typy M08, XP M05, grupowe AI i osłona strzelca; CI PASS.
0.3.125–127: profile AI, rozbrojenie/niewola/eskorta; CI PASS.
0.3.128–130 intro/prolog PL, 13 kart, 6 WebP; CI PASS 0.3.128, grafika/Android otwarte.

0.3.129 R3: dialog jeńca, CI/Pages PASS 49335403895/49335402197; dalsze prace wstrzymane.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0, menu/offline, CI PASS 49350192507; Pages upload PASS 49349244973; Android otwarte.
0.3.132 R1A: 3 gatunki, 10 ID, AI, 6 surowców; CI FAIL licznik ITEM, poprawione w 0.3.133. Jeńcy odłożeni.
0.3.133 R1B1: polowanie M08, tusze M07, trwały loot, UI; CI/Pages PASS 49376341141/49376338561.
0.3.134 STARTUP-001: splash/progress, gest, OST i intro przy każdym starcie; prolog bez zmian; CI PASS 49382411442, Pages PASS 49378920300; Android/offline otwarte.
0.3.135 ANIMALS-001 R1B2 WIP: 3 atlasy SVG, 4 kierunki×5 klipów×4 klatki=240 klatek, 12 idle, wspólny katalog/renderer, interpolacja, trafienie/śmierć, fallback R1A, CTL wyszukiwarka + odtwarzacz w Asset Managerze, cache. Art review; edycja atlasów przez repo. CI/Pages/Android otwarte. Dalej odbiór i M05/dzik.
2026-12-15 | Alpha 0.3.136 AUDIO-002 R1 QA: 4 zatwierdzone MP3 (Git blob identyczny z lokalnymi); OST1 start/menu, OST2 domyślna eksploracja, OST3 Skalisty Przesmyk/podziemia/ruiny, OST4 aktywny M08 z 5 s hold; crossfade 1.4/2.6 s, pamięć głośności/wyciszenia, pauza tła i narracji kampanii, cache audio niezależny od shell; OST1 preload, pozostałe po geście. Brak zmian save. Testy policy/hash, Chromium offline i M08 zaktualizowane; CI/Pages/odsłuch Android otwarte. ANIMALS R1B2 nadal WIP; 0.3.135 CI/Pages PASS 49404178052/49404176407.
2026-12-15 | Alpha 0.3.137 CIN-INTRO-001 R3 / MENU-001 R1 WIP: PC/mobile pełne kadry contain, pływające okno narracji z przewijaniem i ukryciem, 6 kart intro (160 s), logo jako osobny fade 4.1 s, menu z pejzażem isolation i lewym panelem CRPG; wszystkie funkcje, prolog, OST i save zachowane. CI/Pages/odbiór fizyczny otwarte. Poprzedni 0.3.136 CI/Pages PASS 49503295969/49503294544.

2026-12-15 | Alpha 0.3.138 STARTUP-001 R2 QA: wspólny ciemno-złoty styl boot/ready, identyczny emblemat i podpis produkcji, rzeczywisty progress 4 etapów, gotowość z przyciskiem oraz kliknięciem całej planszy, analogiczny panel ładowania kampanii. Bez zmian mechaniki startu/OST/narracji/save; bez nowych assetów. Cache 03138, test layout 3 viewportów; CI/Pages PASS 49507079781/49507076469; Android/odbiór otwarte. 0.3.137 CI/Pages PASS 49506261747/49506259989; użytkownik pozytywnie ocenił wygląd intro/menu.

2026-12-15 | Alpha 0.3.138 STARTUP-001 R2 QA: HEAD 5237292, CI PASS 49507079781 (Node/Chromium/offline), Pages build/deploy PASS 49507076469. Fizyczny Android i wizualny odbiór loading otwarte. PROLOGUE-002 R2 WIP: kontrakt 6 kadrów, 105 s, WebP 1600×900, cache/hash/testy; bez nowych assetów i zmian runtime. Następnie produkcja i odbiór ilustracji.

2026-12-15 | Alpha 0.3.139 PROLOGUE-002 R2 QA: autor zatwierdził sześć ilustracji; WebP 1600×900, 1 628 542 B, wszystkie 6 Git SHA zgodne z lokalnymi plikami. Ścieżki v2, cache 03139, wersje importów i regresje hash/wymiarów/Chromium offline; v1 i intro zachowane, tekst/czas 105 s, muzyka i save bez zmian. CI/Pages oraz odbiór Android otwarte. Kolejno dedykowane tło menu / odbiór.

2026-12-15 | Alpha 0.3.140 ENVIRONMENT-001 R1 WIP + QA: 0.3.139 Pages PASS 49521462592, CI FAIL 49521464992 (brak legacy narrative 1.2.0 w cache); przywrócono alias. GMS M28 360/4×90, deterministyczna dobowa pogoda, HUD i prototyp atmosfery na zewnątrz; minimapa kampanii 3 stany, LOS, pamięć mapa/piętro w opcjonalnym polu schema10, DEV bez mgły. Nowe testy Node, CI/Pages/Android otwarte. Pełna maska gry/strategiczna, sezonowe assety i efekty mechaniczne następne.

2026-12-15 | Alpha 0.3.141 PROLOGUE-002 HOTFIX: zgłoszenie Android, nieaktywne przyciski prologu. 0.3.140 Pages PASS 49522877599, CI FAIL 49522880255 (campaign-browser: 1/6 zamiast 2/6). Przyczyna: dwa URL modułu narrative (1.2.0/1.2.1), niezależne instancje ESM nadpisywały onclick. Jeden narrative 1.2.1 i startup-intro 1.2.1, cache 03141, zachowano starsze aliasy. Regresja statyczna jednego URL i dotykowe testy pion/poziom wszystkich przycisków; CI/Pages/Android otwarte. Bez zmian ilustracji, fabuły, save i ENVIRONMENT R1.

2026-12-15 | Alpha 0.3.142 ENVIRONMENT-001 R2A WIP: autor potwierdził przyciski Android; 0.3.141 CI/Pages PASS 49523738387/49523736480. Mgła planszy Skalistego Przesmyku w kampanii: maska 384×384, nieodkryte krycie 100%, pamięć alpha180, miękki brzeg wewnątrz widoczności. Wspólny LOS/minimapa, filtrowanie aktorów/fauny/loot/FX i śladu trasy, zapis schema10, DEV bez maski, bez zmian AI/kolizji. CI/Pages/Android otwarte. R2B pozostałe mapy i kontrola wiedzy.

2026-12-15 | Alpha 0.3.143 PERF-001 R1 WIP: Android zgłasza lag; R2A CI/Pages PASS 49527602107/49527600467. Cull przed renderem: indeks sum odkrycia O(1), pomijanie nieodkrytych sektorów, statycznych sprite/cieni z uwzględnieniem anchorów, wody/ognia poza obserwacją; ograniczone animacje aktorów, overview kampanii na żądanie, DEV bez mgły. Shared assety nadal dekodowane z góry; częściowo odkryty chunk budowany w całości. Testy liczników i cache, bez pomiaru FPS Android; CI/Pages otwarte. R2: profilowanie, budżety DPR/assetów wg pomiarów.

2026-12-15 | Alpha 0.3.143 | STORY-001 preprodukcja WIP: autor chce przejść do fabuły przesmyku. PERF R1 CI/Pages PASS 49529397473/49529394927, fizyczne FPS i dalsza optymalizacja otwarte. R2A mgła działa wg autora; ENV R2B/R3/R4 otwarte. Odczyt PROLOGUE-001, Lore Bible 0.3, GMS M12–14, 7 POI i dialog/quest pilot. Projekt rozdziału w docs/story/STORY_001_DRAFT.md, niezatwierdzony; bez zmian runtime, zapisów i kanonu. Najpierw ustalić decyzje narracyjne i dialog przebudzenia.

2026-12-15 | Alpha 0.3.143 | STORY-001A WIP: autor zatwierdził wariant B (D020): obowiązkowa początkowa sekwencja z Jasonem, potem swoboda zadań/metod/momentu wyjścia. Projekt przebudzenia i rozgałęzionego dialogu zapisany w docs/story/STORY_001A_AWAKENING.md; teksty, animacja, stan zdrowia i integracja robocze, bez zmian runtime. PERF R1 CI/Pages PASS 49529397473/49529394927; dalsze FPS/ENV otwarte.

2026-12-15 | Alpha 0.3.144 STORY-001A R1 QA: autor zatwierdził inscenizację D021. Wygaszenie slajdów do #000 (także skip), czarny handoff przez przygotowanie mapy, fade-in, bohater na istniejącym posłaniu (80,86–87), CTL sleep/rise (12 klatek, 8 fps)/idle/walk, powrót wizualny do spawn 81,85, auto-dialog Jasona, blokada input/symulacji aż do zamknięcia rozmowy. Stan awakening pending/complete tylko nowe kampanie; legacy/DEV bez zmian. Dialog tymczasowy bez rekrutacji z dystansu, quest/zdrowie/audio środowiska do R2. CI/Pages/Android otwarte. PERF/ENV nadal otwarte.

2026-12-15 | Alpha 0.3.145 STORY-001A R2 QA: 0.3.144 Pages PASS 49537463632; CI FAIL 49537465243 (touchControls widoczny w przebudzeniu); jawne ukrycie/inert. Wieloczęściowe węzły dialogu, Kontynuuj i licznik, odpowiedzi dopiero po ostatniej stronie, bez zmian pamięci przy przewijaniu; osobny dialog otwarcia Jasona z ratunkiem, Minarolem/Złotym Paktem, dawną służbą i 6 gałęziami Lifepath, bez spoilerów. Zakończenie po obowiązkowym rdzeniu i opcjonalnych pytaniach; normalne dialogi/rekrutacja w zasięgu bez zmian. Quest, zdrowie, rekrutacja w scenie otwarte. CI/Pages/Android do odbioru.

2026-12-15 | Alpha 0.3.146 STORY-001A R2 HOTFIX: autor zgłosił przycięcie długiej wypowiedzi/odpowiedzi na Androidzie. 0.3.145 CI/Pages PASS 49539815935/49539814580. Panel ma jawną wysokość i grid minmax(0,1fr); tekst oraz lista odpowiedzi niezależnie przewijane, pojedynczy Kontynuuj stale dostępny, fokus i klawisze przewijania. Test Chromium: Złoty Pakt, 320×568/853×394, długi tekst 24px, gest dotykowy CDP, zasięg przycisku i lista odpowiedzi. Bez zmian dialogu/quest/save. CI/Pages/Android otwarte.

2026-12-15 | Alpha 0.3.147 STORY-001A R3 QA: 0.3.146 CI/Pages PASS 49542302364/49542299861, autor przyjął poprawkę. Pamięć UI used per NPC/kampania (osobno od choices/seen), przygaszenie wybranych opcji bez blokady, wspólne tematy i legacy fallback. Jason: powracające pytania przez rozmowę drużynową, zaproszenie w finale przebudzenia, rekrutacja przy zapisie zakończenia (wyjątek tylko scena/spawn/pending, idempotentny). Starsze kampanie bez przymusu rekrutacji, DEV i zwykła bliskość bez zmian. Testy Node/Chromium/offline dodane; CI/Pages/Android otwarte. Quest/zdrowie dalej.

2026-12-15 | Alpha 0.3.148 STORY-001B R1 QA: 0.3.147 CI/Pages PASS 49547109739/49547106409. D022: prolog kończy się ratunkiem rannego, walką z napastnikami, uwolnieniem zakładników i wspólną podróżą do Brzeziny; nie opuszczać przed rozwiązaniem. Main Na rozdrożu auto po przebudzeniu, śledzenie, odkrywanie celów, wraki/bagaż/ślady, osobny dialog rannego, narracyjna pierwsza pomoc i relacja o uprowadzonych, cel zwiadowcy z realnego stanu walki. WIP: quest nie kończy się po zwiadowcy, eskorta/obóz/uwolnienie/wyjście i Brzezina jeszcze nieaktywne. DEV/legacy bez wymuszania. CI/Pages/Android otwarte.

Alpha 0.3.149 STORY-001B R2 WIP: czterech aktorów obozu na istniejących markerach, AI/loot/kapitulacja i cel z realnego stanu, bez dowódcy. CI/Pages/Android i balans niezweryfikowane. R3/R4 otwarte.

2026-12-15 | 0.3.149 R2 QA: Pages PASS 49551281872; CI 49551282607 FAIL stary kontrakt continuationPending po zwiadowcy. Zaktualizowano regresję: wymagane cztery realne aktory na rzeczywistej mapie, kapitulacja i brak przedwczesnego finału. Ponowny CI otwarty; R3/R4 nadal otwarte.

2026-12-15 | Alpha 0.3.150 R3 WIP: akcja klatki, 3 cywile oraz powrót po rannego, lokalne podążanie poza walką, trwałe rekordy aktorów, cele M13. Bez członkostwa party i bez mechaniki jeńców. R2 poprawka Pages PASS 49551551888, CI w toku przy rozpoczęciu. R3 CI/Pages/Android, trasa, wydajność i odzyskanie grupy otwarte; R4 brak mapy Brzeziny.

2026-12-15 | 0.3.150 R3 QA: R2 CI/Pages PASS 49551553625/49551551888; R3 Pages PASS 49552004673, CI FAIL 49552006461: test used (20,23), outside cage interaction radius. Test now checks walkable adjacent tiles and reports actual rescue rejection. CI rerun pending; R4 remains blocked by missing Brzezina map.

2026-12-15 | Alpha 0.3.151 R3 WIP: cywile ustępują bohaterowi jak Jason, ruch diagonalny z istniejącą kontrolą narożników, pełny budżet wyszukiwania lokalnej mapy dla eskorty, ponawianie z cooldown, test ustępowania/podążania. R3 poprzedni CI przeszedł testy Node, browser w toku przy odczycie. Nowy CI/Pages/Android, pełna trasa i wydajność otwarte; R4 brak mapy Brzeziny.

2026-12-15 | Alpha 0.3.152 R4A WIP: żywy Jason i czterech cywilów w promieniu 6 pól, brak walki, wszystkie wcześniejsze cele, rozmowa końcowa Jasona i trwała decyzja o podróży. Quest celowo pozostaje in_progress do prawdziwego przejścia. R3 0.3.151 Pages PASS 49553296193, Node PASS, browser w toku przy odczycie. R4B wymaga mapy Brzeziny, transferu i QA; Android i pełna trasa otwarte.

2026-12-15 | BRZEZINA-001 P0: program roboczy 120×120, 48 parceli/24 zabudowane, 1 MQ/6 SQ/12 generatorów potrzeb, 3 alternatywne nadania i budowa etapowa. docs/BRZEZINA_001_PROGRAM.md. Bez implementacji mapy i mechanik. R3 CI PASS; R4A CI FAIL w finale (49553726516), Pages PASS; poprawić przed transferem.

2026-12-15 | BRZEZINA P1 r1 WIP: 120×120, 48 parceli (24 planowane zabudowy), 7 dróg, rzeka, most, las, plac/pastwisko, trzy zarezerwowane parcele; statycznie sprawdzono granice, brak nakładania i fronty. Preview/review, brak budynków, runtime i pełnego MFS. R4A QA: fixture scout uzupełniono x/y, diagnostyka predykatu; CI niezweryfikowane. P2 po odbiorze P1.

2026-12-15 | BRZEZINA P1 r2 WIP: na żądanie użytkownika odrzucono kurnikowy układ r1, zachowano archiwum. Kręty trakt, 9 połączonych dróg, rzeka/most, plac, strefy pól, naturalne zadrzewienia i podniesienia, 48 nieregularnie rozlokowanych parceli, 24 przypisane funkcje i 3 granty z tymi samymi ID. Wstępne maski i kontrola geometrii; r2 review, bez budynków i runtime. Następnie P2 wyposażone budynki, MFS/odbiór i transfer.

2026-12-15 | BRZEZINA P2 r3 WIP: organiczny układ r2 zachowany, 33 brył budynków na 24 parcelach, plan 39 kondygnacji MTL i portali w authoring/interior-plan.json. Brak stajni na p001. Profil buildings, wnętrza jeszcze nie skopiowane, runtime/transfer otwarte. Następnie kopiować wnętrza partiami i dopiero podnieść profil.

2026-12-15 | AUDIO-003 R1 WIP: SFX proceduralne, UI, kroki, miks przestrzenny, ustawienia lokalne, offline. OST/save bez zmian danych. CI/Pages/odsłuch otwarte; nagrania naturalne później.

2026-12-15 | 0.3.154 QUEST-HUD/JASON-REACT R1 WIP: tracker, znaczniki mapy/minimapy, kolejka reakcji na cele, pamięć odpowiedzi, test policy i korekta oczekiwania audio. CI/Pages/Android otwarte.

2026-12-15 | 0.3.155: tracker fallback, stale okno, TUTORIAL-001 R1 10 tematów, pomoc ?, pamięć urządzenia, offline; QA otwarte. 0.3.154 CI/Pages PASS.

2026-12-15 | 0.3.156 BOOT-RECOVERY R1: zgłoszenie boot 0%; prawdopodobny konflikt starego cache quest-feedback 1.0.0 i nowego eksportu chooseActiveTask. Import 1.1.0, nowy shell, diagnostyka i retry bez kasowania zapisów; CI/Pages/upgrade QA otwarte. 0.3.155 CI/Pages PASS.

2026-12-15 | 0.3.157 MENU-002/CREATOR-002 WIP: przeciwległe panele, DEV i muzyka uporządkowane, pergamin, stały podgląd CTL i wskaźnik etapów. Bez zmian mechaniki/save. CI/Pages/odbiór otwarte. 0.3.156 CI/Pages PASS, boot potwierdzony przez użytkownika.

2026-12-15 | 0.3.158 RENDER-SEAM R1: zgłoszone ciemne linie przy ruchu, prawdopodobne szczeliny chunków przy ułamkowym DPR; snap krawędzi w backing-store, test pikselowy, wersje importów/cache. CI/Pages otwarte.

2026-12-15 | 0.3.159 CREATOR-002 R2: kafelki ras/sylwetek/fryzur/palet/kierunków, test kliknięć, cache. Brak niezależnych kolorów skóry i włosów; 0.3.158 CI FAIL overview idle frame threshold, Pages PASS.

2026-12-15 | 0.3.160 CREATOR-002 R3: niezależny zarost i kolory, CTL/renderer/save, legacy kompatybilny, QA otwarte.

0.3.161 CREATOR-002 R4 WIP: włosy/zarost/skóra niezależne, zielony/niebieski, QA otwarte.

2026-12-15 | BRZEZINA P2 r4 WIP: 33 budynków, orientacje {"0":12,"90":8,"180":8,"270":5}, 6 rzeczywistych obszarów upraw 1010 kafli poza parcelami budowlanymi, 6 kompleksów gospodarczych i studni. Zachowane trzy granty. Plan wnętrz/portali przeliczony, fizyczny import jeszcze otwarty. Profil buildings; pełna walidacja MFS/rural, wizualny odbiór, stajnia, runtime otwarte. HEAD 0.3.161 CI FAIL asset-catalogs (odrębna regresja).

2026-12-15 | BRZEZINA P2 r5 WIP: uprawy na p002,p010,p011,p013,p014,p015,p016,p017; sześć zagrodowych parcel wydzielonych obok pól, młyn/piekarnia/dom przeniesione na wolne parcele. 1658 kafli upraw, 14 pól, 33 budynków, 46 parcel standardowych, 3 granty bez zmian. Statyczna geometria PASS; pełny MFS, import wnętrz i runtime otwarte.

2026-12-15 | BRZEZINA P2C r6 WIP: import wszystkich 39 kondygnacji MTL z obrotami, 383 obiekty, 725 dekoracji, 407 stanowisk, 39 portali. Manifest/review r6 połączone; 33 budynki, 14 pól/1658 m², 3 granty zachowane. Dodany tests/brzezina-map.mjs i niezależny workflow MFS/rural. Pełny test, publikacja i odbiór wizualny niepotwierdzone. R5 Pages PASS, główny CI FAIL. Następnie QA wnętrz, stajnia, pastwiska/ogrodzenia/plac, transfer.

2026-12-15 | BRZEZINA P2D r7 WIP: stajnia p055/b034 na południowo-zachodniej drodze (ok. 41 m w linii prostej od karczmy), zastępuje wolną p042, 34 budynki, 40 kondygnacji, 392 obiekty wnętrz, 743 dekoracje, 416 stanowisk wnętrz, 40 portali. Plac: studnia, 3 kramy, 2 ławy; 1 pastwisko 30 m², koryto, 7 stogów, 30 odcinków płotów, 14 stanowisk upraw. 119 obiektów infrastruktury, pola 14/1658 m², 3 granty bez zmian. Statyczny test dostępu PASS; dedykowany CI r6 PASS (0 ERROR/10 WARNING, rural 0), Pages r6 PASS, r7 QA i publikacja do potwierdzenia. Drugie pastwisko nie zmieściło się bez kolizji; zwierzęta runtime, odbiór art i transfer P3 otwarte.

2026-12-15 | ASSET-EXP-001 R1A/B WIP: Rural Expansion Pack — OTL 1.5 +32 typy/96 SVG, NTL 1.1 +24 typy/144 SVG (18 natura, 6 upraw × 5 stanów × 3 warianty), ATL 1.3 +12 materiałów/36 SVG. Razem +68 definicji/+276 SVG, wszystkie ścieżki sprawdzone w Git. Tagi i filtry Managera, korekta nieaktualnych asercji CTL 33/7. Brzezina r7 MFS PASS (0 ERROR/10 WARNING, rural 0), Pages PASS. Asset CI/Pages R1B w toku; grafiki review, brak integracji z rendererem Brzeziny. Następnie QA art, dalsze warianty architektury/OTL/NTL, P2E binding runtime i Map Viewer; P3 po odbiorze.

2026-12-15 | ASSET-EXP-001 R1C WIP: ATL 1.4, 36 brył zgodnych z MTL (25 unikalnych szablonów Brzeziny r7 + 11 wiejskich), 108 SVG, 100% pokrycia 34 budynków r7. Łącznie R1A–C +104 definicje/+384 SVG. Kategoria brył, testy wymiarów, wejść, wersji i orientacji. R1B Pages PASS, testy assetów przechodzą, CI zatrzymywał się na starym kontrakcie hero w campaign-browser; skorygowano fixture R1C, wynik CI otwarty. Art review oraz integracja P2E z rendererem nadal otwarte. Następnie QA, pakiety tematyczne R2 i binding mapy.
