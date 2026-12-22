const button=document.getElementById("offlinePrepare"),status=document.getElementById("offlineStatus");
let busy=false;
function say(text){status.textContent=text;}
function message(type,receive){
 const worker=navigator.serviceWorker.controller;if(!worker){say("Uruchom grę online, aby zainstalować pamięć offline.");return;}
 const channel=new MessageChannel();channel.port1.onmessage=e=>{receive(e.data);if(e.data.type!=="progress")channel.port1.close();};
 worker.postMessage({type},[channel.port2]);
}
function refresh(){
 if(busy)return;button.disabled=!navigator.serviceWorker?.controller||!navigator.onLine;
 if(!navigator.serviceWorker?.controller){say("Instalowanie podstawowej gry offline…");return;}
 message("PACK_STATUS",d=>{if(busy)return;say(d.ready?"Pełny pakiet grafik gotowy offline ("+d.done+"/"+d.total+").":d.shellReady?"Podstawowy silnik gotowy offline. Grafiki: "+d.done+"/"+d.total+".":"Pakiet offline jeszcze niekompletny. Pobierz pełny pakiet przed podróżą.");status.dataset.ready=String(d.ready);});
}
if(!("serviceWorker" in navigator)){say("Ta przeglądarka nie obsługuje trybu offline.");}
else{
 navigator.serviceWorker.ready.then(refresh).catch(()=>say("Nie udało się przygotować pamięci offline."));
 navigator.serviceWorker.addEventListener("controllerchange",refresh);window.addEventListener("online",refresh);window.addEventListener("offline",refresh);
 button.onclick=()=>{if(busy||!navigator.serviceWorker.controller)return;busy=true;button.disabled=true;status.dataset.ready="false";say("Pobieranie grafik…");message("PREPARE_PACK",d=>{
  if(d.type==="progress"){say(d.phase==="shell"?"Przygotowywanie aktualnego silnika i map offline…":"Pobieranie: "+d.done+"/"+d.total+(d.failed?" · błędy: "+d.failed:""));return;}
  busy=false;button.disabled=!navigator.onLine;
  if(d.type==="complete"){status.dataset.ready=String(d.ready);say(d.ready?"Pełny pakiet grafik gotowy offline ("+d.done+"/"+d.total+").":"Niepełny pakiet: "+d.done+"/"+d.total+". Ponów pobranie.");}
  else say("Błąd pobierania: "+d.message);
 });};
}

