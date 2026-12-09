import {setupHeroProfile} from "./hero-profile.js?v=1.1.0";
import {setupHeroCreator} from "./hero-creator.js?v=1.0.0";
export function setupCampaignMenu({registry,onCreate,onLoad,onDev,onResume,onSettings}){
 const $=id=>document.getElementById(id);let visible=true,ready=false,hasSession=false,busy=false,heroReady=false;
 const hero=setupHeroCreator(new URL('../',import.meta.url));hero.ready.then(ok=>{heroReady=ok;refresh();});
 const profile=setupHeroProfile();
 let currentStep=1;const finalStep=profile.stageCount+2;
 function step(n){currentStep=n;$("heroStepAppearance").hidden=n!==1;$("heroStepLife").hidden=n<=1||n>=finalStep;$("heroStepProfile").hidden=n!==finalStep;
  if(n>1&&n<finalStep){profile.renderStage(n-2);$("lifeStepTitle").scrollIntoView({block:"start"});}else if(n===finalStep){profile.render();$("attributeBudget").scrollIntoView({block:"nearest"});}
 }
 function resetCreator(){step(1);profile.reset();if(heroReady)hero.reset();}
 const say=s=>$("mainStatus").textContent=s;
 function pane(name){for(const id of ["New","Load","Settings"])$("mainPane"+id).hidden=id!==name;}
 function refresh(){let slots=[],last=null;try{slots=registry.list();last=registry.last();}catch(e){say(e.message);}
  $("heroNext").disabled=$("mainCreate").disabled=!ready||busy||!heroReady;$("mainContinue").disabled=!ready||busy||!slots.some(s=>s.id===last);$("mainNew").disabled=!ready||busy;$("mainLoad").disabled=!ready||busy||!slots.length;$("mainSettings").disabled=!ready||busy;$("mainDev").disabled=!ready||busy;$("mainResume").hidden=!hasSession;$("mainResume").disabled=busy;
  $("mainContinue").textContent=slots.find(s=>s.id===last)?"Kontynuuj · "+slots.find(s=>s.id===last).name:"Kontynuuj kampanię";
  $("campaignList").replaceChildren(...slots.map(s=>{const row=document.createElement("div");row.className="main-slot";const info=document.createElement("div"),title=document.createElement("strong"),sub=document.createElement("small"),b=document.createElement("button");title.textContent=s.name;sub.textContent="Dzień "+s.clock.day+" · "+(s.player.hero?.name?s.player.hero.name+" · ":"")+s.player.map+" · "+s.updatedAt.slice(0,10)+" · standardowy";info.append(title,sub);b.textContent="Wczytaj";b.type="button";b.dataset.campaignId=s.id;b.onclick=()=>run(()=>onLoad(s.id));row.append(info,b);return row;}));
 }
 async function run(fn){if(!ready||busy)return;busy=true;refresh();try{await fn();hasSession=true;close();}catch(e){say(e.message||"Nie udało się uruchomić kampanii.");}finally{busy=false;refresh();}}
 function show(which){visible=true;document.body.dataset.mainMenu="true";$("mainMenu").hidden=false;pane(which);if(which==="New")resetCreator();refresh();$("mainResume").focus();}
 function close(){visible=false;document.body.dataset.mainMenu="false";$("mainMenu").hidden=true;}
 $("mainContinue").onclick=()=>run(()=>onLoad(registry.last()));
 $("mainNew").onclick=()=>{pane("New");resetCreator();$("campaignName").focus();};
 $("mainLoad").onclick=()=>{pane("Load");refresh();};
 $("mainSettings").onclick=()=>pane("Settings");
 $("mainDev").onclick=()=>run(onDev);
 $("mainResume").onclick=()=>run(onResume);
 $("heroNext").onclick=()=>{if(!heroReady||!hero.choice()||!$("campaignName").value.trim()){say("Podaj nazwę kampanii, imię i wygląd bohatera.");return;}step(2);say("Wybierz przeszłość bohatera. Możesz cofnąć każdą decyzję.");};
 $("lifeBack").onclick=()=>step(currentStep-1);
 $("lifeNext").onclick=()=>{if(currentStep>1&&currentStep<finalStep&&profile.stageSelected(currentStep-2))step(currentStep+1);};
 $("heroBack").onclick=()=>step(finalStep-1);
 $("mainCreate").onclick=()=>{const h=hero.choice(),p=profile.choice();if(currentStep!==finalStep||!heroReady||!h||!p){say("Rozdaj dokładnie 80 punktów i ukończ historię bohatera.");return;}run(()=>onCreate($("campaignName").value,h,p));};
 $("mainControlMode").onchange=()=>onSettings($("mainControlMode").value);
 function initialize(){ready=true;try{registry.migrate();say("Zapisy lokalne · DEV pozostaje domyślny.");}catch(e){say(e.message);}refresh();}
 return {initialize,show,close,active:()=>visible,hasSession:()=>hasSession,say,refresh};
}
