# CHAT_HANDOVER — CMS 1.0
2026-12-10 | Alpha 0.3.82 | M10-A WIP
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
INVENTORY-001A: katalog M07, 16 kategorii, 12 slotów, stosy/UID, jakość/stan/własność, udźwig, wyposażenie, panel I/🎒, DEV kit, legacy schema10; ceny/masy robocze. 0.3.77 CI success.
0.3.77 UI PoE: CTL/sloty/siatka; CI/Pages success.
0.3.78 wspólne UI CRPG/CTL dialog, CI/Pages success.
0.3.79: fizyczne pojemniki MFS, transfer ilościowy, zabierz całość, wyposażenie chronione, stan per zapis, 2 robocze skrzynie. Ciała bez NPC gear, bagaż 001D później. CI/Pages success.
0.3.80: drop/pickup na polu, NTL harvestable/rock_small, trwałe delty, dynamiczne zasoby poza cache, kary ruchu M07. Bez odrastania/energii/sprintu. Pages success, CI fail stara asercja static nature.
0.3.81: stosy naturalnych zasobów + migracja, złote obrysy, CTL realne sloty miecz/dwuręczny/tarcza (animacja i podgląd), poprawiona asercja static nature. CI/Pages success (48543789611/48543787309); Android i dwuręczny chwyt roboczy.
0.3.82: M10-A 7 parametrów, limity END, spadki potrzeb wg zegara, regeneracja energii poza walką, żywność z efektami roboczymi, zapis schema10. CI/Pages pending; bez kar potrzeb, obrażeń, wody, leczenia i 001D.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D018: dialogi → ekwipunek → interakcje → quest/fabuła; potem 001D/001E, PARTY/COMBAT/TUTORIAL i PROLOGUE-002 według zależności. Nie przenosić istniejących kampanii. Sprawdź HEAD/Actions.
