# Party 2.0 — 0.4.7.5
27.12.2026 · release 040065 · M11

## Wdrożenie
- Wszystkie 10 ról M11 jest już przypisywalnych; zachowane indywidualne rozkazy, limity, stan i zapis starszych postaci.
- Mag: Jason i Kuba DEV znają Iskrę. Własny stan many i znanych czarów, standardowy koszt 8 MP, wspólne M09 wyliczenie siły zaklęcia i regeneracja, zasięg 4, blokowanie przez teren i inne postacie, 8 ticków cooldownu. Tylko faktyczni wrogowie w obu trybach walki, bez wydawania many na brak celu. Wymaga rozkazu wsparcia/obrony, lojalności ≥40, morale ≥35; stan krytyczny, panika, ogłuszenie i explicit rozkazy mają pierwszeństwo. Sam wybór roli nie uczy zaklęć. Panel pokazuje MP lub brak zaklęcia. Nie odblokowuje magii bohatera ani dalszej fabuły.
- Specjalista: Kuba ma poziom 40 stolarstwa, Marek 30 gotowania; wyłącznie wsparcie pasującej receptury, +1 pkt jakości za 10 poziomów (minimum 20 poziomów i maksymalnie +10 pkt). Wymaga pobliskiego, dostępnego członka, poza walką, z lojalnością ≥40, morale ≥35, właściwym stanem potrzeb i energii. Wybiera jednego wspierającego, nie kumuluje efektów. Podgląd i rzeczywista partia korzystają z identycznego obliczenia. Nie zastępuje wymaganego poziomu bohatera, surowców, opłat ani energii. Brak podwójnego XP/produktu. Panel wskazuje kwalifikacje i bonus jakości. Inne specjalizacje, praktyka i nauka towarzyszy pozostają do dalszych partii.
- Poligon DEV: istniejący Kuba i Marek dostępni do obu nowych ról oraz do prób w bojowych rundach i stanowiskach rzemieślniczych.
- Regresja Brzeziny: test pieca oczekiwał jednej receptury, aktualnie piec oferuje osiem; sprawdzany jest wymagany wpis gotowania ryby i pełna transakcja. Poprzedni CI 040064 potwierdził test siatki ekwipunku desktop/mobile. Kampania browser zatrzymała się na ukrytym przycisku dziennika — test używa teraz działającego skrótu J zamiast ukrytej kontrolki; wymaga odbioru CI.

## Odbiór
Node: M11 mage/specialist, craft preview/transaction, prologue-map (w tym wszystkie poprzednie role), Brzezina r7, release 76 modułów, offline shell 727 odnośników. Browser niezweryfikowany lokalnie (brak Chromium); nadal otwarte timeouty dialogu offline i panelu mieszkańców/obiektów. Pełny odbiór Android, PC, offline i kampanii pozostaje otwarty.
## Następny etap
0.4.7.6: osobiste misje towarzyszy, następnie bezpieczne konsekwencje relacji. Nie kontynuować głównej fabuły po Gogosie.
