# Alpha 0.4.5.2 — Combat 2.0: AI i walka regionalna

26.12.2026 · release 040052 · nie zmieniono schematu zapisu.

## Audyt i wdrożenie
- Zachowano siedem istniejących stylów AI, 13 typów uzbrojenia i osiem efektów. Nowy wspólny moduł taktycznej siatki rozpoznaje zamknięte drzwi, przeszkody, przejścia, granice i różnice wysokości. Ograniczony BFS ma jawny limit węzłów i głębokości.
- Skryptowi przeciwnicy porównują koszty osiągnięcia żywych celów zamiast wyłącznie ich odległości; zachowują presję grupową, ochronę strzelców i preferencje stylu. Sprawdzają przejścia także podczas manewrów i odwrotu. Dopuszczono krótki odwrót boczny, jeśli prowadzi do zwiększenia dystansu. Uniknięto wielokrotnego szukania ścieżki podczas cooldownu. Początkowa agresja z bliska wymaga widoczności. Morale i linie strzału uwzględniają wyłącznie lokalnych aktorów.
- Wrogie stworzenia i regionalni bandyci dostali siedem profili (sześć typowych + domyślny), różniących się czasem przygotowania ciosu, odpoczynku, ruchu i progiem odwrotu. Przemieszczają się legalnymi ścieżkami, wykorzystują wolne sektory, przemieszczają się bez teleportacji, wycofują ranni lub wracają w okolice swojego terytorium. Nie regenerują samoczynnie HP. Szkielet i dzik nie uciekają z powodu niskiego zdrowia.
- Regionalny cios ma 2–5 ticków przygotowania, czyli 0,5–1,25 s. Ostrzeżenie i znacznik na mapie wskazują przygotowanie. Zmiana pozycji zagrożonego bohatera, zasłonięcie linii lub trafienie napastnika przerywa atak. Intencja i liczniki zachowują się przy zapisie i pauzie, z walidacją przy odczycie.
- Trafienia mogą obniżyć HP do zera, zgodnie ze wspólnym stanem krytycznym; pancerz redukuje obrażenia i zużywa się przy trafieniu. Śmierć regionalnego wroga nadal daje dostęp do dotychczasowych rzeczywistych łupów, bez odrodzenia lub powielania na zwykłej mapie.

## Odbiór
Nowa seria tests/combat-ai.mjs uruchamiana przez istniejący test prologue-map CI. Testy: osiągalność, zamknięcie/otwarcie drzwi, różnice wysokości, limit ścieżek, morale lokalne, atak ostrzegawczy, przerwanie, unik ruchem, zapis, pauza, zużycie, śmierć, obejście i odwrót; regresje prologu, Poligonu, towarzyszy, rozdziału I i polowań. 68 aliasów, 716 adresów aktywnej powłoki offline. Brak ręcznego odbioru PC/Android. 

System regionalny nadal nie korzysta z pełnego HUD starcia, parowania i rozkazów drużyny ani z pełnych stanów wyposażenia NPC: w tym wydaniu pozostawiono jego własne profile i łupy, wspólne zasady terenu/ochrony/czasu. Nie zmieniano fabuły poza Gogosa. Kolejna partia Combat 2.0: integracja regionalnych starć z obroną, HUD i reakcjami drużyny, dalsza weryfikacja balansu.
