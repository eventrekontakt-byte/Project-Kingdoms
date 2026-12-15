// STORY-001B: witness and narrative first aid. No inventory gifts or physical escort yet.
const c=(id,label,next,remember=false,when)=>({id,label,next,...(remember?{remember:true}:{}),...(when?{when}:{})});
const n=(pages,choices,variants)=>({text:pages[0],pages,choices,...(variants?{variants}:{})});
const aided=[{type:"seen",key:"survivor_aid:aid"}],notAided=[{type:"seen",key:"survivor_aid:aid",value:false}];
const back=c("back","Mam jeszcze pytanie.","survivor_start"),leave=c("leave","Zakończ rozmowę",null);
export const survivorDialogue={start:"survivor_start",nodes:{
 survivor_start:n(["Zatrzymaj się... Nie mam broni. Jeśli przyszedłeś po resztę ładunku, niczego już nie mam. Noga odmawia mi posłuszeństwa."],[
  c("help","Spokojnie. Byłem w karawanie. Pokaż mi ranę.","survivor_aid",true,notAided),
  c("ask","Jestem z karawany. Co stało się z innymi?","survivor_account",true),
  c("condition","Jak się czujesz po opatrzeniu rany?","survivor_stable",false,aided),leave
 ],[{when:aided,text:"To wy. Dobrze, że wróciliście. Opatrunek na razie się trzyma, ale wciąż nie dam rady daleko iść."}]),
 survivor_aid:n(["Rozciąłem nogę, gdy próbowałem uciec między skałami. Mam przy sobie kawałek płótna, ale ręce mi drżą. Sam nie potrafię porządnie obwiązać rany."],[
  c("aid","Pomogę ci założyć opatrunek z twojego płótna.","survivor_stable",true,notAided),
  c("ask","Najpierw powiedz, co widziałeś.","survivor_account"),back]),
 survivor_stable:n(["Tak jest lepiej. Dziękuję. Przynajmniej krwawienie osłabło. Nie obiecuję, że przejdę przez przesmyk o własnych siłach.","Jeśli zamierzacie szukać reszty podróżnych, mogę powiedzieć wam, co widziałem. Tylko nie dajcie się zaskoczyć tak jak my."],[c("ask","Opowiedz, co wydarzyło się po napadzie.","survivor_account"),back,leave]),
 survivor_account:n(["Kiedy wozy stanęły, wszyscy zaczęli krzyczeć. Widziałem, jak kilku napastników zaganiało ocalałych w jedną stronę. Nie wiem, ilu ich zabrali.","Uciekłem w las. Zanim schowałem się między skałami, zauważyłem, że odeszli w stronę przeprawy przez potok. Jeden z Orków został dalej z tyłu. Nie wiem, gdzie jest ich obóz ani ilu ich tam czeka.","Jeżeli jeszcze żyją, potrzebują pomocy. Ja na razie zostanę w kryjówce. Proszę, nie zapomnijcie o mnie, kiedy będziecie wracać."],[
  c("acknowledge","Sprawdzimy drogę za potokiem. Wrócimy po ciebie.","survivor_wait",true),
  c("help","Zanim ruszymy, opatrzmy twoją ranę.","survivor_aid",true,notAided),back]),
 survivor_wait:n(["Uważajcie na siebie. Nie chcę, żeby przez ratowanie nas zginął ktoś jeszcze."],[back,leave])
}};
