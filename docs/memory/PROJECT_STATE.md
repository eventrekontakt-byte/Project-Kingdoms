# Stan produkcji — Project Kingdoms
2026-12-11 | Alpha 0.3.102 | main | CMS 1.0.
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

0.3.75–81: M12 dialogi, M07 49 definicji, UI, transfer, drop/pickup, gathering, stosy, obrysy, CTL, CI/Pages success.

0.3.82–83 M10 potrzeby/żywność/woda/odpoczynek, CI/Pages success.


0.3.84 M10-C: progi HP/potrzeb, kary fizyczne/regeneracji, ruch/udźwig, 0 HP blok ruchu, bez autośmierci. CI/Pages success.

0.3.85 Lifepath, bagaż fizyczny, CI/Pages success.

0.3.86 karta postaci C/♙, CI/Pages success. Wiek/płeć/XP/umiejętności/magia otwarte.

0.3.87 obserwacje, CI/Pages success.

0.3.88 silnik M13, pilot, warunki/cele/stany, CI/Pages success.

0.3.89 dziennik J, 4 zakładki, źródła, śledzenie, CI/Pages success.

0.3.90 Jason i scout, CI/Pages success.

0.3.91–92 obrona i ruch Jasona, CI/Pages success.



0.3.93 joystick, CI/Pages success.

0.3.94 A*, CI/Pages success.

0.3.95 mobilny HUD/PC mouse, CI/Pages success.

0.3.96 CTL combat, CI/Pages success.

0.3.97 COMBAT-001E: łup scout, Jason Użyj fix, CI/Pages success.

0.3.98 ekwipunek Jasona, CI/Pages success.

0.3.99 crit/rear/wear/AI, CI/Pages success.

0.3.100 COMBAT-001G R1: łuk/strzały/LOS/odzysk/assist, CI/Pages success; legacy bow/arrow fix 0.3.101.

0.3.101 POLISH-001 WIP: 9 poprawek. Ruch 250ms (4 pola/s), skos354ms, Jason wspólny czas/obciążenie i diagonal z bezpiecznymi narożnikami/Z, oddzielny tick od walki. PC chords WASD/strzałki, kamera lerp po pan, bez toasta sukcesu. Wersje aktywnego łańcucha inventory/katalog/SW, legacy shortbow/arrow normalizacja w inventory/actor/drop/loot, schema10. Wspólny dialog bohater/Jason z tabami/transfer/leczenie, CTL, stałe wymiary, przewijany grid i rozwijane szczegóły, odstęp stat. Node/Chromium regresje; CI/Pages pending, Android otwarty.

0.3.102: dystans Jasona 2 pola Manhattan, interakcje i walka bez zmian, testy regresji rozszerzone, CI/Pages pending. 0.3.101 CI failure (browser), Pages success. Reset DEV otwarty.
