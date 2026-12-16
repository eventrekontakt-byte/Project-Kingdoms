# Aktywny backlog — CMS 1.0

2026-12-16 | AGES-005 WIP, Alpha 0.3.171: rural-temperate v5; v1–v4 zachowane. engine/ages-topography.js: wieloskalowy hillshade z MFS, normalne, lokalna wypukłość/wklęsłość, interpolacja ekspozycji skał; rezerwacje/ciągłe maski, bez zmiany MFS/kolizji/save, Brzezina bez opt-in. Node 49771387090 PASS: 6972 płaskie/2991 łagodne/21 strome, 77 ekspozycji, 0 skarp w dolinie, syntetyczna skarpa 48 kandydatów, max skok światła .0008; MFS 0 ERROR/3 WARNING, v4 zachowany, 1378 dekoracji. Commit 8a76667; browser 49771504021 w toku, full CI 49771344351 do potwierdzenia. AGES-004 full CI 49770364744 PASS. Pages/art/Android/offline otwarte; następnie AGES-006 zabudowa, 007 biomy/Test AGES 2.

2026-12-16 | AGES-004 WIP, Alpha 0.3.170: rural-temperate v4, v1–v3 zachowane. engine/ages-hydrology.js: ciągłość koryta pod przeprawą, odległość od brzegu i względna głębokość, płycizny/kolory, kamienie, heurystyka nurtu vs woda stojąca, deskowanie i krawędzie mostu z autorskiej maski, refleksy w kierunku nurtu tylko detail. Bez zmiany MFS/kolizji/save, Brzezina bez opt-in. Node 49770364382 PASS: 726 wody+42 pod mostem, 1 ciek/1 most poziomy, 16 odcinków krawędzi/8 słupków, 32 kamienie seed123456, względna głębokość .12 przy brzegu/.696 w głębi, syntetyczne jezioro bez nurtu. MFS 0 ERROR/3 WARNING, v3 1378 dekoracji bez zmian. Commit f2cfe28; browser 49770364382 PASS (przejście mostu, nurt, portal/save/seed, artefakt 16985261187); pełny CI 49770364744 w toku. AGES-003 49769442759 browser/49769442344 full CI PASS. Pages/art/Android/offline otwarte; następnie AGES-005 topografia.

2026-12-16 | AGES-003 WIP, Alpha 0.3.169: rural-temperate v3, v1/v2 zachowane. engine/ages-vegetation.js: BFS odległości do wody/dróg/drzew/zabudowy/pól/stref zastrzeżonych, wilgoć/relief/osłona drzew, wieloskalowy szum gęstości, 6 siedlisk, skupiska i dominujący gatunek kwiatów; wyłącznie NTL decorative/non-blocking, większe rośliny >=2 od zastrzeżeń/dróg/pól i >=3 od budynków, trzciny <=2 od wody. Offset/skala w kaflu, statyczny cache. Node 49769414085 PASS: seed123456 1378 dekoracji, 299 wysokich/72 kwiaty, 84 paprocie/28 trzciny, 108 obrazów; wilgoć near .913/far .241, gęstość las .270/łąka .129, skupiska .215/otwarte .038. MFS 0 ERROR/3 WARNING, organic v2/v1 bez regresji. Commit 3bb1e5d; browser 49769442759 i full CI 49769442344 w toku. Autor zaakceptował wygląd AGES-002 na Androidzie, full CI 49767539479 PASS. Następnie AGES-004 hydrografia/mosty; 005–007, Test AGES 2, Brzezina/R4B, 008 później.

