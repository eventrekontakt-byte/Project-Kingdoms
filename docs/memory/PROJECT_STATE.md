# PROJECT_STATE — CMS 1.0

2026-12-22 | Alpha 0.4.2.2 — CH1-SIDE-001 ZAMKNIĘTE KODOWO I W QA AUTOMATYCZNYM. Kod c52962c, QA cca4508 / c067411. 7 nowych zadań M13: Pamięć o poległych, Ci, których zabrano, Zioła dla rannych, Belki na zimę, Ogień w kuźni, Wieści z sadu, Młyn, który pamiętał. Zachowane Myto/Kolacja/Pieczęć oraz dotychczasowe mapy i fazy głównego wątku. Prolog: obserwacje lub rozmowa z jeńcem; nieukończone zadania wygasają po wyjściu. Brzezina: sąsiadujący rzeczywiści mieszkańcy, legalne materiały (3 rumianku, 3 drewna, 2 węgla) fizycznie schodzą z ekwipunku raz; M13 XP bez nowych nagród pieniężnych. Młyn: żarna i worek, Ida, ponowna podróż z Jasonem po odkryciu magii. Zapis, M12/M13, markery. 52 aliasy 040022, 633 URL. CI c52962c: 9/10 PASS; błąd losowego fixture M05 skorygowany wspólnym ziarnem (5/5 lokalnie) bez zmian mechaniki; cca4508: 4/4 PASS, c067411: Brzezina r7, walidacja mapy, Chromium AGES+legacy PASS. Potwierdzony log realnej nazwanej kampanii Wera: przyjęcie, dziennik, tracking, zapis (51178499226, job 158066516375); story-camp wszystkie 7 PASS. Dodatkowy DOM double: Nadzieja, dokładne zużycie 3 szt., Wera–Ada–Wera PASS. Powtórny City r2 na c067411 bez zmian produktu może jeszcze trwać, wcześniejszy pełny City r2 na cca4508 PASS. Ręczna weryfikacja fizycznego Androida i balans/narracyjny odbiór nadal otwarte. Miasto 1 nie zmienione; kolejna partia: rzeczywisty transfer, Gogos i nauka magii.


## CH1-002 — stan fabularny zachowany
Stary młyn MFS r1 48×48, wnętrze 12×16, review/previewOnly, 0 ERROR/1 WARNING. Jason, wyjazd i powrót po 30 min, ocaleni w Brzezinie. Runiczna skrzynia: pierwszy impuls (8 MP), karta przewozowa, rozmowa o Kryształach Adanosa, skierowanie do Gogosa. Potencjał średni, mana z WIL/INT, regeneracja, bez wyuczonych zaklęć. Schema10/player.magic v1. Szczegóły: ../story/CHAPTER_I.md.

## DNS-CITY
R4 31379ab: 24 NPC, dynamiczne publiczne zamiary, BFS i stanowiska wody/odpoczynku. Odbiór map i pełna symulacja RRS nadal w backlogu.

## Brzezina — D025 (R4A czeka na DNS-CITY wg D026)
- r7 review/previewOnly, 120×120; 34 budynki, 40 wnętrz, 41 scen, 46 parcel, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury, 3 granty. MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. R6 zachowana. DEV lazy loader, bez world.json i migracji kampanii.
- P2E/P2F: zasoby ATL/NTL/OTL i wspólny MFS dla AGES/legacy. Szczegóły w raportach Brzeziny; odbiór wizualny/Android. 
- R1A–C: 221 odnawialnych zbiorów (13 typów, M28), 40 miejsc do siedzenia (CTL, sesyjnie), XP M05. R2A–E: nocleg/depozyt z opłatą, publiczna studnia, paleniska i trwałe zużycie drewna, karczma/stół/posiłek, 34 portale drzwi, wspólny stan/kolizje; prywatne obiekty wymagają prawa.
- R3A: 55/55 drzew, topór, zużycie, 3 wood, pień, XP, brak odrastania. R3B: pole p011 umowa/pielęgnacja/zbiór/siew, realne surowce i zegar. R3C: 220 brzegów/6 odcinków po 3 ryby, odnowa 1440 min, wędka/przynęta/XP. R3D: saw 2 wood→plank, quern grain→flour, piec river-fish→cooked-fish, opłaty/czas/energia/jakość/XP, schema10; 7 runtime CI PASS, dedykowane Chromium 49864656879, Node 49864656778, full 49864656867 PASS. R3E brak autorskich złóż w r7; nie generować rudy z dekoracji. 
- R4A po modernizacji DNS Miasta 1 (D026): współdzielenie stanowisk NPC, uprawnienia, handel/produkcja, opóźnione i przerywane czynności. R5: audyt pokrycia/QA PC/Android/offline/odbiór; dopiero transfer STORY R4B.

## AGES / grafika
D023/D024: MFS autorytatywna logika, AGES dekoracja, wszystko w Asset Managerze. 9 profili v7, hydrografia v8, starsze wersje zachowane; Brzezina i Skalisty Przesmyk DEV, kampania legacy; testowe doliny ages_test_001/002 review. [AGES](AGES_1.0.md). FTL/ATL/OTL/CTL/NTL, Viewer 2.0, Manager 3.0, warianty/override/cache; rural expansion +104 definicje/+384 SVG. Odbiór stylistyki, portrety, ekwipunek, pakiet R2 wg potrzeb.

## MTL / Miasto 1 / świat
MTL r15 zamrożona; MFS 0 ERROR/0 WARNING/1 INFO; r1–r14 zachowane. [Raport](../MTL_R15_CLOSURE_0.3.44.md). Miasto 1 r2 192×192, 96 parcel, 79 budynków, 127 kond., 400 miejsc snu, 24 NPC tła DNS-CITY R4; MFS schema10. RRS, drogi, dostęp, odbiór Android i logistyka nadal otwarte.

## Kampania / prolog
20 slotów, autozapis 300s, DEV/legacy osobno, 7 ras/21 sylwetek, 36 Lifepath, +12 poza 80 bazowymi, 15 presetów, profil v1/v2, CREATOR R4 osobna skóra/włosy/zarost; IndexedDB/Ironman/eksport/wiek/płeć/portrety/GMS otwarte. 
Przesmyk 96×96 R4 spawn 81,85, MFS 0 ERROR/5 RDS WARNING; 12 chunk LOD/cache; wyjścia/Android/final MFS otwarte. Prolog PL WebP, Jason i bagaż, narrator/reakcje, quest główny in_progress do realnego przejścia, 3 zakładników i ranny; D019/D020/D022. Walka/party/jeńcy/dialog/inventory/quest/fauna 3 gatunki, audio 4 OST i SFX. Boot recovery 0.3.156 potwierdzony. Negocjacje, faunę M05/dzik, audio, loading, ENV/PERF, tło menu i ergonomię rozwijać wg backlogu.

## Źródła
[BACKLOG](BACKLOG.md), [ROADMAP](ROADMAP.md), [DECISIONS](DECISIONS.md), [BRZEZINA_INTERACTIONS](../BRZEZINA_INTERACTIONS_1.0.md). Historia szczegółowa w DEVELOPMENT_LOG i Git (poprzedni pełny stan 573b47b). Nie powtarzać zamkniętych partii. Pages/fizyczny Android/offline i odbiór autora otwarte.
