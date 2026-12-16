import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const mode=process.env.BRZEZINA_RENDERER||"ages";
assert.ok(["ages","legacy"].includes(mode));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[],requests=[];
 page.on("pageerror",e=>errors.push(String(e)));
 page.on("request",r=>{if(r.url().includes("/maps/brzezina_001_r7/"))requests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 async function menu(){
  await page.locator("#bootContinueButton").click({timeout:120000});
  await page.locator("#narrativeScreen").waitFor({state:"visible"});
  await page.locator("#narrativeSkip").click();
  await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
 }
 async function start(button,renderer=null){
  await page.locator("#mainDevMenu").click();
  if(renderer)await page.locator("#brzezinaRenderer").selectOption(renderer);
  await page.locator(button).click();
  await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.brzezinaArt==="ready",{},{timeout:120000});
 }
 async function at(x,y){
  await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[x,y]);
  await page.waitForFunction(()=>document.querySelector("#world").dataset.playerMoving==="false"&&document.querySelector("#interiorLoading").hidden);
 }
 async function save(){
  await page.evaluate(()=>document.querySelector("#saveBtn").click());
  return JSON.parse(await page.evaluate(()=>localStorage.getItem("kingdoms-dev-sandbox-v1")));
 }
 await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});await menu();
 assert.equal(requests.length,0,"review map must not be loaded during standard startup");
 const campaigns=await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1"));
 await start("#mainBrzezina",mode);await at(29,55);
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-renderer"),mode);
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-resource-art"),"ready");assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-resources"))>20);
 if(mode==="ages"){assert.equal(await page.locator("#world").getAttribute("data-brzezina-profile"),"rural-temperate");assert.equal(await page.locator("#world").getAttribute("data-brzezina-profile-version"),"8");assert.equal(await page.locator("#world").getAttribute("data-brzezina-seed"),"1112693303");assert.equal(await page.locator("#world").getAttribute("data-brzezina-occupational"),"61");assert.equal(await page.locator("#world").getAttribute("data-brzezina-hydro-assets"),"4");}
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.brzezinaTerrain==="ready"&&d.brzezinaTerrainLod==="detail"&&Number(d.brzezinaTerrainChunks)>0&&Number(d.brzezinaTerrainCache)<=12;});
 await mkdir("qa-artifacts/brzezina",{recursive:true});
 await page.screenshot({path:"qa-artifacts/brzezina/terrain-start.png"});
 assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-dressing"))>400);
 // Collect the nearest reachable resource using real movement and the interaction panel.
 const harvest=await page.evaluate(async()=>{
  const base=new URL("./",location.href),maps=new URL("maps/",base).href;
  const {loadBrzezinaDev}=await import("/engine/mfs/brzezina-dev.js?v=1.0.0");
  const {planBrzezinaResources}=await import("/engine/brzezina-resources.js?v=1.0.0");
  const {readManagedCatalog}=await import("/engine/asset-overrides.js?v=0.3.50");
  const {definition}=await import("/systems/inventory.js?v=1.2.0");
  const input=await loadBrzezinaDev(maps),s=input.bundle.scenes.get("brzezina_001"),p=planBrzezinaResources(input.bundle,input.data,await readManagedCatalog(base,"NTL"));
  const nodes=new Map(p.instances.map(e=>[e.y*s.width+e.x,e])),start=55*s.width+29,seen=new Map([[start,null]]),q=[start],dirs=[[1,0,"ArrowRight","ArrowLeft"],[-1,0,"ArrowLeft","ArrowRight"],[0,1,"ArrowDown","ArrowUp"],[0,-1,"ArrowUp","ArrowDown"]];
  let goal=null;
  for(let i=0;i<q.length;i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);if(nodes.has(k)){goal=k;break;}for(const [dx,dy,key,back] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key,back,px:x,py:y});q.push(n);}}
  if(goal===null)throw Error("No reachable harvest node");
  const steps=[];for(let k=goal;k!==start;){const v=seen.get(k);steps.push(v);k=v.prev;}steps.reverse();
  const e=nodes.get(goal),itemId="nature."+e.assetId;return {steps,x:e.x,y:e.y,assetId:e.assetId,itemId,name:definition(itemId).name};
 });
 for(const s of harvest.steps){await page.keyboard.press(s.key);await at(s.x,s.y);}
 const beforeHarvest=await save(),quantity=p=>p.state.inventory.filter(r=>r.itemId===harvest.itemId).reduce((a,r)=>a+r.quantity,0);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 const heading=page.locator("#objectPanel h4").filter({hasText:new RegExp("^Pole "+harvest.x+", "+harvest.y+"$")});
 const harvestButton=heading.locator("xpath=following-sibling::*[1]");
 await harvestButton.click();
 if(await page.locator("#objectPanel").count())await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const harvested=await save(),harvestKey="worlditem:gather:brzezina_001:0:"+harvest.x+":"+harvest.y+":"+harvest.assetId;
 assert.equal(quantity(harvested),quantity(beforeHarvest)+1);assert.equal(harvested.state.objects[harvestKey]?.taken,true);
 for(const s of [...harvest.steps].reverse()){await page.keyboard.press(s.back);await at(s.px,s.py);}
 console.log("Brzezina gathering via interaction panel PASS",harvest.itemId,harvest.x,harvest.y);
 // Pan only the camera toward the river; no teleportation or gameplay state injection.
 const worldBox=await page.locator("#world").boundingBox(),px=worldBox.x+worldBox.width*.16,py=worldBox.y+worldBox.height*.48;
 await page.mouse.move(px,py);await page.mouse.down();await page.mouse.move(px+worldBox.width*.68,py,{steps:10});await page.mouse.up();
 await page.waitForFunction(()=>Number(document.querySelector("#world").dataset.brzezinaWater)>0,{},{timeout:10000});
 const phase=await page.locator("#world").getAttribute("data-brzezina-fx");
 await page.waitForFunction(old=>document.querySelector("#world").dataset.brzezinaFX!==old,phase);
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 const paused=await page.locator("#world").getAttribute("data-brzezina-fx");
 await page.waitForTimeout(350);assert.equal(await page.locator("#world").getAttribute("data-brzezina-fx"),paused);
 await page.screenshot({path:"qa-artifacts/brzezina/river-dressing.png"});
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 await page.mouse.move(px+worldBox.width*.68,py);await page.mouse.down();await page.mouse.move(px,py,{steps:10});await page.mouse.up();
 await at(29,55);
 console.log("Brzezina P2F2: river ripples, pause, NTL dressing and camera pan PASS");


 assert.match(await page.locator("#coordinates").textContent(),/Lokacja/);
 const route=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("brzezina_001");
  const start=55*s.width+29,target=64*s.width+44,seen=new Map([[start,null]]),queue=[start],dirs=[[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]];
  for(let i=0;i<queue.length&&!seen.has(target);i++){
   const k=queue[i],x=k%s.width,y=Math.floor(k/s.width);
   for(const [dx,dy,key] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(s.blocked(nx,ny)||s.portals.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});queue.push(n);}
  }
  if(!seen.has(target))throw Error("No pedestrian route to b010");
  const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
 });
 assert.ok(route.length>=24);
 for(const step of route){await page.keyboard.press(step.key);await at(step.x,step.y);}
 const before=await save();assert.deepEqual([before.state.player.map,before.state.player.x,before.state.player.y],["brzezina_001",44,64]);
 await mkdir("qa-artifacts/brzezina",{recursive:true});
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-shadows"),"89");assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-approaches"))>0);assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-thresholds"))>0);
 await page.screenshot({path:"qa-artifacts/brzezina/exterior.png"});
 await page.keyboard.press("ArrowLeft");await at(12,5);
 await page.waitForFunction(()=>["ready","partial","fallback"].includes(document.querySelector("#world").dataset.interiorArt));
 const inside=await save();assert.equal(inside.state.player.map,"brzezina_001.b010.f0");
 // Follow authored MFS approaches, not a teleport or a blocked furniture tile.
 async function seatRoute(map,x,y,type){
  return page.evaluate(async({map,x,y,type})=>{
   const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),{seatOptions}=await import("/systems/seating.js?v=1.0.0"),s=mfsScene(map);
   const targets=new Map();for(const o of s.records.values())if(o.type===type)for(const seat of seatOptions(s,o))targets.set(seat.approach.y*s.width+seat.approach.x,seat);
   const start=y*s.width+x,seen=new Map([[start,null]]),q=[start],dirs=[[1,0,"ArrowRight","ArrowLeft"],[-1,0,"ArrowLeft","ArrowRight"],[0,1,"ArrowDown","ArrowUp"],[0,-1,"ArrowUp","ArrowDown"]];
   let goal=null;
   for(let i=0;i<q.length;i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);if(targets.has(k)){goal=k;break;}for(const [dx,dy,key,back] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key,back,px:x,py:y});q.push(n);}}
   if(goal===null)throw Error("No reachable seat: "+map+" "+type);
   const steps=[];for(let k=goal;k!==start;){const v=seen.get(k);steps.push(v);k=v.prev;}steps.reverse();
   return {seat:targets.get(goal),steps};
  },{map,x,y,type});
 }
 async function sitAt(target){
  const {seat,steps}=target;
  for(const s of steps){await page.keyboard.press(s.key);await at(s.x,s.y);}
  await at(seat.approach.x,seat.approach.y);
  await page.evaluate(()=>document.querySelector("#interactBtn").click());
  await page.locator("#objectPanel").waitFor({state:"visible"});
  const select=page.locator("#nearbyInteractionTarget");if(await select.count())await select.selectOption(seat.objectId);
  await page.locator("#objectPanel").getByRole("button",{name:"Usiądź",exact:true}).click();
  await page.waitForFunction(id=>{const d=document.querySelector("#world").dataset;return d.playerSeated==="true"&&d.seatStation===id&&d.playerClip==="sit";},seat.stationId,{timeout:30000});
  assert.equal(await page.locator("#world").getAttribute("data-seat-visual"),seat.x+","+seat.y);
  const seatedSave=await save();assert.equal(seatedSave.state.seating,undefined);assert.deepEqual([seatedSave.state.player.map,seatedSave.state.player.x,seatedSave.state.player.y],[seat.map,seat.approach.x,seat.approach.y]);
  await page.screenshot({path:"qa-artifacts/brzezina/seated-"+seat.objectId.split(".").at(-1)+".png"});
 }
 async function standAndReturn(target,byMove=false){
  const steps=[...target.steps].reverse();
  if(!byMove||!steps.length){await page.evaluate(()=>document.querySelector("#interactBtn").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.playerSeated==="false");}
  for(const s of steps){await page.keyboard.press(s.back);await at(s.px,s.py);}
  assert.equal(await page.locator("#world").getAttribute("data-player-seated"),"false");
 }
 const stool=await seatRoute("brzezina_001.b010.f0",12,5,"stool");await sitAt(stool);await standAndReturn(stool,true);
 await at(12,5);
 console.log("Brzezina interior stool: authored approach, CTL sit, movement stand and safe save PASS");

 await page.screenshot({path:"qa-artifacts/brzezina/interior.png"});
 await page.keyboard.press("ArrowRight");await at(44,64);
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaArt==="ready");
 const returned=await save();assert.deepEqual([returned.state.player.map,returned.state.player.x,returned.state.player.y],["brzezina_001",44,64]);
 const bench=await seatRoute("brzezina_001",44,64,"bench");await sitAt(bench);await standAndReturn(bench,false);await at(44,64);
 const afterBench=await save();assert.deepEqual([afterBench.state.player.map,afterBench.state.player.x,afterBench.state.player.y],["brzezina_001",44,64]);
 console.log("Brzezina outdoor bench: authored approach, CTL sit, explicit stand and safe save PASS");

 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev");await at(44,64);
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-renderer"),mode);
 await page.setViewportSize({width:394,height:853});
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaTerrainLod==="detail");
 await page.screenshot({path:"qa-artifacts/brzezina/terrain-portrait.png"});
 await page.evaluate(()=>document.querySelector("#fitCity").click());
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.brzezinaTerrain==="ready"&&d.brzezinaTerrainLod==="overview"&&d.brzezinaTerrainChunks==="0"&&Number(d.brzezinaTerrainCache)<=12;});
 await page.screenshot({path:"qa-artifacts/brzezina/terrain-overview.png"});
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-water"),"0");
 console.log("Brzezina P2F1 mobile terrain: textured detail, portrait, bounded cache and baked overview PASS");
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-shadows"),"89");assert.equal(await page.locator("#world").getAttribute("data-brzezina-thresholds"),"0");console.log("Brzezina P2F3: baked shadows, entrance aprons, directional thresholds and overview PASS");

 // Switch visual renderer without resetting the existing DEV save.
 await page.reload({waitUntil:"domcontentloaded"});await menu();const alternate=mode==="ages"?"legacy":"ages";await start("#mainDev",alternate);await at(44,64);
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-renderer"),alternate);
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-resource-art"),"ready");assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-resources"))>20);
 const switched=await save();assert.equal(switched.state.objects[harvestKey]?.taken,true);assert.equal(quantity(switched),quantity(harvested));assert.deepEqual([switched.state.player.map,switched.state.player.x,switched.state.player.y],["brzezina_001",44,64]);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 // Isolated DEV fixture: advance the saved campaign clock, never wall time.
 const skill=harvest.assetId.startsWith("herb_")?"herbalism":"foraging";
 assert.equal(harvested.state.player.gatheringSkills[skill].xp,1);
 assert.equal(switched.state.player.gatheringSkills[skill].xp,1);
 assert.equal(switched.state.objects[harvestKey].readyAt,harvested.state.objects[harvestKey].readyAt);
 const future=structuredClone(switched),minute=future.state.objects[harvestKey].readyAt;
 future.state.clock={day:Math.floor(minute/1440)+1,hour:Math.floor(minute%1440/60),minute:minute%60};
 // Use the previously reached harvest tile as an explicit save fixture.
 Object.assign(future.state.player,{x:harvest.x,y:harvest.y});
 future.state.camera.x=harvest.x+.5;future.state.camera.y=harvest.y+.5;future.state.camera.zoom=1;
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),future);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(harvest.x,harvest.y);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await harvestButton.click();
 if(await page.locator("#objectPanel").count())await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const regrown=await save();assert.equal(quantity(regrown),quantity(harvested)+1);
 assert.ok(regrown.state.objects[harvestKey].readyAt>minute);assert.equal(regrown.state.player.gatheringSkills[skill].xp,2);
 await page.evaluate(()=>document.querySelector("#openCharacter").click());
 await page.locator("#characterGatheringSkills").waitFor({state:"visible"});
 assert.match(await page.locator("#characterGatheringSkills").textContent(),/2\/20 XP/);
 await page.locator("#characterClose").click();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R1C: save clock boundary, actual reharvest, skill XP and sheet PASS");
 assert.deepEqual(errors,[]);
 console.log("Brzezina "+mode+" mobile Chromium: "+route.length+" actual walking steps, enter/exit b010, save/reload and campaign isolation PASS");
}finally{await browser.close();}
