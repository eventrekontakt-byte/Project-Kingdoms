# BRZEZINA-INTERACTION — program funkcjonalnego otoczenia (1.0, roboczy)
2026-12-16. Kierunek autora D025: zakończyć Brzezinę przed transferem R4B; prawie każdy sensowny element świata ma być interaktywny. Etapy i parametry poniżej są propozycją wykonawczą, nie nowym kanonem GMS.

## Kontrakt
- MFS i stabilne ID scen/obiektów/stanowisk określają logikę. AGES/legacy określają wygląd, nie uprawnienia, zawartość ani wynik.
- Rozpoznawanie kontekstowych akcji z typu, jawnych capabilities i stanowisk MFS. Zawsze rewalidować aktualny cel, scenę, zasięg, dostęp, zasoby, narzędzia, zajętość i stan przy wykonaniu; nie mylić badania z wykonaniem.
- Zasób ma osobną tożsamość i stan (ready/harvested/regrowing w przyszłości). Zmiana grafiki, seeda wizualnego, reload i powrót z wnętrza nie resetują stanu. M07: rzeczywisty przedmiot i pochodzenie; M05: test tylko przy niepewności, rutyna deterministyczna; M28: zegar świata, nie czas offline.
- Miejsca siedzenia/pracy/odpoczynku korzystają z autorskiego station ID, approach, capacity. Rozdzielić pozycję logiczną od pozy aktora, zwalniać rezerwację po przerwaniu; bez teleportacji przez kolizje.
- UI wspólne PC/Android: istniejący panel Zbadaj/interakcja, wybór celu, czynności tylko faktycznie dostępne; później wybór poprzez dotknięcie obiektu. Nie wykonywać nieodwracalnych lub nielegalnych działań automatycznie.
- Własność, legalność i dostęp nie wynikają z samej możliwości dotknięcia; świat nie może produkować rzeczy z niczego. NPC docelowo stosują wspólną logikę. Dekoracje czysto wizualne pozostają nieblokujące; sensowne dekoracje mogą oferować obserwację bez wymyślonej mechaniki.
- D024: wszystkie grafiki w bibliotekach; bez ukrytych assetów. Stare zapisy i rewizje zachować. Testy oddzielają Node, Chromium, realny Android/offline i odbiór autora.

## Partie
| ID | Zakres | Kryterium |
|---|---|---|
| R1A | Zioła, grzyby, owoce leśne | Publiczne, dostępne punkty, rozpoznanie, zbieranie, przedmiot M07, wyczerpanie, zapis/reload, ten sam stan w AGES i legacy. Wdrożenie 0.3.179: 221/13/27, Node, Chromium AGES/legacy i full CI PASS; Pages/Android otwarte. |
| R1B | Krzesła, ławy, stołki | Stanowisko sit, podejście, zajętość, realna pozycja/klip CTL, wstawanie i przerwanie ruchem, test wnętrza i zewnętrza. Bez magicznej regeneracji. 0.3.180: Node 40/28 PASS, Chromium AGES/legacy i full PASS; stan sesyjny, po reload stojący na approach. NPC occupancy i płynny rise otwarte. |
| R1C | Odnawianie i rozwój zbieractwa | Czas gry M28, stan harvested/regrowing, M05 zielarstwo/zbieractwo, balans i warunki środowiska; bez resetu przy reload. 0.3.181: odrost wg zegara, XP, Node, Chromium i full CI PASS; sezonowość odłożona. |
| R2 | Wyposażenie i codzienność | Łóżka, pojemniki, półki, ogień, studnie, napoje, stoły, drzwi/bramy; dostęp, przedmioty, realne efekty i animacje. |
| R3 | Zawody i natura | Rolnictwo, ścinanie drzew/drewno, połów, górnictwo gdy dostępne, rzemiosło przy istniejących stanowiskach. Narzędzia, czas, materiały i wyniki, bez zasobów na cudzych działkach bez zasad własności. |
| R4 | Współdzielony świat | NPC i zajętość, uprawnienia, handel i produkcja, odroczone czynności, przerwania i trwałe skutki; audyt pokrycia interakcji Brzeziny. |
| R5 | Odbiór | PC/Android, offline, save i regresje, ergonomia i balans; dopiero potem STORY-001B R4B. |

