# CHAT_HANDOVER — CMS 1.0
2026-12-09 | Alpha 0.3.61 | PROLOGUE-001A
## Kierunek
D016/D017, Android priorytet, offline, organiczne mapy. WORK_RULES obowiązują. GMS 1.0 mechaniki, MDS/MFS mapy, Lore Bible v0.3 fabuła. Nie wracać do masowego audytu.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1 i MTL r15 zachowane. ASSET-001–010D biblioteki FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, prawa dostępu, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie lokalne 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Alpha 0.3.60 CI i Pages success 6302666. Profil v1/v2 kompatybilny.
PROLOGUE-001A | Alpha 0.3.61: silnik 6 slajdów, 67 s nominalnie, pauza/wstecz/dalej/pomiń, opcjonalne TTS PL, gradienty robocze, zapis intro pending/complete, ponowienie przerwanego intro, DEV/legacy bez intro. Wspólny start docelowo zasadzka (Minarol 427 IV, karawana, ratunek Jasona), obecnie po intro jawnie mapa testowa Miasto 1. Spec docs/story/PROLOGUE_001.md; bez spoilerów genealogii. Następne MAP-START-001, potem 001D/001E, PARTY/INVENTORY/DIALOGUE/QUEST/COMBAT/TUTORIAL i PROLOGUE-002. CI/Pages success ddc0ba3.
## Otwarte
Fizyczny Android, odbiór wizualny; IndexedDB/historia/eksport/Ironman, portrety/wiek/płeć, różnice rasowe, pełne modyfikatory GMS. Sprawdź HEAD i Actions przed następną partią. Nie przenosić istniejących kampanii do prologu bez zgody.

MAP-START-001 R1 | karta/topografia/program review: prologue_001 96×96, stała lokacja fabularna MDS, wspólny start, 7 POI, 2 rezerwy wyjść, most 15×6, trakt 6/ścieżki 3, 0 parceli/budynków/losowych NPC. docs/maps/prologue_001/r1/ (design.json, plan.svg, report.json). Kontrola geometryczna w V8: brak kolizji dróg, 7 POI i 2 wyjścia dostępne 1×1/2×2; wóz 2×5 pass (uproszczony model). MDS/MFS rozdz. 11/25: odbiór topografii przed dalszym etapem, pełny MFS/runtime i połączenia świata otwarte. Alpha 0.3.61 CI/Pages success ddc0ba3; kod bez zmian. Następne R2 infrastruktura/obiekty i integracja po odbiorze.
