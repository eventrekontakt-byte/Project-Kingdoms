import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 async function menu(){await page.locator("#bootContinueButton").click({timeout:120000});await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});}
 async function start(mode,button){await page.locator("#mainDevMenu").click();if(mode)await page.locator("#prologueRenderer").selectOption(mode);await page.locator(button).click();await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.prologueArt==="ready",{},{timeout:120000});}
 async function at(x,y){await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);}
 async function save(){await page.evaluate(()=>document.querySelector("#saveBtn").click());return JSON.parse(await page.evaluate(()=>localStorage.getItem("kingdoms-dev-sandbox-v1")));}
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();
 const campaigns=await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1"));
 await start("ages","#mainPrologue");await at(81,85);
 const d=await page.locator("#world").evaluate(el=>({...el.dataset}));
 assert.equal(d.prologueRenderer,"ages",d.prologueAgesFailure);assert.equal(d.prologueAgesProfile,"forest-deciduous");assert.equal(d.prologueAgesHydroAssets,"4");assert.ok(Number(d.prologueAgesDetails)>100);assert.equal(d.prologueProps,"30");assert.equal(d.prologueDressing,"20");
 await mkdir("qa-artifacts/ages-prologue",{recursive:true});await page.screenshot({path:"qa-artifacts/ages-prologue/ages.png"});
 const step=await page.evaluate(async()=>{const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("prologue_001");return [[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]].map(([dx,dy,key])=>({x:81+dx,y:85+dy,key})).find(p=>!s.blocked(p.x,p.y)&&!s.objects.has(p.y*s.width+p.x));});
 assert.ok(step);await page.keyboard.press(step.key);await at(step.x,step.y);const saved=await save();
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start(null,"#mainDev");await at(step.x,step.y);assert.equal(await page.locator("#world").getAttribute("data-prologue-renderer"),"ages");
 await page.evaluate(()=>document.querySelector("#fitCity").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.prologueOverviewReady==="true"&&document.querySelector("#world").dataset.prologueLod==="overview",{},{timeout:120000});await page.screenshot({path:"qa-artifacts/ages-prologue/overview.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("legacy","#mainDev");await at(step.x,step.y);assert.equal(await page.locator("#world").getAttribute("data-prologue-renderer"),"legacy");const legacy=await save();assert.deepEqual([legacy.state.player.map,legacy.state.player.x,legacy.state.player.y],[saved.state.player.map,saved.state.player.x,saved.state.player.y]);
 await page.screenshot({path:"qa-artifacts/ages-prologue/legacy.png"});assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);assert.deepEqual(errors,[]);
 console.log("AGES PRZESMYK Chromium PASS: managed visuals, movement, save/reload, legacy switch, overview, campaign isolation");
}finally{await browser.close();}
