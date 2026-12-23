// Named citizens use the same physical bed/work/meal/social scheduler as Brzezina.
const room=id=>"city_001."+id+".f0";
const row=(id,name,role,home,bed,job,extra={})=>({id:"city_001."+id,name,role,home:room(home),bed,job:typeof job==="string"?{map:room(job)}:job,...extra});
export const CITY_NAME="Koronogród";
export const CITY_RESIDENTS=Object.freeze([
 row("gogos","Gogos","Krasnoludzki mistrz Formistów","b008",0,"b024",{station:"bookcase",offset:0,race:"dwarf",dialogueProfile:{welcome:"Na naukę nigdy nie jest za późno. Czego szukasz w Koronogrodzie?",work:"Zajmuję się przekazywaniem wiedzy i badaniem Esencji Dusz.",about:"Dawniej nauczałem w Zakonie. Teraz wolę ciszę miejskiej szkoły."}}),
 row("elwira","Elwira Venn","Aptekarka","b009",0,"b025",{station:"counter",offset:10,shop:{name:"Apteka Elwiry",stock:{"nature.herb_chamomile":15,salve:4}},dialogueProfile:{work:"Przygotowuję opatrunki i maści, gdyż trakt nie jest bezpieczny."}}),
 row("dobromir","Dobromir Wąs","Piekarz","b014",0,"b022",{station:"stove",shop:{name:"Piekarnia Dobromira",stock:{flour:8,bread:20},recipe:{id:"bread",max:30,runs:5}}}),
 row("hagan","Hagan Młynarz","Młynarz","b036",0,"b038",{station:"millstone",errand:{x:83,y:89},shop:{name:"Młyn Hagana",stock:{grain:20,flour:15},recipe:{id:"flour",max:25,runs:4},delivery:["city_001.dobromir","flour",4,1]}}),
 row("meria","Meria","Karczmarka","b017",0,"b019",{station:"counter",shop:{name:"Karczma Pod Koroną",stock:{bread:16,cheese:8}}}),
 row("oskar","Oskar z Bramy","Strażnik","b008",1,{map:"city_001",x:12,y:75},{offset:4,dialogueProfile:{welcome:"Witaj w Koronogrodzie. Pamiętaj, że w obrębie murów obowiązuje pokój."}}),
 row("iwo","Iwo Srebrnopióry","Urzędnik miejski","b045",0,"b027",{station:"desk",offset:20}),
 row("neris","Neris","Kupiec","b045",1,"b030",{station:"counter",shop:{name:"Kram Neris",stock:{rope:5,wood:12,grain:12,flour:8,charcoal:8,"nature.herb_chamomile":10}}}),
 row("radosz","Radosz Żelaznoręki","Kowal","b018",0,"b049",{station:"anvil",shop:{name:"Kuźnia Radosza",stock:{"iron-bar":8,charcoal:10,axe:2}}}),
 row("linna","Linna","Uczennica szkoły","b009",1,"b024",{station:"desk",offset:28})
]);
export const CITY_HOME_IDS=new Set(CITY_RESIDENTS.map(r=>r.home.split(".f")[0]));
export const GOGOS_ACTOR="city_001.gogos";
export const isNamedCityResident=id=>CITY_RESIDENTS.some(r=>r.id===id);
