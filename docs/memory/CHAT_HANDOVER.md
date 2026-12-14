# CHAT_HANDOVER — CMS 1.0
2026-12-14 | Alpha 0.3.131 | AUDIO-001 R1 QA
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
0.3.125 R5: 7 profili AI, DEV wybór A/B, CI PASS 49288438994; Pages niepotwierdzone.
0.3.126 R1: rozbrojenie/drop, uwolnienie, CI PASS 49295229754; Pages niepotwierdzone.
0.3.127 R2: niewola, follow/hold, nadzór/zerwanie, CI/Pages PASS 49296307965/49296306405; fizyczna ucieczka i transfer map otwarte.
0.3.129 COMBAT-002F R3 WIP: M12 dialog jeńca (rola, zasadzka/odmowa, zamiary), pamięć per NPC, brak ponawiania pytania po odmowie, dziennik źródło/data/niezweryfikowane, guard niewola/zasięg/pauza/walka, schema10, regresje. Bez nowych faktów lore i testów M05; CI/Pages PASS 49335403895/49335402197; dalej wiedza/negocjacje/przekazanie.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D019: PARTY/COMBAT przed STORY; dalej odbiór i rozszerzenie mechanik, potem TUTORIAL/PROLOGUE-002. Nie przenosić kampanii. Sprawdź HEAD/Actions.
0.3.128 CIN-INTRO-001 / PROLOGUE-002 R1: 7+6 kart PL, 13 SVG, intro/replay, prolog po kreatorze, offline, CI PASS 49316009368; Pages i Android/ostateczna grafika otwarte.
0.3.130 CIN-INTRO-001 R2: sześć zatwierdzonych ilustracji intro WebP 1600×900 (946438 B), assets/cinematics/v2, oryginalne kadry v1 zachowane, logo/prolog/teksty/czas/klucz intro bez zmian; cache 03130, test SHA i browser decode. CI/Pages pending; prolog art i Android otwarte.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0 zatwierdzony i wgrany (bc32756), 4171275 B, Git blob 70e11a0 identyczny z oryginałem. Menu, 45%, pętla, wyciszenie/głośność lokalnie, pauza narracja/ładowanie/gra/tło, cache po pobraniu, bez zmian zapisu. Kod CI PASS 49338880645; upload Pages PASS 49349244973. Dodano regresje SHA-256 i odtwarzanie Chromium online/offline; wyniki/Android otwarte.
