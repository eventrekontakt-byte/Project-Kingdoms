import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[],requests=[];
 page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.url().includes("/maps/ages_test_"))requests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 async function menu(){await page.locator("#bootContinueButton").click({timeout:120000});await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});}
 async function launch(id,button,biome,map=id){if(!await page.locator("#mainPaneDev").isVisible())await page.locator("#mainDevMenu").click();await page.selectOption("#agesMap",id);if(biome)await page.selectOption("#agesBiome",biome);await page.locator(button).click();await page.waitForFunction(id=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&!!document.querySelector("#world").dataset.agesArt&&document.querySelector("#world").dataset.agesMap===id,map,{timeout:120000});assert.equal(await page.locator("#world").getAttribute("data-ages-art"),"ready","Incomplete AGES bindings for "+id);}
 async function at(x,y){await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);await page.waitForFunction(()=>document.querySelector("#world").dataset.playerMoving==="false");}
 const snapshot=()=>page.evaluate(()=>{const d=document.querySelector("#world").dataset;return {map:d.agesMap,seed:d.agesSeed,profile:d.agesProfile,details:d.agesDetails,bridges:d.agesBridges,bodies:d.agesWaterBodies,scarps:d.agesScarps,steep:d.agesSteep};});
 const slots=()=>page.evaluate(()=>Object.fromEntries(["kingdoms-dev-sandbox-v1","kingdoms-campaigns-v1","kingdoms-ages-test-001-v1","kingdoms-ages-test-002-v1","kingdoms-ages-test-profile-v1","kingdoms-ages-test-002-profile-v1"].map(k=>[k,localStorage.getItem(k)])));
 const save=()=>page.evaluate(()=>document.querySelector("#saveBtn").click());
 async function back(){await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);}
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();assert.equal(requests.length,0);
 const before=await slots();
 await mkdir("qa-artifacts/ages-wild",{recursive:true});
 const maps=["forest_crown_001","forest_south_001","forest_city_001","river_nyra_west_001","cave_grotto_001","farm_001","crossing_001"];
 const saves=new Map();
 for(const id of maps){
  console.log("Loading",id);
  await launch(id,"#mainAges");
  const first=await snapshot();
  await save();
  const key="kingdoms-side-"+id+"-v1";
  const raw=await page.evaluate(key=>localStorage.getItem(key),key);
  const {state}=JSON.parse(raw);
  assert.equal(state.player.map,id);
  assert.ok(state.objects["fauna:"+id+":v1"].actors.length>=3);
  await page.screenshot({path:"qa-artifacts/ages-wild/"+id+".png"});
  await back();await launch(id,"#mainAgesResume");await at(state.player.x,state.player.y);
  assert.equal((await snapshot()).seed,first.seed);
  await back();saves.set(key,await page.evaluate(key=>localStorage.getItem(key),key));
 }
 await launch("nyra_route_dev","#mainAges",null,"farm_001");await at(4,22);
 await page.evaluate(()=>document.querySelector("#worldMapMobile").click());
 await page.locator('[data-loc="western-forest"]').click();
 assert.match(await page.locator("#atlasRoute").textContent(),/Pierwsze wyjście \(0, 22\)/);
 await page.locator("#atlasClose").click();
 for(let x=3;x>=0;x--){await page.keyboard.press("ArrowLeft");await at(x,22);}
 await page.keyboard.press("KeyE");await at(46,25);assert.equal((await snapshot()).map,"crossing_001");
 await save();await back();
 await launch("nyra_route_dev","#mainAgesResume",null,"crossing_001");await at(46,25);
 await page.keyboard.press("ArrowRight");await at(47,25);
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(1,22);
 assert.equal((await snapshot()).map,"farm_001");await back();
 await launch("ridge_route_dev","#mainAges",null,"forest_south_001");await at(91,4);
 await save();await back();
 for(const [key,value] of saves)assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),value);
 assert.deepEqual(await slots(),before);assert.deepEqual(errors,[]);console.log("PASS valley seven browser");
}finally{await browser.close();}
