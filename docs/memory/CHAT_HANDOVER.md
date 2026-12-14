# CHAT_HANDOVER — CMS 1.0
2026-12-14 | Alpha 0.3.134 | STARTUP-001 R1 QA
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów/TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Bagaż przy wrakach, nie przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte. Alpha odbiór 8 zrzutów.
0.3.73–89: SW/CTL/offline, dialogi M12, inventory M07, potrzeby M10, Lifepath, bagaż, karta, obserwacje, quest M13 i dziennik; CI/Pages success.
0.3.90–99: drużyna, walka, yield, joystick, A*, HUD, CTL, loot, gear, leczenie, crit/AI; CI/Pages success (0.3.91 poprawione w 0.3.92).
0.3.101–103: ruch 250/354ms, kamera/chords, migracja łuku, wspólny inventory; Jason stop Manhattan 2; reset osobnego DEV z potwierdzeniem (menu/testy), spawn 81,85, bez dotykania kampanii/legacy; cache fix.
0.3.106–109: potrzeby, autozapasy, 5 rozkazów, 3 role; CI/Pages PASS, 7 ról otwartych.
0.3.117–124: typy M08, XP M05, grupowe AI, poddanie; CI PASS.
0.3.125–127: profile AI, rozbrojenie/niewola/eskorta; CI PASS.
0.3.129 R3: dialog jeńca, CI/Pages PASS 49335403895/49335402197; dalsze prace wstrzymane.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D019: PARTY/COMBAT przed STORY; dalej odbiór i rozszerzenie mechanik, potem TUTORIAL/PROLOGUE-002. Nie przenosić kampanii. Sprawdź HEAD/Actions.
0.3.128–130 intro/prolog PL, 13 kart, 6 WebP; CI PASS 0.3.128, grafika i Android otwarte.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0, menu/offline, CI PASS 49350192507; Pages upload PASS 49349244973; Android otwarte.
0.3.132 R1A: 3 gatunki, 10 ID, AI, wektorowe klipy, 6 surowców; CI FAIL 49366388015 (licznik ITEM), naprawa 0.3.133. COMBAT-002F odłożone.
0.3.133 ANIMALS-001 R1B1 WIP: naprawa CI 0.3.132 (61→67 ITEM), wybór zwierzęcia i atak M08 light/heavy, rzeczywiste ammo/energia/cooldown/zużycie/XP broni, tusze M07 i trwałe zasoby, legalność unknown, hit flash, UI dotyk. CI/Pages PASS; CTL/asset manager, M05 łowiectwo i test Android dalej.
0.3.134 STARTUP-001 R1 QA: splash z koroną/Project Kingdoms/Krzysztof Linde Production i postęp etapów, prefetch OST/intro i oczekiwanie SW (limit awaryjny), czarny ekran dotyku, OST z gestu bez restartu przez 7 kart Wielkich Kronik do menu przy każdym uruchomieniu; prolog kampanii 6 kart bez zmian. Testy startu/reload/offline zaktualizowane; CI/Pages/Android otwarte. 0.3.133 CI/Pages PASS 49376341141/49376338561; ANIMALS R1B1 dalej WIP.
STARTUP-001 R1 QA: użytkownik potwierdził działanie nowego startu. Pages PASS 49378920300; CI 49378922332 FAIL: test desktop nie wykonał obowiązkowego dotknięcia (mainDev ukryty). Uzupełniono finishStartup(desktop), bez zmian runtime; ponowne CI pending. Odbiór offline i pełna regresja nadal otwarte.
