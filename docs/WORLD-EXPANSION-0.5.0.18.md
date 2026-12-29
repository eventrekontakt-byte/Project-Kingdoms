# Alpha 0.5.0.18 — Spotkania na drodze

Pula wzrosła z 6 do 24 wydarzeń. Losowanie pomija ostatnie cztery spotkania w danej kampanii, także te odrzucone. Częstotliwość spotkań i limit jednego na podróż pozostają bez zmian.

W lesie można pomóc bartnikowi, łuczniczce lub grzybiarzowi i skorzystać ze wskazówek węglarza. Nad wodą czekają przewoźniczka, flisacy i gospodyni z zalanego ogrodu. Na skalistych drogach można spotkać handlarza z mułem, pasterkę oraz zbieracza ziół. Na pozostałych trasach pojawiają się piekarka i wóz z dziurawym workiem. Nocą słychać dzwonek kozy, kupcy szukają wartownika, a patrol wskazuje skrót. Wspólne spotkania obejmują posłańca, pielgrzymów i zwiadowczynię.

Noc trwa od 20 do 6 według czasu dotarcia do zdarzenia. Priorytet terenu na trasie mieszanej to woda, skały, las, pozostałe drogi. Wydarzenia regionalne mają podwójną wagę. Gra przechowuje identyfikatory w objects pod valley.roadEvents.v1. Wcześniejsze zapisy startują z pustą historią. Zapis następuje po dotarciu. Test journey obejmuje wszystkie zdarzenia, zmianę pory dnia i serię 100 spotkań. Test campaign-browser sprawdza pomijanie, odmowę i podwójne kliknięcie.
