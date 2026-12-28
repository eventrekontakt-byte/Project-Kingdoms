import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile} from "node:fs/promises";
async function finishStartup(page){
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});
 await page.waitForFunction(()=>window.__menuMusicTestAudio?.currentTime>.15&&!window.__menuMusicTestAudio.paused,{},{timeout:30000});
 const before=await page.evaluate(()=>window.__menuMusicTestAudio.currentTime);
 await page.locator("#narrativeSkip").click();
 await page.waitForFunction(t=>window.__menuMusicTestAudio.currentTime>=t&&!window.__menuMusicTestAudio.paused,before,{timeout:30000});
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
}
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"allow"}),page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));const failed=[];page.on("requestfailed",r=>failed.push({url:r.url(),error:r.failure()?.errorText}));let navigations=0;page.on("framenavigated",f=>{if(f===page.mainFrame())navigations++;});
 await page.addInitScript(()=>{
  localStorage.setItem("kingdoms-great-chronicles-v1","1");localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]}));
  const NativeAudio=window.Audio;
  window.Audio=new Proxy(NativeAudio,{construct(target,args){const audio=new target(...args);(window.__musicAudios??=[]).push(audio);window.__menuMusicTestAudio??=audio;return audio;}});
 });
 async function verifyContextMusic(key){
  await page.waitForFunction(k=>document.body.dataset.musicTrack===k&&window.__musicAudios.some(a=>a!==window.__menuMusicTestAudio&&!a.paused&&a.currentTime>.1&&a.volume>.1),key,{timeout:40000});
 }
 async function verifyMusic(){
  // Startup touch already initiated the same audio element.
  await page.waitForFunction(()=>window.__menuMusicTestAudio?.src,{},{timeout:30000});
  await page.waitForFunction(()=>{const a=window.__menuMusicTestAudio;return a?.currentTime>0||document.querySelector("#mainMusicToggle").textContent==="Odtwórz muzykę";},{},{timeout:30000});
  if(await page.locator("#mainMusicToggle").textContent()==="Odtwórz muzykę"){await page.locator("#mainSettings").click();await page.locator("#mainMusicToggle").click();await page.locator("#mainSettings").click();}
  await page.waitForFunction(()=>{const a=window.__menuMusicTestAudio;return a?.currentTime>.15&&!a.paused;},{},{timeout:30000});
  const audio=await page.evaluate(()=>({loop:window.__menuMusicTestAudio.loop,volume:window.__menuMusicTestAudio.volume,duration:window.__menuMusicTestAudio.duration}));
  assert.equal(audio.loop,true);assert.ok(Math.abs(audio.volume-.45*.8)<.001);assert.ok(audio.duration>129&&audio.duration<132);
  assert.equal(await page.evaluate(async()=>{const c=await caches.open("project-kingdoms-audio-v3");return (await c.keys()).some(r=>r.url.endsWith("/assets/audio/Kingdoms_Main_Theme_v3_Strings_of_the_Crown.mp3"));}),true);
 }
