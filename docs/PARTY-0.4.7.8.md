# Party 2.0 — 0.4.7.8
27.12.2026 · release 040068 · M11/M05

## Wdrożenie
- Każdy z aktywnych towarzyszy (Jason, Marek, Kuba DEV) ma indywidualny, trwały poziom, XP, punkty atrybutów oraz tryb ręczny lub automatyczny. Stare zapisy otrzymują poziom 1 i tryb ręczny; ich dotychczasowe statystyki, umiejętności, ekwipunek, HP i mana nie są resetowane. Profil bazowy jest odtwarzany z definicji aktora, nie z dowolnych danych zapisu.
- XP używa istniejącego M05: rzeczywisty udział w pokonaniu przeciwnika (obrażenia, następnie rozstrzygnięcie również przez poddanie) 25 XP, skuteczne leczenie innej postaci 10 XP, faktyczne podniesienie morale przez dowódcę 8 XP. Rozliczenie udziału tylko raz na pokonanego przeciwnika, w tej samej lokacji/dniu, przy żywym i bliskim bohaterowi członku. Dzienny spadek wartości powtarzalnych akcji według M05. Żadnego pasywnego XP dla członka tylko obserwującego walkę.
- W trybie ręcznym można rozwijać osiem atrybutów w panelu drużyny, z kosztami M05, poza walką i w pobliżu. Tryb automatyczny gromadzi punkty do kosztu pierwszego dostępnego atrybutu według kolejności przypisanych ról; istniejące wysokie wartości bazowe Jasona pozostają niezmienione. Atrybuty mają znaczenie dla obliczeń walki, limitu zdrowia/energii, obciążenia i magii; zwiększenie limitu nie uzupełnia HP ani many.
- Dotychczasowa praktyka bojowa i kwalifikacje zawodowe pozostają niezależne. Nie dodano jeszcze XP ogólnego za wszystkie aktywności pozabojowe, przydziału atutów towarzyszy ani nowych nauczycieli. Liczby XP i priorytety automatyki są balansem alpha.
- Bez zmian głównej fabuły i map.

## Testy
Node: niezależny rozwój, rzeczywiste trafienie i rozstrzygnięcie, brak duplikacji/pasywnego XP, dzienne malejące nagrody, warunki odległości, przydział ręczny i automatyczny, efekty maksymalnych parametrów, zapis/migracja, medyk/dowódca, pełne testy prologue-map i Poligonu. Offline shell 731 URL, 78 wersjonowanych modułów. Dodano test przeglądarkowy trybu rozwoju, zapis ustawienia i blokadę nieosiągalnych atrybutów; lokalny Chromium niedostępny.
CI 040067: 6/10 workflow PASS (4 AGES, Brzezina r7, Brzezina live NPC). Nierozwiązane: timeout baru Brzezina DEV (objectPanel), dialog offline (ask_ambush), test City NPC dialog i asercja bezczynnych klatek widoku overview w City runtime. Nowe CI oczekuje.

## Następny krok
D029: domknąć Party 2.0 (w szczególności praktyka rzeczywistego wsparcia pozabojowego oraz bezpieczny model ponownej rekrutacji; zdrada odroczona do zatwierdzenia konsekwencji), z priorytetem regresji CI i bez rozbudowy fabuły. Następnie 0.4.8 Interaction 2.0 / RRS.
