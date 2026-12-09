# CHAT_HANDOVER — CMS 1.0
2026-12-09 | Alpha 0.3.71 | MAP-START-001 R4 WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów, opcjonalne TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Po intro nadal Miasto 1 testowo.
MAP-START-001: prologue_001 96×96, 164 obiekty, 121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść dostępne 1×1 i 2×2, MFS 0 ERROR/5 WARNING maski dróg. R3A NTL/FTL/ATL; R3B OTL/CTL; R3C tekstury, skarpy/cienie/FX; R3D strefy wytartego podłoża, siedzący NPC, kamera 7 POI/widok całości. 0.3.67 CI/Pages success. R3D-PERF 0.3.68: <16px/kafel lub >12 chunków -> wypalona mapa 1152², 1 blit, markery, bez FX/CTL, coalescing pan. Szczegóły przy zbliżeniu; brak fizycznego pomiaru FPS.
R3E: 20 dekoracji OTL, materiały ATL, CTL Jason; geometria bez zmian; CI/Pages success.
MAP-START-001 R4 | Alpha 0.3.71: 0.3.70 CI/Pages success 1f23667; obejrzano 8 realnych zrzutów Chromium (artefakt 16301928876). Odbiór roboczy Alpha: czytelne 7 POI, schodkowe drogi/powtarzalność skał jako dług wizualny; CPU 6 prób 1,4–2,1 ms, zimny sektor wyjścia 43,6 ms; nie FPS, Android otwarty. R4: nowe kampanie spawn manifestu 81,85 przed intro, save pending/complete bez migracji wcześniejszych, DEV osobno, kind story/previewOnly false, brak wyjść i blokada podróży światowej/testowych teleportów nazwanej kampanii. Geometria r2 bez zmian, final MFS nadal nieodebrany (RDS/PROGRAM_TARGET). Nowe CI/Pages do potwierdzenia. Następne 001D. Lore Bible pełne niedostępne, użyto zatwierdzonego PROLOGUE_001.md.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. Następne po CI R4: 001D, 001E, PARTY/INVENTORY/DIALOGUE/QUEST/COMBAT/TUTORIAL, PROLOGUE-002. Nie przenosić istniejących kampanii. Sprawdź HEAD/Actions.
