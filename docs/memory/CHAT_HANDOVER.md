# CHAT_HANDOVER — CMS 1.0
2026-12-10 | Alpha 0.3.79 | INVENTORY-001B / INTERACTION-001A WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów, opcjonalne TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Od R4 nowe kampanie zaczynają przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków.
R4: spawn 81,85 dla nowych kampanii przed intro; DEV/legacy bez migracji, brak wyjść; MFS final i Android otwarte. 0.3.70 CI/Pages success, odbiór Alpha 8 zrzutów.
0.3.73–74: SW bez auto-reload, CTL prewarm, dialog modalny + kamera 460 ms, precache grafu zależności; CI/Pages/offline success.
0.3.75: M12 pamięć per kampania/aktor, warunki wyboru (historia/rasa/atrybut/reputacja), warianty powitań Jasona/cywilów; CI/Pages success. Dalsze M12 przy QUEST.
INVENTORY-001A: 22 definicje, 16 kategorii, 12 slotów, stosy/UID, jakość/stan/rarity, pochodzenie/własność, dwuręczna broń i STR, udźwig M03/M07 (bez kar ruchu). Panel I/🎒, sort/filtr/szukaj, zakładanie/zdejmowanie, DEV kit. OTL ikony, legacy zachowane, schema10. Ceny/masy robocze, bez sprzętu startowego/CTL. 0.3.76 Pages success, CI fail legacy assertion; poprawiona. Dalej B: fizyczne pojemniki/transfer/drop, quicksloty/zestawy, kary, efekty i Asset Manager itemów.
0.3.77 UI PoE: CTL/sloty/siatka; CI/Pages success.
0.3.78 UI-002: dialog CRPG z miniaturą CTL i numerami 1–9, przewijanie, kamera bez zmian; wspólny styl UI gry DEV/GRACZ, menu, kreatora, minimapy, sterowania, mapy świata i ekranów ładowania. Narzędzia zewnętrzne bez zmian, portrety malowane niegotowe. CI/Pages success, artefakt UI.
0.3.79: fizyczne pojemniki MFS, transfer ilościowy, zabierz całość, wyposażenie chronione, stan per zapis, 2 robocze skrzynie. Ciała bez NPC gear, bagaż 001D później. Drop/limity/obciążenie dalej. CI/Pages pending.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D018: dialogi → ekwipunek → interakcje → quest/fabuła; potem 001D/001E, PARTY/COMBAT/TUTORIAL i PROLOGUE-002 według zależności. Nie przenosić istniejących kampanii. Sprawdź HEAD/Actions.
