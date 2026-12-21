import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const mode=process.env.BRZEZINA_RENDERER||"ages";
const browser=await chromium.launch({headless:true});
const errors=[],logs=[];
const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"});
page.on("pageerror",e=>errors.push(String(e)));
page.on("console",m=>{if(m.type()==="error")logs.push(m.text());});
const read=()=>page.evaluate(()=>{
 const d=document.querySelector("#world").dataset;
 return {version:document.querySelector("#status").textContent,coordinates:document.querySelector("#coordinates").textContent,clock:document.querySelector("#clock").textContent,runtime:d.brzezinaNpcTotal,local:d.brzezinaNpcMap,rendered:d.brzezinaNpcInFrame,sprites:d.npcSprites,error:d.brzezinaNpcError,book:document.querySelector("#villageBook").textContent,stats:document.querySelector("#npcStats").textContent};
});
const save=async()=>{
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 return page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));
};
async function startup(){
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});
 await page.locator("#narrativeSkip").click();
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
 await page.locator("#mainDevMenu").click();await page.locator("#brzezinaRenderer").selectOption(mode);
 await page.locator("#mainBrzezina").click();
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.brzezinaArt==="ready",{},{timeout:120000});
}
try{
 await mkdir("qa-artifacts/brzezina-npc",{recursive:true});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 await startup();
 console.log("SPAWN",JSON.stringify(await read()),"ERRORS",JSON.stringify(errors),"CONSOLE",JSON.stringify(logs.slice(-10)));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/spawn.png"});
 const fresh=await read();
 assert.equal(fresh.runtime,"19","All nineteen actual residents must be registered");
 assert.ok(Number(fresh.local)>=7,"At 8 AM at least seven NPCs on the street");
 assert.ok(Number(fresh.rendered)>0,"Lena must be drawn at spawn");
 assert.equal(fresh.error,"");
 const data=await save();
 assert.equal(Object.keys(data.state.brzezina.routines).length,19);
 console.log("LIVE SAVE",JSON.stringify({clock:data.state.clock,lena:data.state.brzezina.routines.scout,npcRecords:Object.keys(data.state.npcPopulations.maps.brzezina_001.people).length}));
 await page.evaluate(()=>document.querySelector("#villageBook").click());
 await page.locator("#objectPanel").waitFor({state:"visible",timeout:10000});
 const lena=page.locator("#objectPanel button").filter({hasText:/^Lena ·/});
 assert.equal(await lena.count(),1);
 await lena.click();
 await page.waitForFunction(()=>!document.querySelector("#objectPanel")||document.querySelector("#objectPanel").dataset.villager==="scout");
 // The real walking route takes the hero beside Lena. Interact with her actual NPC.
 await page.waitForFunction(()=>document.querySelector("#world").dataset.routeLength==="0");
 if(await page.locator("#objectPanel").count()===0)await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await page.locator("#objectPanel").waitFor({state:"visible"});
 const panel=await page.locator("#objectPanel").textContent();
 console.log("CONTACT",panel.slice(0,600));
 assert.match(panel,/Lena/);
 await page.screenshot({path:"qa-artifacts/brzezina-npc/contact.png"});
 assert.deepEqual(errors,[]);
 console.log("NPC real browser PASS",mode);
}catch(e){
 console.log("FAIL DIAG",JSON.stringify(await read().catch(()=>({}))),"ERRORS",JSON.stringify(errors),"CONSOLE",JSON.stringify(logs.slice(-25)));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/failure.png"}).catch(()=>{});
 throw e;
}finally{await browser.close();}
