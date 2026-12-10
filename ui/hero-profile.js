import {ATTRIBUTES,ATTRIBUTE_KEYS,START_BUDGET,START_MIN,START_MAX,SCENARIOS,scenarioHistory,LIFEPATH_VERSION,LIFEPATH_STAGES,lifepathModifiers,balancedAttributes,pointsUsed,normalizeProfile,derivedStats,effectiveAttributes} from "../systems/hero-profile.js?v=1.2.0";
import {baggageDescription} from "../systems/starting-baggage.js?v=1.0.0";
export function setupHeroProfile(){
 const $=id=>document.getElementById(id),rows=$("attributeRows"),scenario=$("heroScenario"),summary=$("heroDerived");const minimum=()=>Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,START_MIN]));let a=minimum(),choices={},current=0,mode='custom';const refs={};
 scenario.replaceChildren(...Object.entries(SCENARIOS).map(([id,name])=>new Option(name,id)));
 const bonuses=()=>lifepathModifiers(choices,{partial:true});
 const bonusText=m=>Object.entries(m).filter(([,v])=>v).map(([k,v])=>"+"+v+" "+k).join(" · ")||"Brak premii";
 function renderStage(index){
  current=index;const stage=LIFEPATH_STAGES[index];
  $("lifeStepTitle").textContent="Historia bohatera · "+(index+1)+"/6";
  $("lifeStageTitle").textContent=stage.title;$("lifeQuestion").textContent=stage.question;
  $("lifeOptions").replaceChildren(...stage.options.map(o=>{
   const label=document.createElement("label"),radio=document.createElement("input"),body=document.createElement("span"),title=document.createElement("strong"),description=document.createElement("span"),effect=document.createElement("span");
   label.className="life-option";radio.type="radio";radio.name="lifeDecision";radio.value=o.id;radio.checked=choices[stage.id]===o.id;radio.id="life-choice-"+o.id;title.textContent=o.label;description.textContent=o.description;description.className="life-description";effect.textContent=bonusText(o.modifiers);effect.className="life-effect";body.append(title,description,effect);label.append(radio,body);radio.onchange=()=>{choices[stage.id]=o.id;renderLifeTotals();render();};return label;
  }));renderLifeTotals();
 }
 function renderLifeTotals(){$("lifeTotal").textContent="Łączne premie: "+bonusText(bonuses());$("lifeNext").disabled=!choices[LIFEPATH_STAGES[current].id];}
 for(const key of ATTRIBUTE_KEYS){const row=document.createElement("div"),label=document.createElement("span"),minus=document.createElement("button"),plus=document.createElement("button"),value=document.createElement("output"),extra=document.createElement("span");row.className="attribute-row";label.textContent=ATTRIBUTES[key]+" ("+key+")";minus.type=plus.type="button";minus.textContent="−";plus.textContent="+";minus.setAttribute("aria-label","Zmniejsz "+ATTRIBUTES[key]);plus.setAttribute("aria-label","Zwiększ "+ATTRIBUTES[key]);minus.id="attr-"+key+"-minus";plus.id="attr-"+key+"-plus";value.id="attr-"+key;extra.id="attr-"+key+"-effective";extra.className="attribute-effective";minus.onclick=()=>adjust(key,-1);plus.onclick=()=>adjust(key,1);const numbers=document.createElement('div');numbers.className='attribute-numbers';numbers.append(value,extra);row.append(label,minus,numbers,plus);rows.append(row);refs[key]={minus,plus,value,extra};}
 function adjust(key,n){const next=a[key]+n;if(next<START_MIN||next>START_MAX||pointsUsed(a)+n>START_BUDGET)return;a[key]=next;render();}
 function render(){const left=START_BUDGET-pointsUsed(a),m=bonuses(),effective=effectiveAttributes(a,m);$("attributeHint").textContent=mode==="preset"?"Scenariusz ma równomiernie przydzielone 80 punktów bazowych. Możesz je przesuwać między atrybutami. Duża liczba to wynik końcowy (baza + historia).":"Zaczynasz od 6 punktów bazowych na atrybut. Rozdaj pozostałe 32 punkty. Duża liczba to wynik końcowy (baza + historia).";$("attributeBudget").textContent=String(left)+" / "+(START_BUDGET-START_MIN*ATTRIBUTE_KEYS.length)+" wolnych punktów";$("attributeBudget").dataset.remaining=String(left);
  for(const key of ATTRIBUTE_KEYS){const {minus,plus,value,extra}=refs[key];value.textContent=String(effective[key]);value.dataset.base=String(a[key]);extra.textContent=a[key]+" baza + "+m[key]+" historia";minus.disabled=a[key]<=START_MIN;plus.disabled=a[key]>=START_MAX||left===0;}
  $("lifeSummary").replaceChildren(...LIFEPATH_STAGES.map(stage=>{const row=document.createElement("li"),option=stage.options.find(o=>o.id===choices[stage.id]);row.textContent=stage.title+": "+(option?option.label+" ("+bonusText(option.modifiers)+")":"—");return row;}));
  const bag=baggageDescription({version:2,lifepathVersion:LIFEPATH_VERSION,scenario:mode==="preset"?scenario.value:"wanderer",creationMode:mode,attributes:balancedAttributes(),lifepath:choices});$("heroBaggage").textContent=bag||"Uzupełnij wszystkie etapy historii."; $("lifeSummaryTotal").textContent="Premie Lifepath: "+bonusText(m);$("profileModeLabel").textContent=mode==="preset"?"Scenariusz: "+SCENARIOS[scenario.value]:"Własna historia";
  const s=derivedStats(effective);const pct=n=>Math.round(n*1000)/10+"%";summary.replaceChildren(...[["Zdrowie maks.",s.hpMax],["Energia maks.",s.energyMax],["Udźwig",s.carryKg+" kg"],["Nauka",pct(s.learningMultiplier)],["Ruch",pct(s.movementMultiplier)],["Obrażenia wręcz",pct(s.meleeMultiplier)],["Mana","Nieustalony potencjał"]].map(([label,value])=>{const row=document.createElement("div"),l=document.createElement("span"),v=document.createElement("strong");l.textContent=label;v.textContent=value;row.append(l,v);return row;}));
 }
 function previewPreset(){
 const selection=scenarioHistory(scenario.value)||{};const m=lifepathModifiers(selection,{partial:true});
 $("presetDescription").textContent="Gotowa historia: "+SCENARIOS[scenario.value]+". Premie są automatyczne; dobytek odzyskasz w prologu. Bagaż: "+baggageDescription({version:2,lifepathVersion:LIFEPATH_VERSION,scenario:scenario.value,creationMode:"preset",attributes:balancedAttributes(),lifepath:selection})+".";
 $("presetHistory").replaceChildren(...LIFEPATH_STAGES.map(s=>{const li=document.createElement("li");li.textContent=s.title+": "+(s.options.find(o=>o.id===selection[s.id])?.label||"—");return li;}));$("presetBonuses").textContent="Premie: "+bonusText(m);
 }
 function selectCustom(){if(mode!=="custom"){choices={};a=minimum();}mode="custom";scenario.value="wanderer";renderStage(0);render();}
 function selectPreset(){const next=scenarioHistory(scenario.value);if(!next)return false;mode="preset";choices=next;a=balancedAttributes();render();return true;}
 scenario.onchange=previewPreset;
 function reset(){a=minimum();choices={};mode="custom";scenario.value="wanderer";previewPreset();renderStage(0);render();}
 $("attributesAuto").onclick=()=>{a=balancedAttributes();render();};
 function choice(){return normalizeProfile({version:2,lifepathVersion:LIFEPATH_VERSION,scenario:mode==="custom"?"wanderer":scenario.value,creationMode:mode,attributes:a,lifepath:choices});}
 reset();return {reset,choice,renderStage,render,selectCustom,selectPreset,previewPreset,mode:()=>mode,stageCount:LIFEPATH_STAGES.length,stageSelected:index=>Boolean(choices[LIFEPATH_STAGES[index].id])};
}