2026-12-16 | AGES-002 WIP, Alpha 0.3.168: organic rural-temperate v2 (v1 zachowany). Wspólna wizualna maska materiałów, ciągłe wagi 4 sąsiadów z narożnikami i warp <=0.13m/oś, bank/silt, most bez spill, 4m atlas mieszanych tekstur, relief po filtrze 5×5 i interpolacji, 22 finish cells w masce zamiast roundRect, 4 podłużne koleiny z medialnych linii dróg zamiast NTL pasków; woda FX tylko wnętrze rzeki. Chunk 16×16, 24px/m detail, 12px/m overview, cache <=12. MFS/save/mapa r1 bez zmian; Brzezina/legacy bez opt-in. Node 49766946650 PASS: 0 ERROR/3 WARNING/1 INFO, 989 dekoracji seed123456, 993 blended samples/297 shore, max delta relief .000067; v1 i determinism PASS. Browser podstawowy 49766946650 PASS (zrzuty 16982303610 obejrzane); rozszerzony 49767005027 pixel seam 27648 px/0 różnic PASS i wejście b001, FAIL wyjście przed końcem loading. Test czeka na overlay.hidden; nagłówek wersji poprawiony. Retry 49767539485 PASS (45 kroków, portal w obie strony, rzeka portrait, seam 0/27648, save/seed); artefakt 16983911401 obejrzany. Brzezina 49767539459 PASS; pełny CI 49767539479 w toku. Commit 0f06790. Poprzedni full CI 0.3.167 49764461487 PASS. Pages/art/Android/offline otwarte; następnie QA i odbiór autora.

2026-12-16 | AGES-TEST-001A–D WIP, Alpha 0.3.167: ages_test_001 r1 manual/review, 112×96, meandrująca dolina, 8 wysokości, 3 drogi/866 kafli, 3 działki, 4 budynki/4 wnętrza, 27 brzóz, 39 stanowisk, 726 wody/42 mostu, pole 126 i pastwisko 80 m². Osobny loader final MFS + rural; brak world.json. AGES rural-temperate v1 przez wspólne parametryzowane renderery Brzeziny: seed tekstur/NTL/wariantów ATL/NTL, relief, przejścia, cienie/woda/LOD, deterministyczny plan; legacy seed 0. Menu DEV nowy seed/ten sam/wznów, osobny zapis i diagnostyka. Node CI 49764461517 job 153307298659 PASS: 0 ERROR/3 WARNING/1 INFO, 5 scen, seed 123456 1022 dekoracje/87 obrazów/22 wykończenia, różne seedy bez mutacji danych. Chromium 49764461517 PASS (nowy/ten sam seed, ruch, własny save/reload, overview, izolacja; artefakt 16983200437); pełny CI 49764461487 w toku. Commit 05243d9. Pages, realny Android/offline, odbiór art i uniwersalny rdzeń/profilowanie nadal otwarte.

2026-12-16 | D023 / AGES-001: autor chce ręcznie projektowanych map logicznych z automatycznym doborem podłoży i drugorzędnego tła. Kontrakt proponowany w AGES_1.0.md (profile/seed/wykluczenia/override/cache); Brzezina pilot, bez zmian MFS i migracji zapisów. P2F3 0.3.166 Node 49761053353, Chromium 49761098385 i pełny CI 49761107885 PASS. AGES jeszcze nie wdrożony; następny AGES-001A audyt i ekstrakcja wspólnego rdzenia, odbiór art/Pages/Android otwarte.

2026-12-16 | BRZEZINA P2F3 WIP, Alpha 0.3.166: 34 budynki/37 progów wg portali, 37 tras do dróg <=8 kroków (w tym wejścia przy drodze), 144 kafle wykończeń (approach/threshold/apron) tylko na darni, bez obcych działek/obiektów/stacji, 89 statycznych cieni (34 budynki/55 drzew). Warstwa wizualna w cache; NTL 1297 dekoracji po odsunięciu od wejść, 42 SVG; mapa/kolizje/save bez zmian. Node 49761053353 PASS (final MFS 0 ERROR/10 WARNING/1 INFO; rzeczywista przechodniość tras). P2F2 pełny CI 49760319035 PASS. Commit 40b4361; browser 49761098385 PASS i pełny CI 49761107885 PASS. Pages/Android/art/offline/teren Viewer otwarte. Następnie QA P2F3, odbiór art i korekty, P3/R4B po odbiorze.

