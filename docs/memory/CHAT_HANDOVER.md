# CHAT_HANDOVER — CMS 1.0
2026-12-10 | Alpha 0.3.85 | GAMEPLAY-001D R1 WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów/TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Bagaż przy wrakach, nie przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte. Alpha odbiór 8 zrzutów.
0.3.73–75: SW bez auto-reload, CTL prewarm, dialog modalny, precache/offline; M12 pamięć per kampania/aktor, warunki (historia/rasa/atrybut/reputacja), powitania Jasona/cywilów.
0.3.76–79: M07 16 kategorii/12 slotów, stosy/UID, jakość/stan/własność, udźwig, wyposażenie, panel I/🎒, DEV kit, UI PoE/CRPG/CTL, fizyczne pojemniki i transfer, 2 robocze skrzynie; ceny/masy robocze.
0.3.80–81: drop/pickup, gathering NTL 49 definicji, trwałe delty, dynamiczne zasoby poza cache, kary ruchu M07; stosy, złote obrysy, CTL miecz/dwuręczny/tarcza, chwyt roboczy. CI/Pages success.
0.3.82 M10-A: 7 parametrów, limity END, zegar, regeneracja, żywność, schema10. CI/Pages success.
0.3.83 M10-B: potok, 3 porcje bukłaka (+25/0,25 kg), bandaż +10 HP bez 0 HP, odpoczynek 1h/8h, jeden zegar. CI/Pages success (48558006318/48558003401).
0.3.84 M10-C: progi HP wg GMS, potrzeby ≤50/25/0, robocze kary najsilniejszej potrzeby, STR/DEX/END, ruch/udźwig, regeneracja, HUD/UI; 0 HP bez ruchu, bez autośmierci. Maksima wg END przed karami; brak urazów/chorób i walki. CI/Pages success (48563849248/48563847463).
0.3.85 001D R1: 36 reguł Lifepath/15 presetów, podgląd dobytku, rzeczywisty bagaż w skrzyni 70,72; seed tylko nowych kampanii przed intro, transfer M07, bez migracji i ponownego generowania. Robocze monety/przedmioty; bez nieruchomości, kontaktów i pełnych warunków startu. CI/Pages pending.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D018: dialogi → ekwipunek → interakcje → quest/fabuła; dalej 001E, PARTY/COMBAT/TUTORIAL i PROLOGUE-002 wg zależności. Nie przenosić kampanii. Sprawdź HEAD/Actions.
