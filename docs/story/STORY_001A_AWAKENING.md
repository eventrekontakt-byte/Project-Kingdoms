# STORY-001A — Przebudzenie
2026-12-15 | runtime 0.3.144 | R1 inscenizacja QA; docelowe teksty nadal projekt do odbioru.
D020: półotwarty prolog B zatwierdzony. Kanon PROLOGUE-001, Lore Bible 23–25: Jason ratuje bohatera, dołącza do drużyny, nie zdradza celu własnej wyprawy. Bez spoilerów i bez utożsamiania wszystkich Orków z napastnikami.

## Inscenizacja (propozycja)
1. Koniec sześciu kart prologu (także po pominięciu) → czerń, trzask ognia i las (audio środowiskowe do wdrożenia), łagodne rozjaśnienie.
2. Bohater leży przy ognisku na istniejącym miejscu startu (81,85), Jason siedzi naprzeciwko. Używać istniejących assetów CTL, kamery dialogowej, mgły, mapy; brak nowych kadrów filmowych. Jeśli brakuje pozy leżenia/wstawania, zaplanować brakujący clip lub prosty zastępczy fade. Nie zmieniać mapy bez uzasadnienia.
3. Bohater wstaje, kamera przechodzi do dialogu. Docelowo ok. 8–12 s, możliwe skrócenie efektów dostępności. Podczas sceny blokować wejście gracza i upływ symulacji tylko na niezbędny czas. OST3 pozostaje; nie wprowadzać epickiej fanfary.
4. Rozmowa: gracz wybiera ton i pytania; wszystkie ścieżki przekazują minimum (ratunek, napad, nieznany los podróżnych, propozycja sprawdzenia wraków); imię Jasona ujawnione zawsze przed końcem. Następnie wspólna podróż, aktywacja zadania, swoboda. Leczenie i stan startowy do ustalenia w granicach GMS, bez automatycznego wymuszania zużycia przedmiotów.

## Tekst roboczy dialogu (prototyp)
start / Nieznajomy: „Spokojnie. Nie próbuj jeszcze wstawać. Oberwałeś podczas napadu. Miałeś sporo szczęścia, że cię znalazłem.”
- Kim jesteś? → name
- Co się stało? Gdzie jest karawana? → attack
- Dlaczego mi pomogłeś? → trust
- Nic mi nie jest. Mogę już wstać. → proud

name: „Jason Woolf. Podróżuję przez Minarol. Natrafiłem na waszą karawanę, kiedy przejeżdżałem przez przesmyk. Nie wyglądało to dobrze.”
- Co stało się z pozostałymi? → attack
- Dlaczego mi pomogłeś? → trust
- Gdzie dokładnie jesteśmy? → place

attack: „Napadła na was grupa Orków. Kiedy dotarłem na miejsce, było już po wszystkim. Znalazłem cię nieprzytomnego. Nie wiem, ilu pozostałych podróżnych przeżyło.”
- Musimy ich poszukać. → search
- A mój dobytek? → baggage
- Gdzie jesteśmy? → place

trust: „Miałem zostawić cię na drodze? Nie potrzebuję szczególnego powodu, żeby pomóc komuś, kto tego potrzebuje.”
- Co zamierzasz teraz zrobić? → plan
- Co stało się z karawaną? → attack

proud: „To dobrze. Ale po takim uderzeniu nie radziłbym przeceniać własnych sił. Spróbuj wstać powoli.”
- Co stało się z karawaną? → attack
- Kim jesteś? → name

place: „W Skalistym Przesmyku. Odszedłem z tobą kawałek od głównego traktu. Tutaj przynajmniej nie jesteśmy widoczni z drogi.”
- Co zamierzasz teraz zrobić? → plan
- Gdzie jest mój dobytek? → baggage

search: „Też o tym myślałem. Najpierw wróćmy do wraków. Może znajdziemy jakieś ślady.”
- Ruszajmy. → join
- A mój dobytek? → baggage

baggage: „Część ładunku została przy rozbitych wozach. Nie wiedziałem, które rzeczy należą do ciebie. Sprawdzimy to na miejscu.”
- Chodźmy do karawany. → join
- Co zamierzasz dalej zrobić? → plan

plan: „Chcę sprawdzić, czy ktoś jeszcze przeżył. Tobie przyda się odzyskanie własnych rzeczy. Możemy przez jakiś czas podróżować razem.”
- Razem będzie bezpieczniej. → join
- Dobrze, ale najpierw odzyskam swój dobytek. → join

join: „W porządku. Trzymaj się blisko. Droga prowadząca do wraków jest niedaleko stąd.”
Przed join dopełnić brakujące obowiązkowe informacje, w tym imię, bez powtarzania już przekazanych treści. Prototyp czatu upraszcza pamięć węzłów i wyświetlanie imienia; nie kopiować uproszczenia do runtime.
Po potwierdzeniu: Jason dołącza do drużyny; zadanie główne Na rozdrożu, cel Wróć do wraków karawany. Brak globalnej oceny moralności za ton odpowiedzi; wykorzystać pamięć dialogową. Nie zmieniać bagażu według Lifepath.

## Integracja i kryteria odbioru (plan)
- Osobny stan sceny przebudzenia od istniejącego stanu 6-slajdowej narracji. Tylko nowe kampanie; starsze zapisy i DEV bez wymuszania sceny ani teleportu. Po przerwaniu wznowienie lub odtworzenie dialogu bez powielania nagród/rekrutacji.
- Używać obecnych systemów dialogu, pamięci, drużyny, zadań i save; efekty jednorazowe i idempotentne. Nie odkrywać celów przez przesunięcie kamery. Nie nakładać arbitralnego wymogu PER na wiedzę niezbędną do dalszej gry.
- Testy: pełny/pominięty prolog, wszystkie gałęzie i brakujące informacje, powrót po przerwaniu, pojedyncza rekrutacja/zadanie, ponowny zapis, mobilny dotyk pion/poziom, tryb offline, DEV i wcześniejsze kampanie, brak regresji renderera.
- Nie rozstrzygnięto parametrów zdrowia, konkretnego sposobu leczenia, odmowy dalszego towarzystwa po scenie, efektów dźwiękowych i dokładnych czasów. Teksty są projektem autora asystenta do oceny, nie zatwierdzonymi kwestiami.

