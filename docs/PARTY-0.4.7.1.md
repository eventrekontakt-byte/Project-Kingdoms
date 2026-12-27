# Alpha 0.4.7.1 — Party 2.0: indywidualne rozkazy i medyk

Uniwersalny wybór członka drużyny, indywidualne role i rozkazy, aktywna rola medyka z prawdziwymi lekami, dodatkowy Marek na Poligonie DEV i poprawny limit bazowego LDR.
 
- Istniejące role wojownika, obrońcy i strzelca oraz pięć rozkazów nie są powielane. Usunięto sztywne traktowanie Marka jako dodatkowego towarzysza bez pełnego panelu. Wybór dowolnego obecnego członka drużyny pokazuje jego własne zdrowie, energię, potrzeby, umiejętności, role, zapasy, ekwipunek i rozkazy. Rozkaz nie zamyka panelu, więc można wydać kolejne innemu członkowi.
- Medyk: czwarta aktywna rola M11. W walce na rozkaz Wspieraj/Broń bohatera reaguje na HP do 50% lub krwawienie; wybiera rannego członka drużyny (łącznie z sobą), podchodzi i używa rzeczywistego leku ze swojego ekwipunku. Nie wskrzesza, nie leczy przez ściany, nie pobiera przedmiotów bohatera. 5 energii, 8 ticków przerwy; rozkazy Zostań/Podążaj/Wycofaj i autonomiczny odwrót mają pierwszeństwo. Wartości robocze.
- GMS M11 limit 2 + floor(LDR_bazowe/5), 2–6 bez bohatera. Historia startowa/modyfikatory przejściowe nie zwiększają limitu. Naprawiono także przedwczesny zwrot z pętli scripted combat podczas regionalnego starcia.
- Poligon DEV: opcjonalny drugi towarzysz (Marek), wspólny transport obu członków przez panel testowy na odrębne wolne pola, brak duplikacji i zapis. Normalna kampania i fabuła bez zmian.
- Testy: M11 rzeczywiste leczenie w obu trybach walki, niezależne role/rozkazy, dawki, energia, kolejka, ściana, pauza, śmierć, zapis; DEV dwa niezależne pola i trwały zapis. Sprawdzenie ręczne UI PC/Android jest otwarte. Sześć pozostałych ról M11 i osobiste zadania/lojalność wymagają dalszych etapów.
- Następna partia 0.4.7.2: lojalność i morale ze zdarzeń w rozgrywce, nie dekoracyjny wskaźnik.
