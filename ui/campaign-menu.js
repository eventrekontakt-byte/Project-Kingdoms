import {setupHeroProfile} from "./hero-profile.js?v=1.3.0";
import {setupHeroCreator} from "./hero-creator.js?v=1.3.1";
export function setupCampaignMenu({registry,onCreate,onLoad,onDev,onLab,onBrzezina,onAges,onAgesSame,onAgesResume,onPreview,onResetPreview,onResume,onSettings,onPrepare=()=>{},onNarrative=()=>{},onIntro=()=>{},onEnter=()=>{},onAbort=()=>{}}){
 const $=id=>document.getElementById(id);let visible=true,ready=false,hasSession=false,busy=false,heroReady=false;
 const hero=setupHeroCreator(new URL('../',import.meta.url));hero.ready.then(ok=>{heroReady=ok;refresh();});
 const profile=setupHeroProfile();
 let currentPane=null,currentStep=1;const finalStep=profile.stageCount+3;
 function step(n){currentStep=n;$("heroStepAppearance").hidden=n!==1;$("heroStepMode").hidden=n!==2;$("heroStepLife").hidden=n<=2||n>=finalStep;$("heroStepProfile").hidden=n!==finalStep;
  if(n>2&&n<finalStep)profile.renderStage(n-3);else if(n===finalStep)profile.render();
  const stage=n===1?1:n===2?2:n===finalStep?4:3;for(const el of document.querySelectorAll("[data-creator-stage]")){const k=Number(el.dataset.creatorStage);el.dataset.state=k===stage?"active":k<stage?"complete":"next";if(k===stage)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");} $("heroDirection").disabled=n!==1;$("heroReset").disabled=n!==1;hero.syncTiles();document.querySelector(".creator-content").scrollTop=0;$("mainMenu").scrollTop=0;
 }
 function resetCreator(){step(1);profile.reset();$("presetPanel").hidden=true;if(heroReady)hero.reset();}
 const say=s=>{$("mainStatus").textContent=s;$("creatorStatus").textContent=s;};
 function pane(name){currentPane=name||null;for(const id of ["New","Load","Settings","Dev"])$("mainPane"+id).hidden=id!==name;for(const [id,p] of [["mainLoad","Load"],["mainSettings","Settings"],["mainDevMenu","Dev"]])$(id).setAttribute("aria-expanded",String(name===p));$("mainMenu").dataset.creator=String(name==="New");$("mainMenu").setAttribute("aria-label",name==="New"?"Kreator bohatera":"Menu główne");$("mainMenu").scrollTop=0;}
 function refresh(){let slots=[],last=null;try{slots=registry.list();last=registry.last();}catch(e){say(e.message);}
  $("heroNext").disabled=$("mainCreate").disabled=!ready||busy||!heroReady;$("mainContinue").disabled=!ready||busy||!slots.some(s=>s.id===last);$("mainNew").disabled=!ready||busy;$("mainLoad").disabled=!ready||busy||!slots.length;$("mainSettings").disabled=!ready||busy;$("mainIntro").disabled=!ready||busy;$("mainDevMenu").disabled=$("mainDev").disabled=!ready||busy;$("mainPrologue").disabled=$("mainPrologueReset").disabled=$("mainLab").disabled=$("mainBrzezina").disabled=$("mainAges").disabled=$("mainAgesSame").disabled=$("mainAgesResume").disabled=!ready||busy;$("mainResume").hidden=!hasSession;$("mainResume").disabled=busy;
  $("mainContinue").textContent=slots.find(s=>s.id===last)?"Kontynuuj · "+slots.find(s=>s.id===last).name:"Kontynuuj kampanię";
  $("campaignList").replaceChildren(...slots.map(s=>{const row=document.createElement("div");row.className="main-slot";const info=document.createElement("div"),title=document.createElement("strong"),sub=document.createElement("small"),b=document.createElement("button");title.textContent=s.name;sub.textContent="Dzień "+s.clock.day+" · "+(s.player.hero?.name?s.player.hero.name+" · ":"")+s.player.map+" · "+s.updatedAt.slice(0,10)+" · standardowy";info.append(title,sub);b.textContent="Wczytaj";b.type="button";b.dataset.campaignId=s.id;b.onclick=()=>run(()=>onLoad(s.id));row.append(info,b);return row;}));
 }
 const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 async function run(fn,kind="load"){if(!ready||busy)return;busy=true;refresh();const overlay=$("campaignLoading"),loading=kind!=="resume";try{
  if(loading){$("campaignLoadingTitle").textContent=kind==="new"?"Rozpoczynasz podróż":kind==="dev"?"Środowisko testowe":kind==="preview"?"Skalisty Przesmyk · DEV":kind==="brzezina"?"Brzezina · DEV":kind==="ages"?"Test AGES 1 · generowanie":"Powrót do świata";$("campaignLoadingDetail").textContent="Przygotowywanie kampanii i bohatera…";overlay.hidden=false;await paint();}
  await fn();if(loading){await onNarrative();await onPrepare();}hasSession=true;close();if(loading)overlay.hidden=true;await onEnter();
 }catch(e){onAbort();say(e.message||"Nie udało się uruchomić kampanii.");if(!visible)show();}finally{overlay.hidden=true;busy=false;refresh();}}
 function show(which,discardSession=false){if(discardSession)hasSession=false;visible=true;document.body.dataset.mainMenu="true";$("mainMenu").hidden=false;pane(which);if(which==="New")resetCreator();refresh();$("mainResume").focus();}
 function close(){visible=false;document.body.dataset.mainMenu="false";$("mainMenu").hidden=true;}
 $("mainContinue").onclick=()=>run(()=>onLoad(registry.last()));
 $("mainNew").onclick=()=>{pane("New");resetCreator();$("campaignName").focus();};
 $("creatorCancel").onclick=()=>{pane();say("Anulowano tworzenie kampanii.");$("mainNew").focus();};
 $("mainLoad").onclick=()=>{pane(currentPane==="Load"?null:"Load");refresh();};
 $("mainSettings").onclick=()=>pane(currentPane==="Settings"?null:"Settings");
 $("mainDevMenu").onclick=()=>pane(currentPane==="Dev"?null:"Dev");
 for(const b of document.querySelectorAll("[data-main-pane-close]"))b.onclick=()=>{const id={Load:"mainLoad",Settings:"mainSettings",Dev:"mainDevMenu"}[currentPane];pane();if(id)$(id).focus();};
 $("mainIntro").onclick=async()=>{if(!ready||busy)return;busy=true;refresh();try{await onIntro();}catch(e){say(e.message);}finally{busy=false;refresh();$("mainIntro").focus();}};
 $("mainDev").onclick=()=>run(onDev,"dev");
 $("mainLab").onclick=()=>run(onLab,"dev");
 $("mainBrzezina").onclick=()=>run(onBrzezina,"brzezina");
 $("mainAges").onclick=()=>run(onAges,"ages");$("mainAgesSame").onclick=()=>run(onAgesSame,"ages");$("mainAgesResume").onclick=()=>run(onAgesResume,"ages");
 $("mainPrologue").onclick=()=>run(onPreview,"preview");
 $("mainPrologueReset").onclick=()=>{if(confirm("Usunąć cały zapis DEV i rozpocząć Skalisty Przesmyk od początku? Kampanie pozostaną bez zmian."))run(onResetPreview,"preview");};
 $("mainResume").onclick=()=>run(onResume,"resume");
 $("heroNext").onclick=()=>{if(!heroReady||!hero.choice()||!$("campaignName").value.trim()){say("Podaj nazwę kampanii, imię i wygląd bohatera.");return;}step(2);say("Wybierz własną historię lub gotowy scenariusz.");};
 $("modeBack").onclick=()=>step(1);
 $("chooseCustom").onclick=()=>{profile.selectCustom();$("presetPanel").hidden=true;step(3);say("Wybierz przeszłość bohatera.");};
 $("choosePreset").onclick=()=>{$("presetPanel").hidden=false;profile.previewPreset();};
 $("presetNext").onclick=()=>{if(profile.selectPreset()){step(finalStep);say("Sprawdź gotowy profil bohatera.");}};
 $("lifeBack").onclick=()=>step(currentStep-1);
 $("lifeNext").onclick=()=>{if(currentStep>2&&currentStep<finalStep&&profile.stageSelected(currentStep-3))step(currentStep+1);};
 $("heroBack").onclick=()=>step(profile.mode()==="preset"?2:finalStep-1);
 $("mainCreate").onclick=()=>{const h=hero.choice(),p=profile.choice();if(currentStep!==finalStep||!heroReady||!h||!p){say("Rozdaj dokładnie 80 punktów i ukończ historię bohatera.");return;}run(()=>onCreate($("campaignName").value,h,p),"new");};
 $("mainControlMode").onchange=()=>onSettings($("mainControlMode").value);
 function initialize(){ready=true;try{registry.migrate();say("");}catch(e){say(e.message);}refresh();}
 return {initialize,show,close,loadSession:fn=>run(fn),preview:()=>run(onPreview,"preview"),brzezina:()=>run(onBrzezina,"brzezina"),ages:same=>run(same?onAgesSame:onAges,"ages"),resetPreview:()=>run(onResetPreview,"preview"),active:()=>visible,hasSession:()=>hasSession,say,refresh};
}
