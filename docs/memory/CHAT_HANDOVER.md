# CHAT_HANDOVER — CMS 1.0
2026-12-11 | Alpha 0.3.95 | COMBAT-001C WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów/TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Bagaż przy wrakach, nie przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte. Alpha odbiór 8 zrzutów.
0.3.73–75: SW/CTL/offline i M12 dialogi.
0.3.76–79 M07 katalog/sloty/udźwig/transfer, UI PoE/CTL.
0.3.80–81 drop/pickup/gathering, kary ruchu, CTL. CI/Pages success.
0.3.82–83 potrzeby/żywność/woda/odpoczynek, schema10, CI/Pages success.
0.3.84 M10-C: progi HP/potrzeb, STR/DEX/END, ruch/udźwig/regeneracja, HUD; 0 HP bez ruchu, bez autośmierci. CI/Pages success.
0.3.85 Lifepath, bagaż fizyczny, CI/Pages success.
0.3.86 karta C/♙, CTL, CI/Pages success.
0.3.87: 16 źródeł obserwacji, detale PER≥12, czas/ID, wybór celów/zasięg; CI/Pages success.
0.3.88 QUEST-001A: silnik M13, pilot Ślady zasadzki, CI/Pages success.
0.3.89 dziennik J, 4 zakładki, źródła, śledzenie. CI/Pages success.
0.3.90 PARTY/COMBAT-001A: Jason/rozkazy/BFS/LDR, scout, ataki/blok/pauza, schema10. CI/Pages success.
0.3.91 COMBAT-001B: zapowiedź ciosu, parowanie/unik/kontra/log, schema10. Pages success; CI fail (niezainicjalizowane vitals w teście).
0.3.92 Jason ustępuje, CTL walk, lewy portret/flyout, vitals. CI/Pages success.
0.3.93 MOVEMENT-001: joystick 8 kierunków, liniowa interpolacja 125/177ms, narożniki/Z, Jason yield, legacy dpad. CI/Pages success (48611441189/48611438422).
0.3.94 PATH-001: ważony A* 8 kierunków, drogi/kolizje/heap, klik/minimapa. CI/Pages success (48614804549/48614802824).
0.3.95 COMBAT-001C: radialne akcje prawy dół, joystick lewy, kompaktowy HP/E i intent, zbędny HUD ukryty, pauza. PC LPM/PPM hold/ŚPM, Shift/Ctrl akcje, klawiatura zachowana, brak tras z kliknięć w walce. CI/Pages pending.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D019: PARTY/COMBAT przed STORY; dalej odbiór i rozszerzenie mechanik, potem TUTORIAL/PROLOGUE-002. Nie przenosić kampanii. Sprawdź HEAD/Actions.