Nie wszystkie 442 stanowiska mają dziś działający runtime. Siadanie w starym systemie zwraca jedynie tekst; nie uznawać za wdrożoną mechanikę. R1A nie dodaje odrastania, XP, animacji zbioru ani prywatnych plonów. Parametry regeneracji i balansu pozostają do ustalenia w R1C.

## R1C — parametry robocze 0.3.181
- M28: readyAt w minutach kampanii, grzyby 1440, zioła 2880, owoce 4320. Nie liczyć czasu offline. Stare taken bez readyAt inicjalizować raz podczas load na podstawie zegara zapisu. Brzezina r7; inne mapy bez zmian.
- M05: +1 XP zielarstwo dla ziół, zbieractwo dla grzybów/owoców, próg 20+5U, max 100; bez XP ogólnego. Rutyna deterministyczna, brak dodatkowej wydajności do czasu balansu. Poziomy i XP w player.gatheringSkills, schema10. Brak sezonowości/pogody do wdrożenia środowiska; wartości są propozycją wykonawczą, nie kanonem.

## R2A — pilot nocleg/depozyt 0.3.182
- MFS: storage/sleep + typ, poprawna scena, właściwe pole approach. Brak ownerId nie daje prawa dostępu. 97 pojemników/regalów i 31 łóżek wykrytych; tylko jawnie publiczne/własne lub autoryzowany pilot. Nie zmieniano danych mapy ani pełnego systemu własności.
- Karczma, pokój gościnny r1: b001.f1.o1 łóżko i o14 skrzynia. Cena robocza 2 legalne monety za 8h snu, przekazanie do receipts usługi, prawo depozytu 1440 minut od początku snu; po upływie prawa można odebrać istniejący depozyt, bez nowych wpłat. Brak losowej zawartości. M07/M11/M20/M28. RestParty ze wspólnym zegarem, bez snu pobliskich towarzyszy; animacja i NPC occupancy później. Inne łóżka/pojemniki bez przyznanego prawa pozostają niedostępne.
- Node, Chromium obu rendererów i pełne CI R2A PASS. Pages/Android/offline otwarte.

## R2B — woda 0.3.183
- 7 studni z draw_water. Publiczna out062 na placu, 6 farm_well wymagających jawnego prawa; koryto wyłączone. Tylko autorskie pole podejścia, poprawna scena i stan aktywnej postaci. Wspólny panel wody, +25 nawodnienia i napełnianie istniejącego bukłaka do 3 porcji; trwały stan ekwipunku, brak nowego przedmiotu lub schema. Potok prologu bez zmian.
- Publiczna studnia w Alpha niewyczerpywalna, animacja, jakość i ilość wody w źródle odłożone; jawna decyzja wykonawcza. Node, Chromium 49823253823 i pełny CI 49823253924 PASS. Pages/Android/offline otwarte.

## R2C — paleniska 0.3.184
- 17 obiektów z obsługiwanym typem i stanowiskiem MFS. Pilot pieca karczmy b001.f0.o2 dostępny wyłącznie w ramach opłaconego noclegu; jawna zgoda usługowa, nie prawo do całej kuchni. Pozostałe wymagają prawa do konkretnego obiektu. Kuźnia oddzielna.
- Robocze parametry: drewno M07 zużyte z ekwipunku, 120 min/szt., max 480 min pozostałego spalania, stan fireUntil wg zegara kampanii; wygaszenie bez zwrotu. Początkowa partia sprzedawcy 12 szt., 2 monety/szt., rzeczywisty transfer, bez automatycznego uzupełnienia. 10 min przy ogniu +5 komfortu, bez leczenia HP. Bez pogody/animacji/NPC, później produkcja opału R3. Proceduralny efekt żaru bez dodatkowego assetu; zapis schema10.
- Node PASS 49824360508/49824438992. Chromium 49824439144 i full 49824438996 PASS; test realnej obsługi w DEV z przygotowaną pozycją. Pages/Android/offline otwarte.

