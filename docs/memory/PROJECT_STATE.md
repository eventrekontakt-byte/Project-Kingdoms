# Alpha 0.5.0.16 — Wyprawy w kampanii

Po przebudzeniu bohatera otwórz atlas (M), wybierz Dolinę Koronną, następnie cel i Wyrusz. W terenie powrót odbywa się przez wskazanie miejsca rozpoczęcia wyprawy. Gra zapisuje podróż w aktywnej kampanii. Poligon zachowuje własne zapisy.

Wszystkie 14 lokacji z atlasu r4 korzysta z istniejących danych MFS i AGES. Atlas udostępnia wyłącznie trasy osiągalne z aktualnej mapy fabularnej przez punkty poboczne. Przesmyk prowadzi do Boru i Jaskini Źródeł. Brzezina udostępnia też Las Południowy, grotę, kopalnię i Łęgi. Koronogród udostępnia Zakole i Zagajnik. Oba ośrodki łączy sieć bocznych dróg przez przeprawę, strażnicę i zagrodę. Wyprawa nie przenosi do innej mapy fabularnej.

Trasa zużywa czas według atlasu. Pole powrotu zapisuje się w objects pod valley.return.v1. Przed wczytaniem odtwarzane są mapa, zasoby i grafika. Schemat zapisu pozostaje bez zmian. Test world-atlas obejmuje zasięg, powrót i blokadę skrótów. Test campaign-browser sprawdza podróż z Jasonem, wczytanie i powrót do Przesmyku. W valley-browser poprawiono odczyt textContent(). Pozostaje ręczny odbiór grafiki i obsługi na Androidzie.
