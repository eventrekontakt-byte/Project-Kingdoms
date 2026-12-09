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
 const create=async (name,race,build,hair,palette)=>{await page.click("#mainNew");await page.fill("#campaignName",name);await page.waitForFunction(()=>!document.querySelector("#heroNext").disabled);await page.fill("#heroName",name+" Hero");await page.selectOption("#heroRace",race);await page.selectOption("#heroBuild",build);await page.selectOption("#heroHair",hair);await page.selectOption("#heroPalette",palette);await page.waitForFunction(()=>document.querySelector("#heroPreview").dataset.ready==="true");await page.click("#heroNext");await page.click("#attr-STR-minus");await page.click("#mainCreate");assert.ok(await page.locator("#mainMenu").isVisible());assert.match(await page.locator("#mainStatus").textContent(),/80/);await page.click("#attr-INT-plus");await page.selectOption("#heroScenario",name==="Alpha"?"scholar":"farmer");await page.locator("#heroStepProfile details summary").click();await page.fill("#life-origin",name+" origin");await page.click("#heroBack");await page.click("#heroNext");assert.equal(await page.locator("#attr-INT").textContent(),"11");await page.click("#mainCreate");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);};
 const registry=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-campaigns-v1")));
 const openMenu=()=>page.evaluate(()=>document.querySelector("#mainMenuBtn").click());
 await create("Alpha","elf","slender","long","forest");await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.querySelector("#coordinates").textContent.includes("7, 75"));
 await page.evaluate(()=>document.querySelector("#saveBtn").click());await openMenu();assert.ok(await page.locator("#mainMenu").isVisible());
 await create("Beta","ogre","broad","beard","earth");assert.match(await page.locator("#coordinates").textContent(),/6, 75/);
 await openMenu();await page.click("#mainLoad");
 const data=await registry(),alpha=data.slots.find(s=>s.name==="Alpha"),beta=data.slots.find(s=>s.name==="Beta");assert.equal(alpha.payload.state.player.x,7);assert.equal(beta.payload.state.player.x,6);assert.deepEqual(alpha.payload.state.player.hero,{name:"Alpha Hero",raceId:"elf",build:"slender",hair:"long",palette:"forest"});assert.deepEqual(beta.payload.state.player.hero,{name:"Beta Hero",raceId:"ogre",build:"broad",hair:"beard",palette:"earth"});assert.equal(alpha.payload.state.player.heroProfile.scenario,"scholar");assert.equal(beta.payload.state.player.heroProfile.scenario,"farmer");assert.equal(alpha.payload.state.player.heroProfile.attributes.STR,9);assert.equal(alpha.payload.state.player.heroProfile.attributes.INT,11);assert.equal(beta.payload.state.player.heroProfile.lifepath.origin,"Beta origin");assert.equal(alpha.payload.state.player.heroProfile.lifepath.origin,"Alpha origin");
 await page.locator('[data-campaign-id="'+alpha.id+'"]').click();await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);
 assert.match(await page.locator("#coordinates").textContent(),/7, 75/);
 await openMenu();await page.click("#mainDev");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);assert.match(await page.locator("#coordinates").textContent(),/6, 75/);
 await page.evaluate(()=>document.querySelector("#saveBtn").click());assert.equal(await page.evaluate(()=>localStorage.getItem("project-kingdoms-alpha-01")),legacy);
 await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>!document.querySelector("#mainContinue").disabled,{},{timeout:60000});assert.match(await page.locator("#mainContinue").textContent(),/Alpha/);
 await page.click("#mainContinue");await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden);assert.match(await page.locator("#coordinates").textContent(),/7, 75/);
 assert.equal((await registry()).slots.length,3);await page.evaluate(()=>document.querySelector("#saveBtn").click());assert.equal((await registry()).slots.find(s=>s.id===alpha.id).payload.state.player.heroProfile.scenario,"scholar");assert.equal((await registry()).slots.find(s=>s.id===alpha.id).payload.state.player.hero.raceId,"elf");assert.deepEqual(errors,[]);console.log("Campaign menu: frozen clock, legacy recovery, 2 isolated campaigns, DEV sandbox and continue after reload verified");
}finally{await browser.close();}