## R2D — karczma, stoły i posiłki 0.3.185
- 21 stołów z eat; publiczne o5/o7/o15 w b001.f0 i order baru o1, inne z jawnym prawem. Bez wymogu noclegu w sali gościnnej. Właściwe stanowisko MFS, rewalidacja stanu. Brak uprawnień do kuchni i zaplecza przez sam zakup.
- Skończony roboczy zapas chleba 12/ser 8, cena zgodna z baseValue 3/4 monet; foodStock i foodReceipts w objects. Zakup tworzy rzeczywisty przedmiot z zapasu, nie darmowe jedzenie. Przy stole konsumpcja posiadanego jedzenia i bukłaka przez istniejący consumeItem, 5 min czasu gry; bez nowych efektów zdrowotnych. Parametry robocze, docelowo dostawy i ekonomia. Bez animacji jedzenia na siedząco i obsługi NPC. Node 49826031525 i Chromium 49825971115 PASS; full w toku. Pages/Android/offline otwarte.

## R2E — drzwi 0.3.186
- 34 portale MFS, 37 zewnętrznych pól wejść. Wspólny ID/doors delta po obu stronach i wszystkich skrzydłach; panel, zasięg, stan postaci, kolizja ruchu istniejącego silnika, ochrona zajętego progu i zapis. Default open zachowany; zamki wymagają jawnego owner gracz, którego obecne portale nie mają; brak systemu kluczy. Nie zmieniano danych mapy. Brzezina F0 nie ma bram ani portali drzwiowych między pokojami; pełny dostęp do pomieszczeń oraz bramy pozostają do rewizji MFS i R4/R5. Node 49826860228, Chromium 49826984911 i full 49826984820 PASS.

## R3A — drwalstwo 0.3.187
- Autorskie drzewa MFS tylko poza parcelami/rural, publiczny osiągalny approach, 55/55 kwalifikujących się; dekoracyjne drzewa AGES bez wycinki. Sprawny wyposażony axe, 30 minut kampanii, energia min 15/koszt 10, 3 wood, wear 5; drwalstwo +1 XP wg M05 i wspólny próg 20+5U. Parametry robocze. Brak podwójnego zbioru; felled/felledAt w objects, NTL tree_stump z Asset Managera, pień pozostaje przeszkodą. Brak regeneracji lasu i animacji do przyszłych etapów. Brak migracji kampanii; testowy topór istniejącego zestawu DEV. Node 49828083934 PASS po korekcie licznika 54→55 grafik; Chromium 49827952349 i pełne CI oczekują.

2026-12-16 | Alpha 0.3.188 — R3B pilot QA: HEAD c58ce36, runtime 77de754, QA e341bc0/c58ce36. R3A Chromium 49827952349: rzeczywista wycinka PASS w wykonanym jobie, drugi job błąd instalacji; Node 49828083934 PASS. R3B: pole p011, marker out114, farm5, pszenica; umowa 12 monet na jeden plon, pierwsza istniejąca uprawa, kolejne siew 4 grain, pielęgnacja, wzrost 10080 min M28, zbiór 12 grain, praca 30 min, koszt 5 energii, M05 farming, trwały stan i grafiki wzrostu. Pozostałe pola bez prawa zbioru. Parametry robocze, bez transferu własności. Chromium 49831651628 PASS, full 49831797361 PASS, Node 49831797366 PASS po korekcie asercji. Android/Pages/offline/odbiór otwarte. R4B odłożone; następny R3C audyt rybołówstwa.

