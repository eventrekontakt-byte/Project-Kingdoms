# Aktywny backlog — CMS 1.0
2026-12-14 | Alpha 0.3.134 | D019. Historia wcześniejszych pozycji w Git (5475a1bba83334fcae78a9776083d9edbe697a62), DEVELOPMENT_LOG i raportach.

| ID | Priorytet | Otwarte zadanie / kryterium |
|---|---|---|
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
0.3.128 CIN-INTRO-001 / PROLOGUE-002 R1: 7+6 kart PL, 13 SVG, intro/replay, prolog po kreatorze, offline, CI PASS 49316009368; Pages i Android/ostateczna grafika otwarte.

0.3.129 R3: dialog jeńca, CI/Pages PASS 49335403895/49335402197; dalsze prace wstrzymane.
0.3.130 intro: 6 WebP, v1 zachowane, prolog art/Android otwarte.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0, menu/offline, CI PASS 49350192507; Pages upload PASS 49349244973; Android otwarte.
0.3.132 R1A: 3 gatunki, 10 ID, AI, wektorowe klipy, 6 surowców; CI FAIL 49366388015 (licznik ITEM), naprawa 0.3.133. COMBAT-002F odłożone.
0.3.133 ANIMALS-001 R1B1 WIP: naprawa CI 0.3.132 (61→67 ITEM), wybór zwierzęcia i atak M08 light/heavy, rzeczywiste ammo/energia/cooldown/zużycie/XP broni, tusze M07 i trwałe zasoby, legalność unknown, hit flash, UI dotyk. CI/Pages PASS; CTL/asset manager, M05 łowiectwo i test Android dalej.
0.3.134 STARTUP-001 R1 QA: splash z koroną/Project Kingdoms/Krzysztof Linde Production i postęp etapów, prefetch OST/intro i oczekiwanie SW (limit awaryjny), czarny ekran dotyku, OST z gestu bez restartu przez 7 kart Wielkich Kronik do menu przy każdym uruchomieniu; prolog kampanii 6 kart bez zmian. Testy startu/reload/offline zaktualizowane; CI/Pages/Android otwarte. 0.3.133 CI/Pages PASS 49376341141/49376338561; ANIMALS R1B1 dalej WIP.
STARTUP-001 R1 QA: użytkownik potwierdził działanie nowego startu. Pages PASS 49378920300; CI 49378922332 FAIL: test desktop nie wykonał obowiązkowego dotknięcia (mainDev ukryty). Uzupełniono finishStartup(desktop), bez zmian runtime; ponowne CI pending. Odbiór offline i pełna regresja nadal otwarte.
