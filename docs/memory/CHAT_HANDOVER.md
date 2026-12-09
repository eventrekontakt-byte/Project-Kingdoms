# CHAT_HANDOVER — CMS 1.0
2026-12-09 | Alpha 0.3.72 | DIALOGUE-001A / R4-FIX WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów, opcjonalne TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Od R4 nowe kampanie zaczynają przy ognisku.
MAP-START-001: prologue_001 96×96, 164 obiekty, 121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść dostępne 1×1 i 2×2, MFS 0 ERROR/5 WARNING maski dróg. R3A NTL/FTL/ATL; R3B OTL/CTL; R3C tekstury, skarpy/cienie/FX; R3D strefy wytartego podłoża, siedzący NPC, kamera 7 POI/widok całości. 0.3.67 CI/Pages success. R3D-PERF 0.3.68: <16px/kafel lub >12 chunków -> wypalona mapa 1152², 1 blit, markery, bez FX/CTL, coalescing pan. Szczegóły przy zbliżeniu; brak fizycznego pomiaru FPS.
R3E: 20 dekoracji OTL, materiały ATL, CTL Jason; geometria bez zmian; CI/Pages success.
R4: spawn 81,85 dla nowych kampanii przed intro; DEV/legacy bez migracji, brak wyjść; MFS final i Android otwarte. 0.3.70 CI/Pages success, odbiór Alpha 8 zrzutów.
DIALOGUE-001A / R4-FIX | Alpha 0.3.72: R4 Pages success, CI fail (ArrowRight after Prev disabled; probable lost focus). Narrative listener document capture only while active, Tab trap; existing assertion preserved. M12 reusable authored graphs, proximity to MFS actors, existing NPC topics unchanged, Jason + civilian examples, no quests/rewards/AI/recruitment or save changes; offline precache and Node/Chromium regression added. New CI/Pages pending. D018: DIALOGUE → INVENTORY → INTERACTION → QUEST/story; 001D after M07 foundations, PARTY/COMBAT/TUTORIAL later. GMS M07/M12/M29 read. Android open.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D018: dialogi → ekwipunek → interakcje → quest/fabuła; potem 001D/001E, PARTY/COMBAT/TUTORIAL i PROLOGUE-002 według zależności. Nie przenosić istniejących kampanii. Sprawdź HEAD/Actions.
