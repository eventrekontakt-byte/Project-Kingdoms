// The presentation layer is independent of maps and never changes quests,
// inventory or reputation. Authored profiles can be provided by any map.
const profiles={
 scout:{welcome:"Zatrzymaj się na chwilę, wędrowcze. Nie wyglądasz na kogoś z naszej wsi.",work:"Pełnię wartę na zachodnim trakcie. Sprawdzam, kto przychodzi do Brzeziny, i zbieram meldunki od ludzi wracających z drogi.",about:"Wolę słuchać, niż mówić. Kupiec, który milknie na widok straży, nie musi mieć złych zamiarów — czasem po prostu jest przerażony."},
 elder:{welcome:"Witaj w Brzezinie. Podejdź, nie musimy rozmawiać przez pół placu.",work:"Jako sołtys rozstrzygam spory, pilnuję wspólnych spraw i odpowiadam za to, by mieszkańcy mogli bezpiecznie pracować. Nie wszystko rozwiązuje się rozkazem.",about:"Wolałbym, żeby ludzie przychodzili do mnie z dobrymi wieściami, a nie tylko z kłótniami. Najważniejsze, żeby nikt nie został z problemem sam."},
 inn:{welcome:"Witaj, gościu. Dobrze widzieć przy stole nową twarz. Nie stój w progu!",work:"Prowadzę karczmę. Od piekarki biorę chleb, od rybaczki ryby, a resztę dokupuję, gdy zapasów brakuje. W kuchni trzeba myśleć o jutrze jeszcze przed dzisiejszym obiadem.",about:"Lubię słuchać ludzi, kiedy zdejmą płaszcz i spokojnie usiądą. Przy jedzeniu łatwiej mówi się o tym, czego na drodze nikt nie odważyłby się powiedzieć."},
 smith:{welcome:"Witaj. Daj mi tylko odstawić narzędzia; nie chcę rozmawiać z młotem w ręku.",work:"Naprawiam metalowe narzędzia i sprzęt straży. Ruda leży przy zachodniej drodze oraz na wzgórzach na północy i południu. Weź kilof; złoża znajdziesz również w spisie miejsc na minimapie. Kupuję rudę, drewno i węgiel drzewny. W palenisku wytapiam sztabki z rudy i węgla, a potem na kowadle kuję broń i narzędzia. Z byle czego nie zrobię porządnej siekiery.",about:"Najgorzej znoszę pośpiech. Żelazo można rozgrzać drugi raz, ale człowiek, który zaufa źle wykonanej robocie, może już nie mieć drugiej szansy."},
 herbal:{welcome:"Witaj, wędrowcze. Spokojnie, przy mnie nie trzeba się spieszyć.",work:"Zbieram zioła i robię z nich maści. Olga pomaga mi, kiedy mam dużo chorych. Ostatnio przychodzi ich stanowczo za wielu.",about:"Nie pytam od razu, skąd przychodzą ludzie. Czasem ważniejsze jest to, czy boli ich rana, czy po prostu nie mają już sił i potrzebują odpocząć."},
 guard:{welcome:"Witaj. Jeśli idziesz dalej, zatrzymaj się na słowo. Tutaj warto znać drogę.",work:"Razem z Leną pilnuję przejść i porządku. Moje miejsce jest przy północnej drodze; nie mogę zostawić warty, kiedy ktoś akurat potrzebuje pomocy gdzie indziej.",about:"Nie lubię, gdy ktoś zasłania się mundurem albo pieczęcią. To, że człowiek twierdzi, że ma rozkaz, jeszcze nie czyni go strażnikiem."},
 saw:{welcome:"Witaj. Mów trochę głośniej, jeśli usłyszysz piłę. Tutaj rzadko bywa zupełnie cicho.",work:"Jarek dostarcza mi drewno, a ja przerabiam je na deski. Witek potrzebuje ich do swojej roboty. Jeden źle przycięty pień potrafi zatrzymać pracę kilku osób.",about:"Znam ścieżki wokół tartaku lepiej niż plac w środku wsi. Wolę jednak, by ludzie pytali mnie o drogę, zamiast sprawdzać ją na własną rękę po ciemku."},
 thug:{welcome:"Stój no, wędrowcze. Witaj na naszej drodze. Nie śpiesz się tak z odchodzeniem.",work:"Mam pilnować, żeby podróżni płacili za przejazd. Tak mi kazano. Nie obchodzi mnie, czy komuś się to podoba.",about:"Nie interesuje mnie, skąd przychodzisz. Chcę wiedzieć jedynie, czy zamierzasz robić kłopoty."},
 chief:{welcome:"Witaj. Widzę, że nie przyszedłeś tutaj przypadkiem. Zanim zrobisz coś głupiego, porozmawiajmy.",work:"Moi ludzie stoją przy drogach. Od kiedy sprawa myta narobiła tyle zamieszania, każdy uważa się za sędziego.",about:"Ludzie pamiętają przede wszystkim, kto ich zawiódł. Nie będę opowiadał obcemu o całym swoim życiu, ale wysłucham tego, co ma do powiedzenia."},
 local0:{welcome:"Dzień dobry! Wybacz, że mam ręce zajęte. W sadzie zawsze znajdzie się coś do zrobienia.",work:"Dbam o drzewa i zbieram plony. Gałęzie trzeba doglądać, owoce sortować, a to, co się psuje, odłożyć od dobrego zbioru.",about:"Lubię chwilę, gdy po pracy mogę przejść między drzewami i zobaczyć, ile zmieniło się od rana. Nie wszystko da się przyspieszyć."},
 local1:{welcome:"Witaj. Miło spotkać kogoś, kto nie przychodzi z pytaniem, ile zostało zboża.",work:"Pracuję przy spichlerzu. Do młyna Idy dostarczam ziarno, więc od naszej pracy zależy, czy Gaja będzie miała z czego upiec chleb.",about:"Człowiek uczy się cierpliwości przy plonach. Gdy pogoda nie dopisze, trzeba oszczędniej gospodarować tym, co już zebraliśmy."},
 local2:{welcome:"Witaj! Uważaj na narzędzia. Tu nawet w niepozornym kawałku drewna może tkwić drzazga.",work:"Jestem cieślą. Deski kupuję i przygotowuję do dalszej obróbki. Ludzie potrzebują trwałych stołów, drzwi i napraw — nie tylko ładnie wygładzonych kawałków drewna.",about:"Największą satysfakcję mam, kiedy coś, co zrobiłem, służy ludziom przez lata. Wtedy wiem, że warto było poświęcić czas."},
 local3:{welcome:"Witaj, wędrowcze. Usiądź, jeśli masz chwilę. Przy nici łatwiej rozmawiać niż krzyczeć.",work:"Przędę włókna i przygotowuję nici. To spokojna robota, ale wymaga uwagi. Hanka potrzebuje równych materiałów, żeby szwy się nie rozchodziły.",about:"Wolę prostą rozmowę od plotek powtarzanych przez pół wsi. Jeśli czegoś nie widziałam, nie będę ci mówiła, że to na pewno prawda."},
 local4:{welcome:"Witaj! Jeśli poczułeś zapach chleba, to trafiłeś we właściwe miejsce.",work:"Ida dostarcza mąkę, a ja wypiekam chleb dla mieszkańców i Wery. Trzeba pilnować zapasu mąki i nie dopuścić, by zamówienia z karczmy opustoszyły półki.",about:"Lubię poranek, kiedy chleb jest jeszcze ciepły. Trudniej znieść dzień, w którym komuś obiecałam bochenek, a piec nie zdążył się nagrzać."},
 local5:{welcome:"Witaj. Mów normalnie, konie nie lubią gwałtownego krzyku.",work:"Doglądam zwierząt przy stajni, pilnuję wody i paszy. Dobrze utrzymane zwierzę jest potrzebne nie tylko gospodarzowi, lecz także podróżnym.",about:"Zwierzęta szybko pokazują, czy się o nie dba. Z ludźmi sprawa jest trudniejsza, ale ja także wolę tych, którzy dotrzymują słowa."},
 local6:{welcome:"Dobrze cię widzieć! Witam w Brzezinie. Na rozmowę znajdę chwilę, nawet gdy mam dostawy.",work:"Prowadzę sklep i zbieram różne towary od miejscowych. Kiedy coś się wyczerpie, muszę zamówić kolejną dostawę, inaczej nie mam czego oferować.",about:"Chętnie robię interesy z ludźmi, którzy wiedzą, czego chcą, i nie próbują oszukiwać na wadze. Dobre imię jest warte więcej niż jeden udany targ."},
 local7:{welcome:"Witaj! Przy młynie trzeba uważać na worki. Postawmy je z boku i porozmawiajmy.",work:"Mielę ziarno ze spichlerza i dostarczam mąkę do Gai. Gdy zabraknie ziarna, przestaje pracować młyn, później piekarnia, a na końcu karczma.",about:"Najbardziej cenię porządek. Jeśli wiem, ile worków przyjedzie i kiedy, mogę przygotować pracę tak, żeby nikt nie musiał niepotrzebnie czekać."},
 local8:{welcome:"Witaj. Odłożę na chwilę igłę, bo inaczej jeszcze się ukłuję przy rozmowie.",work:"Szyję i naprawiam odzież. Zwykła łata może komuś oszczędzić koszt nowego ubrania; w podróży takie drobiazgi okazują się bardzo ważne.",about:"Ludzie przynoszą do mnie rzeczy, które wydają się już niepotrzebne. Często wystarczy cierpliwość i kilka dobrych ściegów, by znów mogły służyć."},
 local9:{welcome:"Witaj! Dobrze widzieć kogoś na drodze. Na chwilę mogę odłożyć siekierę.",work:"Ścinam drewno i przygotowuję ładunki dla Olka w tartaku. Kiedy zbierze się odpowiednia partia, zaniosę ją traczowi. Nie ma sensu nosić pojedynczej szczapy za każdym razem.",about:"Las uczy szacunku do pracy. Wszyscy widzą gotową deskę, ale niewielu myśli o drodze, jaką przebyło drzewo, zanim trafiło do cieśli."},
 local10:{welcome:"Witaj. Jeśli przyszedłeś z pytaniem o zioła, chętnie cię wysłucham.",work:"Przygotowuję zioła i maści, a część zapasów dostarczam Nadziei. Staram się nie zużywać wszystkiego od razu — ktoś może potrzebować opatrunku wieczorem.",about:"Nie wierzę w cudowne lekarstwo na wszystko. Często najwięcej daje dobra opieka, odpoczynek i zrobienie tego, co można zrobić na czas."},
 local11:{welcome:"Witaj! Widzisz, nawet ryba przestanie brać, kiedy ktoś narobi hałasu. Porozmawiajmy spokojnie.",work:"Łowię ryby na zachodnim brzegu i zanoszę część połowu do Wery. Dobry połów pomaga całej karczmie, ale rzeka potrafi być kapryśna.",about:"Nad wodą łatwiej zebrać myśli. Gdy przez długi czas nic nie bierze, zostają cierpliwość i obserwowanie tego, co robi nurt."}
};
function profile(n,village){
 const p=village?profiles[n.id]:n.dialogueProfile;
 return p||{};
}
const timeGreeting=clock=>clock.hour>=19||clock.hour<5?"Dobry wieczór":clock.hour<12?"Dzień dobry":"Witaj";
export function residentWelcome(n,clock,{village=false,known=false,memoryReply=""}={}){
 const p=profile(n,village),g=timeGreeting(clock);
 // Reactions to remembered help or offences belong in the greeting, not in
 // the topic list. Basic visit messages are replaced by authored introductions.
 const meaningful=memoryReply&&!/^(Witaj! Jestem |Witaj ponownie! Jak mija dzień\?|Znowu się widzimy\. Czego potrzebujesz\?|Nie znam cię\. O co chodzi\?)/.test(memoryReply);
 if(meaningful)return g+". "+memoryReply+" Powiedz, co cię do mnie sprowadza, a postaram się odpowiedzieć.";
 if(known&&village&&["thug","chief"].includes(n.id))return "Znów ty. Witaj. Jeśli masz coś do powiedzenia, mów, zanim skończy mi się cierpliwość.";
 if(known)return g+", znowu się spotykamy. Pamiętam naszą rozmowę. "+(n.phase==="errand"?"Jestem w drodze z zaopatrzeniem, ale mogę się zatrzymać na kilka słów.":"Co cię tym razem do mnie sprowadza?");
 const intro=p.welcome?( /witaj|witam|dzień dobry|dobry wieczór|dobrze cię widzieć/i.test(p.welcome)?p.welcome:g+". "+p.welcome):g+", wędrowcze. Jestem "+n.name+". Wybacz, jeśli przerwałeś mi obowiązki; możemy chwilę porozmawiać.";
 return intro+
  (village&&["thug","chief"].includes(n.id)?"":" Czym mogę ci służyć?");
}
export function residentWork(n,village=false){
 return profile(n,village).work||n.workSpeech||("Moje zajęcie to "+(n.role||n.profession||"codzienne obowiązki").toLocaleLowerCase("pl")+". Dzień układam sobie tak, by zdążyć z pracą i mieć czas na jedzenie oraz odpoczynek. Nie każda sprawa musi jednak czekać do wieczora.");
}
const difficulties={
 scout:"Najtrudniej jest odróżnić prawdziwe ostrzeżenie od zwykłego strachu. Muszę wysłuchać ludzi, porównać ich relacje i nie zostawić posterunku bez opieki.",
 elder:"Najgorsze jest to, że każda dobra decyzja ma swoje koszty. Jeżeli zabiorę ludzi do warty, nie będą pracować przy innych sprawach. Muszę słuchać tych, których decyzja dotknie.",
 inn:"Przewidzenie, ilu ludzi pojawi się na posiłku. Zbyt mało zapasów oznacza głodnych gości, a zbyt wiele oznacza straty. Dlatego dostawy i rozmowa z mieszkańcami są tak ważne.",
 smith:"Ocenić jakość metalu i nie pracować w pośpiechu. Jeśli zabraknie desek na trzonki albo żelaza na ostrza, zamówienie musi poczekać.",
 herbal:"To, że zapasy ziół nie rosną na zawołanie. Muszę wiedzieć, kiedy przygotować kolejną porcję maści i ile pozostawić na nieprzewidziane potrzeby.",
 guard:"Służba bywa nużąca, dopóki rzeczywiście ktoś nie potrzebuje pomocy. Wtedy trzeba zachować spokój i zadziałać na podstawie tego, co wiemy.",
 saw:"Pewność dostaw. Kiedy drwal nie przywiezie drewna, piła stoi, a cieśla czeka na deski. Dlatego warto rozmawiać z dostawcami, nim magazyn opustoszeje.",
 thug:"Najtrudniej? Gdy ktoś nie chce słuchać i próbuje przejść bez pytania. Nie mam zamiaru tłumaczyć się każdemu, kto zjawi się na drodze.",
 chief:"Kiedy ludzie zaczynają kwestionować rozkazy, trzeba zdecydować, czy bronić ich za wszelką cenę. Bez dowodu nie zamierzam ustępować.",
 local0:"Pogoda i czas zbioru. Owoce trzeba zebrać, zanim się zmarnują, ale nie warto też zrywać ich zbyt wcześnie. Często człowiek musi pracować wtedy, gdy wypada.",
 local1:"Dobre gospodarowanie zapasem. Zboże jest potrzebne nie tylko na dziś. Jeśli wydamy je zbyt szybko, młyn i piekarnia odczują to pierwsze.",
 local2:"Znalezienie wady w drewnie, zanim zrobię z niego gotową rzecz. Źle wybrana deska może pęknąć dopiero wtedy, kiedy ktoś zacznie jej używać.",
 local3:"Utrzymanie równej nici. Jeśli pracuję zbyt szybko, materiał robi się nierówny, a krawcowa musi poprawiać to, co miało jej ułatwić pracę.",
 local4:"Piec i mąka muszą być gotowe w odpowiednim czasie. Jeśli nie będzie dostawy od Idy, nie da się zastąpić mąki dobrymi chęciami.",
 local5:"Codzienna regularność. Zwierzę nie może czekać na wodę, tylko dlatego, że ja mam inną sprawę. Trzeba pamiętać o swoich obowiązkach.",
 local6:"Pilnować, co się dobrze sprzedaje i czego zaczyna brakować. Jeśli zbyt dużo wydam na towar, który zalega, nie będę mieć monet na kolejną dostawę.",
 local7:"Utrzymać rytm dostaw. Gdy spichlerz spóźnia się z ziarnem, nie mam czego mielić. Gdy mąka już jest gotowa, trzeba zadbać, żeby nie zalegała.",
 local8:"Dopasować naprawę do materiału. Czasem ubranie wygląda na całe, ale nić jest już słaba, więc trzeba poświęcić mu znacznie więcej uwagi.",
 local9:"Nie przesadzić z wysiłkiem i tak planować pracę, żeby dostarczyć drewno w partiach. Jeśli chodziłbym do tartaku z każdą sztuką osobno, większą część dnia spędzałbym na drodze.",
 local10:"Nie zużyć wszystkich ziół na raz. Trzeba pamiętać, że Nadzieja także potrzebuje dostaw, więc planuję, co zostanie w zapasie i co mogę oddać.",
 local11:"To, że połów nie zawsze wygląda tak samo. Czasem trzeba dłużej czekać, a Wera i tak potrzebuje ryb. Nie da się zmusić rzeki, żeby oddała nam dokładnie tyle, ile chcemy."
};
export function residentWorkDifficulty(n,village=false){
 return (village?difficulties[n.id]:n.dialogueProfile?.difficulty)||"Najtrudniej pogodzić pracę z innymi obowiązkami. Zależy mi, żeby zrobić wszystko porządnie, ale są też chwile, kiedy trzeba odpocząć albo zdobyć potrzebne zapasy.";
}
export function residentAbout(n,village=false){
 return profile(n,village).about||"Najbardziej zależy mi na spokojnym dniu i uczciwym traktowaniu. Jeżeli poznamy się lepiej, będziemy mogli rozmawiać o bardziej osobistych sprawach. Na razie chętnie opowiem ci o swoim zajęciu.";
}
export function residentActivity(n){
 if(n.phase==="errand")return n.errandKind==="delivery"?"Mam dostawę do załatwienia. "+(n.errandLabel?"Odbiorca czeka w miejscu: "+n.errandLabel+". ":"")+"Kiedy skończę, wrócę do zwykłych obowiązków.":"Muszę uzupełnić zapasy. Kiedy je zdobędę, wrócę do pracy.";
 if(n.phase==="work")return n.working?"Jestem w trakcie pracy. Na kilka słów mogę się zatrzymać, ale po naszej rozmowie muszę wrócić do obowiązków.":"Właśnie idę do miejsca pracy. Jeśli masz do mnie sprawę, powiedz teraz — później znów będę zajęty.";
 if(["breakfast","lunch","supper"].includes(n.phase))return "Robię przerwę na posiłek. Po całym wysiłku dobrze jest coś zjeść i na chwilę spokojnie usiąść. Później wrócę do swoich zajęć.";
 if(n.phase==="rest")return "Mam teraz chwilę odpoczynku. Dobrze jest na moment zostawić pracę i porozmawiać bez pośpiechu.";
 return "Mam dziś jeszcze kilka spraw do załatwienia. Nie chciałbym obiecywać ci czegoś, czego nie będę w stanie zrobić.";
}
export function residentNeeds(n){
 const v=n.vitals;if(!v)return "Dziękuję za troskę. Gdy będę potrzebować pomocy, postaram się powiedzieć o tym wprost.";
 if(v.hydration<=50)return "Przydałoby mi się trochę wody. Po kilku godzinach zajęć człowiek przestaje myśleć o pracy, a zaczyna myśleć o studni. Jeśli masz zapas, chętnie przyjmę porcję.";
 if(v.satiety<=50)return "Głód zaczyna mi dokuczać. Nie potrzebuję uczty — wystarczyłby kawałek chleba albo coś innego do jedzenia. Później łatwiej będzie mi wrócić do zajęć.";
 if(v.rest<=35)return "Jestem już zmęczony całym dniem. Najbardziej pomógłby mi teraz spokojny odpoczynek. Nie musisz niczego oddawać ze swoich zapasów.";
 return "Dziękuję, na razie niczego mi nie brakuje. Mam siły, by dokończyć swoje zajęcia. Jeśli masz własną sprawę, możemy o niej spokojnie porozmawiać.";
}
export function residentLocal(n,q){
 if(!q)return n.dialogueProfile?.local||n.line||"W tej okolicy każdy ma własne zajęcia. Jeżeli szukasz konkretnej osoby, najlepiej zapytać o nią w miejscu, w którym pracuje. Wieści zmieniają się z dnia na dzień.";
 if(["thug","chief"].includes(n.id))return "Nie zajmuję się sprawami wszystkich mieszkańców Brzeziny. Na trakcie interesuje mnie rozkaz i ludzie, którzy próbują go podważyć. Jeśli chcesz o tym mówić, powiedz wprost.";
 const perspective={
  scout:"Najważniejsze dla mnie jest bezpieczeństwo podróżnych.",elder:"Słucham meldunków mieszkańców i staram się rozwiązywać wspólne sprawy.",inn:"W karczmie najłatwiej usłyszeć, jak kłopoty na drodze wpływają na dostawy.",smith:"Nie lubię pogłosek; skupiam się na tym, co możemy sprawdzić.",guard:"Patrzę na sprawę z perspektywy warty.",saw:"Dla tartaku szczególnie ważne są wolne drogi i dostawy drewna.",local1:"Dla mnie najważniejsze, żeby zboże dotarło do młyna.",local4:"Jeśli drogi są niebezpieczne, trudniej zaplanować wypieki.",local9:"Najbardziej zależy mi na bezpiecznej drodze z lasu do tartaku.",local11:"Na łowisku jest spokojniej, ale karczma zależy od bezpiecznych dostaw."
 }[n.id];
 const road=q.stage>=4?"Trakt znów jest przejezdny. Dobrze, że mieszkańcy mogą wrócić do swoich dostaw bez obawy o nielegalne myto.":
  q.stage>=2?(n.id==="elder"?"Wiem już o poborcach. Potrzebuję dowodów, a nie tylko zasłyszanych skarg.":"Sołtys wie już o poborcach. Straż potrzebuje jednak dowodów, a nie tylko zasłyszanych skarg."):
  n.id==="scout"?"Niepokoją mnie meldunki ze wschodniego traktu. Sama zbieram informacje od kupców; mogę ci opowiedzieć dokładniej, co ustaliłam.":
  "Niepokoją nas wieści ze wschodniego traktu. Lena zbiera meldunki; to ją warto zapytać, jeśli chcesz wiedzieć, co naprawdę się stało.";
 const meal=n.id==="inn"?(q.fish===2?"Udało mi się nakarmić wartę. Teraz mogę zająć się pozostałymi gośćmi i przygotować zapasy na kolejny posiłek.":"Próbuję zadbać o posiłek dla straży. Byłoby łatwiej, gdybym dostała jeszcze rybę; chleb sam nie wystarcza na cały dzień służby."):
  q.fish===2?"Wera nakarmiła wartę, więc przynajmniej o posiłki nie trzeba się martwić.":"Wera próbuje zadbać o posiłek dla straży. Karczma, młyn i piekarnia zależą od regularnych dostaw.";
 const seal=n.id==="smith"?(q.letter===3?"Porównaliśmy odciski pieczęci i mamy dowód fałszerstwa. Teraz nikt nie powinien powoływać się na ten rozkaz.":"Mam wątpliwości co do pieczęci na rozkazie straży. Jeśli chcesz, opowiem ci, co zwróciło moją uwagę."):
  q.letter===3?"Zostało też wyjaśnione, że pieczęć na rozkazie była fałszywa.":"Jaromir ma wątpliwości co do rozkazu straży; najlepiej nie zgadywać i zapytać jego samego.";
 const specific={
 scout:q.stage>=4?"Nareszcie można przejechać traktem bez strachu.": "Kupcy skarżą się na poborców. Mam już kilka meldunków.",
 elder:road,inn:(q.stage>=4?"Trakt znów jest przejezdny. " : "Z wschodniego traktu coraz rzadziej przyjeżdżają wozy. ")+meal,smith:seal,guard:q.letter>=2?"Pokazałem ci znak straży. Jaromir może porównać pieczęcie.":"Jeśli masz podejrzany rozkaz, przynieś go do mnie.",
 herbal:"Wczoraj zabrakło mi czystego płótna. Ziół mam pod dostatkiem, ale przydałoby się więcej czasu na ich suszenie.",
 saw:q.stage>=4?"Dostawy drewna wracają do normy.":"Jarek boi się chodzić bocznymi ścieżkami. Poborcy kręcą się niedaleko tartaku.",
 inn_merchant:"Jestem tu przejazdem. Dopóki droga nie będzie pewna, wolę zatrzymać się w karczmie i handlować na miejscu.",
 inn_adventurer:"Rozglądam się za towarzystwem na dalszą drogę. Samemu trudno przewidzieć, co czeka za następnym zakrętem.",
 local1:"Dopóki młyn ma ziarno, piekarnia nie musi się martwić. Ostatnie dostawy były jednak spóźnione.",
 local4:"Chleb schodzi szybciej, niż zdążę wyciągnąć następny bochen z pieca.",
 local9:"W lesie nie zawsze jest bezpiecznie. Wolę wracać z drewnem przed zmrokiem.",
 local11:"Ryby biorą najlepiej o świcie. Wera czeka na świeży połów."
 }[n.id];
 return specific||n.dialogueProfile?.local||residentAbout(n,true)||"Mam dziś sporo pracy.";
}
export function residentTradeIntro(n,village){
 return village&&n.id==="inn"?"Oczywiście. Mam żywność dla gości i zapasy z kuchni. Jeżeli coś kupisz, odłożę to dla ciebie; jeśli masz towar, pokaż, co proponujesz. Ceny i ilości znajdziesz poniżej.":"Proszę, zobacz, co mam obecnie do sprzedania. Mogę też odkupić niektóre towary, jeśli są mi potrzebne. Nie obiecam rzeczy, których nie mam w magazynie.";
}
// Each quest offers a specific follow-up before its original validated action.
// These descriptions only reflect existing game state and mechanics.
export function villageQuestBrief(n,q,fallback=""){
 let text="",question="",detail="";
 const set=(a,b,c)=>{text=a;question=b;detail=c;};
 switch(n.id){
 case "scout":
  if(!q.stage)set("Kupcy wrócili z wiadomością, że na wschodnim trakcie ktoś zatrzymał wóz i zażądał myta. Nie rozpoznali tych ludzi, a nasza straż nie dostała żadnego rozkazu o pobieraniu opłat.\n\nNie mogę zostawić mojego posterunku. Potrzebuję kogoś, kto przekaże meldunek sołtysowi Dobromirowi, zanim kolejny kupiec padnie ofiarą tego samego procederu.","Dlaczego sama nie pójdziesz do sołtysa?","Gdy odejdę, zachodnia droga zostanie bez strażnika. Dobromir powinien dowiedzieć się o sprawie ode mnie, ale przez ciebie mogę wysłać ostrzeżenie szybciej. Zacznij od meldunku, nie od walki.");
  else if(q.stage===1)set("Dobromir musi wiedzieć, że to nie są zwykłe skargi kupców. Ktoś podszywa się pod władzę i wykorzystuje niepewność podróżnych.\n\nPrzekaż sołtysowi nasze ostrzeżenie, a on zdecyduje, gdzie szukać poborców.","Gdzie mam szukać dalszych informacji?","Dobromir wie, kogo szukać. Jeśli pojawi się wątek rozkazu straży, porozmawiaj także z Jaromirem oraz Radkiem.");
  else if(q.stage===2)set("Skoro Dobromir zlecił ci zbadanie poborców, mamy wreszcie szansę powstrzymać ten proceder. Kruk musi odpowiedzieć za zatrzymywanie wozów.\n\nJa zostałam przy zachodniej drodze. Niech sołtys dowie się od ciebie, kto wydaje tam rozkazy.","Czy straż może pomóc?","Kiedy dowiemy się, kto stoi za poborcami, będziemy mogli skoordynować działanie. Porozmawiaj z Radkiem, jeżeli trafisz na wątpliwy rozkaz.");
  else if(q.stage===3)set("Kruk nie jest już przeszkodą. Pozostał Sęk, a to, co z nim zrobimy, zadecyduje o bezpieczeństwie traktu.\n\nDowód fałszerstwa i gotowa warta mogą przekonać go do ustąpienia.","Gdzie uzyskam wsparcie?","Jaromir i Radek mogą pomóc przy pieczęci. Wera dba o posiłki dla warty, a Olek zna ścieżki za tartakiem.");
  else set("Na drodze wreszcie zrobiło się spokojniej. "+(q.ending==="peace"?"Dobrze, że udało się rozwiązać sprawę bez dalszego przelewu krwi.":"Nie każdy ustępuje po dobroci, ale najważniejsze, że kupcy mogą znów przejeżdżać."),"Czy sprawa jest już zamknięta?","W meldunku najważniejsze jest to, że nielegalne myto zostało powstrzymane. Jeśli jeszcze nie rozmawiałeś z Dobromirem po powrocie, znajdź go.");
  break;
 case "elder":
  if(q.stage===0)set("Czekam na meldunek z zachodniego traktu. Dopóki go nie otrzymam, nie chcę oskarżać nikogo wyłącznie na podstawie pogłosek. Lena wie więcej o tym, co widzieli podróżni.","Od kogo mogę zacząć?","Znajdź Lenę na zachodzie wsi. Jeśli przekaże ci ostrzeżenie, przyjdź do mnie z nim.");
  else if(q.stage===1)set("Rozumiem, dlaczego Lena posłała właśnie ciebie. Taka opłata nie została uzgodniona z nami. Przy sklepie kręci się człowiek zwany Krukiem; wiem, że żąda pieniędzy od przejezdnych.\n\nDowiedz się, dla kogo pracuje. Nie chcę, żeby zwykła rozmowa przerodziła się w bezsensowną bójkę, ale poborców trzeba powstrzymać.","Jak rozpoznam Kruka?","Szukaj go przy trakcie w okolicy sklepu. To on mówi o opłacie za przejazd. Uważaj — jego ludzie niekoniecznie będą skłonni do spokojnej rozmowy.");
  else if(q.stage===2)set("Kruk nadal nie został powstrzymany. Dopóki ktoś pobiera opłaty bez zgody straży, mieszkańcy nie mogą spokojnie przewozić towaru.","Co powinienem zrobić?","Odszukaj Kruka przy trakcie. Jego odpowiedź może nas doprowadzić do człowieka, który stoi za całym procederem.");
  else if(q.stage===3)set("Skoro Kruk wskazał Sęka, sprawa zaczyna nabierać sensu. Sęka szukaj za tartakiem; Olek zna tamtejsze drogi.\n\nJeżeli da się wykazać fałsz rozkazu i zapewnić wsparcie naszej warty, może uda się uniknąć kolejnej walki.","Jak przygotować się do spotkania?","Porozmawiaj z Jaromirem i Radkiem w sprawie pieczęci. Wera potrzebuje pomocy przy posiłkach dla warty. Te dwie sprawy mogą mieć znaczenie przy rozmowie z Sękiem.");
  else set(q.stage===4?"Dobrze, że wróciłeś. Wozy znów mogą przejeżdżać bez nielegalnych opłat, a ludzie nie muszą wybierać między dostawą a bezpieczeństwem.\n\nObiecałem pomoc tym, którzy pomogą wsi. Mam dla ciebie kilka chlebów i bandaże — przydadzą się w dalszej drodze.":"Nielegalne myto zostało powstrzymane. Teraz najważniejsze jest przywrócenie zwykłego rytmu pracy, żeby ludzie mogli znów handlować i dowozić zapasy.","Co dalej z traktem?","Straż musi pilnować przejść, a mieszkańcy wrócić do pracy. Dzięki temu Brzezina nie będzie żyła wyłącznie sprawą poborców.");
  break;
 case "inn":
  if(q.fish===0)set("Od rana przygotowuję posiłki, ale dla warty brakuje czegoś porządniejszego niż sam chleb. Ludzie stoją po kilka godzin na drodze i nie mają kiedy sami zadbać o jedzenie.\n\nJeśli masz chwilę, dam ci wędkę i trochę ziarna na przynętę. Nad zachodnim brzegiem możesz złowić rybę; ja zajmę się jej przygotowaniem.","Gdzie najlepiej łowić?","Idź nad rzekę na zachodzie wsi, w okolice Wandy. Przy łowisku użyj interakcji. Przynieś mi surową rybę, wtedy będę mogła przygotować posiłek.");
  else if(q.fish===1)set("Wędkę już masz. Pozostało złowić rybę i przynieść ją tutaj, zanim warta skończy służbę.\n\nNie potrzebuję od ciebie całego kosza. Za surową rybę oddam ci dwie porcje pieczonej — tak, żebyś sam też miał zapas na drogę.","Mam problem ze złowieniem ryby. Co robić?","Szukaj łowiska na zachodnim brzegu, w okolicy (15, 53). Podejdź i wybierz łowienie. Upewnij się, że masz wędkę i przynętę.");
  else set("Warta dostała porządny posiłek, a ty pomogłeś mi go przygotować. Strażnikom łatwiej służyć, kiedy nie muszą zaczynać kolejnej zmiany o pustym żołądku.","Czy ta pomoc przyda się w sprawie traktu?","Tak. Nakarmiona warta będzie gotowa, gdy Dobromir będzie potrzebował jej pomocy. Teraz możesz zajmować się pozostałymi sprawami.");
  break;
 case "smith":
  if(q.letter===0)set("Przy pracy dla straży dostałem list z rozkazem. Coś od razu mi w nim nie pasowało: pieczęć jest inna od tych, które widziałem wcześniej. A przecież przy takim dokumencie drobna różnica może znaczyć bardzo wiele.\n\nNie chcę nikogo oskarżać bez dowodu. Zabierz list do Radka, niech porówna znak z pieczęcią straży.","Dlaczego ta pieczęć jest podejrzana?","Narzędzia i metalowe odciski oglądam codziennie. Ten znak wygląda inaczej, niż się spodziewam. Radek ma dostęp do prawdziwej pieczęci — jego potwierdzenie będzie znacznie lepszym dowodem niż moje przypuszczenie.");
  else if(q.letter===1)set("List jest już u ciebie. Radek pełni wartę, więc od niego dowiesz się, jak powinien wyglądać właściwy znak.\n\nPrzynieś mi jego odcisk; dopiero wtedy będziemy mogli jasno pokazać różnicę.","Gdzie znajdę Radka?","Najczęściej pilnuje północnej drogi. Jeśli nie ma go na posterunku, skorzystaj z listy mieszkańców, żeby odnaleźć miejsce, w którym teraz przebywa.");
  else if(q.letter===2)set("Połóż odcisk Radka obok tego na liście. Widzisz? Prawdziwy znak ma trzy liście brzozy, a ten na rozkazie tylko dwa.\n\nTo już nie jest przypuszczenie. Możemy wykazać fałszerstwo. Zachowaj dowód, a ja dam ci bandaże na dalszą drogę.","Komu powinienem pokazać dowód?","Dobromir i straż muszą wiedzieć, że rozkaz był fałszywy. Jeżeli rozmowa z Sękiem będzie jeszcze przed tobą, dowód może pomóc powstrzymać poborców bez walki.");
  else set("Prawdziwy znak straży to trzy liście. Dobrze, że przyniosłeś odcisk Radka — bez niego nie mielibyśmy pewności co do fałszerstwa.","Czy mam jeszcze coś zrobić z listem?","Dowód masz już zapisany. Przyda się tam, gdzie ktoś powołuje się na sfałszowany rozkaz.");
  break;
 case "guard":
  if(q.letter===1)set("Pokaż list Jaromira. Hm, spójrz tutaj. Prawdziwa pieczęć naszej straży przedstawia trzy liście brzozy. Na tej są tylko dwa.\n\nNie potwierdzę rozkazu z takim znakiem. Dam ci odcisk prawdziwej pieczęci, żeby kowal mógł wykazać różnicę.","Czy możemy mieć pewność, że rozkaz jest fałszywy?","Porównanie obu odcisków pozwoli wykazać konkretną różnicę. Jaromir będzie wiedział, jak to zrobić. Zanieś mu znak, który ci przygotuję.");
  else set(q.letter>=2?"Odcisk już dostałeś. Jeśli ktoś znów spróbuje użyć takiego rozkazu, pamiętaj o trzech liściach i pokaż dowód Jaromirowi.":"Na razie nie mam w ręku żadnego podejrzanego rozkazu. Jeśli Jaromir przekazał ci list, pokaż mi go, a porównam pieczęcie.","Na czym polega twoja pomoc?","Mogę potwierdzić, jaki znak rzeczywiście należy do straży. Bez dokumentu nie będę jednak oskarżał nikogo o fałszowanie rozkazów.");
  break;
 case "herbal":set("Siadaj na chwilę. Pokaż mi, gdzie cię boli. Mam czyste płótno i maść z krwawnika, zaraz coś na to zaradzimy.","Czy masz też zapasy na drogę?","Mam trochę bandaży i maści. Pokażę ci, co mi zostało. Na drogę weź chociaż opatrunek — nigdy nie wiadomo, kiedy się przyda.");break;
 case "saw":if(q.stage>=4)set("Na bocznych ścieżkach wreszcie zrobiło się spokojniej. Zdarzenie z Sękiem nie powinno już zatrzymywać dostaw do tartaku. Dobrze, że ludzie mogą wrócić do pracy.","Czy można już bezpiecznie dowozić drewno?","Tak, sprawa nielegalnego myta została rozwiązana. Jeśli jeszcze nie rozliczyłeś zadania, Dobromir powinien dowiedzieć się o twoim powrocie.");else set("Sęk zna boczne ścieżki za tartakiem. Nie szukaj go po całym lesie, jeśli możesz najpierw sprawdzić, co już wiadomo o rozkazie i straży.\n\nJeżeli udowodnisz fałszerstwo i zapewnisz gotową, nakarmioną wartę, może jeszcze posłuchać rozsądku.","Jak uniknąć walki z Sękiem?","Porozmawiaj z Jaromirem o rozkazie i pomóż Werze w przygotowaniu posiłku dla warty. Jeżeli obie sprawy zostaną zakończone, będziesz mieć podstawy do negocjacji.");break;
 case "thug":set("Trzy monety od koła, a jeśli idziesz pieszo — podwójnie. Takie są zasady, które mam egzekwować. Nie patrz tak na mnie; nie przychodzę tu, żeby dyskutować o uczciwości.\n\nJeśli chcesz mi przeszkodzić, to powiedz wprost.","Kto ci pozwolił pobierać myto?","Dostałem rozkaz i tego się trzymam. Nie będę zdradzał ci więcej, tylko dlatego, że zapytałeś. Jeśli zamierzasz się sprzeciwić, sam wiesz, do czego to doprowadzi.");break;
 case "chief":set(q.letter===3&&q.fish===2?"Słyszałem, że Kruk miał z tobą kłopoty. Masz dowód dotyczący rozkazu i gotową wartę? To zmienia sytuację.\n\nJeżeli faktycznie wykażesz fałszerstwo, nie będę ryzykował dalszego starcia. Pokaż, co przyniosłeś.":"Kruk nie powstrzymał cię na trakcie. Nadal mam rozkaz pobierania myta i nie zamierzam go porzucić na samo twoje słowo.\n\nJeśli chcesz, żebym ustąpił, potrzebuję konkretnego dowodu i pewności, że straż rzeczywiście stoi po twojej stronie.","Co mogłoby cię przekonać?","Prawdziwy dowód, że rozkaz jest fałszywy, oraz warta gotowa do interwencji. Bez tych dwóch rzeczy trudno będzie rozstrzygnąć tę sprawę samymi słowami.");break;
 default:text=residentLocal(n,q);
 }
 return {text,question,detail};
}
export function questResponse(id,result,n){
 // Preserve original action results verbatim, but NPCs speak to the player.
 const success={
 start:["Lena podaje","Dobrze. Sołtys nazywa się Dobromir. Przekaż mu dokładnie to, co ci powiedziałam. Nie obiecuj kupcom bezpieczeństwa, dopóki sołtys nie rozstrzygnie tej sprawy."],
 accept:["Kruk czeka","Uważaj, kiedy zaczniesz z nim rozmawiać. Wróć z wiadomością, kto stoi za pobieraniem myta."],
 finish:["ukończono","Przyjmij trzy chleby i dwa bandaże. Nie zapominaj, że dla ludzi tutaj twój powrót z dobrą wieścią znaczy więcej niż kilka monet."],
 rod:["Wędka i ziarno","Proszę, oto wędka i trzy ziarna na przynętę. Gdy wrócisz z połowu, przygotuję rybę. Nie musisz zabierać ze sobą całego kosza."],
 fish:["Wera odkłada","Wspaniale, jedna sprawa mniej na dziś. Ode mnie dostaniesz dwie pieczone ryby, a część połowu przygotuję dla warty."],
 letter:["List od kowala","Zabierz list ostrożnie, żeby nie zgubił się po drodze. Pokaż go Radkowi i poproś o odcisk prawdziwej pieczęci."],
 seal:["Masz odcisk","Oto właściwy znak. Jaromir będzie mógł zestawić go z rozkazem. Niech nikt więcej nie powołuje się na naszą straż bez podstaw."],
 verify:["Masz dowód","Teraz mamy konkretny dowód. Weź też dwa bandaże. Zachowaj dowód i pokaż tym, którzy wciąż powołują się na sfałszowany rozkaz."],
 heal:["Rany opatrzone","Gotowe. Daj sobie chwilę i nie spiesz się z kolejną wyprawą. Jeżeli znów będziesz potrzebować pomocy, wiesz, gdzie mnie znaleźć."],
 peace:["Sęk rzuca","Dobrze. Skoro rozkaz jest fałszywy, a straż czeka, nie mam zamiaru dłużej się o to spierać."],
 };
 const row=success[id];
 return row&&result.includes(row[0])?row[1]:result==="Potrzebujesz surowej ryby."?"Jeszcze nie widzę u ciebie ryby, którą mogłabym przygotować. Wróć, gdy będziesz mieć surową rybę z łowiska. Bez niej nie mogę wydać obiecanych porcji.":result;
}