2026-12-16 | BRZEZINA P2E1 WIP: ATL 1.4 binding 34/34 brył r7, 25 unikalnych, orientacje 0/90/180/270=12/9/8/5; exact MTL id@version + footprint, v1, fallback techniczny, deduplikacja obrazów i tryby Graficzny/Hybrydowy Map Viewer; r6 i geometria/save bez zmian. Regresje r6/r7 (14 pól, 1 pastwisko r7), transformacje Canvas i test Chromium przełączania scen. QA1 campaign-browser przeszedł, CI 49748064524 FAIL stare liczniki OTL/ATL/NTL; poprawiono 245/79/95 z katalogów. Commit P2E1 378966e, CI Brzezina 49749967017 PASS (Node r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, ATL 34/34 i 4 orientacje); CI runtime 49749991828 nadal otwarty. Pages, rzeczywisty render/Android i art review otwarte. P2E2 OTL/NTL i runtime dopiero po QA.

2026-12-16 | ASSET-EXP-001 R1C QA1 WIP: CI 49662122258/49662195832 FAIL; log campaign-browser: Beta utworzony z hair=long, stara asercja beard. Poprawiono jedną asercję, zachowano pełne deepEqual, runtime/save bez zmian. Commit 1cee16a, odczyt main potwierdza poprawkę; CI 49748064524 w toku przy kontroli. Pages R1C/QA art/Android/P2E otwarte. Najpierw pełny CI, następnie R2 i P2E, P3 po odbiorze.
2026-12-15 | Alpha 0.3.161 | D019/D020/D021/D022. Historia wcześniejszych pozycji w Git (5475a1bba83334fcae78a9776083d9edbe697a62), DEVELOPMENT_LOG i raportach.

