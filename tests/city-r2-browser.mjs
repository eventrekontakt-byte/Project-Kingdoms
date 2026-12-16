import assert from "node:assert/strict";
import {chromium} from "playwright";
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
 await page.evaluate(()=>document.querySelector("#saveBtn").click());const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));assert.equal(saved.state.player.map,"city_001");assert.equal(saved.schema,10);assert.equal(saved.state.cityBackgroundState.actors.length,24);assert.equal(new Set(saved.state.cityBackgroundState.actors.map(a=>a.id)).size,24);assert.match(await page.locator("#npcStats").textContent(),/DNS · Miasto 1: 24/);
 await page.evaluate(()=>document.querySelector("#mfsTestBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Poligon"));
 await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"));
 // Freeze simulation before a real reload; saved identity/position is identical.
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const npcBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.cityBackgroundState);
 await page.reload({waitUntil:"domcontentloaded"});await finishStartup(page);
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});
 await page.locator("#mainDev").click({timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny")&&document.querySelector("#pauseBtn").textContent==="Wznów");
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 const npcAfter=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")).state.cityBackgroundState);
 assert.deepEqual(npcAfter,npcBefore);
 assert.deepEqual(errors,[]);console.log("Mobile viewport browser smoke: startup, movement, tavern, return, save, MFS test");
}finally{await browser.close();}
