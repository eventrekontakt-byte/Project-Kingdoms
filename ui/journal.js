import {isPartyMission,abandonPartyMission} from "../systems/party-missions.js?v=1.0.0";
import {journalView,setTrackedQuest} from "../systems/journal.js?v=1.2.0";
import {QUEST_CATEGORIES,changeQuestStatus} from "../systems/quests.js?v=1.1.0";
import {currentGoal} from "../systems/quest-feedback.js?v=1.1.0";
const categories=Object.fromEntries(QUEST_CATEGORIES.map((k,i)=>[k,["Główne","Poboczne","Regionalne","Organizacyjne","Zawodowe","Osobiste","Kontrakty","Dynamiczne","Ukryte","Powtarzalne"][i]]));
const statuses={discovered:"Odkryte",accepted:"Przyjęte",in_progress:"W toku",success:"Sukces",partial_success:"Częściowy sukces",failure:"Porażka",expired:"Wygasłe",rejected:"Odrzucone",cancelled:"Anulowane",suspended:"Wstrzymane",npc_resolved:"Rozwiązane przez NPC"};
const roles={required:"Obowiązkowy",optional:"Opcjonalny",alternative:"Alternatywny",hidden:"Ukryty"};
const places={prologue_001:"Skalisty Przesmyk",brzezina_001:"Brzezina",old_mill_001:"Stary młyn",city_001:"Koronogród"};
const date=c=>c?"Dzień "+c.day+", "+String(c.hour).padStart(2,"0")+":"+String(c.minute).padStart(2,"0"):"Data nieznana";
const remaining=n=>Math.floor(n/1440)+" d "+Math.floor(n%1440/60)+" h "+n%60+" min";
const filterNames={active:"Bieżące",completed:"Ukończone",failed:"Nieudane",all:"Wszystkie"};
export function setupJournal({getState,catalog,canOpen,onOpen,onClose,onTrack,onAbandon}){
 const $=id=>document.getElementById(id),panel=$("journalPanel"),list=$("journalEntries"),detail=$("journalDetail");
 const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
 const getCatalog=()=>typeof catalog==="function"?catalog():catalog;
 let tab="tasks",filter="active",selected=null;
 const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=fn;return b;};
 function showDetail(q,view){
  detail.replaceChildren();if(!q){detail.append(make("p","Wybierz zadanie z listy.","journal-placeholder"));return;}
  const heading=make("div",undefined,"quest-detail-heading");heading.append(make("span",categories[q.category],"quest-detail-category"),make("h3",q.title),make("p",statuses[q.status]+(places[q.location]?" · "+places[q.location]:""),"journal-meta"));detail.append(heading);
  const meta=make("dl",undefined,"quest-meta");for(const [k,v] of [["Zleceniodawca / źródło",q.source||"Nieznane"],["Odkryto",date(q.discoveredAt)],...(q.resolvedAt?[["Zakończono",date(q.resolvedAt)]]:[])])meta.append(make("dt",k),make("dd",v));detail.append(meta);
  if(q.deadlineAt){const block=make("div",undefined,"quest-next quest-deadline");block.dataset.urgent=String(q.remaining!==null&&q.remaining<=360);block.append(make("span","Termin: "+date(q.deadlineAt)));if(q.remaining!==null)block.append(make("p","Pozostało: "+remaining(q.remaining)+" · niedotrzymanie: reputacja "+q.deadlinePenalty));detail.append(block);}
  if(q.failureReason){const block=make("div",undefined,"quest-next quest-deadline");block.dataset.urgent="true";block.append(make("span",q.failureReason==="deadline"?"Nie dotrzymano terminu":q.failureReason==="supply_withdrawn"?"Potrzeba zniknęła":q.failureReason==="companion_departed"?"Towarzysz opuścił drużynę":"Porzucono zobowiązanie"),make("p",isPartyMission(q.id)?(q.failureReason==="companion_departed"?"Prośba wygasła bez dodatkowej kary.":"Porzucono zobowiązanie wobec towarzysza."):"Zmiana reputacji: "+q.reputationDelta));detail.append(block);}
  if(!q.failureReason&&q.reputationDelta>0)detail.append(make("p","Reputacja: +"+q.reputationDelta,"journal-meta"));
  if(q.resolvedByName)detail.append(make("p","Dostawę zrealizował: "+q.resolvedByName+". Nie przyznano graczowi nagrody.","journal-meta"));
  if(q.summary)detail.append(make("p",q.summary,"quest-summary"));
  const next=q.statusGroup==="active"&&q.status!=="suspended"?currentGoal(q):null;
  if(next){const focus=make("div",undefined,"quest-next");focus.append(make("span","Aktualny cel"),make("p",next.label));detail.append(focus);}
  const title=make("div",undefined,"quest-goals-head");title.append(make("h4","Cele zadania"),make("span",q.progress.done+" / "+q.progress.total,"journal-meta"));detail.append(title);
  if(q.progress.total){const bar=make("progress");bar.max=q.progress.total;bar.value=q.progress.done;bar.setAttribute("aria-label","Postęp ujawnionych celów");detail.append(bar);}
  const goals=make("ul",undefined,"quest-goals");const solved=new Set(q.goals.filter(g=>g.group&&g.done).map(g=>g.group));
  for(const g of q.goals){const row=make("li");row.dataset.done=String(g.done);if(next?.id===g.id)row.dataset.current="true";const skipped=g.role==="alternative"&&!g.done&&solved.has(g.group);const icon=make("span",g.done?"✓":skipped?"–":next?.id===g.id?"◆":"○","goal-symbol");icon.setAttribute("aria-hidden","true");const value=make("div");value.append(make("span",g.label),make("small",g.done?"Ukończono · "+date(g.at):skipped?"Wybrano inną drogę":roles[g.role]));row.append(icon,value);goals.append(row);}detail.append(goals);
  if(q.outcomes?.length){detail.append(make("h4","Wybrane rozwiązania"));for(const row of q.outcomes){const item=make("div",undefined,"quest-next");item.append(make("span",row.label),make("p",row.detail));detail.append(item);}}
  if(q.attempts?.length){const history=make("details");history.append(make("summary","Próby dialogowe ("+q.attempts.length+")"));for(const row of q.attempts)history.append(make("p",row.label+" · "+row.detail,"journal-meta"));detail.append(history);}
  if(q.continuationPending)detail.append(make("p","Dalszy ciąg tego rozdziału jest w przygotowaniu.","journal-meta"));
  if(q.trackable){const track=button(view.tracked===q.id?"Przestań śledzić":"Śledź zadanie",()=>{setTrackedQuest(getState(),getCatalog(),view.tracked===q.id?null:q.id);onTrack?.();render();detail.querySelector("[data-track]")?.focus({preventScroll:true});});track.dataset.track=q.id;track.setAttribute("aria-pressed",String(view.tracked===q.id));track.className="quest-track";detail.append(track);}
  if(q.abandonable){const abandon=button("Porzuć zadanie",()=>{const confirmation=make("div",undefined,"quest-next");confirmation.append(make("p",isPartyMission(q.id)?"Nie będzie można ponownie przyjąć tej prośby. Lojalność −5, morale −6.":"Nie będzie można ponownie przyjąć tego zlecenia. Reputacja "+q.abandonPenalty+"."),button("Potwierdź porzucenie",()=>{const def=getCatalog().find(d=>d.id===q.id);if(isPartyMission(q.id)?abandonPartyMission(getState(),q.id):changeQuestStatus(getState(),def,"cancel")){onAbandon?.();filter="failed";}render();}),button("Wróć",render));abandon.replaceWith(confirmation);});abandon.className="quest-track";detail.append(abandon);}
 }
 function render(){
  const view=journalView(getState(),getCatalog()),query=$("journalSearch").value.trim().toLocaleLowerCase("pl"),category=$("journalCategory").value,knowledgeFilter=$("journalFilter").value,tasks=tab==="tasks";
  panel.dataset.journalMode=tab;$("journalCategory").hidden=!tasks;$("journalFilter").hidden=tab!=="knowledge";$("journalStates").hidden=!tasks;detail.hidden=!tasks;
  $("journalListTitle").textContent=tasks?"Lista zadań":({events:"Historia",contacts:"Kontakty",knowledge:"Wiedza"}[tab]);
  for(const b of panel.querySelectorAll("[data-journal-tab]"))b.setAttribute("aria-pressed",String(b.dataset.journalTab===tab));
  const match=(...v)=>v.join(" ").toLocaleLowerCase("pl").includes(query);
  const items=[];
  if(tasks){
   for(const b of panel.querySelectorAll("[data-quest-filter]")){const f=b.dataset.questFilter;b.setAttribute("aria-pressed",String(f===filter));b.textContent=filterNames[f]+" ("+view.tasks.filter(q=>f==="all"||q.statusGroup===f).length+")";}
   const visible=view.tasks.filter(q=>(!category||category===q.category)&&(filter==="all"||q.statusGroup===filter)&&match(q.title,q.source,...q.goals.map(g=>g.label))).sort((a,b)=>Number(b.id===view.tracked)-Number(a.id===view.tracked)||Number(b.category==="main")-Number(a.category==="main")||(b.priority||0)-(a.priority||0)||a.title.localeCompare(b.title,"pl"));
   if(!visible.some(q=>q.id===selected))selected=visible.find(q=>q.id===view.tracked)?.id||visible[0]?.id||null;
   for(const q of visible){const b=button("",()=>{selected=q.id;render();[...list.children].find(e=>e.dataset.questId===q.id)?.focus({preventScroll:true});});b.className="quest-list-row";b.dataset.questId=q.id;b.dataset.status=q.status;b.setAttribute("aria-pressed",String(q.id===selected));const flag=make("span",q.id===view.tracked?"◆":q.statusGroup==="completed"?"✓":q.statusGroup==="failed"?"×":"◇","quest-list-symbol");flag.setAttribute("aria-hidden","true");const labels=make("span",undefined,"quest-list-label");labels.append(make("strong",q.title),make("small",categories[q.category]+" · "+statuses[q.status]+(q.id===view.tracked?" · Śledzone":"")));b.append(flag,labels);items.push(b);}
   showDetail(visible.find(q=>q.id===selected),view);
  }
  if(tab==="knowledge")for(const k of view.knowledge){if(knowledgeFilter&&knowledgeFilter!==k.kind||!match(k.source,k.text,k.reliability))continue;const card=make("article",undefined,"journal-entry");card.dataset.knowledgeId=k.id;card.append(make("h3",k.source),make("p",k.text),make("p",date(k.at)+" · "+k.reliability,"journal-meta"));items.push(card);}
  if(tab==="contacts")for(const c of view.contacts){if(!match(c.name))continue;const card=make("article",undefined,"journal-entry");card.dataset.contactId=c.id;card.append(make("h3",c.name),make("p","Rozmowy: "+c.visits+" · Ostatni kontakt: "+(c.lastDay?"dzień "+c.lastDay:"data nieznana"),"journal-meta"));items.push(card);}
  if(tab==="events")for(const e of view.events){if(!match(e.text))continue;const card=make("article",undefined,"journal-entry");card.append(make("h3",e.text),make("p",date(e.at),"journal-meta"));items.push(card);}
  const scroll=list.scrollTop;list.replaceChildren(...items);list.scrollTop=scroll;$("journalEmpty").hidden=items.length>0;
  $("journalEmpty").textContent=query||category?"Brak pasujących wpisów.":"Brak wpisów w tej kategorii.";
 }
 function switchTab(next){tab=next;$("journalSearch").value="";$("journalCategory").value="";$("journalFilter").value="";render();}
 $("journalCategory").replaceChildren(new Option("Wszystkie kategorie",""),...Object.entries(categories).map(([v,l])=>new Option(l,v)));
 $("journalFilter").replaceChildren(new Option("Wszystkie źródła",""),new Option("Obserwacje","observation"),new Option("Rozmowy","dialogue"));
 for(const b of panel.querySelectorAll("[data-journal-tab]"))b.onclick=()=>switchTab(b.dataset.journalTab);
 for(const b of panel.querySelectorAll("[data-quest-filter]"))b.onclick=()=>{filter=b.dataset.questFilter;render();};
 $("journalSearch").oninput=render;$("journalCategory").onchange=render;$("journalFilter").onchange=render;
 function close(){if(panel.open)panel.close();}
 function open(){if(panel.open||!canOpen())return;onOpen();filter="active";selected=journalView(getState(),getCatalog()).tracked;switchTab("tasks");panel.showModal();panel.scrollTop=0;}
 $("openJournal").onclick=open;$("journalClose").onclick=close;panel.addEventListener("close",onClose);
 return {open,close,active:()=>panel.open,render};
}
