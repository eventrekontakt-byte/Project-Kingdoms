import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
async function finishStartup(page){
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});
 await page.locator("#narrativeSkip").click();
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
}
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.addInitScript(()=>localStorage.setItem("kingdoms-great-chronicles-v1","1"));await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await finishStartup(page);
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"),{},{timeout:60000});
 await page.waitForFunction(()=>{const c=document.querySelector("#world");return c.dataset.natureArt==="ready"&&c.dataset.natureExisting==="35"&&Number(c.dataset.natureDetails)>100;},{},{timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#world").dataset.playerSprite==="ctl",{},{timeout:60000});
 console.log("Nature artwork:",await page.locator("#world").evaluate(c=>({...c.dataset})));
 assert.match(await page.locator("#plotStats").textContent(),/Działki: 96.*zabudowane: 72.*wolne: 24/);
 await page.evaluate(()=>document.querySelector("#fitCity").click());
 assert.ok(parseInt(await page.locator("#zoomLabel").textContent())<20,"whole city fits mobile viewport");
 assert.equal(await page.locator("#world").getAttribute("data-player-sprite"),"fallback");
 await page.evaluate(()=>document.querySelector("#zoomIn").click());
 assert.ok(parseInt(await page.locator("#zoomLabel").textContent())<100,"incremental overview zoom");
 await page.evaluate(()=>{for(let i=0;i<24;i++)document.querySelector("#zoomIn").click();document.querySelector("#centerCamera").click();});
 assert.equal(await page.locator("#zoomLabel").textContent(),"300%");
 await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.querySelector("#coordinates").textContent.includes("7, 75"));
 await page.waitForFunction(()=>{const c=document.querySelector("#world");return c.dataset.playerSprite==="ctl"&&c.dataset.playerDirection==="east";},{},{timeout:60000});
 const frame=await page.locator("#world").getAttribute("data-player-frame");await page.waitForFunction(f=>document.querySelector("#world").dataset.playerFrame!==f,frame);
 await page.evaluate(()=>document.querySelector("#fastTravelTavern").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Karczma"));
 assert.equal(await page.locator("#world").getAttribute("data-nature-art"),null);
 await page.waitForFunction(()=>{const c=document.querySelector("#world");return c.dataset.interiorArt==="ready"&&Number(c.dataset.assetFurniture)>=10&&Number(c.dataset.assetDecorations)>=10&&Number(c.dataset.assetTiles)>0;},{},{timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#world").dataset.playerSprite==="ctl");
 assert.ok(Number(await page.locator("#world").getAttribute("data-depth-objects"))>0);
 console.log("Runtime artwork tavern:",await page.locator("#world").evaluate(c=>({...c.dataset})));
 await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"));
 assert.equal(await page.locator("#world").getAttribute("data-interior-art"),"none");
 await page.evaluate(()=>document.querySelector("#saveBtn").click());const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));assert.equal(saved.state.player.map,"city_001");assert.equal(saved.schema,10);assert.equal(saved.state.cityBackgroundState.actors.length,24);assert.equal(new Set(saved.state.cityBackgroundState.actors.map(a=>a.id)).size,24);assert.equal(new Set(saved.state.cityBackgroundState.actors.map(a=>a.appearanceId)).size,24);assert.ok(saved.state.cityBackgroundState.actors.every(a=>Object.keys(a.vitals).length===7&&a.dayPlan));assert.match(await page.locator("#npcStats").textContent(),/DNS · Koronogród: 24/);
 await page.evaluate(()=>document.querySelector("#mfsTestBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Poligon"));
 await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"));
 // Freeze simulation before a real reload; saved identity/position is identical.
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const npcBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.cityBackgroundState);
 // Set test player to a walkable free neighbour and prepare actual catalog supplies.
 const fixture=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("city_001"),key="kingdoms-dev-sandbox-v1",payload=JSON.parse(localStorage.getItem(key)),actors=payload.state.cityBackgroundState.actors,used=new Set(actors.map(a=>a.x+","+a.y));
  for(const a of actors){if(a.dayPlan.task?.phase==="perform"||a.vitals.hydration>=100||a.playerMemory||payload.state.cityBackgroundState.social.talks.some(t=>t.first===a.id||t.second===a.id))continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a.x+dx,y=a.y+dy,k=y*s.width+x;if(s.blocked(x,y)||s.portals.has(k)||s.doors.has(k)||s.objects.has(k)||used.has(x+","+y))continue;
   const {normalizeInventory}=await import("/systems/inventory.js?v=1.2.0");payload.state.inventory=normalizeInventory([{itemId:"bread",quantity:2},{itemId:"water-flask",waterPortions:2}]);payload.state.equipment={};Object.assign(payload.state.player,{map:"city_001",floor:0,x,y,z:s.elevation[k]});payload.state.camera={x:x+.5,y:y+.5,zoom:1};localStorage.setItem(key,JSON.stringify(payload));return {x,y,npc:a};}}
  throw Error("No public NPC approach");
 });
 await page.reload({waitUntil:"domcontentloaded"});await finishStartup(page);
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});
 await page.locator("#mainDev").click({timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny")&&document.querySelector("#pauseBtn").textContent==="Wznów");
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const npcAfter=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.cityBackgroundState);
 assert.deepEqual(npcAfter,npcBefore);
 await page.waitForFunction(f=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+f.x+", "+f.y+" •"),fixture);
 await page.waitForFunction(id=>(document.querySelector("#world").dataset.cityNpcRendered||"").split(",").includes(id),fixture.npc.appearanceId,{timeout:60000});
 const box=await page.locator("#world").boundingBox();assert.ok(box);
 await page.mouse.click(box.x+box.width/2+(fixture.npc.x-fixture.x)*32,box.y+box.height/2+(fixture.npc.y-fixture.y)*32);
 await page.locator("#npcDialoguePanel").waitFor({state:"visible"});await page.locator('#npcDialoguePanel [data-dialogue-choice="inspect"]').click();
 const portrait=page.locator("#cityNpcPortrait");await portrait.waitFor({state:"visible"});assert.equal(await portrait.getAttribute("data-appearance-id"),fixture.npc.appearanceId);
 await page.waitForFunction(()=>document.querySelector("#cityNpcPortrait")?.dataset.ready==="true",{},{timeout:20000});
 assert.ok(await portrait.evaluate(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((n,i)=>i%4===3&&n>0)));
 const needs=page.locator("#cityNpcNeeds");assert.equal(await needs.locator("[data-need]").count(),7);assert.equal(Number(await needs.locator("[data-need=hydration]").getAttribute("data-value")),fixture.npc.vitals.hydration);assert.equal(await needs.locator("button[data-npc-supply]:enabled").count(),0);
 await mkdir("qa-artifacts/ui",{recursive:true});await page.screenshot({path:"qa-artifacts/ui/city-npc-r3.png"});
 assert.ok(await page.locator("#cityNpcGreet").isDisabled());
 // Resume, deliver a real portion and pause in one JS task so the NPC cannot walk away.
 await page.evaluate(()=>{document.querySelector("#pauseBtn").click();const btn=[...document.querySelectorAll("#cityNpcNeeds button[data-npc-supply]")].find(b=>b.textContent.includes("wodę"));if(!btn||btn.disabled)throw Error("Water action unavailable");btn.click();document.querySelector("#pauseBtn").click();document.querySelector("#saveBtn").click();});
 const afterSupply=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state);assert.equal(afterSupply.inventory.find(r=>r.itemId==="water-flask").waterPortions,1);const afterNpc=afterSupply.cityBackgroundState.actors.find(a=>a.id===fixture.npc.id);assert.equal(afterNpc.vitals.hydration,Math.min(100,fixture.npc.vitals.hydration+25));assert.equal(afterSupply.cityBackgroundState.actors.length,24);
 assert.equal(afterNpc.playerMemory.hydration.count,1);
 assert.equal(afterNpc.playerMemory.visits,1);
 assert.match(await page.locator("#cityNpcReply").textContent(),/Dziękuję za wodę/);
 await page.locator("#objectPanel details").filter({has:page.locator("#cityPlayerMemory")}).locator("summary").click();
 await page.locator("#cityPlayerMemory").waitFor({state:"visible"});
 assert.match(await page.locator("#cityPlayerMemory").textContent(),/Woda · porcje: 1/);
 await page.screenshot({path:"qa-artifacts/ui/city-npc-r8.png"});
 assert.equal(await page.locator("[data-city-topic]:disabled").count(),8);
 await page.evaluate(()=>{document.querySelector("#pauseBtn").click();document.querySelector("[data-city-topic=plans]").click();});
 const shared=page.locator("#npcDialoguePanel"),speech=shared.locator("#dialogueSpeech");
 await shared.waitFor({state:"visible"});
 assert.equal(await portrait.count(),0);
 await shared.locator('[data-dialogue-choice="greeting"]').click();await shared.locator('[data-dialogue-choice="social"]').click();await shared.locator('[data-dialogue-choice="plans"]').click();
 assert.match(await speech.textContent(),/dojść do siebie|zdecyduję|plany|awansować|odłożyć|ładunek|zajęcie|utrzymać/i);
 for(const [key,expected] of [
  ["reputation",/pomoc|za mało/],["family",/bliskimi znajomymi/],
  ["work",/Roznoszę|Wożę|Mielę|Piekę|Zaopatruję|Dowożę/],
  ["news",/Przed chwilą.*wodę/],["rumors",/dotarły do mnie|Podobno/]
 ]){
  await shared.locator('[data-dialogue-choice="'+key+'"]').click();
  assert.match(await speech.textContent(),expected);
 }
 await page.screenshot({path:"qa-artifacts/ui/city-npc-shared-dialogue.png"});
 await page.keyboard.press("Escape");await shared.waitFor({state:"detached"});
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 // An actual game-minute tick, not wall time while paused, must reduce needs.
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());const time=await page.locator("#clock").textContent();await page.waitForFunction(t=>document.querySelector("#clock").textContent!==t,time,{timeout:10000});await page.evaluate(()=>{document.querySelector("#pauseBtn").click();document.querySelector("#saveBtn").click();});const ticked=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.cityBackgroundState.actors);assert.ok(ticked.every(a=>a.vitals.satiety<afterSupply.cityBackgroundState.actors.find(p=>p.id===a.id).vitals.satiety));
 // Real station action saved mid-progress; the save fixture starts on the actual authored approach.
 const waterFixture=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("city_001"),key="kingdoms-dev-sandbox-v1",payload=JSON.parse(localStorage.getItem(key)),actors=payload.state.cityBackgroundState.actors,st=s.records.get("city_001.infra007").stations[0];
  const a=actors.find(a=>a.x===st.approach.x&&a.y===st.approach.y)||actors[0];for(const n of actors)n.dayPlan={marketAfter:0,retryAfter:0,task:null};
  Object.assign(a,st.approach,{goal:null});a.vitals.hydration=20;a.dayPlan.task={kind:"drink",stationId:st.id,phase:"perform",remaining:1};
  const used=new Set(actors.map(n=>n.x+","+n.y));for(const [dx,dy] of [[-1,0],[0,1],[0,-1],[1,0]]){const x=a.x+dx,y=a.y+dy,k=y*s.width+x;if(s.blocked(x,y)||s.objects.has(k)||s.portals.has(k)||s.doors.has(k)||used.has(x+","+y))continue;
   Object.assign(payload.state.player,{map:"city_001",floor:0,x,y,z:s.elevation[k]});payload.state.camera={x:x+.5,y:y+.5,zoom:1};payload.state.paused=true;localStorage.setItem(key,JSON.stringify(payload));return {x,y,npc:a,water:payload.state.inventory.find(r=>r.itemId==="water-flask").waterPortions};}
  throw Error("No free approach to market well");
 });
 await page.reload({waitUntil:"domcontentloaded"});await finishStartup(page);
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});
 await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#pauseBtn").textContent==="Wznów");
 await page.waitForFunction(f=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+f.x+", "+f.y+" •"),waterFixture);
 await page.waitForFunction(id=>(document.querySelector("#world").dataset.cityNpcRendered||"").split(",").includes(id),waterFixture.npc.appearanceId,{timeout:60000});
 const wellBox=await page.locator("#world").boundingBox();await page.mouse.click(wellBox.x+wellBox.width/2+(waterFixture.npc.x-waterFixture.x)*32,wellBox.y+wellBox.height/2+(waterFixture.npc.y-waterFixture.y)*32);
 await page.locator("#npcDialoguePanel").waitFor({state:"visible"});await page.locator('#npcDialoguePanel [data-dialogue-choice="inspect"]').click();
 const dayPlan=page.locator("#cityNpcDayPlan");await dayPlan.waitFor({state:"visible"});assert.equal(await dayPlan.getAttribute("data-activity"),"drink");assert.equal(await dayPlan.getAttribute("data-stage"),"perform");assert.equal(await dayPlan.getAttribute("data-remaining"),"1");assert.match(await dayPlan.textContent(),/Studnia rynku/);
 await page.screenshot({path:"qa-artifacts/ui/city-npc-r4.png"});await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();await dayPlan.waitFor({state:"detached"});
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());const wellTime=await page.locator("#clock").textContent();await page.waitForFunction(t=>document.querySelector("#clock").textContent!==t,wellTime,{timeout:10000});
 await page.evaluate(()=>{document.querySelector("#pauseBtn").click();document.querySelector("#saveBtn").click();});const stationAfter=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state);
 const served=stationAfter.cityBackgroundState.actors.find(a=>a.id===waterFixture.npc.id);assert.ok(served.vitals.hydration>44.5&&served.vitals.hydration<=45);assert.equal(served.dayPlan.task,null);assert.equal(stationAfter.inventory.find(r=>r.itemId==="water-flask").waterPortions,waterFixture.water);
 // Put the player at the free authored well. Reuse the same save and actual flask.
 await page.evaluate(()=>{
  const key="kingdoms-dev-sandbox-v1",p=JSON.parse(localStorage.getItem(key)),s=p.state;
  const n=s.cityBackgroundState.actors.find(a=>a.x===95&&a.y===95);
  if(n)Object.assign(n,{x:s.player.x,y:s.player.y,goal:null});
  for(const a of s.cityBackgroundState.actors)a.dayPlan.task=null;
  Object.assign(s.player,{x:95,y:95});s.paused=true;localStorage.setItem(key,JSON.stringify(p));
 });
 async function resumeDev(){
  await page.reload({waitUntil:"domcontentloaded"});await finishStartup(page);
  if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});
  await page.locator("#mainDev").click({timeout:60000});
  await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#pauseBtn").textContent==="Wznów"&&document.querySelector("#coordinates").textContent.startsWith("Pozycja: 95, 95 "));
 }
 await resumeDev();await page.evaluate(()=>{document.querySelector("#pauseBtn").click();document.querySelector("#interactBtn").click();});
 await page.locator("[data-market-action=fill]").click();
 await page.evaluate(()=>{document.querySelector("#pauseBtn").click();document.querySelector("#saveBtn").click();});
 const readDev=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state);
 const beforeFill=await readDev();assert.equal(beforeFill.cityBackgroundState.playerTask.kind,"fill");
 await resumeDev();await page.waitForFunction(()=>document.querySelector("#world").dataset.playerClip==="draw_water",{},{timeout:20000});
 await page.screenshot({path:"qa-artifacts/ui/city-npc-r5a.png"});
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 await page.waitForFunction(()=>!document.querySelector("#clock").textContent.includes("Napełnij"),{},{timeout:12000});
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const filled=await readDev();assert.equal(filled.inventory.find(r=>r.itemId==="water-flask").waterPortions,3);assert.ok(!filled.cityBackgroundState.playerTask);
 // Simulate the save received on arrival after a six-hour journey. The
 // saved population cursor remains at departure while the campaign clock advances.
 const stamp=filled.cityBackgroundState.simMinute;assert.ok(Number.isSafeInteger(stamp));
 const totalCash=bg=>bg.market.cash+bg.actors.reduce((sum,n)=>sum+n.account.cash+n.account.reserve,0);
 const cashBefore=totalCash(filled.cityBackgroundState),end=stamp+360;
 await page.evaluate(({end})=>{
  const key="kingdoms-dev-sandbox-v1",payload=JSON.parse(localStorage.getItem(key));
  payload.state.clock={day:Math.floor(end/1440)+1,hour:Math.floor(end%1440/60),minute:end%60};
  payload.state.paused=true;localStorage.setItem(key,JSON.stringify(payload));
 },{end});
 await resumeDev();await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const returned=await readDev(),bg=returned.cityBackgroundState;
 assert.equal(bg.simMinute,end);assert.equal(bg.actors.length,24);
 assert.deepEqual(bg.actors.map(n=>n.id),filled.cityBackgroundState.actors.map(n=>n.id));
 assert.notDeepEqual(bg.actors,filled.cityBackgroundState.actors);
 assert.equal(totalCash(bg),cashBefore);
 assert.equal(returned.player.x,95);assert.equal(returned.player.y,95);
 assert.deepEqual(errors,[]);console.log("Mobile viewport browser smoke: startup, movement, tavern, return, save, MFS test and city S2 catch-up");
}finally{await browser.close();}