| ID | Priorytet | Otwarte zadanie / kryterium |
|---|---|---|
| STORY-001A | R3 CI/Pages PASS | Przygaszenie, pamięć, ponowna rozmowa, rekrutacja; fizyczny Android otwarty. |
| STORY-001B | R4A WIP / P0 | Main quest, ranny, pierwsza pomoc narracyjna, relacja, zwiadowca. R2 aktorzy i cel w kodzie; QA/ balans; R3 uwolnienie/eskorta rannego i 3 zakładników; R4 przejście z grupą do Brzeziny. |
| BRZEZINA-001 | P0 program zapisany | P1 topografia/48 działek/drogi; P2 zabudowa; P3 transfer; P4 gospodarka; P5 1 MQ/6 SQ; P6 12 generatorów; P7 nadanie i budowa. |
| PERF-001 | P0 przed STORY | R1 culling sektorów/sprite/FX i lazy overview; QA Android; R2 profilowanie FPS/frametime, budżet dekodowania/cache, DPR wg pomiarów. |
| ENVIRONMENT-001 R1–R4 | P0 przed STORY | R1 kalendarz/pogoda/minimapa kampanii; CI/Pages/Android; R2A maska przesmyku QA; R2B pozostałe plansze, mapa świata i wiedza; R3 sezonowe warianty assetów/klimat, R4 mechanika M28/AI/transport. |
| QA-002 | P0 | 0.3.74 CI/Pages/Chromium offline success; 0.3.90 CI/Pages success; 0.3.100 CI/Pages success, Android zgłosił legacy łuk; 0.3.101 CI failure (browser), Pages success; 0.3.102 CI failure; 0.3.103 Node/offline/Pages PASS, browser fail; 0.3.104 Node/offline/Pages/campaign PASS, browser chord fail; 0.3.105 CI/Pages PASS; 0.3.106 CI/Pages PASS; 0.3.107 CI/Pages PASS; 0.3.108 CI/Pages PASS; 0.3.109 CI/Pages PASS; 0.3.110 CI/Pages PASS; 0.3.111 Pages PASS, CI sprawdź; 0.3.112 pending. |
| DIALOGUE-001B | Fundament zakończony | CI/Pages success 0.3.75; negocjacje, M05, wiedza i decyzje przy QUEST. |
| INVENTORY-001A/B | P0 WIP | A: katalog/stack/sloty/udźwig, UI PoE (CTL, siatka, sloty), 0.3.77 CI/Pages success. B: fizyczne pojemniki/transfer/drop, quicksloty/zestawy/warstwy, skutki obciążenia, item Asset Manager, 001D po podstawach. |
| INTERACTION-001 | P0 | 001D CI/Pages success: obserwacje/wybór celów/zasięg; NPC gear, odrastanie, pojemność i używanie otoczenia otwarte; nie dublować Asset Managera. |
| QUEST-001 / STORY | P0 po podstawach | 001A CI/Pages success; 001B CI/Pages success; STORY główna fabuła, terminy M28, dynamiczne zadania, skutki/XP/nagrody wg zależności. |
| GAMEPLAY-001D/E | P1 wg zależności | 001D R1 bagaż CI/Pages success; 001E R1 karta CI/Pages success, realne kontakty/majątek nieprzenośny i warunki startowe; płeć/wiek/portrety, różnice rasowe, modyfikatory GMS. |
| PARTY/COMBAT/TUTORIAL | P1 wg zależności | P0 przed STORY wg D019: 001A rekrutacja/podążanie/rozkazy i jeden ork, COMBAT-001B telegraph/parry/dodge/counter/log, PARTY-001B CI/Pages success, MOVEMENT-001 CI/Pages success, PATH-001 CI/Pages success, COMBAT-001C CI/Pages success, COMBAT-001D CI/Pages success, COMBAT-001E CI/Pages success, PARTY-001C CI/Pages success, COMBAT-001F CI/Pages success, COMBAT-001G R1 CI/Pages success, POLISH-001 WIP 9 poprawek; pełne potrzeby/role/AI/gear, walka dystansowa/pozostałe akcje i odbiór, potem integracja tutorialu; PROLOGUE-002 docelowe media; wyjścia i połączenie świata. |
| MAP-START-001 | Odbiór końcowy | Alpha odbiór 8 zrzutów, R4 w runtime; 5 RDS WARNING, PROGRAM_TARGET, kanciaste drogi, zimne sektory, Android i final MFS otwarte. |
| QA-001 / MTL-006 | P0 przed integracją MTL | Node tests/mtl-r14.mjs i r15, warunkowe E01–E14/C01–C02 (D010), maska E04, wizualny i techniczny odbiór; r15 zamrożona, bez masowego audytu. |
| MTL-001/002 | P1 | 33 pozycje zamknięte technicznie, E04 statycznie wyjaśnione; IDS_PROGRAM/MDS_MANUAL zgodnie z rzeczywistymi wymaganiami. |
| MTL-003/004/005 | P1 | Dojazdy, dostawy, wybiegi, większe jednostki/RDS_VEHICLES; szerokie portale B8; depozyt/sztab C01/C02, nabrzeże SP_PORT, 9 urządzeń; dostęp, NPC_RUNTIME, wizualny odbiór wnętrz/dekoracji/podziemi. |
| CITY-001b / CITY-VIS-001 | P1 | R2 w runtime, pełny F3, road017, wizualny odbiór, Android/wydajność/pełny MFS; r1 zachowana. |
| DNS-001 | Wstrzymane | Po stabilizacji mapy referencyjnej. |
| ASSET-010+ | P1 wg zależności | Odbiór NTL/stylistyki, pozostałe FTL/infrastruktura, portrety, ekwipunek, mechanika zbierania. |
| SAVE | P1 | IndexedDB, historia, Ironman, import/eksport; schema10 kompatybilny, nie nadpisywać legacy. |

Aktualna partia: 0.3.122: CI testy PASS dla kodu 55c9083 (49278850775); Pages niepotwierdzone.
Aktualna partia: 0.3.123 R3: osłona strzelca, linie strzału, DEV mixed, CI PASS 49281788375, Pages niepotwierdzone.
Aktualna partia: 0.3.124 R4: poddanie, HUD, schema10, CI PASS 49282579845; Pages niepotwierdzone.
Aktualna partia: 0.3.125 R5: 7 profili AI, DEV wybór A/B, CI PASS 49288438994; Pages niepotwierdzone.
Aktualna partia: 0.3.126 R1: rozbrojenie/drop, uwolnienie, CI PASS 49295229754; Pages niepotwierdzone.
0.3.127 R2: niewola, follow/hold, nadzór/zerwanie, CI/Pages PASS 49296307965/49296306405; fizyczna ucieczka i transfer map otwarte.
0.3.128–130: intro/prolog, 6 WebP; odbiór art otwarty.

