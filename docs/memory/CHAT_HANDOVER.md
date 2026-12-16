# CHAT_HANDOVER — CMS 1.0

2026-12-16 | ASSET-EXP-001 R1C QA1 WIP: CI 49662122258/49662195832 FAIL; log campaign-browser: Beta utworzony z hair=long, stara asercja beard. Poprawiono jedną asercję, zachowano pełne deepEqual, runtime/save bez zmian. Commit 1cee16a, odczyt main potwierdza poprawkę; CI 49748064524 w toku przy kontroli. Pages R1C/QA art/Android/P2E otwarte. Najpierw pełny CI, następnie R2 i P2E, P3 po odbiorze.
2026-12-15 | ASSET-EXP-001 R1C WIP: ATL 1.4, 36 brył zgodnych z MTL (25 unikalnych szablonów Brzeziny r7 + 11 wiejskich), 108 SVG, 100% pokrycia 34 budynków r7. Łącznie R1A–C +104 definicje/+384 SVG. Kategoria brył, testy wymiarów, wejść, wersji i orientacji. R1B Pages PASS, testy assetów przechodzą, CI zatrzymywał się na starym kontrakcie hero w campaign-browser; skorygowano fixture R1C, wynik CI otwarty. Art review oraz integracja P2E z rendererem nadal otwarte. Następnie QA, pakiety tematyczne R2 i binding mapy.
2026-12-15 | BRZEZINA P2D r7 WIP: stajnia p055/b034 na południowo-zachodniej drodze (ok. 41 m w linii prostej od karczmy), zastępuje wolną p042, 34 budynki, 40 kondygnacji, 392 obiekty wnętrz, 743 dekoracje, 416 stanowisk wnętrz, 40 portali. Plac: studnia, 3 kramy, 2 ławy; 1 pastwisko 30 m², koryto, 7 stogów, 30 odcinków płotów, 14 stanowisk upraw. 119 obiektów infrastruktury, pola 14/1658 m², 3 granty bez zmian. Statyczny test dostępu PASS; dedykowany CI r6 PASS (0 ERROR/10 WARNING, rural 0), Pages r6 PASS, r7 QA i publikacja do potwierdzenia. Drugie pastwisko nie zmieściło się bez kolizji; zwierzęta runtime, odbiór art i transfer P3 otwarte.
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. D019 PARTY/COMBAT przed STORY. Bez migracji kampanii.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator. Profil v1/v2 kompatybilny.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; LOD 1152², cache 12 chunków. R4 spawn 81,85, DEV/legacy bez migracji, brak wyjść; final MFS i Android otwarte.
PROLOGUE-001: Minarol 427 IV, zasadzka Orków, ratunek Jasona; 6 kart PL (105 s), bez lektora, pending/complete, bagaż przy wrakach. CIN-INTRO-001 R3: 6 kart PL (160 s), zatwierdzone WebP, pełne kadry/okno narracji, logo fade, menu CRPG z tłem isolation; 0.3.137 CI/Pages PASS, użytkownik pozytywnie ocenił wygląd. Prolog WebP 6/6 wdrożony (Pages PASS 49521462592); dedykowane tło menu otwarte.
AUDIO-002 R1 (0.3.136): 4 zatwierdzone MP3, OST1 start/menu, OST2 eksploracja, OST3 przesmyk/podziemia/ruiny, OST4 walka z 5 s hold; crossfade 1.4/2.6 s, pamięć głośności/wyciszenia, cache osobny, pierwszy gest. CI/Pages PASS 49503295969/49503294544, odsłuch Android otwarty.
ANIMALS-001 R1B2 (0.3.135) WIP: 3 gatunki, 10 ID, polowanie/tusze/loot, 3 atlasy 240 klatek, CTL Asset Manager; CI/Pages PASS, art review i M05/dzik otwarte.
COMBAT-002F R3 (0.3.129) jeńcy/eskorta/dialog/wiedza, CI/Pages PASS, dalsze negocjacje/przekazanie wstrzymane. 0.3.73–127 podstawy dialogu/inventory/quest/party/combat/AI/needs; historia w Git.
AUDIO-003 R1 (0.3.153) WIP: SFX proceduralne UI/pergamin/kroki 8 podłoży, NPC dystans/pan, suwaki master/UI/hero/NPC, offline shell; CI/Pages/odsłuch otwarte. Nagrania naturalne i ambience później.
QUEST-HUD/JASON-REACT R1 (0.3.154) WIP: tracker, znaczniki odkrytych celów, reakcje zdarzeniowe Jasona w bezpiecznych warunkach; audio test master poprawiony. CI/Pages/QA otwarte.
0.3.154 CI/Pages PASS. 0.3.155 QUEST-HUD R2 / TUTORIAL-001 R1 WIP: tracker fallback/empty state, 10 pomocy, pamięć lokalna, QA otwarte.
0.3.155 CI/Pages PASS, użytkownik zgłosił boot 0%. 0.3.156 BOOT-RECOVERY R1: nowa tożsamość quest-feedback 1.1.0, cache shell, diagnostyka splash i retry online bez usuwania save. CI/Pages/realny upgrade otwarte.
0.3.156 CI/Pages PASS i użytkownik potwierdził boot. 0.3.157 MENU-002/CREATOR-002 WIP: panele po prawej, DEV razem, muzyka w ustawieniach, pergamin i stały CTL, responsywność; CI/Pages/odbiór otwarte.
0.3.157 CI/Pages PASS. 0.3.158 RENDER-SEAM R1 WIP: wspólne krawędzie chunków w pikselach fizycznych, test DPR 1.25, cache bump; QA otwarte.
0.3.158 Pages PASS, CI FAIL: overview idle frame threshold; seam test reached later assertion. 0.3.159 CREATOR-002 R2 WIP: kafelki istniejących opcji CTL, próbki palet, kierunki; niezależna skóra/kolor włosów wymagają rozszerzenia CTL/save, nie wdrożono. CI/Pages otwarte.
0.3.160 CREATOR-002 R3 WIP: osobna warstwa beard (7 stylów), 8 kolorów + domyślny niezależnie dla włosów/zarostu, CTL/animacje/save, zachowany legacy hair:beard. CI/Pages/QA otwarte.
## Następna partia
ASSET-EXP-001 R2 QA i pakiety tematyczne; BRZEZINA P2E integracja ATL/NTL/OTL z mapą; P2D odbiór i uzupełnienia; R4B transfer po mapie. Brzezina produkcja/handel etapowo. PERF/ENV nadal otwarte.
## Otwarte
Fizyczny Android, odbiór loading i prologu w grze, dedykowane tło menu, IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS; dalszy odbiór zwierząt i mechanik przed STORY. Sprawdź HEAD/Actions.

0.3.161 CREATOR-002 R4 WIP: odzyskany commit R3, niezależna skóra (6 naturalnych, zielony, niebieski, domyślny dla rasy), gradient CTL, save, offline; QA otwarte.
