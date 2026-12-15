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
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 let unblock;const gate=new Promise(resolve=>{unblock=resolve;});let requests=0;
 await page.route(/\/assets\/sprites\/(?:architecture|furniture|objects)\/.*\.(?:svg|png)$/,async route=>{requests++;await gate;await route.continue();});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-great-chronicles-v1","1"));await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await finishStartup(page);
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click({timeout:60000});await page.locator("#mainDev").click({timeout:60000});await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny")&&document.querySelector("#world").dataset.playerSprite==="ctl",{},{timeout:60000});
 await page.evaluate(()=>document.querySelector("#fastTravelTavern").click());
 await page.waitForFunction(()=>document.querySelector("#location").textContent.includes("Karczma")&&document.querySelector("#world").dataset.interiorArt==="loading");
 assert.ok(await page.locator("#interiorLoading").isVisible());
 const position=await page.locator("#coordinates").textContent();
 await page.keyboard.press("ArrowRight");await page.keyboard.press("KeyE");
 assert.equal(await page.locator("#coordinates").textContent(),position);
 await page.waitForTimeout(700);assert.ok(requests>0);
 const waiting=await page.locator("#world").evaluate(c=>({frame:c.dataset.interiorFrame,tiles:c.dataset.assetTiles,pixel:[...c.getContext("2d").getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data]}));
 assert.deepEqual(waiting,{frame:"waiting",tiles:"0",pixel:[16,25,35,255]});
 assert.ok(await page.locator("#interiorLoading").isVisible());
 unblock();
 await page.waitForFunction(()=>{const c=document.querySelector("#world");return c.dataset.interiorFrame==="managed"&&Number(c.dataset.assetFurniture)>=10&&Number(c.dataset.assetDecorations)>=10&&document.querySelector("#interiorLoading").hidden;},{},{timeout:60000});
 const firstRequests=requests;
 await page.evaluate(()=>document.querySelector("#mfsReturnBtn").click());
 const again=await page.evaluate(()=>{document.querySelector("#fastTravelTavern").click();return {frame:document.querySelector("#world").dataset.interiorFrame,hidden:document.querySelector("#interiorLoading").hidden};});
 assert.deepEqual(again,{frame:"managed",hidden:false});await page.waitForFunction(()=>document.querySelector("#interiorLoading").hidden);assert.equal(requests,firstRequests);
 assert.deepEqual(errors,[]);console.log("Interior loading: delayed sprites, neutral canvas, blocked movement, managed reveal and immediate cached revisit verified");
 await page.close();
 // Real download failures may use fallback, but never a temporary legacy room.
 const failed=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 await failed.route(/\/assets\/sprites\/(?:architecture|furniture|objects)\/.*\.(?:svg|png)$/,route=>route.abort());
 await failed.addInitScript(()=>localStorage.setItem("kingdoms-great-chronicles-v1","1"));await failed.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await finishStartup(failed);
 if(!await failed.locator("#mainPaneDev").isVisible())await failed.locator("#mainDevMenu").click({timeout:60000});await failed.locator("#mainDev").click({timeout:60000});await failed.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await failed.waitForFunction(()=>document.querySelector("#location").textContent.includes("organiczny"),{},{timeout:60000});
 await failed.evaluate(()=>document.querySelector("#fastTravelTavern").click());
 await failed.waitForFunction(()=>document.querySelector("#world").dataset.interiorFrame==="fallback"&&document.querySelector("#interiorLoading").hidden,{},{timeout:60000});
 console.log("Interior loading: unavailable images settle to usable fallback");
}finally{await browser.close();}
