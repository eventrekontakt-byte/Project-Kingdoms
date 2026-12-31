# Alpha 0.5.1.6 — DNS 3.0: warunkowe umowy migracyjne

0.5.1.5: PR #30 scalony; 13/13 CI PASS, main b8cbdc2, zgodne drzewo lokalne b3ccc1c.

Przyjezdny z Koronogrodu może uzyskać warunkową zgodę gospodarza i zarezerwować finansowaną dostawę w Brzezinie. Zaliczka 6 monet i zabezpieczenie płacy 3 monety pochodzą z rzeczywistych kas, są zapisane przy tym samym NPC i wracają jednokrotnie po 7 dniach, jeśli umowa nie została zrealizowana. Rezerwacja nie jest jeszcze trwałą migracją. [Raport](../DNS-3-0-0516.md).

Pilotaż: jedno gospodarstwo Jaromira, dwa łóżka na parterze; jedna aktywna rezerwacja. Warunki zgody, rzeczywiste saldo i wyłączność, zwrot po terminie, umowa w dialogu oraz zgodność zapisu/odczytu. Nie wykonuje się jeszcze dostaw ani nie zmienia adresu czy liczebności osad.

Testy migration-agreement i brzezina-npc-visibility PASS; release/offline --check PASS (111 modułów, 936 URL). 92 zestawy Node regresji PASS (+ osobny test offline), długi brzezina-market uruchomiony. Pełny CI i ręczny odbiór PC/Android/PWA otwarte.

Dalej: 0.5.1.7 trwały transfer jednego ID, adresu i zasobów; zmiana populacji źródła/docelowej, harmonogram pracy, faktyczne rozliczenie umowy, później piętra, firmy, kontrakty, wspólne stanowiska i S3. D029, bez poszerzania fabuły poza Gogosa.
