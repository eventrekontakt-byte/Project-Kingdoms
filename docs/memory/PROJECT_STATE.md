# Stan produkcji — Project Kingdoms
2026-12-14 | Alpha 0.3.131 | main | CMS 1.0.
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

0.3.103 POLISH-001 R3: reset całego osobnego DEV z potwierdzeniem (menu/testy), spawn 81,85, bez dotykania kampanii/legacy; naprawa cache 1.8.0 i regresji chord/release. 0.3.102 CI failure offline-shell; 0.3.101 browser chord timeout. Nowe CI/Pages pending.

0.3.104–105 POLISH: bufor joystick/D-pad, keyboard guards, cache, CI/Pages PASS 0.3.105.

0.3.116: włócznia/halabarda, DEV/CTL, CI/Pages PASS.

0.3.117–123: typy M08, XP M05, grupowe AI i osłona strzelca; CI PASS.
0.3.124 R4: poddanie, HUD, schema10, CI PASS 49282579845; Pages niepotwierdzone.
0.3.125 R5: 7 profili AI, DEV wybór A/B, CI PASS 49288438994; Pages niepotwierdzone.
0.3.126 R1: rozbrojenie/drop, uwolnienie, CI PASS 49295229754; Pages niepotwierdzone.
0.3.127 R2: niewola, follow/hold, nadzór/zerwanie, CI/Pages PASS 49296307965/49296306405; fizyczna ucieczka i transfer map otwarte.
0.3.128 CIN-INTRO-001 / PROLOGUE-002 R1: 7+6 kart PL, 13 SVG, intro/replay, prolog po kreatorze, offline, CI PASS 49316009368; Pages i Android/ostateczna grafika otwarte.

0.3.129 COMBAT-002F R3 WIP: M12 dialog jeńca (rola, zasadzka/odmowa, zamiary), pamięć per NPC, brak ponawiania pytania po odmowie, dziennik źródło/data/niezweryfikowane, guard niewola/zasięg/pauza/walka, schema10, regresje. Bez nowych faktów lore i testów M05; CI/Pages PASS 49335403895/49335402197; dalej wiedza/negocjacje/przekazanie.
0.3.130 CIN-INTRO-001 R2: sześć zatwierdzonych ilustracji intro WebP 1600×900 (946438 B), assets/cinematics/v2, oryginalne kadry v1 zachowane, logo/prolog/teksty/czas/klucz intro bez zmian; cache 03130, test SHA i browser decode. CI/Pages pending; prolog art i Android otwarte.
0.3.131 AUDIO-001 R1: Strings of the Crown v3.0 zatwierdzony i wgrany (bc32756), 4171275 B, Git blob 70e11a0 identyczny z oryginałem. Menu, 45%, pętla, wyciszenie/głośność lokalnie, pauza narracja/ładowanie/gra/tło, cache po pobraniu, bez zmian zapisu. Kod CI PASS 49338880645; upload Pages PASS 49349244973. Dodano regresje SHA-256 i odtwarzanie Chromium online/offline; wyniki/Android otwarte.