await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await finishStartup(page);
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector("#location").textContent.includes("organiczny")&&!document.querySelector("#offlinePrepare").disabled,{},{timeout:120000});
 await page.waitForTimeout(300);assert.equal(navigations,1,"first service worker claim must not reload the page");await verifyMusic();if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);await page.waitForFunction(()=>window.__menuMusicTestAudio?.paused===true);await verifyContextMusic("peaceful");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.playerSprite==="ctl",{},{timeout:60000});
 // All four optional recordings are downloaded independently of the art pack.
 await page.waitForFunction(async()=>{const c=await caches.open("project-kingdoms-audio-v3");return (await c.keys()).filter(r=>r.url.endsWith(".mp3")).length===4;},{},{timeout:120000});
 // Download full art pack before ever entering the tavern.
 await page.evaluate(()=>document.querySelector("#offlinePrepare").click());
 try{await page.waitForFunction(()=>document.querySelector("#offlineStatus").dataset.ready==="true",{},{timeout:240000});}catch(e){console.error("Pack diagnostic",await page.locator("#offlineStatus").textContent());throw e;}
 const release=(await readFile("index.html","utf8")).match(/engine\/game-r(\d+)\.js\?v=\1/)[1],cacheName=(await readFile("service-worker.js","utf8")).match(/const CACHE_VERSION="([^"]+)"/)[1];
 const completeness=await page.evaluate(async({release,cacheName})=>{const c=await caches.open(cacheName);const required=["./","./index.html","./engine/game-r"+release+".js?v="+release,"./maps/old_mill_001_r1/manifest.json","./maps/old_mill_001_r1/interiors/b001/f0.json","./maps/brzezina_001_r7/manifest.json","./maps/atlas-region-v1.json","./maps/atlas-world-regions-v1.json","./assets/maps/atlas/minarol-geographic.webp","./assets/maps/atlas/minarol-political.webp","./maps/brzezina_001_r7/interiors/b005/f0.json","./assets/sprites/items/icons-r03231/pickaxe.png"];return Promise.all(required.map(async p=>[p,!!await c.match(new URL(p,location.href).href)]));},{release,cacheName});assert.ok(completeness.every(([,ok])=>ok),JSON.stringify(completeness));
 const result=await page.locator("#offlineStatus").textContent();const match=result.match(/(\d+)\/(\d+)/);assert.ok(match&&Number(match[1])>=1167&&match[1]===match[2]);
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 // In this isolated browser-only DEV fixture, simulate a level-5 legacy save.
 await page.evaluate(()=>{const key="kingdoms-dev-sandbox-v1",save=JSON.parse(localStorage.getItem(key));save.state.player.progression={version:1,totalXP:700,increases:{},day:1,repetitions:{},remainder:0};save.state.player.combatSkills={...save.state.player.combatSkills,oneHanded:{level:20,xp:0}};save.state.player.specializations={version:1,records:{"combat.oneHanded.light":{practice:10,rank:0}}};localStorage.setItem(key,JSON.stringify(save));});
 await context.setOffline(true);
 await page.reload({waitUntil:"domcontentloaded"});try{await finishStartup(page);}catch(e){console.error("Offline reload diagnostics",JSON.stringify({failed:failed.slice(-40),errors,boot:await page.locator("#bootDetail").textContent(),toast:await page.locator("#toast").textContent()}));throw e;}
 try{await page.waitForFunction(()=>!document.querySelector("#mainDev").disabled,{},{timeout:60000});}catch(e){console.error("Offline boot diagnostics",JSON.stringify({failed,errors,boot:await page.locator("#bootDetail").textContent(),toast:await page.locator("#toast").textContent()}));throw e;}
 assert.equal(navigations,2,"offline reload must be the only second navigation");await verifyMusic();if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);await page.waitForFunction(()=>window.__menuMusicTestAudio?.paused===true);await verifyContextMusic("peaceful");
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny")&&document.querySelector("#world").dataset.natureArt==="ready"&&document.querySelector("#world").dataset.playerSprite==="ctl",{},{timeout:120000});
 await page.waitForFunction(()=>document.querySelector("#offlineStatus").dataset.ready==="true");
 // The actual offline UI must spend exactly one point, preserve the purchase and show the effect.
 await page.evaluate(()=>document.querySelector("#openCharacter").click());await page.locator("#characterPanel").waitFor({state:"visible"});
 assert.match(await page.locator("#characterLevel").textContent(),/Poziom 5 \/ 100/);
 if(!await page.locator("#characterPerkDetails").evaluate(n=>n.open))await page.locator("#characterPerkDetails summary").click();const resilient=page.locator('#characterPerks [data-perk="resilient"] button');
 assert.equal(await resilient.isEnabled(),true);await resilient.click();assert.equal(await resilient.isDisabled(),true);assert.equal(await resilient.textContent(),"Nabyty");assert.match(await page.locator("#characterPoints").textContent(),/Punkty atutów: 0 \/ 1/);
 assert.match(await page.locator('#characterVitals [data-stat="hp"]').textContent(),/\/ 108/);if(!await page.locator("#characterSpecializationDetails").evaluate(n=>n.open))await page.locator("#characterSpecializationDetails summary").click();const spec=page.locator('#characterSpecializations [data-specialization="combat.oneHanded.light"]');
 assert.equal(await spec.locator("button").isEnabled(),true);await spec.locator("button").click();assert.match(await spec.textContent(),/1\/5.*\+5%/);assert.equal(await spec.locator("button").isDisabled(),true);assert.match(await page.locator("#characterPoints").textContent(),/Punkty atutów: 0 \/ 1/);
 await page.locator("#characterClose").click();
 await page.evaluate(()=>document.querySelector("#saveBtn").click());assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.player.specializations.records["combat.oneHanded.light"].rank),1);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.player.progression.perks),["resilient"]);
 await page.keyboard.press("KeyI");await page.locator("#inventoryPanel").waitFor({state:"visible"});await page.click("#inventoryDevKit");assert.match(await page.locator("#inventoryList").textContent(),/Chleb ×3/);await page.click("#inventoryClose");await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.querySelector("#coordinates").textContent.includes("7, 75"));
 await page.evaluate(()=>document.querySelector("#fastTravelTavern").click());
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Karczma")&&document.querySelector("#world").dataset.interiorArt==="ready"&&Number(document.querySelector("#world").dataset.assetFurniture)>=10&&Number(document.querySelector("#world").dataset.assetDecorations)>=10,{},{timeout:60000});
 await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"));
 await page.evaluate(()=>document.querySelector("#prologuePreviewBtn").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.prologueArt==="ready"&&document.querySelector("#location").textContent.includes("Skalisty Przesmyk"),{},{timeout:60000});assert.equal(await page.locator("#world").getAttribute("data-nature-existing"),"123");await verifyContextMusic("mystery");await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"));await verifyContextMusic("peaceful");
 await page.evaluate(()=>document.querySelector("#saveBtn").click());const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));assert.equal(saved.schema,10);assert.equal(saved.state.player.map,"city_001");
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.click("#mainNew");await page.fill("#campaignName","Offline R4");await page.waitForFunction(()=>!document.querySelector("#heroNext").disabled);await page.click("#heroNext");await page.click("#choosePreset");await page.click("#presetNext");await page.click("#mainCreate");await page.locator("#narrativeScreen").waitFor({state:"visible"});assert.equal(await page.locator("#narrativeScreen").getAttribute("data-art"),"assets/cinematics/v2/journey.webp");await page.click("#narrativePause");for(const id of ["journey","silence","ambush","fall","stranger","darkness"]){const actual=await page.locator("#narrativeScreen").getAttribute("data-art");assert.equal(actual,"assets/cinematics/v2/"+id+".webp");const dims=await page.evaluate(async p=>{const r=await fetch(p);if(!r.ok)throw Error("Missing offline illustration "+p);const img=await createImageBitmap(await r.blob());const size=[img.width,img.height];img.close();return size;},actual);assert.deepEqual(dims,[1600,900]);if(id!=="darkness")await page.click("#narrativeNext");}await page.click("#narrativeSkip");await page.locator("#npcDialoguePanel").waitFor({state:"visible",timeout:60000});const opening=page.locator("#npcDialoguePanel");const choose=async(id)=>{for(let i=0;i<12&&await opening.locator('[data-dialogue-choice="continue"]').count();i++)await opening.locator('[data-dialogue-choice="continue"]').click();await opening.locator('[data-dialogue-choice="'+id+'"]').click();};await choose("wary");await page.locator("#awakeningHelp").waitFor({state:"visible"});await page.keyboard.press("KeyI");await page.locator("#inventoryPanel").waitFor({state:"visible"});await page.locator("#inventoryList button").filter({hasText:"Bandaż"}).first().click();await page.locator("#inventoryDetail button").filter({hasText:"Użyj"}).click();await page.keyboard.press("KeyI");await opening.waitFor({state:"visible"});await choose("ask_ambush");await choose("next");await choose("next");await choose("next");await choose("agree");await choose("finish");await page.waitForFunction(()=>document.body.dataset.awakening==="off"&&document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.prologueArt==="ready",{},{timeout:60000});assert.match(await page.locator("#coordinates").textContent(),/81, 85/);await page.evaluate(()=>document.querySelector("#saveBtn").click());const named=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-campaigns-v1")));assert.equal(named.slots.find(s=>s.name==="Offline R4").payload.state.player.map,"prologue_001");assert.equal(named.slots.find(s=>s.name==="Offline R4").payload.state.player.prologue.awakening,"complete");assert.deepEqual(named.slots.find(s=>s.name==="Offline R4").payload.state.encounter.members,["prologue_001.obj.jason"]);assert.equal(named.slots.find(s=>s.name==="Offline R4").payload.state.quests["prologue.crossroads.v1"].status,"in_progress");assert.equal(await page.locator("#world").getAttribute("data-fog"),"active");assert.equal(named.slots.find(s=>s.name==="Offline R4").payload.state.exploration["prologue_001:0"].bits.length,2304);
 // The playable campaign can open the same atlas during the prologue. No travel or saved-state change.
 const campaignCoords=await page.locator("#coordinates").textContent();
 await page.keyboard.press("m");await page.locator("#worldAtlas").waitFor({state:"visible"});
 assert.equal(await page.locator("#atlasCanvas").getAttribute("data-view"),"world");
 await page.keyboard.press("m");await page.locator("#worldAtlas").waitFor({state:"hidden"});
 assert.equal(await page.locator("#coordinates").textContent(),campaignCoords);
 // Brzezina was never visited online. The full pack must include its real map.
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.locator("#mainDevMenu").click();
 const savedBeforeAtlas=await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1"));
 await page.locator("#mainAtlas").click();await page.locator("#worldAtlas").waitFor({state:"visible"});
 const atlasCanvas=page.locator("#atlasCanvas");
 assert.equal(await atlasCanvas.getAttribute("data-view"),"world");
 assert.equal(await atlasCanvas.getAttribute("data-layer"),"geographic");
 const selection=()=>atlasCanvas.getAttribute("data-selected-area");
 const title=page.locator("#atlasAreaTitle"),selector=page.locator("#atlasAreaSelect");
 const clickMap=async(x,y,touch=false)=>{
  const box=await atlasCanvas.boundingBox(),[ox,oy]=JSON.parse(await atlasCanvas.getAttribute("data-camera")),zoom=Number(await atlasCanvas.getAttribute("data-zoom"))/100;
  const scale=Math.min(box.width/1536,box.height/1152)*zoom;
  const p={x:ox+x*scale,y:oy+y*scale};
  assert.ok(p.x>=0&&p.x<box.width&&p.y>=0&&p.y<box.height,JSON.stringify(p));
  if(touch)await page.touchscreen.tap(box.x+p.x,box.y+p.y);else await atlasCanvas.click({position:p});
 };
 assert.equal(await selection(),"");assert.equal(await selector.locator("option").count(),20);
 assert.equal(await page.locator("#atlasRegional").isVisible(),false);
 await clickMap(640,471);assert.equal(await selection(),"crown-valley");assert.equal(await title.textContent(),"Dolina Koronna");assert.equal(await atlasCanvas.getAttribute("data-view"),"world");
 assert.match(await page.locator("#atlasWorldSelection").textContent(),/Brzezina.*Koronogród/);
 assert.equal(await page.locator("#atlasFocus").isVisible(),true);
 await mkdir("qa-artifacts/atlas",{recursive:true});await page.screenshot({path:"qa-artifacts/atlas/world-geographic.png"});
 await clickMap(872,399);assert.equal(await selection(),"crown-mountains");assert.equal(await title.textContent(),"Góry Koronne");assert.equal(await page.locator("#atlasFocus").count(),0);
 await clickMap(600,650);assert.equal(await selection(),"");
 await clickMap(127,474);assert.equal(await selection(),"western-islands");
 await page.locator("#atlasPolitical").click();assert.equal(await atlasCanvas.getAttribute("data-layer"),"political");
 assert.equal(await selector.locator("option").count(),28);await clickMap(583,531);
 assert.equal(await selection(),"valden");assert.match(await page.locator("#atlasWorldSelection").textContent(),/Auregard/);
 await page.screenshot({path:"qa-artifacts/atlas/world-political.png"});
 await selector.selectOption("khargan");assert.equal(await selection(),"khargan");assert.match(await title.textContent(),/Kharganu/);
 await page.locator("#atlasReset").click();assert.equal(await atlasCanvas.getAttribute("data-zoom"),"100");
 await page.locator("#atlasIn").click();assert.equal(await atlasCanvas.getAttribute("data-zoom"),"150");
 await page.locator("#atlasIn").click();assert.equal(await atlasCanvas.getAttribute("data-zoom"),"225");
 await page.locator("#atlasOut").click();assert.equal(await atlasCanvas.getAttribute("data-zoom"),"150");
 await atlasCanvas.focus();await page.keyboard.press("+");assert.equal(await atlasCanvas.getAttribute("data-zoom"),"225");
 const box=await atlasCanvas.boundingBox();
 const beforePan=await atlasCanvas.getAttribute("data-camera");
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2,box.y+box.height/2+30,{steps:5});await page.mouse.up();
 assert.notEqual(await atlasCanvas.getAttribute("data-camera"),beforePan);assert.equal(await selection(),"khargan","drag does not select another area");
 await page.locator("#atlasReset").click();assert.equal(await atlasCanvas.getAttribute("data-zoom"),"100");
 // Genuine multi-touch pinch via Chromium DevTools protocol, no simulated DOM handlers.
 const cdp=await context.newCDPSession(page),cx=Math.round(box.x+box.width/2),cy=Math.round(box.y+box.height/2);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:cx-20,y:cy,id:1},{x:cx+20,y:cy,id:2}]});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:cx-45,y:cy,id:1},{x:cx+45,y:cy,id:2}]});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 assert.ok(Number(await atlasCanvas.getAttribute("data-zoom"))>100,"pinch must zoom");assert.equal(await selection(),"khargan","pinch does not select an area");
 await page.locator("#atlasGeographic").click();assert.equal(await selection(),"western-islands","independent layer selection");
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);await page.locator("#atlasReset").click();
 await clickMap(640,471,true);assert.equal(await selection(),"crown-valley");
 await selector.selectOption("crown-valley");await page.screenshot({path:"qa-artifacts/atlas/world-portrait-selected.png"});
 const fly=async(button,target,animate=true)=>{
  await page.locator(button).click();
  if(animate){await page.waitForFunction(()=>{const c=document.querySelector("#atlasCanvas"),n=Number(c.dataset.flightProgress);return c.dataset.transition&&n>0&&n<100;});
   assert.match(await atlasCanvas.getAttribute("data-transition"),new RegExp("to-"+target+"$"));
  }
  await page.waitForFunction(t=>{const c=document.querySelector("#atlasCanvas");return c.dataset.view===t&&!c.dataset.transition;},target);
 };
 const savedZoom=await atlasCanvas.getAttribute("data-zoom"),savedCamera=JSON.parse(await atlasCanvas.getAttribute("data-camera"));
 await fly("#atlasFocus","region");
 assert.deepEqual(JSON.parse(await atlasCanvas.getAttribute("data-plate-source")),[548,398,310,205]);
 assert.equal(await atlasCanvas.getAttribute("data-layer"),"geographic");
 assert.equal(await atlasCanvas.getAttribute("data-zoom"),"100");
 // The actual geographic image must be rendered on the region canvas, rather than a schematic/imitated terrain.
 const pixelMatch=await page.evaluate(async()=>{
  const canvas=document.querySelector("#atlasCanvas"),r=canvas.getBoundingClientRect(),[cx,cy]=JSON.parse(canvas.dataset.camera),[sx,sy,sw,sh]=JSON.parse(canvas.dataset.plateSource);
  const dpr=Math.min(devicePixelRatio||1,2),scale=Math.min(r.width/sw,r.height/sh);
  const img=new Image();img.src="./assets/maps/atlas/minarol-geographic.webp";await img.decode();
  const expected=document.createElement("canvas");expected.width=canvas.width;expected.height=canvas.height;
  const c=expected.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);c.drawImage(img,cx-sx*scale,cy-sy*scale,img.width*scale,img.height*scale);
  const x=Math.round((cx+30*scale)*dpr),y=Math.round((cy+23*scale)*dpr);
  const a=canvas.getContext("2d").getImageData(x,y,1,1).data,b=c.getImageData(x,y,1,1).data;
  return {a:Array.from(a),b:Array.from(b),difference:[0,1,2].reduce((n,i)=>n+Math.abs(a[i]-b[i]),0)};
 });assert.ok(pixelMatch.difference<=18,JSON.stringify(pixelMatch));
 const targets=JSON.parse(await atlasCanvas.getAttribute("data-regional-targets"));
 assert.equal(targets.length,17);const crossing=targets.find(t=>t.id==="crossing"),brz=targets.find(t=>t.id==="brzezina");
 assert.ok(brz.x>crossing.x);
 const regBox=await atlasCanvas.boundingBox();
 await page.touchscreen.tap(regBox.x+crossing.x,regBox.y+crossing.y);assert.equal(await page.locator('[data-loc="crossing"]').getAttribute("aria-pressed"),"true");
 await page.touchscreen.tap(regBox.x+brz.x,regBox.y+brz.y);assert.equal(await page.locator('[data-loc="brzezina"]').getAttribute("aria-pressed"),"true");
 await page.screenshot({path:"qa-artifacts/atlas/region-physical-portrait.png"});
 await fly("#atlasWorld","world");assert.equal(await selection(),"crown-valley");assert.equal(await atlasCanvas.getAttribute("data-zoom"),savedZoom);
 const restored=JSON.parse(await atlasCanvas.getAttribute("data-camera"));assert.ok(Math.abs(restored[0]-savedCamera[0])<1&&Math.abs(restored[1]-savedCamera[1])<1,JSON.stringify({restored,savedCamera}));
 // From the political layer the camera crossfades to physical terrain and restores political on exit.
 await page.locator("#atlasPolitical").click();
 await fly("#atlasRegion","region");assert.equal(await atlasCanvas.getAttribute("data-layer"),"geographic");
 await fly("#atlasWorld","world");assert.equal(await atlasCanvas.getAttribute("data-layer"),"political");
 await page.emulateMedia({reducedMotion:"reduce"});await fly("#atlasRegion","region",false);assert.equal(await atlasCanvas.getAttribute("data-transition"),null);
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.setViewportSize({width:853,height:394});await page.waitForTimeout(200);
 await page.locator('[data-loc="city"]').click();assert.equal(await atlasCanvas.getAttribute("data-view"),"region");
 assert.match(await page.locator("#atlasRoute").textContent(),/Brzezina.*Przeprawa pod Olszą.*Koronogród/);assert.match(await page.locator("#atlasRoute").textContent(),/Niedostępna w rozgrywce/);assert.match(await page.locator("#atlasCurrentLocation").textContent(),/bez pozycji bohatera/);
 await page.locator("#atlasCategory").selectOption("forest");assert.equal(await page.locator('[data-loc]:visible').count(),4);assert.equal(JSON.parse(await atlasCanvas.getAttribute("data-regional-targets")).length,4);
 await page.locator('[data-loc="western-forest"]').click();assert.match(await page.locator("#atlasInfo").textContent(),/Polowanie.*Zbieranie surowców/);assert.match(await page.locator("#atlasInfo").textContent(),/Grzyby leśne/);assert.match(await page.locator("#atlasInfo").textContent(),/Wilk/);assert.match(await page.locator("#atlasRoute").textContent(),/Niedostępna w rozgrywce/);
 await page.locator("#atlasCategory").selectOption("cave");assert.equal(await page.locator('[data-loc]:visible').count(),2);await page.locator('[data-loc="spring-cave"]').click();assert.match(await page.locator("#atlasInfo").textContent(),/Istniejący prototyp MFS/);
 await page.locator("#atlasCategory").selectOption("all");await page.locator('[data-loc="city"]').click();

 await mkdir("qa-artifacts/atlas",{recursive:true});await page.screenshot({path:"qa-artifacts/atlas/landscape.png"});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);await page.screenshot({path:"qa-artifacts/atlas/portrait.png"});
 assert.equal(await page.locator("#worldAtlas").evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
 await page.locator("#atlasOrigin").selectOption("city");await page.locator('[data-loc="city"]').click();assert.match(await page.locator("#atlasRoute").textContent(),/0 km · 0 h 0 min/);
 await page.locator("#worldAtlas .atlas-close").click();assert.equal(await page.locator("#worldAtlas").isVisible(),false);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),savedBeforeAtlas);
 console.log("ATLAS browser offline: independent layer selections, polygon clicks, island labels, open water, touch, zoom/pan/pinch, physical regional plate pixels, animated enter/return, camera restore, political crossfade, reduced motion, route preview, no save mutation PASS");
 await page.setViewportSize({width:853,height:394});
 await page.locator("#mainBrzezina").click();await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaArt==="ready"&&document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden,{},{timeout:120000});
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-npc-total"),"23");
 assert.deepEqual(errors,[]);console.log("Offline Chromium: "+result+"; reload, movement, unvisited tavern with assets, return and local save verified");
}finally{await browser.close();}

