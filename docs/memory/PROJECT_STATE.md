# PROJECT_STATE — CMS 1.0

## Aktualny checkpoint — 2026-12-22, Alpha 0.4.2.1 (WIP)
Bazowy HEAD 577143e. CH1-002: osobna mapa starego młyna MFS r1 48×48 + wnętrze 12×16, 0 ERROR/1 WARNING, review/previewOnly z dostępem fabularnym, AGES las v9. Podróż z Jasonem 30 min w każdą stronę; ocaleni w Brzezinie. Runiczna skrzynia, rzeczywisty impuls (8 MP), odczyt karty, dialog Jasona o Kryształach Adanosa i skierowanie do Gogosa. M09: potencjał średni, mana z WIL/INT, regen 2%/0,25% maks./s, brak wyuczonych zaklęć. Schema10/player.magic v1, 51 aliasów 040021/cache v1, 630 URL. Node story-camp/chapter-one (realne mapy i save), brzezina-life, quest-feedback, AGES plan, release/offline PASS. Poprzednie CI: błędy test fixture/cache skorygowane; ponowny browser/Android/wizualny QA otwarte. Dalej transfer Miasto 1, Gogos, szkolenie; nie oznaczać całego rozdziału jako ukończonego. M05 wcześniejsze 27 specjalizacji zachowane. Plan ../story/CHAPTER_I.md.

## Archiwalny stan map i DNS (18 grudnia; aktualny kod ma pierwszeństwo)
DNS-CITY R4 31379ab: 24 NPC, dynamiczne publiczne zamiary, BFS, realne stanowiska wody/odpoczynku i cache 03194-v1. Odbiór map i pełna symulacja RRS były otwarte. Historia szczegółowa w Git (98f9dee i poprzednie), raportach DNS oraz DEVELOPMENT_LOG. Nie wracać do zamkniętych partii na podstawie starego checkpointu.

## Brzezina — D025 (R4A czeka na DNS-CITY wg D026)
- r7 review/previewOnly, 120×120; 34 budynki, 40 wnętrz, 41 scen, 46 parcel, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury, 3 granty. MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. R6 zachowana. DEV lazy loader, bez world.json i migracji kampanii.
- P2E/P2F: ATL 34/25 modeli, NTL 55 drzew/14 pól/589 kafli, OTL 64/8 modeli, płoty 30/231 m/86 segmentów; 37 dostępnych progów, 144 wykończenia, 89 cieni. AGES i legacy ten sam MFS; odbiór wizualny/Android.
- R1A–C: 221 odnawialnych zbiorów (13 typów, M28), 40 miejsc do siedzenia (CTL, sesyjnie), XP M05. R2A–E: nocleg/depozyt z opłatą, publiczna studnia, paleniska i trwałe zużycie drewna, karczma/stół/posiłek, 34 portale drzwi, wspólny stan/kolizje; prywatne obiekty wymagają prawa.
- R3A: 55/55 drzew, topór, zużycie, 3 wood, pień, XP, brak odrastania. R3B: pole p011 umowa/pielęgnacja/zbiór/siew, realne surowce i zegar. R3C: 220 brzegów/6 odcinków po 3 ryby, odnowa 1440 min, wędka/przynęta/XP. R3D: saw 2 wood→plank, quern grain→flour, piec river-fish→cooked-fish, opłaty/czas/energia/jakość/XP, schema10; 7 runtime CI PASS, dedykowane Chromium 49864656879, Node 49864656778, full 49864656867 PASS. R3E brak autorskich złóż w r7; nie generować rudy z dekoracji. 
- R4A po modernizacji DNS Miasta 1 (D026): współdzielenie stanowisk NPC, uprawnienia, handel/produkcja, opóźnione i przerywane czynności. R5: audyt pokrycia/QA PC/Android/offline/odbiór; dopiero transfer STORY R4B.

## AGES / grafika
D023/D024: MFS autorytatywna logika, AGES dekoracja, wszystko w Asset Managerze. 9 profili v7, hydrografia v8, starsze wersje zachowane; Brzezina i Skalisty Przesmyk DEV, kampania legacy; testowe doliny ages_test_001/002 review. [AGES](AGES_1.0.md). FTL/ATL/OTL/CTL/NTL, Viewer 2.0, Manager 3.0, warianty/override/cache; rural expansion +104 definicje/+384 SVG. Odbiór stylistyki, portrety, ekwipunek, pakiet R2 wg potrzeb.

## MTL / Miasto 1 / świat
MTL r15 zamrożona, 163 modele/229 kond./628 pom./2585 obiektów/5164 dekoracji/2906 stanowisk/191 definicji, MFS 0 ERROR/0 WARNING/1 INFO; r1–r14 zachowane. D010 warunkowe E01–E14, C01–C02; maska E04, dojścia, logistyka, konie, garbarnia, dostęp, IDS/MDS/RDS_VEHICLES/NPC, Node i odbiór. [Raport](../MTL_R15_CLOSURE_0.3.44.md). Miasto 1 r2 192×192, 96 parcel, 79 budynków, 127 kond., 400 miejsc snu, 22 drogi, 77 stref, 4 bramy/3 wyjścia, 24 NPC tła DNS-CITY R4; MFS runtime/schema10, r1 zachowana. Road017/F3/DNS/logistyka/dostęp/Android/odbiór otwarte. DNS wznowiony D026; odbiór mapy nadal otwarty.

## Kampania / prolog
20 slotów, autozapis 300s, DEV/legacy osobno, 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2, CREATOR R4 osobna skóra/włosy/zarost; IndexedDB/Ironman/eksport/wiek/płeć/portrety/GMS otwarte. 
Przesmyk 96×96 R4 spawn 81,85, MFS 0 ERROR/5 RDS WARNING; 12 chunk LOD/cache; wyjścia/Android/final MFS otwarte. Prolog PL WebP, Jason i bagaż, narrator/reakcje, quest główny in_progress do realnego przejścia, 3 zakładników i ranny; D019/D020/D022. Walka/party/jeńcy/dialog/inventory/quest/fauna 3 gatunki, audio 4 OST i SFX. Boot recovery 0.3.156 potwierdzony. Negocjacje, faunę M05/dzik, audio, loading, ENV/PERF, tło menu i ergonomię rozwijać wg backlogu.

## Źródła
[BACKLOG](BACKLOG.md), [ROADMAP](ROADMAP.md), [DECISIONS](DECISIONS.md), [BRZEZINA_INTERACTIONS](../BRZEZINA_INTERACTIONS_1.0.md). Historia szczegółowa w DEVELOPMENT_LOG i Git (poprzedni pełny stan 573b47b). Nie powtarzać zamkniętych partii. Pages/fizyczny Android/offline i odbiór autora otwarte.
