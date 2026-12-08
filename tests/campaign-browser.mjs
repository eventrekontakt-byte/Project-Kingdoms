import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 const legacy=JSON.stringify({schema:10,savedAt:"2026-01-01T00:00:00Z",state:{player:{map:"city_001",floor:0,x:6,y:75},clock:{day:4,hour:9,minute:0},inventory:["legacy"]}});
 await page.addInitScript(raw=>{if(!localStorage.getItem("project-kingdoms-alpha-01"))localStorage.setItem("project-kingdoms-alpha-01",raw);},legacy);
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>!document.querySelector("#mainNew").disabled,{},{timeout:60000});
 assert.ok(await page.locator("#mainMenu").isVisible());assert.match(await page.locator("#mainContinue").textContent(),/Odzyskana/);
 const initialClock=await page.locator("#clock").textContent();await page.waitForTimeout(1200);assert.equal(await page.locator("#clock").textContent(),initialClock);
 const create=async name=>{await page.click("#mainNew");await page.fill("#campaignName",name);await page.click("#mainCreate");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);};
 const registry=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-campaigns-v1")));
 const openMenu=()=>page.evaluate(()=>document.querySelector("#mainMenuBtn").click());
 await create("Alpha");await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.querySelector("#coordinates").textContent.includes("7, 75"));
 await page.evaluate(()=>document.querySelector("#saveBtn").click());await openMenu();assert.ok(await page.locator("#mainMenu").isVisible());
 await create("Beta");assert.match(await page.locator("#coordinates").textContent(),/6, 75/);
 await openMenu();await page.click("#mainLoad");
 const data=await registry(),alpha=data.slots.find(s=>s.name==="Alpha"),beta=data.slots.find(s=>s.name==="Beta");assert.equal(alpha.payload.state.player.x,7);assert.equal(beta.payload.state.player.x,6);
 await page.locator('[data-campaign-id="'+alpha.id+'"]').click();await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);
 assert.match(await page.locator("#coordinates").textContent(),/7, 75/);
 await openMenu();await page.click("#mainDev");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);assert.match(await page.locator("#coordinates").textContent(),/6, 75/);
 await page.evaluate(()=>document.querySelector("#saveBtn").click());assert.equal(await page.evaluate(()=>localStorage.getItem("project-kingdoms-alpha-01")),legacy);
 await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>!document.querySelector("#mainContinue").disabled,{},{timeout:60000});assert.match(await page.locator("#mainContinue").textContent(),/Alpha/);
 await page.click("#mainContinue");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);assert.match(await page.locator("#coordinates").textContent(),/7, 75/);
 assert.equal((await registry()).slots.length,3);assert.deepEqual(errors,[]);console.log("Campaign menu: frozen clock, legacy recovery, 2 isolated campaigns, DEV sandbox and continue after reload verified");
}finally{await browser.close();}