0.3.129 R3: dialog jeńca, CI/Pages PASS 49335403895/49335402197; dalsze prace wstrzymane.
0.3.130 intro: 6 WebP, v1 zachowane, prolog art/Android otwarte.
0.3.131: OST menu, CI/Pages PASS; Android otwarte.
0.3.132: fauna R1A, CI licznik ITEM poprawiony w 0.3.133.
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

2026-12-15 | 0.3.149 R2 QA: Pages PASS 49551281872; CI 49551282607 FAIL stary kontrakt continuationPending po zwiadowcy. Zaktualizowano regresję: wymagane cztery realne aktory na rzeczywistej mapie, kapitulacja i brak przedwczesnego finału. Ponowny CI otwarty; R3/R4 nadal otwarte.

2026-12-15 | Alpha 0.3.150 R3 WIP: akcja klatki, 3 cywile oraz powrót po rannego, lokalne podążanie poza walką, trwałe rekordy aktorów, cele M13. Bez członkostwa party i bez mechaniki jeńców. R2 poprawka Pages PASS 49551551888, CI w toku przy rozpoczęciu. R3 CI/Pages/Android, trasa, wydajność i odzyskanie grupy otwarte; R4 brak mapy Brzeziny.

2026-12-15 | 0.3.150 R3 QA: R2 CI/Pages PASS 49551553625/49551551888; R3 Pages PASS 49552004673, CI FAIL 49552006461: test used (20,23), outside cage interaction radius. Test now checks walkable adjacent tiles and reports actual rescue rejection. CI rerun pending; R4 remains blocked by missing Brzezina map.

2026-12-15 | Alpha 0.3.151 R3 WIP: cywile ustępują bohaterowi jak Jason, ruch diagonalny z istniejącą kontrolą narożników, pełny budżet wyszukiwania lokalnej mapy dla eskorty, ponawianie z cooldown, test ustępowania/podążania. R3 poprzedni CI przeszedł testy Node, browser w toku przy odczycie. Nowy CI/Pages/Android, pełna trasa i wydajność otwarte; R4 brak mapy Brzeziny.

2026-12-15 | Alpha 0.3.152 R4A WIP: żywy Jason i czterech cywilów w promieniu 6 pól, brak walki, wszystkie wcześniejsze cele, rozmowa końcowa Jasona i trwała decyzja o podróży. Quest celowo pozostaje in_progress do prawdziwego przejścia. R3 0.3.151 Pages PASS 49553296193, Node PASS, browser w toku przy odczycie. R4B wymaga mapy Brzeziny, transferu i QA; Android i pełna trasa otwarte.

2026-12-15 | BRZEZINA-001 P0: program roboczy 120×120, 48 parceli/24 zabudowane, 1 MQ/6 SQ/12 generatorów potrzeb, 3 alternatywne nadania i budowa etapowa. docs/BRZEZINA_001_PROGRAM.md. Bez implementacji mapy i mechanik. R3 CI PASS; R4A CI FAIL w finale (49553726516), Pages PASS; poprawić przed transferem.

2026-12-15 | BRZEZINA P1 r1 WIP: 120×120, 48 parceli (24 planowane zabudowy), 7 dróg, rzeka, most, las, plac/pastwisko, trzy zarezerwowane parcele; statycznie sprawdzono granice, brak nakładania i fronty. Preview/review, brak budynków, runtime i pełnego MFS. R4A QA: fixture scout uzupełniono x/y, diagnostyka predykatu; CI niezweryfikowane. P2 po odbiorze P1.

