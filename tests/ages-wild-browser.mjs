import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[],requests=[];
 page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.url().includes("/maps/ages_test_"))requests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 async function menu(){await page.locator("#bootContinueButton").click({timeout:120000});await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});}
 async function launch(id,button,biome){if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click();await page.selectOption("#agesMap",id);if(biome)await page.selectOption("#agesBiome",biome);await page.locator(button).click();await page.waitForFunction(id=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.agesArt==="ready"&&document.querySelector("#world").dataset.agesMap===id,id,{timeout:120000});}
 async function at(x,y){await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);await page.waitForFunction(()=>document.querySelector("#world").dataset.playerMoving==="false");}
 const snapshot=()=>page.evaluate(()=>{const d=document.querySelector("#world").dataset;return {map:d.agesMap,seed:d.agesSeed,profile:d.agesProfile,details:d.agesDetails,bridges:d.agesBridges,bodies:d.agesWaterBodies,scarps:d.agesScarps,steep:d.agesSteep};});
 const slots=()=>page.evaluate(()=>Object.fromEntries(["kingdoms-dev-sandbox-v1","kingdoms-campaigns-v1","kingdoms-ages-test-001-v1","kingdoms-ages-test-002-v1","kingdoms-ages-test-profile-v1","kingdoms-ages-test-002-profile-v1"].map(k=>[k,localStorage.getItem(k)])));
 const save=()=>page.evaluate(()=>document.querySelector("#saveBtn").click());
 async function back(){await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);}
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();assert.equal(requests.length,0);
 const before=await slots();
 await launch("ages_test_001","#mainAges");await at(39,44);await save();await back();
 const one=await slots();assert.ok(one["kingdoms-ages-test-001-v1"]);assert.ok(!one["kingdoms-ages-test-002-v1"]);
 await launch("ages_test_002","#mainAges");await at(53,66);const first=await snapshot();
 assert.equal(await page.locator("#world").getAttribute("data-ages-hydro-assets"),"4");assert.equal(first.profile,"forest-coniferous");assert.equal(first.bodies,"2");assert.equal(first.bridges,"1");assert.ok(Number(first.scarps)>0);
 await mkdir("qa-artifacts/ages-wild",{recursive:true});
 await page.screenshot({path:"qa-artifacts/ages-wild/01-spawn.png"});
 // Walk along an authored path to the opposite bank, following the compiled scene.
 const route=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("ages_test_002"),start=66*s.width+53,target=65*s.width+101,q=[start],seen=new Map([[start,null]]);
  for(let i=0;i<q.length&&!seen.has(target);i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy,key] of [[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]]){const X=x+dx,Y=y+dy,n=Y*s.width+X;if(X<0||Y<0||X>=s.width||Y>=s.height||seen.has(n)||s.blocked(X,Y)||s.tile(X,Y)!=="road")continue;seen.set(n,{prev:k,x:X,y:Y,key});q.push(n);}}
  if(!seen.has(target))throw Error("No authored bridge route");const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
 });
 for(const q of route){await page.keyboard.press(q.key);await at(q.x,q.y);}
 await at(101,65);await save();const two=await slots();assert.equal(JSON.parse(two["kingdoms-ages-test-002-v1"]).state.player.map,"ages_test_002");assert.equal(two["kingdoms-ages-test-001-v1"],one["kingdoms-ages-test-001-v1"]);assert.equal(two["kingdoms-ages-test-profile-v1"],one["kingdoms-ages-test-profile-v1"]);
 await page.evaluate(()=>document.querySelector("#fitCity").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.agesLod==="overview");await page.screenshot({path:"qa-artifacts/ages-wild/02-overview.png"});assert.equal(await page.locator("#world").getAttribute("data-ages-water"),"0");
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("ages_test_002","#mainAgesResume");await at(101,65);assert.deepEqual(await snapshot(),first);
 await back();await launch("ages_test_002","#mainAgesSame","alpine");await at(53,66);const alpine=await snapshot();assert.equal(alpine.seed,first.seed);assert.equal(alpine.profile,"alpine");assert.notEqual(alpine.details,first.details);
 await page.screenshot({path:"qa-artifacts/ages-wild/03-alpine.png"});
 await back();await launch("ages_test_001","#mainAgesResume");await at(39,44);const final=await slots();assert.equal(final["kingdoms-ages-test-001-v1"],one["kingdoms-ages-test-001-v1"]);
 assert.equal(final["kingdoms-dev-sandbox-v1"],before["kingdoms-dev-sandbox-v1"]);assert.equal(final["kingdoms-campaigns-v1"],before["kingdoms-campaigns-v1"]);
 assert.deepEqual(errors,[]);console.log("AGES-007B WILD browser PASS",JSON.stringify({first,alpine,bridgeSteps:route.length}));
}finally{await browser.close();}
