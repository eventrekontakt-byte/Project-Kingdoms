# CHAT_HANDOVER — CMS 1.0
2026-12-09 | Alpha 0.3.63 | MAP-START-001 R3A
## Kierunek
D016/D017, Android priorytet, offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Używać katalogów Asset Managera, nie rysować istniejących zasobów w rendererze.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1 i MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, prawa dostępu, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie lokalne 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów, opcjonalne TTS, zapis pending/complete. Kanon: Minarol 427 IV, zasadzka Orków, Jason ratuje bohatera, wspólne miejsce startowe niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Po intro nadal Miasto 1 testowo.
MAP-START-001 R1/R2: prologue_001 96×96, 164 obiekty (121 drzew, 11 markerów NPC, 8 ciał), 7 POI/2 rezerwy wyjść dostępne 1×1 i 2×2, MFS 0 ERROR/5 WARNING maski dróg. DEV > Testy > Skalisty Przesmyk; brak połączeń. CI/Pages success 6e727b6 (48294514482/48294514172).
MAP-START-001 R3A | Alpha 0.3.63: prolog korzysta z istniejącego wspólnego NTL, 121 drzew + 2 kłody, deterministyczne runo/krzewy/trawy/trzciny/kamienie i skały na istniejących barierach; respektuje Asset Manager defaults/scale/anchor. FTL skrzynie/beczki/kufer, ATL deski mostu. Wyłączone proceduralne drzewa, trawa i kłody; neutralny fallback na brak NTL. Reszta rekwizytów (wozy, namioty, ogniska, koń, ciała, NPC) nadal robocza, brak odpowiednich gotowych zasobów. Bez zmian geometrii MFS, zapisów i miasta, DEV nadal osobno; testy katalogów/override/render, Chromium i offline dodane, CI/Pages do potwierdzenia. Następne R3B uzupełnienie braków zasobów i odbiór wizualny; R4 wspólny start.
## Otwarte
Android fizyczny, odbiór wizualny, brak docelowych mediów narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. Po R4: 001D, 001E, PARTY/INVENTORY/DIALOGUE/QUEST/COMBAT/TUTORIAL, PROLOGUE-002. Nie przenosić istniejących kampanii do prologu bez zgody. Sprawdź HEAD/Actions.

R3A-FIX: kontrola V8 wykryła błędne umiejscowienie pętli detali; przeniesiono ją z planera do renderera, odświeżono cache. CI/Pages do potwierdzenia.

R3A test: V8 kompilacja/plan 123 zamiany NTL, 953 detale (608 podłoże, 171 krzewy, 89 zbieralne dekoracje, 85 skał), 447 skalnych dekoracji, 8 FTL, ATL most; 95 unikalnych ścieżek istnieje, 0 detali na przeszkodach/drogach. CI 24bc01d: test artwork partial zamiast ready, zmieniono kontrolę SVG z startsWith na regex i dodano diagnostykę. Następne sprawdzić wynik CI.

R3A-FIX2: CI 36b6256 potwierdził 123 załadowane NTL, 0 braków, 8 FTL i most; błąd statusu wynikał z wielokaflowych obiektów MFS kopiowanych per kafel (Set referencji zamiast ID). Deduplikacja po ID w planie, liczniku i renderowaniu. SW v3; ponowny CI/Pages do potwierdzenia.
