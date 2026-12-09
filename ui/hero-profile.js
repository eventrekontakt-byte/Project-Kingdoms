import {ATTRIBUTES,ATTRIBUTE_KEYS,START_BUDGET,START_MIN,START_MAX,SCENARIOS,LIFE_FIELDS,balancedAttributes,pointsUsed,normalizeProfile,derivedStats,effectiveAttributes} from "../systems/hero-profile.js?v=1.0.0";
export function setupHeroProfile(){
 const $=id=>document.getElementById(id),rows=$("attributeRows"),scenario=$("heroScenario"),life=$("heroLifeFields"),summary=$("heroDerived");let a=balancedAttributes();const refs={},fields={};
 scenario.replaceChildren(...Object.entries(SCENARIOS).map(([id,name])=>new Option(name,id)));
 for(const [id,name] of Object.entries(LIFE_FIELDS)){const label=document.createElement("label"),input=document.createElement("input");input.id="life-"+id;input.maxLength=160;input.placeholder="Opcjonalnie";label.htmlFor=input.id;label.textContent=name;life.append(label,input);fields[id]=input;}
 for(const key of ATTRIBUTE_KEYS){const row=document.createElement("div"),label=document.createElement("span"),minus=document.createElement("button"),plus=document.createElement("button"),value=document.createElement("output");row.className="attribute-row";label.textContent=ATTRIBUTES[key]+" ("+key+")";minus.type=plus.type="button";minus.textContent="−";plus.textContent="+";minus.setAttribute("aria-label","Zmniejsz "+ATTRIBUTES[key]);plus.setAttribute("aria-label","Zwiększ "+ATTRIBUTES[key]);minus.id="attr-"+key+"-minus";plus.id="attr-"+key+"-plus";value.id="attr-"+key;minus.onclick=()=>adjust(key,-1);plus.onclick=()=>adjust(key,1);row.append(label,minus,value,plus);rows.append(row);refs[key]={minus,plus,value};}
 function adjust(key,n){const next=a[key]+n;if(next<START_MIN||next>START_MAX||pointsUsed(a)+n>START_BUDGET)return;a[key]=next;render();}
 function render(){const left=START_BUDGET-pointsUsed(a);$("attributeBudget").textContent=String(left)+" / "+START_BUDGET+" punktów do rozdania";$("attributeBudget").dataset.remaining=String(left);
  for(const key of ATTRIBUTE_KEYS){const {minus,plus,value}=refs[key];value.textContent=String(a[key]);minus.disabled=a[key]<=START_MIN;plus.disabled=a[key]>=START_MAX||left===0;}
  const s=derivedStats(effectiveAttributes(a));const pct=n=>Math.round(n*100)+"%";summary.replaceChildren(...[["Zdrowie maks.",s.hpMax],["Energia maks.",s.energyMax],["Udźwig",s.carryKg+" kg"],["Nauka",pct(s.learningMultiplier)],["Ruch",pct(s.movementMultiplier)],["Obrażenia wręcz",pct(s.meleeMultiplier)],["Mana","Nieustalony potencjał"]].map(([label,value])=>{const row=document.createElement("div"),l=document.createElement("span"),v=document.createElement("strong");l.textContent=label;v.textContent=value;row.append(l,v);return row;}));
 }
 function reset(){a=balancedAttributes();scenario.value="wanderer";life.closest("details").open=false;for(const el of Object.values(fields))el.value="";render();}
 $("attributesAuto").onclick=()=>{a=balancedAttributes();render();};
 function choice(){return normalizeProfile({version:1,scenario:scenario.value,attributes:a,lifepath:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]))});}
 reset();return {reset,choice};
}