2026-12-15 | BRZEZINA P1 r2 WIP: na żądanie użytkownika odrzucono kurnikowy układ r1, zachowano archiwum. Kręty trakt, 9 połączonych dróg, rzeka/most, plac, strefy pól, naturalne zadrzewienia i podniesienia, 48 nieregularnie rozlokowanych parceli, 24 przypisane funkcje i 3 granty z tymi samymi ID. Wstępne maski i kontrola geometrii; r2 review, bez budynków i runtime. Następnie P2 wyposażone budynki, MFS/odbiór i transfer.

2026-12-15 | BRZEZINA P2 r3 WIP: organiczny układ r2 zachowany, 33 brył budynków na 24 parcelach, plan 39 kondygnacji MTL i portali w authoring/interior-plan.json. Brak stajni na p001. Profil buildings, wnętrza jeszcze nie skopiowane, runtime/transfer otwarte. Następnie kopiować wnętrza partiami i dopiero podnieść profil.

| AUDIO-003 | R1 WIP | CI/Pages, odsłuch PC/Android, naturalne nagrania kroków, docelowe mapowanie powierzchni i ambience. |

| QUEST-HUD/JASON-REACT | R1 WIP | QA markerów, reakcji, Android i dalsze scenariusze; pending reakcji tylko w sesji. |

| TUTORIAL-001 / QUEST-HUD R2 | WIP | QA PC/mobile, automatyczne pomoce i dalsze mechaniki. |

| BOOT-RECOVERY R1 | WIP | Zweryfikować aktualizację starszego cache i boot PC/Android. |

| MENU-002 / CREATOR-002 | WIP | Odbiór graficzny, desktop/mobile, CI/Pages; CTL bez 3D. |

| RENDER-SEAM R1 | WIP | Odbiór linii w ruchu, DPR i zoom PC/Android. |

| CREATOR-002 R2 | WIP | QA kafelków; niezależne kolory CTL/save i regresja overview idle. |

| CREATOR-002 R3 | WIP | QA osobnych kolorów, warstw, animacji i starszych zapisów; regresja overview nadal otwarta. |

| CREATOR-002 R4 | WIP | QA skóry i kombinacji zarostu, starsze zapisy, CI/Pages. |

2026-12-15 | BRZEZINA P2 r4 WIP: 33 budynków, orientacje {"0":12,"90":8,"180":8,"270":5}, 6 rzeczywistych obszarów upraw 1010 kafli poza parcelami budowlanymi, 6 kompleksów gospodarczych i studni. Zachowane trzy granty. Plan wnętrz/portali przeliczony, fizyczny import jeszcze otwarty. Profil buildings; pełna walidacja MFS/rural, wizualny odbiór, stajnia, runtime otwarte. HEAD 0.3.161 CI FAIL asset-catalogs (odrębna regresja).

2026-12-15 | BRZEZINA P2 r5 WIP: uprawy na p002,p010,p011,p013,p014,p015,p016,p017; sześć zagrodowych parcel wydzielonych obok pól, młyn/piekarnia/dom przeniesione na wolne parcele. 1658 kafli upraw, 14 pól, 33 budynków, 46 parcel standardowych, 3 granty bez zmian. Statyczna geometria PASS; pełny MFS, import wnętrz i runtime otwarte.

2026-12-15 | BRZEZINA P2C r6 WIP: import wszystkich 39 kondygnacji MTL z obrotami, 383 obiekty, 725 dekoracji, 407 stanowisk, 39 portali. Manifest/review r6 połączone; 33 budynki, 14 pól/1658 m², 3 granty zachowane. Dodany tests/brzezina-map.mjs i niezależny workflow MFS/rural. Pełny test, publikacja i odbiór wizualny niepotwierdzone. R5 Pages PASS, główny CI FAIL. Następnie QA wnętrz, stajnia, pastwiska/ogrodzenia/plac, transfer.

