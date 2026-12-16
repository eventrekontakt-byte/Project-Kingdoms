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
 async function at(x,y){await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);await page.waitForFunction(()=>document.querySelector("#world").dataset.playerMoving==="false"&&document.querySelector("#interiorLoading").hidden); }
 const snapshot=()=>page.evaluate(()=>{const d=document.querySelector("#world").dataset;return {seed:d.agesSeed,profile:d.agesProfile,details:d.agesDetails,finishes:d.agesFinishes,tall:d.agesTall,flowers:d.agesFlowers,bridges:d.agesBridges,bodies:d.agesWaterBodies,stones:d.agesRiverStones,slopes:d.agesSlopes,steep:d.agesSteep,scarps:d.agesScarps,exposed:d.agesExposed,occupational:d.agesOccupational,yards:d.agesYards};});
 const saved=()=>page.evaluate(()=>({dev:localStorage.getItem("kingdoms-dev-sandbox-v1"),campaign:localStorage.getItem("kingdoms-campaigns-v1")}));
 async function save(){await page.evaluate(()=>document.querySelector("#saveBtn").click());return JSON.parse(await page.evaluate(()=>localStorage.getItem("kingdoms-ages-test-001-v1")));}
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();assert.equal(requests.length,0);
 const before=await saved();await launch("#mainAges");await at(39,44);const first=await snapshot();
 assert.equal(first.profile,"rural-temperate");assert.ok(Number(first.details)>300);assert.ok(Number(first.seed)>0);
 assert.equal(await page.locator("#world").getAttribute("data-ages-organic"),"true");
 assert.equal(await page.locator("#world").getAttribute("data-ages-profile-version"),"8");
 assert.ok(Number(await page.locator("#world").getAttribute("data-ages-tracks"))>=4);
 assert.equal(await page.locator("#world").getAttribute("data-ages-vegetation"),"true");
 assert.equal(await page.locator("#world").getAttribute("data-ages-hydrology"),"true");assert.equal(await page.locator("#world").getAttribute("data-ages-hydro-assets"),"4");
 assert.equal(await page.locator("#world").getAttribute("data-ages-topography"),"true");
 assert.ok(Number(first.slopes)>0&&Number(first.exposed)>0);assert.ok(Number(first.occupational)>=4&&Number(first.yards)>0);
 console.log("AGES-005 topography runtime",JSON.stringify(first));

 assert.equal(first.bridges,"1");assert.equal(first.bodies,"1");assert.ok(Number(first.stones)>0);

 assert.ok(Number(first.tall)>30);assert.ok(Number(first.flowers)>10);
 console.log("AGES-003 ecology runtime",JSON.stringify(first));

 // Verify globally sampled pixels do not change when a region is split into chunks.
 const seam=await page.evaluate(async()=>{
  const {planOrganicTerrain,prepareOrganicTerrain,paintOrganicRegion}=await import("/engine/ages-organic.js?v=1.2.0");
  const {planTopography}=await import("/engine/ages-topography.js?v=1.0.0");
  const width=8,height=6,surface=Array.from({length:width*height},(_,k)=>k%width<Math.floor(k/width)+1?"water":"meadow");
  const plan={width,height,surface,seed:123,elevation:Int16Array.from(surface,(v,i)=>Math.floor(i/width)%3),materials:new Map()};
  plan.organic=planOrganicTerrain({roads:[]},plan,{finishes:new Map()});
  plan.topography=planTopography(plan);
  const art={plan,images:new Map()};art.organic=prepareOrganicTerrain(art);
  const c=(w,h)=>{const a=document.createElement("canvas");a.width=w;a.height=h;return a;};
  const px=24,whole=c(width*px,height*px),left=c(4*px,height*px),right=c(4*px,height*px),combined=c(width*px,height*px);
  paintOrganicRegion(whole.getContext("2d"),art,0,0,width,height,px);
  paintOrganicRegion(left.getContext("2d"),art,0,0,4,height,px);
  paintOrganicRegion(right.getContext("2d"),art,4,0,4,height,px);
  const ctx=combined.getContext("2d");ctx.drawImage(left,0,0);ctx.drawImage(right,4*px,0);
  const A=whole.getContext("2d").getImageData(0,0,width*px,height*px).data,B=ctx.getImageData(0,0,width*px,height*px).data;
  let dif=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])dif++;return {dif,pixels:A.length/4};
 });assert.equal(seam.dif,0);console.log("AGES-005 relief pixel seam PASS",JSON.stringify(seam));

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
 // A real walking route takes the player to the approach of b001, then through its door.
 const route=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("ages_test_001"),start=44*s.width+39,target=41*s.width+51,queue=[start],seen=new Map([[start,null]]),dirs=[[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]];
  for(let i=0;i<queue.length&&!seen.has(target);i++){const k=queue[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy,key] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(s.blocked(nx,ny)||s.portals.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});queue.push(n);}}
  if(!seen.has(target))throw Error("No route to b001");const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
 });
 for(const q of route){await page.keyboard.press(q.key);await at(q.x,q.y);}
 await page.screenshot({path:"qa-artifacts/ages/04-organic-approach.png"});
 await page.keyboard.press("ArrowUp");await at(4,10);assert.equal((await save()).state.player.map,"ages_test_001.b001.f0");
 await page.keyboard.press("ArrowDown");await at(51,41);assert.equal((await save()).state.player.map,"ages_test_001");
 // Walk back to the river and inspect shore detail in portrait.
 const riverRoute=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("ages_test_001"),start=41*s.width+51,target=44*s.width+24,queue=[start],seen=new Map([[start,null]]),dirs=[[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]];
  for(let i=0;i<queue.length&&!seen.has(target);i++){const k=queue[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy,key] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(s.blocked(nx,ny)||s.portals.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});queue.push(n);}}
  if(!seen.has(target))throw Error("No route to bridge");const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
 });
 for(const q of riverRoute){await page.keyboard.press(q.key);await at(q.x,q.y);}
 await page.setViewportSize({width:394,height:853});await page.waitForFunction(()=>document.querySelector("#world").dataset.agesLod==="detail");
 await page.screenshot({path:"qa-artifacts/ages/05-organic-river-portrait.png"});
 await page.waitForFunction(()=>Number(document.querySelector("#world").dataset.agesWater)>0);
 for(let x=23;x>=19;x--){await page.keyboard.press("ArrowLeft");await at(x,44);}
 assert.equal((await save()).state.player.map,"ages_test_001");
 await page.screenshot({path:"qa-artifacts/ages/07-hydrology-bridge.png"});
 console.log("AGES-004 hydrology: bridge traversal, visible current and isolated save PASS",JSON.stringify(first));

 // Pan west across the bridge, then north into the authored woodland.
 await page.setViewportSize({width:853,height:394});
 const forestBox=await page.locator("#world").boundingBox(),fx=forestBox.x+forestBox.width*.25,fy=forestBox.y+forestBox.height*.28;
 for(let i=0;i<2;i++){await page.mouse.move(fx,fy);await page.mouse.down();await page.mouse.move(fx+forestBox.width*.50,fy+forestBox.height*.50,{steps:10});await page.mouse.up();}
 await page.screenshot({path:"qa-artifacts/ages/06-vegetation-woodland.png"});
 // Exercise a different part of the authored elevation map with actual keyboard movement.
 const hillRoute=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("ages_test_001"),start=44*s.width+19,queue=[start],seen=new Map([[start,null]]),dirs=[[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]];
  let target=-1;for(let i=0;i<queue.length;i++){const k=queue[i],x=k%s.width,y=Math.floor(k/s.width);if(x>=88&&x<=100&&y>=65&&y<=80){target=k;break;}for(const [dx,dy,key] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||s.blocked(nx,ny)||s.portals.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});queue.push(n);}}
  if(target<0)throw Error("No route to hill");const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
 });
 for(const q of hillRoute){await page.keyboard.press(q.key);await at(q.x,q.y);}
 await page.setViewportSize({width:394,height:853});await page.waitForFunction(()=>document.querySelector("#world").dataset.agesLod==="detail");
 await page.screenshot({path:"qa-artifacts/ages/08-topography-hillside.png"});
 assert.equal((await save()).state.player.map,"ages_test_001");
 console.log("AGES-005 hillside traversal PASS",hillRoute.length);
 const manager=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),managerErrors=[];
 manager.on("pageerror",e=>managerErrors.push(String(e)));
 await manager.goto("http://127.0.0.1:8000/tools/asset-viewer/");
 await manager.waitForFunction(()=>document.querySelectorAll("#globalGrid .av-card").length>0);
 await manager.selectOption("#globalLibrary","OTL");await manager.fill("#globalSearch","ages-settlement-001");
 await manager.waitForFunction(()=>document.querySelectorAll("#globalGrid .av-card").length===6);
 await manager.locator('#globalGrid .av-card[data-asset="otl.ages_yard_flour.v1"]').click();
 assert.equal(await manager.locator("#assetDetailVariant option").count(),3);
 await manager.locator("#amPanel summary").click();
 await manager.waitForFunction(()=>document.querySelector("#amCanvas").dataset.ready==="true");
 assert.ok(await manager.locator("#amVariant").isVisible());
 await manager.screenshot({path:"qa-artifacts/ages/09-asset-manager-flour.png"});
 await manager.click("#assetDetailClose");
 await manager.click("#globalReset");await manager.fill("#globalSearch","ages-biomes-001");
 await manager.waitForFunction(()=>document.querySelectorAll("#globalGrid .av-card").length===24);
 await manager.selectOption("#globalLibrary","ATL");assert.equal(await manager.locator("#globalGrid .av-card").count(),16);
 await manager.locator('#globalGrid .av-card[data-asset="atl.terrain.snow_cover"]').click();assert.equal(await manager.locator("#assetDetailVariant option").count(),3);
 await manager.click("#assetDetailClose");
 await manager.selectOption("#globalLibrary","NTL");assert.equal(await manager.locator("#globalGrid .av-card").count(),8);
 await manager.locator('#globalGrid .av-card[data-asset="ages_snow_tuft"]').click();assert.equal(await manager.locator("#assetDetailVariant option").count(),3);
 await manager.locator("#amPanel summary").click();await manager.waitForFunction(()=>document.querySelector("#amCanvas").dataset.ready==="true");
 await manager.screenshot({path:"qa-artifacts/ages/12-asset-manager-biomes.png"});
 assert.deepEqual(managerErrors,[]);console.log("AGES-007 Asset Manager PASS: 24 searchable definitions, 16 ATL/8 NTL, 3 variants");
 await manager.click("#assetDetailClose");await manager.selectOption("#globalLibrary","OTL");await manager.fill("#globalSearch","ages-hydrology-001");await manager.waitForFunction(()=>document.querySelectorAll("#globalGrid .av-card").length===4);await manager.locator('#globalGrid .av-card[data-asset="otl.ages_bridge_deck.v1"]').click();assert.equal(await manager.locator("#assetDetailVariant option").count(),3);await manager.screenshot({path:"qa-artifacts/ages/13-hydrology-manager.png"});assert.deepEqual(managerErrors,[]);await manager.close();console.log("AGES-007C Asset Manager PASS: four hydro motifs and three variants");
 console.log("AGES-006 Asset Manager PASS: six searchable OTL assets, three variants, editable preview; runtime",JSON.stringify(first));


 assert.ok(Number(await page.locator("#world").getAttribute("data-ages-cache"))<=12);
 console.log("AGES-002 walking/portals and organic river PASS",route.length+riverRoute.length);

 
 // Compare distinct biomes on the very same MFS map and seed. Resume must restore saved biome.
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);
 await page.locator("#mainDevMenu").click();assert.equal(await page.locator("#agesBiome option:not([disabled])").count(),9);
 await page.selectOption("#agesBiome","snowland");await page.locator("#mainAgesSame").click();
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.agesArt==="ready");
 await at(39,44);const snow=await snapshot();assert.equal(snow.profile,"snowland");assert.equal(snow.seed,second.seed);assert.notEqual(snow.details,second.details);
 await page.screenshot({path:"qa-artifacts/ages/10-biome-snow.png"});await save();
 await page.evaluate(()=>document.querySelector("#mainMenuBtn").click());await page.waitForFunction(()=>!document.querySelector("#mainMenu").hidden);
 await page.locator("#mainDevMenu").click();await page.selectOption("#agesBiome","wetland");await page.locator("#mainAgesSame").click();
 await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.agesArt==="ready");
 await at(39,44);const wet=await snapshot();assert.equal(wet.profile,"wetland");assert.equal(wet.seed,snow.seed);
 await page.screenshot({path:"qa-artifacts/ages/11-biome-wetland.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("#mainAgesResume");await at(39,44);assert.deepEqual(await snapshot(),snow);
 console.log("AGES-007 same seed biome switching and saved profile PASS",JSON.stringify({snow,wet}));
 assert.deepEqual(await saved(),before);assert.deepEqual(errors,[]);
 console.log("AGES browser PASS: lazy DEV load, same seed, new seed, walking, dedicated save/reload, overview and campaign isolation",JSON.stringify({first,second}));
}finally{await browser.close();}
