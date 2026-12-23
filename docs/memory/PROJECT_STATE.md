# Alpha 0.4.2.11 — POLISH-004
2026-12-23 | Alpha 0.4.2.11 — POLISH-004; baza c208700. Usunięte napisy formularza, startowa broń w dobytku każdej historii, usunięty statyczny wódz orków, po walce ukryty HUD i etykieta jeńca. Zwolnieni i niezatrzymani uciekają do krawędzi i znikają; stan zapisywany. Jason dostępny przez panel drużyny, reakcje zachowane. Karczma: ruch i zajęcia ocalałych, cztery nowe postacie z cyklami, handel Sambora, rekrutacja Marka z lokalnym podążaniem i rozkazami; pełny bojowy system kolejnych towarzyszy i podróż Marka do Koronogrodu pozostają do rozszerzenia. Nocne przyciemnienie wnętrz i stały zegar. Node testy polish-004, campaign-polish, brzezina-life, movement-combat, polish-003, offline-shell PASS. Pełny prologue-map lokalnie zablokowany brakiem innych map w częściowym checkout; wycinek realnego prologu PASS. Chromium/Android niepotwierdzone. Schema10, aliasy 040031.

# Aktualizacja Alpha 0.4.2.10 — POLISH-003
Fabularny samouczek bandaża, dialogowe reakcje Jasona, skrzynia z dwoma panelami i realnym transferem, wspólne menu bohatera i drzewko istniejących atutów. Node PASS; odbiór Chromium/Android otwarty. Schema10.
 
# Aktualizacja Alpha 0.4.2.9 — POLISH-002
Tracker bez przycisków DEV, CTL dynamiczny przy LOD, modal porażki i blokada zapisu 0 HP; Jason 160 HP/E, statystyki i szybsza walka, migracja starych zapisów. Node polish-002, movement-combat, campaign-polish, brzezina-life PASS. Odbiór rzeczywistej przeglądarki/Android i CI otwarty. Schema10.

# Aktualizacja Alpha 0.4.2.8 — POLISH-001

Interfejs pauzy, pasek szybkiego dostępu i stan bohatera, ruch i dialogi Jasona, cywilne zachowania ocalałych, nocny dostęp i oświetlenie Brzeziny oraz akcje kilofa/wędki. Zachowany model zapisu schema10 i r7. Do odbioru: przeglądarka/Android, rzeczywiste mapy i grafiki.

# PROJECT_STATE — CMS 1.0

## Aktualny checkpoint 2026-12-23 — Alpha 0.4.2.7
CH1-003: Koronogród, r2 192×192 / 128 scen. 24 dotychczasowych NPC + 10 imiennych (w tym Gogos), do 18/5 lokalnych przechodniów zależnych od mgły i pory dnia. Stałe życie wg systemu Brzeziny. Kampania: 120 min z Brzeziny po młynie, powrót zachodnią bramą; Jason zostaje z własnym zadaniem. 6 zadań pobocznych, nauka dwóch czarów, panel many/K, stan znanych czarów zapisany. Node city-chapter i progression PASS. 56 aliasów / 642 URL, schema10. Odbiór PC/Android, pełne M09 i dalszy CH1 otwarte.

## CH1-002 — stan fabularny zachowany
Stary młyn MFS r1 48×48, wnętrze 12×16, review/previewOnly, 0 ERROR/1 WARNING. Jason, wyjazd i powrót po 30 min, ocaleni w Brzezinie. Runiczna skrzynia: pierwszy impuls (8 MP), karta przewozowa, rozmowa o Kryształach Adanosa, skierowanie do Gogosa. Potencjał średni, mana z WIL/INT, regeneracja, bez wyuczonych zaklęć do chwili nauki u Gogosa. Schema10/player.magic v1. Szczegóły: ../story/CHAPTER_I.md.

## DNS-CITY
R4 31379ab: 24 NPC, dynamiczne publiczne zamiary, BFS i stanowiska wody/odpoczynku. Odbiór map i pełna symulacja RRS nadal w backlogu.

## Brzezina — D025 (R4A czeka na DNS-CITY wg D026)
- r7 review/previewOnly, 120×120; 34 budynki, 40 wnętrz, 41 scen, 46 parcel, 442 stanowiska, 14 pól/1658 m², pastwisko 30 m², 119 obiektów infrastruktury, 3 granty. MFS 0 ERROR/10 WARNING/1 INFO, rural 0; spawn 29,55. R6 zachowana. DEV lazy loader, bez world.json i migracji kampanii.
- P2E/P2F: zasoby ATL/NTL/OTL i wspólny MFS dla AGES/legacy. Szczegóły w raportach Brzezin