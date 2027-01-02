# Alpha 0.5.1.8 — DNS 3.0 i optymalizacja produkcyjna D032

0.5.1.8: PR #34 scalony z main 9f1ba5a; 12/12 CI PASS (fe3aceb). S2 ruch i rozliczenia jednego migranta, zapis kursora, ponowne kontrakty na realnej trasie, zakupy i studnia, współdzielone stanowiska. [Raport](../DNS-3-0-0518.md).
D032: kompaktowy generator, rozłączne grupy CI, cache Chromium, production-status; bez bumpu wersji i zmian gry. Próba izolowana: 52/116 fizycznych plików przy neutralnej zmianie station-access, 14/116 przy następnym niezmienionym źródle, 939 URL offline. Testy narzędzi i --check PASS; CI nowego procesu przed scaleniem. [Procedura](../PRODUCTION-WORKFLOW-FAST.md).

Ręczny odbiór PC/Android/PWA nadal otwarty. Kolejny pakiet DNS po CI narzędzi: współdzielenie stanowisk, wielokondygnacyjność, firmy i S3 wg harmonogramu; zachować fabułę do Gogosa. Zacząć od `node scripts/production-status.mjs`, zdalnego HEAD i CI. Pracować wg D031/D032 bez przerywania po każdym podzadaniu.
