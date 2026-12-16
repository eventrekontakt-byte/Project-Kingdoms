import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[],requests=[];
 page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.url().includes("/maps/ages_test_001_r1/"))requests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 async function menu(){await page.locator("#bootContinueButton").click({timeout:120000});await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});}
 async function launch(button){await page.locator("#mainDevMenu").click();await page.locator(button).click();await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.agesArt==="ready",{},{timeout:120000});}
 async function at(x,y){await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);await page.waitForFunction(()=>document.querySelector("#world").dataset.playerMoving==="false");}
 const snapshot=()=>page.evaluate(()=>{const d=document.querySelector("#world").dataset;return {seed:d.agesSeed,profile:d.agesProfile,details:d.agesDetails,finishes:d.agesFinishes};});
 const saved=()=>page.evaluate(()=>({dev:localStorage.getItem("kingdoms-dev-sandbox-v1"),campaign:localStorage.getItem("kingdoms-campaigns-v1")}));
 async function save(){await page.evaluate(()=>document.querySelector("#saveBtn").click());return JSON.parse(await page.evaluate(()=>localStorage.getItem("kingdoms-ages-test-001-v1")));}
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();assert.equal(requests.length,0);
 const before=await saved();await launch("#mainAges");await at(39,44);const first=await snapshot();
 assert.equal(first.profile,"rural-temperate");assert.ok(Number(first.details)>300);assert.ok(Number(first.seed)>0);
 await mkdir("qa-artifacts/ages",{recursive:true});await page.screenshot({path:"qa-artifacts/ages/01-first-seed.png"});
 await page.keyboard.press("ArrowRight");await at(40,44);const slot=await save();assert.equal(slot.state.player.map,"ages_test_001");assert.equal(slot.state.player.x,40);
 assert.deepEqual(await saved(),before);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("#mainAgesResume");await at(40,44);assert.deepEqual(await snapshot(),first);
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);
 await launch("#mainAgesSame");await at(39,44);assert.deepEqual(await snapshot(),first);
 await page.evaluate(()=>document.querySelector("#fitCity").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.agesLod==="overview");assert.equal(await page.locator("#world").getAttribute("data-ages-water"),"0");await page.screenshot({path:"qa-artifacts/ages/02-valley-overview.png"});
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);
 await launch("#mainAges");await at(39,44);const second=await snapshot();assert.notEqual(first.seed,second.seed);assert.equal(first.finishes,second.finishes);
 await page.screenshot({path:"qa-artifacts/ages/03-second-seed.png"});
 assert.deepEqual(await saved(),before);assert.deepEqual(errors,[]);
 console.log("AGES browser PASS: lazy DEV load, same seed, new seed, walking, dedicated save/reload, overview and campaign isolation",JSON.stringify({first,second}));
}finally{await browser.close();}