## R3C — rybołówstwo 0.3.189
- 220 osiągalnych publicznych pól przy rzeczywistej rzece, 6 odcinków po 3 ryby, odnowa każdego połowu po 1440 min zegara kampanii; 30 min/ryba, 1 grain, sprawna wędka wear 2, energia min 10/koszt 5, XP fishing. Trwałe renewAt. Wędka i ziarno w skończonym zapasie karczmy; surowa ryba wymaga dalszej obróbki. Parametry robocze. Bez zmian mapy, nowych grafik, animacji i gatunków. Node 49852703307 PASS, Chromium 49852573653 i full 49852573932 PASS.

## R3D — rzemiosło 0.3.190
- Trzy receptury M17: b004.f0.o1 (saw) 2 wood→plank, 30 min, 1 moneta, energia 5; b002.f0.o3 (mill) grain→flour, 20 min, 1 moneta, energia 3; b001.f0.o2 (cook) river-fish→cooked-fish, 15 min, energia 2, opłacony nocleg i odpowiednio długi ogień. Jakość M17, XP carpentry/milling/cooking, rzeczywiste materiały i opłaty, zapis schema10. Balans i animacje otwarte. Wszystkie 7 CI runtime e876041 PASS; dedykowane przyciski i zapis/reload a3cf8f9: Node 49864656778, Chromium 49864656879, full 49864656867 PASS.

## R3E — górnictwo: audyt zamknięty dla r7 (nie implementować na siłę)
- Przejrzano manifest, 23 regiony terenu, 46 parcel, 34 budynki, 119 obiektów infrastruktury, 40 wnętrz (392 obiekty), portale i program autorski. Brak kopalni, kamieniołomu, jawnego złoża i stanowiska wydobycia. Jedyny region stone to plac wiejski terrain.green. Brak prawa eksploatacji i ilości złoża, więc nie generować rudy.
- Kuźnia b005.f0: o12 ore_crate ma wyłącznie storage; dec5 prop_ore i dec17 wall_mining_pick są dekoracjami, nie przedmiotami do zabrania. NTL zawiera zarządzane grafiki złóż żelaza, miedzi i węgla, ale brak ulokowania w MFS; rock_mossy jest dekoracją. Katalog M07 zawiera kamień, lecz nie kilof ani rudę jako wydobywany przedmiot. Nie zmieniano runtime, mapy, grafiki ani schema10.
- Mechanika M05/M07/M28 wraca po autorskim ulokowaniu złoża na właściwej mapie: stabilne ID, podejście, dostęp/własność, narzędzie i zużycie, skończona ilość, wykop i zapis; import/handel rudy dla kuźni należy do R4. QA: test negatywny tests/brzezina-r7.mjs, Node 49870944634 PASS, full 49870944655 w toku. Następna partia R4A — NPC i rezerwacja stanowisk; R4B STORY nadal po odbiorze Brzeziny.


## INTERACTION-001 — Alpha 0.4.2.3
- Uniwersalny indeks MFS approach i dekoracji na scenę (WeakMap), bez skanowania całości przy każdym odczycie. 392 obiekty / 743 dekoracje we wnętrzach r7; nie traktować dekoracji jako uprawnienia, surowca ani gotowej receptury. Publiczne/własne stanowiska i dotychczasowe wyjątki gościa; pilot umywalki o12, 1 porcja bukłaka, 5 min, +3 komfortu; modlitwa 5 min w Z0 świątyni albo za zgodą właściciela, bez nowych efektów magii. Zegar/lustro/oględziny tekstu. Magazyn/sen wg realnej stacji, fotel bujany rest/siedziska sit.
- CTL animationCatalog 1.3.0: 25 proceduralnych gestów, 612 klatek testowane w 4 kierunkach; sleep/work/combat dotychczasowe. UI wykonuje tylko jedną transakcję; jej wynik steruje efektem wizualnym. Trwałe położenie gracza pozostaje polem dostępu, animacja znika przy zmianie kontekstu. Widoczny zajęty fotel nie jest dostępny; pełne rezerwacje RRS i nieobsługiwane zawody nadal otwarte. Brak ręcznego Android QA.
