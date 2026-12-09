# CHAT_HANDOVER — CMS 1.0
2026-12-09 | Alpha 0.3.75 | DIALOGUE-001B WIP
## Kierunek
D016/D017, Android/offline, organiczne mapy; WORK_RULES. GMS mechaniki, MDS/MFS mapy, Lore Bible fabuła. Grafiki katalogowe Asset Managera.
## Stan
Miasto 1 r2 192×192, 96 działek, 79 budynków, 127 kondygnacji, 24 NPC tła, runtime MFS/schema10. R1/MTL r15 zachowane. ASSET-001–010D FTL/ATL/OTL/CTL/NTL, Viewer/Manager, cache/offline, UI DEV/GRACZ. Otwarte DNS/F3, dostęp, logistyka, odbiór MTL/r2/road017.
GAMEPLAY-001A–C-R3: kampanie 20 slotów, autozapis 300s, legacy/DEV osobno, 7 ras/21 sylwetek, 36 wyborów Lifepath, +12 poza 80 bazowymi, 15 presetów, osobny kreator, 3 ekrany ładowania. Profil v1/v2 kompatybilny.
PROLOGUE-001A: 6 slajdów, opcjonalne TTS, pending/complete. Minarol 427 IV, zasadzka Orków, ratunek Jasona, wspólny start niezależnie od historii, potem drużyna i tutorial. docs/story/PROLOGUE_001.md. Od R4 nowe kampanie zaczynają przy ognisku.
MAP-START-001: 96×96, 164 obiekty/121 drzew/11 markerów/8 ciał, 7 POI/2 rezerwy wyjść; 0 ERROR/5 RDS WARNING; NTL/FTL/ATL/OTL/CTL, LOD overview 1152², cache 12 chunków.
R3E: 20 dekoracji OTL, materiały ATL, CTL Jason; geometria bez zmian; CI/Pages success.
R4: spawn 81,85 dla nowych kampanii przed intro; DEV/legacy bez migracji, brak wyjść; MFS final i Android otwarte. 0.3.70 CI/Pages success, odbiór Alpha 8 zrzutów.
0.3.72: DIALOGUE-001A graf dialogów, Jason/cywile, R4 keyboard fix, CI/Pages success. D018 zmienia kolejność.
0.3.73: SW bez auto-reload, CTL prewarm 8 klipów i fallback tej samej postaci, dialog modalny + płynna kamera 460 ms i powrót. Chromium potwierdził ruch i dialog, regresja offline reload.
0.3.74: brakujący tbi.js w precache, statyczny graf zależności + offline reload. CI/Pages success.
DIALOGUE-001B | Alpha 0.3.75 WIP: 0.3.74 CI/Pages success b83a2c9, również offline. M12: pamięć per kampania/aktor (visits,lastDay, wybrane istotne choice ID), schema10 pole opcjonalne, normalizacja starszych zapisów, limity 256 aktorów/128 wyborów/9999 licznik. Warunki AND: zapamiętany wybór, liczba spotkań, rasa, efektywne atrybuty i reputacja; filtrowanie opcji + kontrola przy wyborze, wariant tekstu. Jason rozpoznaje ponowną rozmowę, zmienia temat po poznaniu imienia; cywile wariant powitania. Bez questów, pełnego dziennika wiedzy, negocjacji, testów M05, obietnic/kłamstw, symulacji NPC–NPC. Przykładowe teksty robocze, limit pamięci decyzja techniczna. Test Node i Chromium rozszerzone, nowe CI/Pages pending; fizyczny Android otwarty. Dalej INVENTORY-001 fundament M07, rozszerzenia M12 przy QUEST.
## Otwarte
Fizyczny Android, odbiór wizualny; media narracji; IndexedDB/historia/eksport/Ironman, wiek/płeć/portrety, różnice rasowe, pełne modyfikatory GMS. D018: dialogi → ekwipunek → interakcje → quest/fabuła; potem 001D/001E, PARTY/COMBAT/TUTORIAL i PROLOGUE-002 według zależności. Nie przenosić istniejących kampanii. Sprawdź HEAD/Actions.