2026-12-15 | BRZEZINA P2D r7 WIP: stajnia p055/b034 na południowo-zachodniej drodze (ok. 41 m w linii prostej od karczmy), zastępuje wolną p042, 34 budynki, 40 kondygnacji, 392 obiekty wnętrz, 743 dekoracje, 416 stanowisk wnętrz, 40 portali. Plac: studnia, 3 kramy, 2 ławy; 1 pastwisko 30 m², koryto, 7 stogów, 30 odcinków płotów, 14 stanowisk upraw. 119 obiektów infrastruktury, pola 14/1658 m², 3 granty bez zmian. Statyczny test dostępu PASS; dedykowany CI r6 PASS (0 ERROR/10 WARNING, rural 0), Pages r6 PASS, r7 QA i publikacja do potwierdzenia. Drugie pastwisko nie zmieściło się bez kolizji; zwierzęta runtime, odbiór art i transfer P3 otwarte.

2026-12-15 | ASSET-EXP-001 R1A/B WIP: Rural Expansion Pack — OTL 1.5 +32 typy/96 SVG, NTL 1.1 +24 typy/144 SVG (18 natura, 6 upraw × 5 stanów × 3 warianty), ATL 1.3 +12 materiałów/36 SVG. Razem +68 definicji/+276 SVG, wszystkie ścieżki sprawdzone w Git. Tagi i filtry Managera, korekta nieaktualnych asercji CTL 33/7. Brzezina r7 MFS PASS (0 ERROR/10 WARNING, rural 0), Pages PASS. Asset CI/Pages R1B w toku; grafiki review, brak integracji z rendererem Brzeziny. Następnie QA art, dalsze warianty architektury/OTL/NTL, P2E binding runtime i Map Viewer; P3 po odbiorze.

2026-12-15 | ASSET-EXP-001 R1C WIP: ATL 1.4, 36 brył zgodnych z MTL (25 unikalnych szablonów Brzeziny r7 + 11 wiejskich), 108 SVG, 100% pokrycia 34 budynków r7. Łącznie R1A–C +104 definicje/+384 SVG. Kategoria brył, testy wymiarów, wejść, wersji i orientacji. R1B Pages PASS, testy assetów przechodzą, CI zatrzymywał się na starym kontrakcie hero w campaign-browser; skorygowano fixture R1C, wynik CI otwarty. Art review oraz integracja P2E z rendererem nadal otwarte. Następnie QA, pakiety tematyczne R2 i binding mapy.

2026-12-16 | BRZEZINA P2E2 WIP: NTL 1.1, 55 istniejących brzóz (3 warianty), 14 pól/6 gatunków i 18 grafik growing, 21 unikalnych obrazów; deterministyczne warianty, kotwica drzewa, margines/rowSpacing/clip pól, LOD z<3 proceduralny, fallback, wspólny cache obrazów. MFS/kolizje/mapa/save bez zmian; brak krzewów w danych r7, bez dosadzania. P2E1 CI 49749991828 FAIL na powrocie z wnętrza; przywracamy zapamiętany tryb zewnętrzny. Nowe testy Node i Chromium; commit 65b4d1e, Brzezina CI 49751629971 PASS (Node r6/r7: 0 ERROR/10 WARNING/1 INFO, rural 0, NTL 55/55, 14/14, 589 kafli, 21 obrazów); pełny CI 49751656957/Pages/Android/art otwarte. P2E3 OTL potem P2E4 runtime.

2026-12-16 | BRZEZINA P2E3 WIP: OTL 1.5, 64/64 obiekty (8 modeli), 7 studni, 3 kramy, 2 ławy, koryto, 7 stogów, 30 płotów/231 m/86 segmentów (15 poziomych i 15 pionowych), 14 narzędzi/stanowisk pola. Wariant plain, ścisły typ/footprint/blocking, segmenty w obrysie, wspólne obrazy, fallback, inspekcja i tryby Viewer; 50 blokujących i 26 stanowisk bez zmian. P2E2 pełny CI 49751656957 PASS. Commit c2a2e0b, Brzezina CI 49753605379 PASS (Node r6/r7 0 ERROR/10 WARNING/1 INFO, rural 0, OTL 64/64, 86 segmentów, 26 stanowisk); pełny CI 49753625161 otwarty. Pages/Android/art otwarte. Następnie P2E4 runtime, P2F odbiór, P3 transfer.
