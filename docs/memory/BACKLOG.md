# Aktywny backlog — CMS 1.0
2026-12-09 | Alpha 0.3.74 | D018. Historia wcześniejszych pozycji w Git (5475a1bba83334fcae78a9776083d9edbe697a62), DEVELOPMENT_LOG i raportach.

| ID | Priorytet | Otwarte zadanie / kryterium |
|---|---|---|
| BUGFIX-001B / QA-002 | P0 | Potwierdzić nowy CI/Pages, offline reload bez automatycznego restartu, test fizyczny Android. 0.3.73 Node i Chromium poza offline success; offline fail. |
| DIALOGUE-001B | P0 po CI | Pamięć rozmów per kampania, warunki opcji i odpowiedzi M12, zachowanie dawnych dialogów, test offline, bez efektów questów. |
| INVENTORY-001 | P0 | Katalog przedmiotów/ekwipunek/wyposażenie/udźwig/pojemniki M07, zgodność legacy i offline; potem 001D. |
| INTERACTION-001 | P0 | Uniwersalne kontekstowe interakcje, łupy, skrzynie/ciała, zbieranie zasobów i używanie otoczenia; nie dublować Asset Managera. |
| QUEST-001 / STORY | P0 po podstawach | Cele, warunki, konsekwencje i powiązania z fabułą zgodnie z D018; nie uruchamiać ich w przykładowych dialogach. |
| GAMEPLAY-001D/E | P1 wg zależności | Majątek/warunki startowe Lifepath i pełna karta; płeć/wiek/portrety, różnice rasowe, modyfikatory GMS. |
| PARTY/COMBAT/TUTORIAL | P1 wg zależności | Jason i drużyna, walka, integracja tutorialu; PROLOGUE-002 docelowe media; wyjścia i połączenie świata. |
| MAP-START-001 | Odbiór końcowy | Alpha odbiór 8 zrzutów, R4 w runtime; 5 RDS WARNING, PROGRAM_TARGET, kanciaste drogi, zimne sektory, Android i final MFS otwarte. |
| QA-001 / MTL-006 | P0 przed integracją MTL | Node tests/mtl-r14.mjs i r15, warunkowe E01–E14/C01–C02 (D010), maska E04, wizualny i techniczny odbiór; r15 zamrożona, bez masowego audytu. |
| MTL-001/002 | P1 | 33 pozycje zamknięte technicznie, E04 statycznie wyjaśnione; IDS_PROGRAM/MDS_MANUAL zgodnie z rzeczywistymi wymaganiami. |
| MTL-003/004/005 | P1 | Dojazdy, dostawy, wybiegi, większe jednostki/RDS_VEHICLES; szerokie portale B8; depozyt/sztab C01/C02, nabrzeże SP_PORT, 9 urządzeń; dostęp, NPC_RUNTIME, wizualny odbiór wnętrz/dekoracji/podziemi. |
| CITY-001b / CITY-VIS-001 | P1 | R2 w runtime, pełny F3, road017, wizualny odbiór, Android/wydajność/pełny MFS; r1 zachowana. |
| DNS-001 | Wstrzymane | Po stabilizacji mapy referencyjnej. |
| ASSET-010+ | P1 wg zależności | Odbiór NTL/stylistyki, pozostałe FTL/infrastruktura, portrety, ekwipunek, mechanika zbierania. |
| SAVE | P1 | IndexedDB, historia, Ironman, import/eksport; schema10 kompatybilny, nie nadpisywać legacy. |

Aktualna poprawka: brak dokładnego URL tbi.js?v=0.3.3 w cache instalacyjnym; dodano test statycznych zależności od index.html i diagnostykę offline Chromium. Nie przywracać automatycznego przeładowania. Nie rozpoczynać nowych mechanik przed potwierdzeniem CI.
