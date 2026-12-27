import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 await page.addInitScript(()=>{localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]}));localStorage.setItem("kingdoms-great-chronicles-v1","1");});
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
 if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click();await page.locator("#mainLab").click({timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden);
 await page.locator("#partyIcon").waitFor({state:"visible"});
 await page.keyboard.press("F8");await page.locator("#labPanel").getByRole("button",{name:"Kuba • prośba osobista",exact:true}).click();
 await page.locator("#labPanel").waitFor({state:"hidden"});
 await page.locator("#partyIcon").click();const action=page.locator("#partyMissionAction");
 await action.click();assert.equal(await action.textContent(),"Przekaż przedmioty");
 await action.click();assert.equal(await action.isHidden(),true);
 assert.match(await page.locator("#partyMissionText").textContent(),/spełniona/);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-poligon-v1")));
 assert.equal(saved.state.quests["party.kuba.repair.v1"].status,"success");
 assert.equal(saved.state.encounter.actors["dev.kuba"].inventory.filter(r=>r.itemId==="plank").reduce((n,r)=>n+r.quantity,0),1);
 await page.keyboard.press("Escape");await page.keyboard.press("KeyJ");await page.locator("#journalPanel").waitFor({state:"visible"});
 await page.locator('[data-quest-filter="completed"]').click();
 const entry=page.locator('[data-quest-id="party.kuba.repair.v1"]');await entry.waitFor({state:"visible"});await entry.click();
 assert.match(await page.locator("#journalDetail").textContent(),/Zapas na naprawy/);assert.deepEqual(errors,[]);
 console.log("PASS DEV personal mission browser: panel accept/delivery, durable save, completed journal entry");
}finally{await browser.close();}
