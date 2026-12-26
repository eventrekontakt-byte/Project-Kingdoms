# Alpha 0.4.3.2 — alternatywne rozwiązania i testy społeczne
26.12.2026 · Release 040042 · schema 10

## Mechanika
Wspólny moduł `systems/social-checks.js` implementuje formułę M05/GMS:
P = clamp(50 + 0.8(U − D) + 2(A − 10) + M, 5, 95).
U to poziom umiejętności społecznej, D trudność, A efektywny atrybut (rozwój i kondycja), M modyfikatory sytuacyjne. Perswazja korzysta z CHA, zastraszanie z STR, retoryka z INT. Szanse są widoczne przed wyborem; wynik jest losowany dopiero przy zatwierdzeniu. Praktyka daje XP umiejętności (4 za sukces, 2 za niepowodzenie; próg 20 + 5U). Umiejętności są zapisywane, pokazane na karcie postaci i kompatybilne ze starymi zapisami.

## Integracja z M13 i Brzeziną
- Kruk i Sęk: negocjacje, zastraszenie, dostępna wcześniej ścieżka dowodowa oraz walka. Dowody i reputacja miejscowa zwiększają szanse. Próba danego podejścia w danym kontekście dowodów jest jednorazowa; nowe dowody mogą odblokować ponowienie. Rozpoczęta walka blokuje negocjacje dla danego spotkania. Konsekwencje reputacji: perswazja +3, zastraszenie −3, dowód +5, walka +1.
- Kolacja dla warty: Wera może przyjąć trzy legalne chleby zamiast ryby po udanej perswazji (+4 reputacji). Nieudana próba nie zużywa chleba; tradycyjna ścieżka pozostaje dostępna. Nagrody zadaniowe i rozwiązania są rozliczane jednokrotnie.
- Dziennik wyświetla drogę rozwiązania i wyniki prób; stan utrwalony w zapisie. Migracja wcześniejszych ukończonych celów nie przyznaje wstecz reputacji.
- Zachowano zakończenie głównej fabuły przy pierwszej rozmowie z Gogosem.

## Odbiór
Nowe testy `tests/social-quests.mjs`: formuła i wpływ atrybutów, praktyka, odległość, sukces/porażka, alternatywy, blokada ponowień, utrwalenie danych, jednorazowe nagrody, zgodność dziennika i migracja. Testy regresji Brzeziny, tablicy, rozdziału I, dialogów mieszkańców i POLISH-005 przeszły. Aliasowanie i offline shell zweryfikowane. Brak ręcznego odbioru w przeglądarce/Android.
Parametry trudności, XP i reputacji to wstępny balans etapu alpha; moduł może obsługiwać kolejne zadania, lecz nie wszystkie dotychczasowe dialogi mają testy. Retoryka jest dostępna w module i karcie postaci, nie ma jeszcze własnej ścieżki w tych dwóch zadaniach.

Następny etap: 0.4.3.3 — terminy, porażki i ich konsekwencje, zgodnie z roadmapą.
