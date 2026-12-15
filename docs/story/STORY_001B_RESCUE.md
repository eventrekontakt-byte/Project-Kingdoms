# STORY-001B — Wraki, ocalały i ratunek
2026-12-15 | D022 | Alpha 0.3.148 R1 QA.
## Zatwierdzony cel
Bohater z Jasonem wraca do karawany, ratuje rannego, walczy z napastnikami, uwalnia zakładników; wraz z uratowanymi jedzie do wsi Brzezina. Swoboda eksploracji i taktyki pozostaje. Przejście fabularne po ratunku. Kapitulacja pozostaje możliwa; nie wymuszać zabijania. GMS M12–14: wiedza ze źródła, główne/opcjonalne cele, rzeczywiste konsekwencje, brak nieodwracalnego zablokowania historii.
## R1 wykonanie
- Main prologue.crossroads.v1 uruchamiany po awakening complete w nazwanej kampanii prologue_001, auto śledzenie gdy nie śledzono innego zadania. Stan schema10 w istniejących quests/dialogueMemory/journal.
- Cele: rozmowa, rekrutacja, zbadanie jednego wraku; bagaż opróżniony i badanie śladów opcjonalne. Cel odnalezienia rannego po wraku lub śladach, bez blokowania odnalezienia w innej kolejności. Rozmowa z rannym podróżnym (81,55), pierwsza pomoc jego płótnem jako zdarzenie narracyjne; brak leczenia HP i fizycznej eskorty. Relacja o uprowadzonych w dzienniku wiedzy, wskazanie kierunku przeprawy, bez dokładnej lokalizacji obozu. Cel zwiadowcy z runtime, nie z markera ani samego dotarcia; śmierć lub kapitulacja. Quest pozostaje in_progress z informacją o dalszej części w przygotowaniu, bez fałszywego sukcesu/nagrody.
- Tekst i płótno to decyzje robocze; brak zużycia zasobów bohatera i arbitralnego PER. DEV, stare kampanie bez stanu awakening, dotychczasowe Ślady zasadzki bez wymuszenia nowej fabuły. Nie zmieniono geometrii i save schema.
## R2–R4
R2: aktywować 4 realnych aktorów orc1–orc4 na istniejących markerach obozu; ruch, broń, AI, kapitulacja, loot, rozsądne balansowanie i testy mobilne; nie dublować scout ani DEV grup. Zbadać rzeczywistą trasę i sprawdzić, czy liczebność wymaga podziału grup.
R3: rzeczywiste uwolnienie 3 podróżnych z klatki po rozwiązaniu zagrożenia, powrót po rannego i stan eskorty, nie traktować cywilów jako jeńców wojennych ani wojowników. Zabezpieczyć zapis i wznawianie, możliwość ponownego podejścia i odzyskania grupy. Warunki ukończenia oparte na faktycznym bezpieczeństwie NPC, plan awaryjny w razie śmierci Jasona/bohatera do opracowania.
R4: dialog wyjścia, przejście do Brzeziny bez utraty drużyny/ekwipunku/zapisów, końcowa weryfikacja wszystkich ratunków, bez fałszywej mapy docelowej.
## Brzezina (następny rozdział)
Oddzielna organiczna osada wg MDS/MFS. Projektować po prologu; wprowadzać zbieranie zasobów, produkcję/rzemiosło, handel i gospodarkę NPC kolejno, nie wszystkie jednocześnie. Konkretny układ, liczebność, nazwy i balans otwarte. Nie tworzyć zastępczej wsi ani obiecywać działających mechanik przed testami.

## R2 WIP — 0.3.149
Alpha 0.3.149 STORY-001B R2 WIP: czterech aktorów obozu na istniejących markerach, AI/loot/kapitulacja i cel z realnego stanu, bez dowódcy. CI/Pages/Android i balans niezweryfikowane. R3/R4 otwarte. Roboczo 3 zrównoważonych wojowników i ostrożny strażnik; bez zmian geometrii i schematu zapisu. Test regresji tests/story-camp.mjs dodany do CI.

## R3 WIP — 0.3.150
2026-12-15 | Alpha 0.3.150 R3 WIP: akcja klatki, 3 cywile oraz powrót po rannego, lokalne podążanie poza walką, trwałe rekordy aktorów, cele M13. Bez członkostwa party i bez mechaniki jeńców. R2 poprawka Pages PASS 49551551888, CI w toku przy rozpoczęciu. R3 CI/Pages/Android, trasa, wydajność i odzyskanie grupy otwarte; R4 brak mapy Brzeziny.

## R4A WIP
2026-12-15 | Alpha 0.3.152 R4A WIP: żywy Jason i czterech cywilów w promieniu 6 pól, brak walki, wszystkie wcześniejsze cele, rozmowa końcowa Jasona i trwała decyzja o podróży. Quest celowo pozostaje in_progress do prawdziwego przejścia. R3 0.3.151 Pages PASS 49553296193, Node PASS, browser w toku przy odczycie. R4B wymaga mapy Brzeziny, transferu i QA; Android i pełna trasa otwarte.
