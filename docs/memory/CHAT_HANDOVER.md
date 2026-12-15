# CHAT_HANDOVER — CMS 1.0
2026-12-14 | Alpha 0.3.137 | CIN-INTRO-001 R3 WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów/TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Bagaż przy wrakach, nie przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte. Alpha odbiór 8 zrzutów.
0.3.73–89: SW/CTL/offline, dialogi M12, inventory M07, potrzeby M10, Lifepath, bagaż, karta, obserwacje, quest M13 i dziennik; CI/Pages success.
0.3.90–99: drużyna, walka, yield, joystick, A*, HUD, CTL, loot, gear, leczenie, crit/AI; CI/Pages success (0.3.91 poprawione w 0.3.92).
0.3.101–103: ruch, kamera, łuk, DEV reset osobno, cache.
0.3.106–109: potrzeby, autozapasy, rozkazy i role; CI PASS.
0.3.117–124: typy M08, XP M05, grupowe AI, poddanie; CI PASS.
0.3.125–127: profile AI, rozbrojenie/niewola/eskorta; CI PASS.
0.3.129 R3: dialog jeńca, CI/Pages PASS 49335403895/49335402197; dalsze prace wstrzymane.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D019: PARTY/COMBAT przed STORY; dalej odbiór i rozszerzenie mechanik, potem TUTORIAL/PROLOGUE-002. Nie przenosić kampanii. Sprawdź HEAD/Actions.
0.3.128–130 intro/prolog PL, 13 kart, 6 WebP; CI PASS 0.3.128, grafika i Android otwarte.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0, menu/offline, CI PASS 49350192507; Pages upload PASS 49349244973; Android otwarte.
0.3.132 R1A: 3 gatunki, 10 ID, AI, 6 surowców; CI FAIL licznik ITEM, poprawione w 0.3.133. Jeńcy odłożeni.
0.3.133 R1B1: polowanie M08, tusze M07, trwały loot, UI; CI/Pages PASS 49376341141/49376338561.
0.3.134 STARTUP-001: splash/progress, gest, OST i intro przy każdym starcie; prolog bez zmian; CI PASS 49382411442, Pages PASS 49378920300; Android/offline otwarte.
0.3.135 ANIMALS-001 R1B2 WIP: 3 atlasy SVG, 4 kierunki×5 klipów×4 klatki=240 klatek, 12 idle, wspólny katalog/renderer, interpolacja, trafienie/śmierć, fallback R1A, CTL wyszukiwarka + odtwarzacz w Asset Managerze, cache. Art review; edycja atlasów przez repo. CI/Pages/Android otwarte. Dalej odbiór i M05/dzik.
2026-12-15 | Alpha 0.3.136 AUDIO-002 R1 QA: 4 zatwierdzone MP3 (Git blob identyczny z lokalnymi); OST1 start/menu, OST2 domyślna eksploracja, OST3 Skalisty Przesmyk/podziemia/ruiny, OST4 aktywny M08 z 5 s hold; crossfade 1.4/2.6 s, pamięć głośności/wyciszenia, pauza tła i narracji kampanii, cache audio niezależny od shell; OST1 preload, pozostałe po geście. Brak zmian save. Testy policy/hash, Chromium offline i M08 zaktualizowane; CI/Pages/odsłuch Android otwarte. ANIMALS R1B2 nadal WIP; 0.3.135 CI/Pages PASS 49404178052/49404176407.
2026-12-15 | Alpha 0.3.137 CIN-INTRO-001 R3 / MENU-001 R1 WIP: PC/mobile pełne kadry contain, pływające okno narracji z przewijaniem i ukryciem, 6 kart intro (160 s), logo jako osobny fade 4.1 s, menu z pejzażem isolation i lewym panelem CRPG; wszystkie funkcje, prolog, OST i save zachowane. CI/Pages/odbiór fizyczny otwarte. Poprzedni 0.3.136 CI/Pages PASS 49503295969/49503294544.