## R1 — wykonanie D021 (Alpha 0.3.144)
2026-12-15 | Alpha 0.3.144 STORY-001A R1 QA: autor zatwierdził inscenizację D021. Wygaszenie slajdów do #000 (także skip), czarny handoff przez przygotowanie mapy, fade-in, bohater na istniejącym posłaniu (80,86–87), CTL sleep/rise (12 klatek, 8 fps)/idle/walk, powrót wizualny do spawn 81,85, auto-dialog Jasona, blokada input/symulacji aż do zamknięcia rozmowy. Stan awakening pending/complete tylko nowe kampanie; legacy/DEV bez zmian. Dialog tymczasowy bez rekrutacji z dystansu, quest/zdrowie/audio środowiska do R2. CI/Pages/Android otwarte. PERF/ENV nadal otwarte.
Czas roboczy: 800 ms fade-out, 2100 ms fade-in, 5600 ms scena (częściowo równolegle z fade-in), z krótkim krokiem od posłania do istniejącej pozycji startowej. Preferencja ograniczenia ruchu skraca efekty. CTL rise generowany z tego samego riga dla 21 sylwetek i 4 kierunków; nie zastępuje postaci jedną grafiką. Brak zmian geometrii mapy i pozycji zapisanej. Dialog automatyczny korzysta z istniejącego grafu Jasona bez wyboru rekrutacji na dystansie czterech pól; po zamknięciu można do niego podejść i użyć dotychczasowej mechaniki. To etap inscenizacji, nie finalna fabuła. W razie braku klipu fallback; potrzebny odbiór wyglądu na Androidzie. Nowe kampanie mają stan awakening; przerwanie przed zakończeniem dialogu wznawia scenę bez powtarzania ukończonych slajdów. Stare zapisy bez pola i DEV nie uruchamiają sceny.

## R2 — rozwinięcie rozmowy (0.3.145)
2026-12-15 | Alpha 0.3.145 STORY-001A R2 QA: 0.3.144 Pages PASS 49537463632; CI FAIL 49537465243 (touchControls widoczny w przebudzeniu); jawne ukrycie/inert. Wieloczęściowe węzły dialogu, Kontynuuj i licznik, odpowiedzi dopiero po ostatniej stronie, bez zmian pamięci przy przewijaniu; osobny dialog otwarcia Jasona z ratunkiem, Minarolem/Złotym Paktem, dawną służbą i 6 gałęziami Lifepath, bez spoilerów. Zakończenie po obowiązkowym rdzeniu i opcjonalnych pytaniach; normalne dialogi/rekrutacja w zasięgu bez zmian. Quest, zdrowie, rekrutacja w scenie otwarte. CI/Pages/Android do odbioru.
Tekst produkcyjny: story/jason-awakening.js. Węzły pages 1–12, przejście Kontynuuj bez efektów mechanicznych; wybory po ostatniej części. Warunkowe odpowiedzi gracza z Lifepath adulthood v2, opcja prywatności i fallback bez profilu. Brak automatycznego przypisania przeszłości na podstawie rasy. Pierwsza rozmowa nie ujawnia sekretów Jasona i nie zmienia kanonu; szczegółowe kwestie są autorską interpretacją do odbioru. Na końcu Jason prosi o podejście, a rekrutacja nadal wymaga zwykłej bliskości. Dalsza integracja questów nie jest częścią tej partii.

## R3 — pamięć tematów i rekrutacja (0.3.147)
2026-12-15 | Alpha 0.3.147 STORY-001A R3 QA: 0.3.146 CI/Pages PASS 49542302364/49542299861, autor przyjął poprawkę. Pamięć UI used per NPC/kampania (osobno od choices/seen), przygaszenie wybranych opcji bez blokady, wspólne tematy i legacy fallback. Jason: powracające pytania przez rozmowę drużynową, zaproszenie w finale przebudzenia, rekrutacja przy zapisie zakończenia (wyjątek tylko scena/spawn/pending, idempotentny). Starsze kampanie bez przymusu rekrutacji, DEV i zwykła bliskość bez zmian. Testy Node/Chromium/offline dodane; CI/Pages/Android otwarte. Quest/zdrowie dalej.
Nowe pole used w pamięci dialogowej jest opcjonalne w schema10; nie zmienia conditionsMet ani mechanicznych liczników choices. Kontynuuj/nawigacja nie przygasają. Wybory o tym samym docelowym węźle dzielą oznaczenie; jawne warunki niedostępności jednorazowych wyborów pozostają. Wcześniejsze zapisy odtwarzają tylko historię istniejących choices. Po przebudzeniu Jason odpowiada na dawne i pominięte tematy, bez powtarzania sekwencji przebudzenia; rozmowa drużynowa nadal wymaga bliskości i braku walki. W finale dwie odpowiedzi akceptujące wspólną podróż, rekrutacja przy Zakończ rozmowę i zapis; jeśli zapis zawiedzie, ponowienie nie dubluje drużyny. Starszy ukończony zapis bez Jasona może go zaprosić w zwykłej rozmowie z bliska. Nie wdrożono odmowy i rozłączenia drużyny, głównego questu ani zmian zdrowia.
