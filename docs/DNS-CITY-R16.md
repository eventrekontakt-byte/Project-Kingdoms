# Alpha 0.3.207 · Miasto 1 · Rodzina i gospodarstwo

## Rozgrywka

Po przywitaniu wybierz „Masz tu rodzinę?”. Mieszkaniec opowiada o bliskich od 10 punktów zaufania. W trybie deweloperskim w szczegółach widać krewnych, wspólną rezerwę i pozostały wkład danej osoby. Pokrewieństwo nie daje automatycznej przyjaźni.

Na potrzeby tej wersji przyjęto cztery stałe rodziny dorosłych mieszkańców. To propozycja obsady dla Miasta 1. Układ jest zapisany w engine/city-family.js.

| Domownicy | Relacja |
|---|---|
| Aldan, Livia, Rovan | Małżeństwo i dorosły syn |
| Nela, Ilva | Siostry |
| Kilian, Nina, Radan | Małżeństwo i dorosły syn |
| Milo, Jora | Małżeństwo |

W nowej grze 24 osoby zajmują 18 domów i 24 odrębne miejsca do spania. Pozostałe 14 osób prowadzi własne gospodarstwa. Symulacja wnętrza nadal jest uproszczona. Mieszkańcy czekają na zwolnienie wspólnego wyjścia. Starszy zapis zachowuje adres i trwający sen. Domownik przenosi się przy rozpoczęciu następnego powrotu do domu, zabierając swoje zapasy.

## Zaopatrzenie

* Każdy zachowuje własny zawód i prywatny portfel. Przy powrocie do wspólnego domu raz dziennie może odłożyć do 4 jednostek z nadwyżki ponad 60. Maksymalny wkład jednej osoby w rezerwie to 12.
* Domownik z niedoborem może uzupełnić zapas do pięciu porcji, korzystając z zapasów domowych innych członków rodziny powyżej pięciu porcji. Zawartość cudzych toreb jest niedostępna.
* Zakupy pokrywa najpierw prywatny portfel. Brakującą kwotę można pobrać z własnego wkładu, następnie z wkładów współmieszkańców. Każdy wydatek jest przypisany osobie, która go sfinansowała. Brak pełnej kwoty wyklucza zakup danej porcji.
* Rezerwa jest sumą wydzielonych wkładów. Starsze zapisy zaczynają z zerową rezerwą. Suma portfeli, wkładów i miejskiej kasy w testach to 6960 jednostek.

## Testy

Uruchom node tests/city-npc-r16.mjs oraz node tests/city-npc-r11.mjs. Sprawdzenia obejmują prywatność rozmowy, zakup z rezerwy, odrębność sąsiadów, uszkodzony adres, nieprawidłowe przypisanie łóżka, zapis nocny i wspólne wyjście.

W dwóch przebiegach node tests/city-npc-audit.mjs --quarter uzyskano następujące wyniki przed dodatkową poprawką walidacji łóżek i naprawy uszkodzonych zapisów. Po tej poprawce powtórzono testy R11, R16 i dwudniowy audyt.

| Po 90 dobach | Studnia zajęta | Studnia wolna |
|---|---:|---:|
| Ukończone zlecenia | 2136 | 2135 |
| Noce na mieszkańca | 90 | 90 |
| Odtworzenia zapisu | 1080 | 1080 |
| Zapas chleba | 2909 | 2905 |
| Zapas wody | 2911 | 2906 |
| Kasa miejska | 3298 | 3306 |
| Osoby z choć jedną potrzebą na poziomie 50 lub niżej na końcu próby | 0 | 0 |

Badano sytość, nawodnienie i wypoczynek. Symulacja dotyczy aktywnego Miasta 1. Test panelu używa uproszczonego DOM. Nie zweryfikowano pełnej gry w Chromium. Nie ma jeszcze zawierania nowych małżeństw, narodzin ani dziedziczenia.
