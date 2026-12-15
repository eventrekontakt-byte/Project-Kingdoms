import {journalView,setTrackedQuest} from "../systems/journal.js?v=1.2.0";
import {QUEST_CATEGORIES} from "../systems/quests.js?v=1.1.0";
const categories=Object.fromEntries(QUEST_CATEGORIES.map((k,i)=>[k,["Główne","Poboczne","Regionalne","Organizacyjne","Zawodowe","Osobiste","Kontrakty","Dynamiczne","Ukryte","Powtarzalne"][i]]));
const statuses={discovered:"Odkryte",accepted:"Przyjęte",in_progress:"W toku",success:"Sukces",partial_success:"Częściowy sukces",failure:"Porażka",expired:"Wygasłe",rejected:"Odrzucone",cancelled:"Anulowane",suspended:"Wstrzymane",npc_resolved:"Rozwiązane przez NPC"};
const roles={required:"Obowiązkowy",optional:"Opcjonalny",alternative:"Alternatywny",hidden:"Ukryty"};
const date=c=>c?"Dzień "+c.day+", "+String(c.hour).padStart(2,"0")+":"+String(c.minute).padStart(2,"0"):"Data nieznana";
export function setupJournal({getState,catalog,canOpen,onOpen,onClose,onTrack}){
 const $=id=>document.getElementById(id),panel=$("journalPanel"),list=$("journalEntries");
 const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
 let tab="tasks";
 function render(){
  const view=journalView(getState(),catalog),query=$("journalSearch").value.trim().toLocaleLowerCase("pl"),category=$("journalCategory").value,filter=$("journalFilter").value;
  $("journalCategory").hidden=tab!=="tasks";$("journalFilter").hidden=tab!=="tasks"&&tab!=="knowledge";
  for(const b of panel.querySelectorAll("[data-journal-tab]"))b.setAttribute("aria-pressed",String(b.dataset.journalTab===tab));
  const match=(...v)=>v.join(" ").toLocaleLowerCase("pl").includes(query);
  const items=[];
  if(tab==="tasks")for(const q of view.tasks){
   if(category&&category!==q.category||filter==="active"&&!q.trackable||filter==="resolved"&&q.trackable||!match(q.title,q.source,...q.goals.map(g=>g.label)))continue;
   const card=make("article",undefined,"journal-entry");card.dataset.questId=q.id;card.dataset.status=q.status;
   card.append(make("h3",q.title),make("p",categories[q.category]+" · "+statuses[q.status]+" · Trudność "+q.difficulty+"/10","journal-meta"),make("p","Źródło: "+q.source+" · "+date(q.discoveredAt),"journal-meta"));
   const goals=make("ul");for(const g of q.goals){const row=make("li",(g.done?"✓ ":"○ ")+g.label+" ("+roles[g.role]+")");row.dataset.done=String(g.done);goals.append(row);}card.append(goals);if(q.continuationPending)card.append(make("p","Dalszy ciąg tego rozdziału jest w przygotowaniu.","journal-meta"));
   if(q.trackable){const b=make("button",view.tracked===q.id?"Przestań śledzić":"Śledź zadanie");b.type="button";b.dataset.track=q.id;b.setAttribute("aria-pressed",String(view.tracked===q.id));b.onclick=()=>{setTrackedQuest(getState(),catalog,view.tracked===q.id?null:q.id);onTrack();render();};card.append(b);}
   items.push(card);
  }
  if(tab==="knowledge")for(const k of view.knowledge){if(filter&&filter!==k.kind||!match(k.source,k.text,k.reliability))continue;const card=make("article",undefined,"journal-entry");card.dataset.knowledgeId=k.id;card.append(make("h3",k.source),make("p",k.text),make("p",date(k.at)+" · "+k.reliability,"journal-meta"));items.push(card);}
  if(tab==="contacts")for(const c of view.contacts){if(!match(c.name))continue;const card=make("article",undefined,"journal-entry");card.dataset.contactId=c.id;card.append(make("h3",c.name),make("p","Rozmowy: "+c.visits+" · Ostatni kontakt: "+(c.lastDay?"dzień "+c.lastDay:"data nieznana"),"journal-meta"));items.push(card);}
  if(tab==="events")for(const e of view.events){if(!match(e.text))continue;const card=make("article",undefined,"journal-entry");card.append(make("h3",e.text),make("p",date(e.at),"journal-meta"));items.push(card);}
  list.replaceChildren(...items);$("journalEmpty").hidden=items.length>0;
  $("journalEmpty").textContent=query||filter||category?"Brak pasujących wpisów.":"Brak odkrytych wpisów w tej zakładce.";
 }
 function switchTab(next){tab=next;$("journalSearch").value="";$("journalCategory").value="";$("journalFilter").replaceChildren(...(tab==="knowledge"?[["","Wszystkie źródła"],["observation","Obserwacje"],["dialogue","Rozmowy"]]:[["","Wszystkie stany"],["active","Aktywne"],["resolved","Zakończone"]]).map(([v,l])=>new Option(l,v)));render();}
 $("journalCategory").replaceChildren(new Option("Wszystkie kategorie",""),...Object.entries(categories).map(([v,l])=>new Option(l,v)));
 for(const b of panel.querySelectorAll("[data-journal-tab]"))b.onclick=()=>switchTab(b.dataset.journalTab);
 $("journalSearch").oninput=render;$("journalCategory").onchange=render;$("journalFilter").onchange=render;
 function close(){if(panel.open)panel.close();}
 function open(){if(panel.open||!canOpen())return;onOpen();switchTab("tasks");panel.showModal();panel.scrollTop=0;}
 $("openJournal").onclick=open;$("journalClose").onclick=close;panel.addEventListener("close",onClose);
 return {open,close,active:()=>panel.open,render};
}
