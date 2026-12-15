# PROLOGUE-002 R2 — kontrakt ilustracji „Na rozdrożu”
2026-12-15 | Alpha 0.3.139 | QA — sześć grafik zaakceptowanych przez autora i zintegrowanych.
Źródła: zatwierdzone story/prologue.js, PROLOGUE_001.md i CINEMATICS_001.md. Zmiana wyłącznie warstwy wizualnej; nie rozszerza kanonu.

## Kierunek artystyczny (propozycja robocza)
Sześć samodzielnych, poziomych kadrów 16:9, malarskie realistyczne fantasy, stonowane barwy i naturalne oświetlenie, zgodne z sześcioma zatwierdzonymi kadrami intro. Jeden spójny przesmyk: szara skała, las, ziemna droga, drewniane wozy, ta sama pora dnia od sceny 2 do 5. Kadr w pełni widoczny (contain); czytelność także na małym ekranie. Bez tekstu, ramek, logotypów, znaków wodnych i UI w grafice. Elementy kluczowe nie powinny znajdować się tuż przy krawędzi ani wyłącznie pod oknem narracji. Bohater bez narzuconej twarzy, rasy, płci, ubioru i uzbrojenia — ujęcia obserwacyjne lub subiektywne. Nie ujawniać tożsamości jeźdźca, symboli jego przynależności ani celu podróży; napastnicy to konkretna grupa, nie reprezentacja całej rasy.

| ID karty | Czas | Kompozycja robocza |
|---|---:|---|
| journey | 25 s | Rozległy pejzaż Minarolu, ziemna droga, kilka wozów z plandekami i podróżni; spokojna wędrówka, bez konkretnego bohatera na pierwszym planie. |
| silence | 20 s | Węższa droga pomiędzy skałami i lasem; te same wozy, strażnik obserwuje zarośla, nieruchome korony drzew, napięcie bez jawnej walki. |
| ambush | 20 s | Te same wozy i skały; orkowie wychodzą spomiędzy drzew, strażnicy bronią karawany, konie i podróżni w chaosie. Bez graficznych ran. |
| fall | 15 s | Niska perspektywa z poziomu drogi, rozmyte koło wozu, kurz i sylwetki walczących; stopniowa utrata ostrości, bez pokazywania ciała gracza. |
| stranger | 15 s | Z tej samej niskiej perspektywy samotny jeździec na drodze, twarz niewidoczna, sylwetka w rozproszonym świetle; bez oznak magii i afiliacji. |
| darkness | 10 s | Niemal czarny, malarski kadr przechodzący w mrok; bez wbudowanej typografii, tytuł i miejsce rysuje istniejący renderer. |

## Integracja po odbiorze
- Docelowo assets/cinematics/v2/{journey,silence,ambush,fall,stranger,darkness}.webp, 1600×900. Zachować wszystkie v1. Weryfikować rzeczywiste pliki, wymiary, rozmiar i Git blob SHA; nie traktować promptów jako gotowych assetów.
- Zmienić wyłącznie pola art w story/prologue.js, dodać ścieżki do service-worker.js, zaktualizować wersje importów/cache zgodnie z runtime; bez zmiany INTRO_SLIDES i zatwierdzonych sześciu hashy intro.
- tests/prologue.mjs: rozszerzyć zatwierdzone hashe o sześć prologowych WebP, sprawdzić 6+6 unikalnych lokalnych ścieżek, 105/160 s, zachowanie v1 oraz pending/complete. CI Chromium: pełny kadr, tekst, pauza, skip, powrót, nowa kampania i offline. Odbiór fizyczny Android osobno.
- Status: sześć zaakceptowanych ilustracji WebP zintegrowanych; SVG v1 zachowane. CI/Pages/Android do potwierdzenia. Rozbieżności wizualne: napastnicy wyglądają bardziej ludzko niż orkowie, a piąty kadr zawiera dłoń i fragment odzienia. Nie zmieniono kanonu ani modelu postaci; ewentualna korekta graficzna przy późniejszym odbiorze.
