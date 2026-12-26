# Alpha 0.4.5.3 — Combat 2.0: obrona i drużyna w walce regionalnej

## Zakres
- Regionalni wrodzy aktorzy aktywują dotychczasowy interfejs bojowy, z wyborem celu, jego zdrowiem oraz sygnalizacją zamachów.
- Blok zużywa energię i tarczę; parowanie przypisane jest do konkretnego napastnika i otwiera okno kontry. Unik uwzględnia zajętość pól i teren. Atak i kontra rozliczają broń, zasięg, energię i amunicję przez mechanikę walki.
- Towarzysze wspierają gracza według rozkazów (pomoc, ochrona, odwrót); rozkazy czekania i podążania nie uruchamiają ofensywy. Uwzględniono ich ekwipunek, energię, stan zdrowia i przerwy akcji.
- Zapis normalizuje zaangażowanie regionalnych przeciwników oraz obronę, cel i okno kontry; po zmianie mapy stan nie przenosi celów ze starej lokacji. Walka fabularna ma priorytet; bierne zwierzęta pozostają poza HUD.
- Release 040053: 68 synchronizowanych modułów, 716 adresów offline.

## Testy
Nowy tests/regional-combat.mjs sprawdza blok i zużycie tarczy, energię, parowanie po normalizacji zapisu, kontrę, unik, przełączanie celu, kolejkę akcji, ataki towarzyszy i rozkaz czekania. Uruchamiany także przez tests/prologue-map.mjs.

## Pozostałe prace
Regionalni przeciwnicy nadal wybierają bohatera jako cel ataku; nie zadają jeszcze obrażeń towarzyszom. Ich wyposażenie wynika z profilu, a rozliczenie nagród i XP nie zostało rozszerzone w tej partii. Brak ręcznego odbioru PC/Android. Wątek główny pozostaje zakończony pierwszą rozmową z Gogosem.
