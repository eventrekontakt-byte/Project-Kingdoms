import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
async function finishStartup(page){
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});
 await page.locator("#narrativeSkip").click();
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
}
const browser=await chromium.launch({headless:true});
try{
 for(const [name,viewport,mobile] of [["desktop",{width:1366,height:768},false],["landscape",{width:853,height:394},true],["portrait",{width:394,height:853},true]]){
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,serviceWorkers:"block"}),errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(()=>localStorage.setItem("kingdoms-great-chronicles-v1","1"));await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await finishStartup(page);await page.locator("#mainSettings").click();assert.ok(await page.locator("#mainPaneSettings").isVisible());assert.ok(await page.locator(".main-menu-content").isVisible());if(viewport.width>=650){const l=await page.locator(".main-menu-content").boundingBox(),r=await page.locator("#mainPaneSettings").boundingBox();assert.ok(r.x>=l.x+l.width,"settings opposite navigation");}await page.locator("#mainSettings").click();assert.ok(await page.locator("#mainPaneSettings").isHidden());
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
  await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny")&&document.querySelector("#interfaceTabs").children.length===5,{},{timeout:60000});
  assert.equal(await page.locator("body").getAttribute("data-interface"),"dev");
  assert.equal(await page.locator("#playerHud").isVisible(),false);
  assert.ok(await page.locator("#trackedQuestHud").isHidden(),"no active objective: tracker hidden");
  assert.ok(await page.locator("#sidePanel").isHidden(),"menu initially closed");
  assert.ok(await page.locator("#quickHud").isVisible());
  const height=await page.locator("#world").evaluate(c=>c.clientHeight);assert.ok(height>viewport.height-100&&height<=viewport.height);
  await page.click("#quickMenu");await page.click('[data-pause="tools"]');
  await page.waitForFunction(()=>document.querySelector("#devScene").textContent==="city_001");
  assert.deepEqual(await page.locator("#interfaceTabs button").allTextContents(),["Stan","Mapa","Testy","Zasoby","Gra"]);
  await page.click('[data-ui-tab="map"]');assert.ok(await page.locator("#fitCity").isVisible());
  await page.click("#plotModeBtn");assert.match(await page.locator("#plotModeBtn").textContent(),/Wyłącz/);
  await page.click("#fitCity");assert.ok(parseInt(await page.locator("#zoomLabel").textContent())<20);
  const position=await page.locator("#coordinates").textContent();
  const oldWidth=await page.locator("#world").evaluate(c=>c.clientWidth);
  await page.click("#panelClose");await page.click("#quickMenu");await page.click('[data-pause="mode"]');
  assert.equal(await page.locator("body").getAttribute("data-interface"),"player");
  assert.equal(await page.locator("#sidePanel").isVisible(),false);
  assert.ok(await page.locator("#playerHud").isVisible());assert.match(await page.locator("#gameHeader").evaluate(el=>getComputedStyle(el).backgroundImage),/repeating-linear-gradient/);await mkdir("qa-artifacts/ui",{recursive:true});await page.screenshot({path:"qa-artifacts/ui/player-"+name+".png"});
  assert.equal(await page.locator("#coordinates").textContent(),position);
  assert.match(await page.locator("#plotModeBtn").textContent(),/Włącz/);
  assert.equal(await page.locator("#zoomLabel").textContent(),"100%");
  await page.waitForFunction(w=>document.querySelector("#world").clientWidth>=w,oldWidth);
  await page.click("#quickMenu");await page.click('[data-pause="tools"]');
  assert.deepEqual(await page.locator("#interfaceTabs button").allTextContents(),["Podróż","Ustawienia","Kampania"]);
  for(const id of ["fitCity","plotModeBtn","fastTravelTavern","mfsTestBtn","npcStats","devScene"])assert.equal(await page.locator("#"+id).isVisible(),false,id);
  await page.click('[data-ui-tab="settings"]');assert.ok(await page.locator("#controlMode").isVisible());
  await page.click("#zoomOut");assert.equal(await page.locator("#zoomLabel").textContent(),"100%");
  await page.click('[data-ui-tab="campaign"]');assert.ok(await page.locator("#saveBtn").isVisible());
  await page.click("#saveBtn");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));assert.equal(saved.schema,10);assert.equal(saved.state.player.map,"city_001");
  await page.click("#panelClose");await page.keyboard.press("ArrowRight");
  await page.waitForFunction(()=>document.querySelector("#coordinates").textContent.includes("7, 75"));
  await page.click("#quickMenu");await page.click('[data-pause="mode"]');assert.equal(await page.locator("body").getAttribute("data-interface"),"dev");
  assert.match(await page.locator("#coordinates").textContent(),/7, 75/);
  await page.click("#quickMenu");await page.click('[data-pause="tools"]');
  await page.click('[data-ui-tab="tests"]');assert.ok(await page.locator("#fastTravelTavern").isVisible());
  await page.click("#fastTravelTavern");await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Karczma"));
  assert.deepEqual(errors,[]);console.log("Interface "+name+": DEV default, tabs, player view, same position/save, debug hidden and test travel verified");
  await page.close();
 }
}finally{await browser.close();}
