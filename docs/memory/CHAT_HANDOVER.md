# CHAT_HANDOVER — CMS 1.0

2026-12-22 | Alpha 0.4.2.1 (CH1-002 WIP). Bazowy HEAD 577143e (CH1-001: Brzezina, Schronienie nad Nyrą, Ida/Jason). Nowa mapa old_mill_001 r1 48×48, budynek 6×8 / wnętrze 12×16, autorskie MFS i zarządzane ATL/NTL/FTL; review/previewOnly, osobny fabularny loader, 0 ERROR / 1 WARNING manualny. Nie wpisano do world.json. AGES forest-deciduous v9, seed 42721. Wyjazd/powrót u Jasona po Idzie, po 30 min; ocaleni zostają w Brzezinie, Jason na zewnątrz młyna. Skrzynia: badanie→jednorazowy impuls przełamuje pieczęć (8 MP)→karta przewozowa (M12)→dialog o Kryształach Adanosa i Gogosie→Droga do Gogosa. M09 pilot: potencjał średni, MP z WIL/INT, regeneracja 2%/0,25% na sekundę, brak nauczonego zaklęcia. Zapis schema10 (player.magic v1), obiekt, pamięć, Jason i questy; HUD/Karta. Wersja 040021-v1, 51 aliasów, 630 URL offline. 

## Punkt kontrolny
- Poprzedni CI 0.4.2.0: 4 nieudane workflow; fixture activeCampaignId i sztywne 040015 w cache/importach poprawione, bez ukrywania błędów. Pozostałe AGES, DNS, DEV i Pages poprzednio PASS.
- Node story-camp/chapter-one (realne r7/r1, portal, skrzynia, koszt i regen, round-trip, powrót), brzezina-life, quest-feedback, AGES plan (młyn, 27/27 drzew), release i offline PASS. CI/browser/Android i wizualny odbiór mapy nadal otwarte.
- Następne: rzeczywisty transfer do Miasta 1 po zadaniu, Gogos i nauka podstaw zgodnie z M05/M09/M28; dotychczasowe mechaniki miasta bez zmian. Klasztor i finał rozdziału później. Ocaleni nadal fizycznie przy wejściu do Brzeziny, odbiór odprowadzenia otwarty.
- Plan: ../story/CHAPTER_I.md. Monitor wysokie; zalecany nowy czat przed obszernym szkoleniem/magią, bez wymuszania.
