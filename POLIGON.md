# Project Kingdoms 0.4.2.16 — Poligon DEV

## Uruchomienie

Z menu gry wybierz **DEV → Poligon • warsztaty i arena**. Poligon posiada własny zapis w pamięci przeglądarki. Nie używa zapisu kampanii ani dotychczasowego sandboxa DEV.

W grze naciśnij **F8** lub użyj przycisku „Poligon”, aby wybrać strefę, przywrócić przeciwników, otrzymać przedmioty, przyspieszyć czas i zarządzać zapisem. Przycisk Resetuj poligon wymaga ponownego potwierdzenia. Przeniesienie do innej strefy kończy rundę na arenie.

| Strefa | Zakres prób |
|---|---|
| Hala rzemiosła | 9 stanowisk i 21 receptur z katalogu gry. Dostępne są również stanowiska odpoczynku, siedzenia, wody, ognia i przechowywania. Podejdź do punktu interakcji i użyj E. |
| Steve | Rozmowa, pamięć, zaufanie, reputacja, potrzeby, pomoc, handel, powtarzalne zlecenie na deskę. Panel pozwala przełączyć plan dnia, pracę, spacer, posiłek i sen. Handel podlega godzinom pracy i dostępności kupca. |
| Kuba | Panel drużyny, dialog, wyposażenie, rozkazy, role, walka, leczenie i poruszanie się po mapach. |
| Arena | Pojedynek, dwaj wojownicy, łuk i kusza, oddział mieszany. Można rozpocząć ponownie tę samą rundę. |
| Łowiska | 10 zwierząt i przeciwników z bestiariusza. Przycisk w menu odtwarza populację. |
| Działka budowlana | Właścicielem jest gracz. Użyj B, aby zaprojektować budowę lub pole. Wykorzystaj narzędzia budowlane i dostarczaj materiały. Użyj F przy placu budowy. |
| Manufaktury | Dwa gotowe domy z warsztatami produkcyjnymi. Próby produkcji, pracowników, kolejek produkcyjnych, wnętrz i drzwi. |
| Rynek, miasto i zasoby | Przeniesienie do właściwych lokacji gry. Wyrąb, łowienie, wydobycie i handel działają zgodnie z normalnymi wymaganiami tych systemów. |
| Ekwipunek i czas | Zestawy materiałów, broni, narzędzi, żywności i składników receptur, odłożenie i zamiana plecaka, regeneracja, upływ czasu. |

Używaj zwykłych klawiszy i interfejsu gry, w tym I (ekwipunek), E (interakcja), B (budowanie), F (praca na budowie). Wybieraj surowce stosownie do potrzeb; obciążenie i koszty pozostają aktywne. Do prób magii postać ma odblokowane czary. Rzemiosło startuje z wysoką kompetencją, aby dało się sprawdzić dostęp do metod i receptur.

Poligon obejmuje wspólne mechaniki i wybrane przypadki testowe. Unikatowe etapy fabuły, dialogi i zadania kampanii nadal wymagają osobnego przejścia kampanii. Testy automatyczne obejmują warstwę logiki i dialogu. Pełny test wizualny w przeglądarce pozostaje do wykonania.

## Testy

Uruchom w katalogu gry:

```sh
node tests/lab.mjs
node tests/estate-audit.mjs
node tests/audit-party.mjs
node tests/npc-world.mjs
node scripts/release-engine.mjs --check
node scripts/offline-shell.mjs --check
```
