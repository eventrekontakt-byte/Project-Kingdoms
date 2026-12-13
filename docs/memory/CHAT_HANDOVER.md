# CHAT_HANDOVER — CMS 1.0
2026-12-13 | Alpha 0.3.112 | COMBAT-002A R3 WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów/TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Bagaż przy wrakach, nie przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte. Alpha odbiór 8 zrzutów.
0.3.73–89: SW/CTL/offline, dialogi M12, inventory M07, potrzeby M10, Lifepath, bagaż, karta, obserwacje, quest M13 i dziennik; CI/Pages success.
0.3.90–99: drużyna, walka, yield, joystick, A*, HUD, CTL, loot, gear, leczenie, crit/AI; CI/Pages success (0.3.91 poprawione w 0.3.92).
0.3.100 łuk/strzały/LOS/odzysk/assist, CI/Pages PASS (48786107798/48786106327); legacy bow fix poniżej.
0.3.101–103: ruch 250/354ms, kamera/chords, migracja łuku, wspólny inventory; Jason stop Manhattan 2; reset osobnego DEV z potwierdzeniem (menu/testy), spawn 81,85, bez dotykania kampanii/legacy; cache fix.
0.3.104–105: bufor joystick/D-pad, keyboard guards, cache, CI/Pages PASS 0.3.105.
0.3.106 PARTY-002A: wspólny zegar potrzeb, odpoczynek do 2 pól, HUD, CI/Pages PASS.
0.3.107 PARTY-002B: autozapasy własne <=50, przełącznik ON, HUD, CI/Pages PASS.
0.3.108 PARTY-002C: guard/retreat, ciężki HP tymczasowy odwrót, 5 rozkazów, CI/Pages PASS.
0.3.109 PARTY-002D: katalog 10 ról, 3 aktywne łączone, CI/Pages PASS. Pozostałe 7 otwarte.
0.3.110 COMBAT-002A R1: krwawienie/spowolnienie, bandaż, pause/save/HUD, CI/Pages PASS.
0.3.111 R2: stun/stagger/weakness, blokady ruchu/akcji i windup; Pages PASS, CI sprawdź.
0.3.112 COMBAT-002A R3: rozbrojenie 4s (kryt. kontra, pięści zamiast broni), panika 5s (ciężki cios HP<=25% lub kryt. morale<=25; AI odwrót, gracz bez ofensywy), przewrócenie 3s (ciężki obuch >=12 HP, blok ruchu/akcji). 8/8 katalogu M08, schema10, testy dodane. CI/Pages pending, Android i animacje otwarte. Dalej odbiór i COMBAT-002B.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D019: PARTY/COMBAT przed STORY; dalej odbiór i rozszerzenie mechanik, potem TUTORIAL/PROLOGUE-002. Nie przenosić kampanii. Sprawdź HEAD/Actions.
