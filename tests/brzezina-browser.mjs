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
 async function start(button,renderer=null,interior=false){
  await page.locator("#mainDevMenu").click();
  if(renderer)await page.locator("#brzezinaRenderer").selectOption(renderer);
  await page.locator(button).click();
  await page.waitForFunction(interior=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&(interior?["ready","partial","fallback"].includes(document.querySelector("#world").dataset.interiorArt):document.querySelector("#world").dataset.brzezinaArt==="ready"),interior,{timeout:120000});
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
 // The old fixed start at 16% lay under the village quest card; a real
 // pointer gesture must start AND finish on exposed canvas, not HUD buttons.
 const dragPair=await page.evaluate(()=>{
  const canvas=document.querySelector("#world"),r=canvas.getBoundingClientRect();
  for(const fy of [.60,.55,.68,.48,.42]){
   const y=r.top+r.height*fy;
   for(const [a,b] of [[.35,.84],[.37,.82],[.40,.85],[.34,.80]]){
    const from={x:r.left+r.width*a,y},to={x:r.left+r.width*b,y};
    if(document.elementFromPoint(from.x,from.y)===canvas&&document.elementFromPoint(to.x,to.y)===canvas)return {from,to};
   }
  }
  return null;
 });
 assert.ok(dragPair,"Need an uncovered camera drag lane");
 const beforePan=await save();
 const pan=async(from,to)=>{await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:10});await page.mouse.up();};
 await pan(dragPair.from,dragPair.to);
 await page.waitForFunction(()=>Number(document.querySelector("#world").dataset.brzezinaWater)>0,{},{timeout:10000});
 const afterPan=await save();
 assert.equal(afterPan.state.player.x,beforePan.state.player.x);assert.equal(afterPan.state.player.y,beforePan.state.player.y);
 assert.ok(afterPan.state.camera.x<beforePan.state.camera.x-3,"Player must not move; camera must pan west");
 const phase=await page.locator("#world").getAttribute("data-brzezina-fx");
 await page.waitForFunction(old=>document.querySelector("#world").dataset.brzezinaFX!==old,phase);
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 const paused=await page.locator("#world").getAttribute("data-brzezina-fx");
 await page.waitForTimeout(350);assert.equal(await page.locator("#world").getAttribute("data-brzezina-fx"),paused);
 await page.screenshot({path:"qa-artifacts/brzezina/river-dressing.png"});
 await page.evaluate(()=>document.querySelector("#pauseBtn").click());
 await pan(dragPair.to,dragPair.from);
 await at(29,55);
 console.log("Brzezina P2F2: river ripples, pause, NTL dressing and camera pan PASS");


 assert.match(await page.locator("#coordinates").textContent(),/Lokacja/);
 // Use a pedestrian route around the live residents. The old static route
 // went straight through occupied tiles; NPC collision must remain enabled.
 async function entranceRoute(){
  const snap=await save();
  return page.evaluate(async({player,routines})=>{
   const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("brzezina_001");
   const occupied=new Set(Object.values(routines||{}).filter(n=>n.map===s.id).map(n=>n.y*s.width+n.x));
   const start=player.y*s.width+player.x,target=64*s.width+44,seen=new Map([[start,null]]),queue=[start],dirs=[[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]];
   for(let i=0;i<queue.length&&!seen.has(target);i++){
    const k=queue[i],x=k%s.width,y=Math.floor(k/s.width);
    for(const [dx,dy,key] of dirs){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(nx<0||ny<0||nx>=s.width||ny>=s.height||s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n)||occupied.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});queue.push(n);}
   }
   if(!seen.has(target))return null;
   const out=[];for(let k=target;k!==start;){const p=seen.get(k);out.push(p);k=p.prev;}return out.reverse();
  },{player:snap.state.player,routines:snap.state.brzezina?.routines});
 }
 let route=await entranceRoute();assert.ok(route?.length>=24,"Need a real route to the building with residents present");
 for(let attempt=0;route?.length!==0&&attempt<160;attempt++){
  if(!route){await page.waitForTimeout(500);route=await entranceRoute();continue;}
  const step=route.shift();await page.keyboard.press(step.key);
  try{
   await page.waitForFunction(([x,y])=>document.querySelector("#coordinates").textContent.startsWith("Pozycja: "+x+", "+y+" •"),[step.x,step.y],{timeout:2000});
   await at(step.x,step.y);
  }catch(e){if(e.name!=="TimeoutError")throw e;route=await entranceRoute();}
 }
 assert.equal(route?.length,0,"Walk around residents to b010 without teleporting");
 const before=await save();assert.deepEqual([before.state.player.map,before.state.player.x,before.state.player.y],["brzezina_001",44,64]);
 await mkdir("qa-artifacts/brzezina",{recursive:true});
 assert.equal(await page.locator("#world").getAttribute("data-brzezina-shadows"),"89");assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-approaches"))>0);assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-thresholds"))>0);
 await page.screenshot({path:"qa-artifacts/brzezina/exterior.png"});
 // R2E: choose the actual portal, close it, verify movement cannot cross.
 const entranceId=await page.evaluate(async()=>{const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29");const sc=mfsScene("brzezina_001");return sc.doors.get(64*sc.width+43).id;});
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 const entranceSelector=page.locator("#nearbyInteractionTarget");if(await entranceSelector.count())await entranceSelector.selectOption("door:"+entranceId);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Stan: zamknięte/);
 assert.equal(await page.locator("#objectPanel").getByRole("button",{name:"Zamknij na klucz",exact:true}).count(),0);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 await page.keyboard.press("ArrowLeft");await at(44,64);
 const closedEntrance=await save();assert.equal(closedEntrance.state.doors[entranceId],"closed");assert.equal(closedEntrance.state.player.map,"brzezina_001");
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",mode);await at(44,64);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 if(await entranceSelector.count())await entranceSelector.selectOption("door:"+entranceId);
 assert.match(await page.locator("#objectPanel").textContent(),/Stan: zamknięte/);
 await page.locator("#objectPanel").getByRole("button",{name:"Otwórz",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 console.log("Brzezina R2E: actual entrance close, collision, save/reload and reopen PASS");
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
  await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.objectActionClip==="sit_down"&&d.playerClip==="sit_down"&&Number(d.objectActionFrame)>=1;},{},{timeout:20000});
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
 // DEV fixture at an authored approach: no test-only game action, all service/transfer buttons are real.
 const lodging=structuredClone(regrown),guestMap="brzezina_001.b001.f1",bedId=guestMap+".o1",chestId=guestMap+".o14";
 lodging.state.clock={day:5,hour:8,minute:0};lodging.state.paused=false;
 Object.assign(lodging.state.player,{map:guestMap,floor:0,x:16,y:17,z:0});
 Object.assign(lodging.state.camera,{x:16.5,y:17.5,zoom:1});
 Object.assign(lodging.state.player.vitals,{rest:10,satiety:100,hydration:100,energy:5});
 lodging.state.inventory=lodging.state.inventory.filter(r=>r.itemId!=="coins");
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),lodging);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(16,17);
 async function objectPanel(id){
  await page.evaluate(()=>document.querySelector("#interactBtn").click());
  await page.locator("#objectPanel").waitFor({state:"visible"});
  const select=page.locator("#nearbyInteractionTarget");if(await select.count())await select.selectOption(id);
 }
 const money=p=>p.state.inventory.filter(r=>r.itemId==="coins").reduce((n,r)=>n+r.quantity,0),absolute=p=>(p.state.clock.day-1)*1440+p.state.clock.hour*60+p.state.clock.minute;
 await objectPanel(bedId);await page.locator("#objectPanel").getByRole("button",{name:"Śpij (8 godz.) — 2 monety",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Brakuje 2 monet/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const unpaid=await save();assert.equal(money(unpaid),0);assert.ok(absolute(unpaid)-absolute(lodging)<10);
 const funded=structuredClone(unpaid);funded.state.inventory.push({itemId:"coins",quantity:5,owner:"gracz",legal:"legal"});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),funded);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(16,17);
 await objectPanel(bedId);await page.locator("#objectPanel").getByRole("button",{name:"Śpij (8 godz.) — 2 monety",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Przespano 8 godzin/);
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.objectActionClip==="sleep"&&d.playerClip==="sleep"&&Number(d.objectActionFrame)>=1;},{},{timeout:20000});
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const rested=await save();assert.equal(money(rested),3);assert.ok(absolute(rested)-absolute(funded)>=480);assert.equal(rested.state.objects[bedId].receipts[0].quantity,2);
 const depositRoute=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("brzezina_001.b001.f1"),start=17*s.width+16,goal=16*s.width+18,q=[start],seen=new Map([[start,null]]);
  for(let i=0;i<q.length&&!seen.has(goal);i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy,key] of [[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]]){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});q.push(n);}}
  if(!seen.has(goal))throw Error("No path in guest room");const steps=[];for(let k=goal;k!==start;k=seen.get(k).prev)steps.push(seen.get(k));return steps.reverse();
 });
 for(const s of depositRoute){await page.keyboard.press(s.key);await at(s.x,s.y);}
 await objectPanel(chestId);if(await page.locator("#objectPanel").getByRole("button",{name:"Otwórz",exact:true}).count())await page.locator("#objectPanel").getByRole("button",{name:"Otwórz",exact:true}).click();
 const row=page.locator('#objectPanel .object-transfer[data-direction="put"]').filter({hasText:harvest.name});await row.getByRole("button",{name:"Odłóż",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const deposited=await save();assert.equal(quantity(deposited),quantity(rested)-1);assert.equal(deposited.state.objects[chestId].loot[0].quantity,1);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(18,16);
 await objectPanel(chestId);
 await page.locator('#objectPanel .object-transfer[data-direction="take"]').filter({hasText:harvest.name}).getByRole("button",{name:"Zabierz",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const recovered=await save();assert.equal(quantity(recovered),quantity(rested));assert.equal(recovered.state.objects[chestId].loot.length,0);assert.equal(money(recovered),3);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R2A: actual paid sleep, safe failed payment, physical guest deposit, reload and retrieval PASS");
 // DEV fixture at the authored public well approach. Exercise the real interaction UI.
 const waterFixture=structuredClone(recovered);
 Object.assign(waterFixture.state.player,{map:"brzezina_001",floor:0,x:52,y:51,z:0});
 Object.assign(waterFixture.state.camera,{x:52.5,y:51.5,zoom:1});
 waterFixture.state.player.vitals.hydration=20;
 waterFixture.state.inventory=waterFixture.state.inventory.filter(r=>r.itemId!=="water-flask");
 waterFixture.state.inventory.push({itemId:"water-flask",waterPortions:0,owner:"gracz",legal:"legal"});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),waterFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(52,51);
 await objectPanel("brzezina_001.out062");
 await page.locator("#objectPanel").getByRole("button",{name:"Napij się ze studni",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Napełnij bukłak (0/3)",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Napełniono bukłak: 3 porcje/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const watered=await save();assert.ok(watered.state.player.vitals.hydration>40);assert.equal(watered.state.inventory.find(r=>r.itemId==="water-flask").waterPortions,3);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(52,51);
 const waterReload=await save();assert.equal(waterReload.state.inventory.find(r=>r.itemId==="water-flask").waterPortions,3);
 await objectPanel("brzezina_001.out062");await page.locator("#objectPanel").getByRole("button",{name:"Napełnij bukłak (3/3)",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Bukłak jest pełny/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R2B: public well drink/refill via UI, full flask refusal, reload PASS");
 // DEV fixture at the inn's authored stove approach, retaining the actual paid lodging.
 const fireFixture=structuredClone(waterReload),fireId="brzezina_001.b001.f0.o2";
 Object.assign(fireFixture.state.player,{map:"brzezina_001.b001.f0",floor:0,x:5,y:20,z:0});
 Object.assign(fireFixture.state.camera,{x:5.5,y:20.5,zoom:1});
 fireFixture.state.player.vitals.comfort=30;
 fireFixture.state.inventory=fireFixture.state.inventory.filter(r=>r.itemId!=="wood");
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),fireFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(5,20);
 await objectPanel(fireId);
 await page.locator("#objectPanel").getByRole("button",{name:"Rozpal — 1 drewno",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Potrzebujesz 1 szt. drewna/);
 assert.notEqual(await page.locator("#world").getAttribute("data-object-action-clip"),"light_fire");
 await page.locator("#objectPanel").getByRole("button",{name:"Kup drewno — 2 monety",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Kupiono 1 drewno/);
 await page.locator("#objectPanel").getByRole("button",{name:"Rozpal — 1 drewno",exact:true}).click();
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.objectActionClip==="light_fire"&&d.playerClip==="light_fire"&&Number(d.objectActionFrame)>=1;},{},{timeout:20000});
 await page.screenshot({path:"qa-artifacts/brzezina/player-light-fire.png"});
 await page.locator("#objectPanel").getByRole("button",{name:"Ogrzej się (10 min)",exact:true}).click();
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.objectActionClip==="warm"&&d.playerClip==="warm"&&Number(d.objectActionFrame)>=1;},{},{timeout:20000});
 assert.match(await page.locator("#objectPanel").textContent(),/Ogrzewanie: 10 minut/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const burning=await save();assert.equal(money(burning),1);assert.equal(burning.state.objects[fireId].fireStock,11);
 assert.equal(burning.state.inventory.some(r=>r.itemId==="wood"),false);assert.equal(burning.state.player.vitals.comfort,35);
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaFires==="1");
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(5,20);
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaFires==="1");
 const fireReload=await save();assert.equal(fireReload.state.objects[fireId].fireUntil,burning.state.objects[fireId].fireUntil);
 await objectPanel(fireId);await page.locator("#objectPanel").getByRole("button",{name:"Zgaś palenisko",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaFires==="0");
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R2C: actual fuel purchase, ignition, comfort, glow, reload and extinguishing PASS");
 // DEV fixture at the guest side of the bar; real purchase and dining actions.
 const diningFixture=structuredClone(await save()),barId="brzezina_001.b001.f0.o1",tableId="brzezina_001.b001.f0.o5";
 Object.assign(diningFixture.state.player,{map:"brzezina_001.b001.f0",floor:0,x:14,y:14,z:0});
 Object.assign(diningFixture.state.camera,{x:14.5,y:14.5,zoom:1});
 Object.assign(diningFixture.state.player.vitals,{satiety:30,hydration:30});
 diningFixture.state.inventory=diningFixture.state.inventory.filter(r=>!["coins","bread","cheese"].includes(r.itemId));
 diningFixture.state.inventory.push({itemId:"coins",quantity:7,owner:"gracz",legal:"legal"});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),diningFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(14,14);
 await objectPanel(barId);
 await page.locator("#objectPanel").getByRole("button",{name:"Kup: Chleb — 3 monety",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Kup: Ser — 4 monety",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Kup: Chleb — 3 monety",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Brakuje 3 monet/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const ordered=await save();assert.equal(money(ordered),0);assert.equal(ordered.state.objects[barId].foodStock.bread,11);assert.equal(ordered.state.objects[barId].foodStock.cheese,7);
 const diningRoute=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),s=mfsScene("brzezina_001.b001.f0"),start=14*s.width+14,goal=9*s.width+15,q=[start],seen=new Map([[start,null]]);
  for(let i=0;i<q.length&&!seen.has(goal);i++){const k=q[i],x=k%s.width,y=Math.floor(k/s.width);for(const [dx,dy,key] of [[1,0,"ArrowRight"],[-1,0,"ArrowLeft"],[0,1,"ArrowDown"],[0,-1,"ArrowUp"]]){const nx=x+dx,ny=y+dy,n=ny*s.width+nx;if(s.blocked(nx,ny)||s.portals.has(n)||s.doors.has(n)||seen.has(n))continue;seen.set(n,{prev:k,x:nx,y:ny,key});q.push(n);}}
  if(!seen.has(goal))throw Error("No path from bar to table");const steps=[];for(let k=goal;k!==start;k=seen.get(k).prev)steps.push(seen.get(k));return steps.reverse();
 });
 for(const s of diningRoute){await page.keyboard.press(s.key);await at(s.x,s.y);}
 await objectPanel(tableId);
 await page.locator("#objectPanel").getByRole("button",{name:"Zjedz: Chleb (1 szt.)",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Zjedzono: Chleb/);
 await page.locator("#objectPanel").getByRole("button",{name:"Napij się z bukłaka (3 porcje)",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const dined=await save();assert.equal(dined.state.inventory.some(r=>r.itemId==="bread"),false);assert.equal(dined.state.inventory.find(r=>r.itemId==="cheese").quantity,1);assert.equal(dined.state.inventory.find(r=>r.itemId==="water-flask").waterPortions,2);assert.ok(dined.state.player.vitals.satiety>40);assert.ok(dined.state.player.vitals.hydration>45);assert.ok(absolute(dined)-absolute(ordered)>=10);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(15,9);
 const diningReload=await save();assert.deepEqual(diningReload.state.objects[barId].foodStock,dined.state.objects[barId].foodStock);assert.equal(diningReload.state.inventory.some(r=>r.itemId==="bread"),false);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R2D: actual bar purchase, walking to table, meal and water, finite stock, save/reload PASS");
 // DEV fixture at a real public tree approach; use real interaction button.
 const forest=await page.evaluate(async()=>{
  const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),release=document.documentElement.innerHTML.match(/game-r(\d+)\.js\?v=\d+/)?.[1],{forestryActions}=await import("/systems/brzezina-forestry-r"+release+".js?v="+release),sc=mfsScene("brzezina_001");
  for(const o of sc.records.values())if(o.type==="tree")for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const p={map:sc.id,floor:0,x:o.geometry.x+dx,y:o.geometry.y+dy};if(forestryActions({player:p,objects:{}},o).length)return {id:o.id,...p};}
  throw Error("No public forestry station");
 });
 const forestFixture=structuredClone(diningReload);
 Object.assign(forestFixture.state.player,{map:forest.map,floor:0,x:forest.x,y:forest.y,z:0});
 Object.assign(forestFixture.state.camera,{x:forest.x+.5,y:forest.y+.5,zoom:1});
 Object.assign(forestFixture.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
 forestFixture.state.inventory=forestFixture.state.inventory.filter(r=>!["axe","wood"].includes(r.itemId));
 forestFixture.state.inventory.push({uid:"item.999",itemId:"axe",quantity:1,condition:100,owner:"gracz",legal:"legal"});
 forestFixture.state.equipment={mainHand:"item.999"};
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),forestFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(forest.x,forest.y);
 await objectPanel(forest.id);
 await page.locator("#objectPanel").getByRole("button",{name:"Ścinaj drzewo (30 min)",exact:true}).click();
 assert.match(await page.locator("#objectPanel").textContent(),/Ścięto drzewo/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const felled=await save();assert.equal(felled.state.objects[forest.id].felled,true);assert.equal(felled.state.inventory.find(r=>r.itemId==="wood").quantity,3);assert.equal(felled.state.inventory.find(r=>r.itemId==="axe").condition,95);assert.equal(felled.state.player.gatheringSkills.forestry.xp,1);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",mode);await at(forest.x,forest.y);
 await objectPanel(forest.id);assert.match(await page.locator("#objectPanel").textContent(),/Pień po wycince/);
 assert.equal(await page.locator("#objectPanel").getByRole("button",{name:"Ścinaj drzewo (30 min)",exact:true}).count(),0);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R3A actual felling, wear, XP, stump and renderer reload PASS");
 // R3B: real paid agreement and care; advance only the test fixture clock to the growth boundary.
 const farmFixture=structuredClone(await save()),farmMarker="brzezina_001.out114",farmKey="farm-cycle:brzezina_001.p011";
 Object.assign(farmFixture.state.player,{map:"brzezina_001",floor:0,x:39,y:97,z:0});
 Object.assign(farmFixture.state.camera,{x:39.5,y:97.5,zoom:1});
 Object.assign(farmFixture.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
 farmFixture.state.inventory=farmFixture.state.inventory.filter(r=>!["coins","grain"].includes(r.itemId));
 farmFixture.state.inventory.push({itemId:"coins",quantity:24,owner:"gracz",legal:"legal"});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),farmFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(39,97);
 await objectPanel(farmMarker);
 await page.locator("#objectPanel").getByRole("button",{name:"Zawrzyj umowę uprawową — 12 monet",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Pielęgnuj uprawę (30 min)",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const cultivated=await save();assert.equal(money(cultivated),12);assert.equal(cultivated.state.objects[farmKey].tended,true);
 const cropReady=cultivated.state.objects[farmKey].readyAt;cultivated.state.clock={day:Math.floor(cropReady/1440)+1,hour:Math.floor(cropReady%1440/60),minute:cropReady%60};
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),cultivated);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",mode);await at(39,97);
 await objectPanel(farmMarker);
 await page.locator("#objectPanel").getByRole("button",{name:"Zbierz plon (30 min)",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zawrzyj umowę uprawową — 12 monet",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zasiej pszenicę — 4 ziarna (30 min)",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const planted=await save();assert.equal(money(planted),0);assert.equal(planted.state.inventory.find(r=>r.itemId==="grain").quantity,8);assert.equal(planted.state.objects[farmKey].phase,"planted");assert.equal(planted.state.player.gatheringSkills.farming.xp,3);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R3B: contract, care, clock fixture, harvest and sow PASS");
 // R3C: purchase real equipment and bait at the inn; move a DEV fixture to a valid bank.
 const fishingFixture=structuredClone(planted);
 Object.assign(fishingFixture.state.player,{map:"brzezina_001.b001.f0",floor:0,x:14,y:14,z:0});
 Object.assign(fishingFixture.state.camera,{x:14.5,y:14.5,zoom:1});
 fishingFixture.state.inventory=fishingFixture.state.inventory.filter(r=>!["coins","grain","fishing-rod","river-fish"].includes(r.itemId));
 fishingFixture.state.inventory.push({itemId:"coins",quantity:20,owner:"gracz",legal:"legal"});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),fishingFixture);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate,true);await at(14,14);
 await objectPanel("brzezina_001.b001.f0.o1");
 await page.locator("#objectPanel").getByRole("button",{name:"Kup: Wędka — 8 monety",exact:true}).click();
 for(let i=0;i<4;i++)await page.locator("#objectPanel").getByRole("button",{name:"Kup: Ziarno — 3 monety",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const fishingGear=await save();assert.equal(money(fishingGear),0);
 const bank=await page.evaluate(async()=>{const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),{fishingSpot}=await import("/systems/brzezina-fishing.js?v=1.0.0"),s=mfsScene("brzezina_001");for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const spot=fishingSpot({player:{map:s.id,floor:0,x,y}});if(spot)return spot;}throw Error("No public bank");});
 fishingGear.state.inventory.sort((a,b)=>Number(b.itemId==="fishing-rod")-Number(a.itemId==="fishing-rod"));
 Object.assign(fishingGear.state.player,{map:"brzezina_001",floor:0,x:bank.x,y:bank.y,z:0});Object.assign(fishingGear.state.camera,{x:bank.x+.5,y:bank.y+.5,zoom:1});
 Object.assign(fishingGear.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
 await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),fishingGear);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",mode);await at(bank.x,bank.y);
 async function openFishing(){await page.evaluate(()=>document.querySelector("#interactBtn").click());const select=page.locator("#nearbyInteractionTarget");if(await select.count())await select.selectOption("fishing:"+bank.id);await page.locator("#objectPanel").getByRole("heading",{name:"Łowisko rzeczne"}).waitFor();}
 await openFishing();assert.match(await page.locator("#objectPanel").textContent(),/Wyposaż wędkę/);await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 await page.locator('#quickSlots button[aria-label*="Wędka"]').click();
 await page.waitForFunction(()=>document.querySelector("#world").dataset.heldMain==="fishing-rod",{},{timeout:20000});
 for(let i=0;i<3;i++){
  await page.keyboard.press("KeyF");
  await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.playerClip==="fish"&&d.objectActionClip==="fish"&&d.heldMain==="fishing-rod";},{},{timeout:20000});
  await page.waitForFunction(()=>document.querySelector("#world").dataset.objectActionPending==="false",{},{timeout:20000});
 }
 await page.keyboard.press("KeyF");await page.waitForFunction(()=>document.querySelector("#toast").textContent.includes("Łowisko wyczerpane"));
 await openFishing();assert.match(await page.locator("#objectPanel").textContent(),/0\/3/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const caught=await save();assert.equal(caught.state.inventory.find(r=>r.itemId==="river-fish").quantity,3);assert.equal(caught.state.inventory.find(r=>r.itemId==="fishing-rod").condition,94);assert.equal(caught.state.player.gatheringSkills.fishing.xp,3);assert.equal(caught.state.player.gatheringSkills.farming.xp,3);
 await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",alternate);await at(bank.x,bank.y);await openFishing();
 assert.match(await page.locator("#objectPanel").textContent(),/0\/3/);
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R3C: real shop, three catches, exhaustion and reload PASS");
 // R3D: actual recipe buttons at authored stations, preserving fishing progress.
 let craftSave=await save();
 craftSave.state.inventory=craftSave.state.inventory.filter(r=>!["wood","grain","coins","plank","flour","cooked-fish"].includes(r.itemId));
 craftSave.state.inventory.push({itemId:"wood",quantity:2,owner:"gracz",legal:"legal"},{itemId:"grain",quantity:1,owner:"gracz",legal:"legal"},{itemId:"coins",quantity:2,owner:"gracz",legal:"legal"});
 const stations=await page.evaluate(async()=>{const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),{RECIPES}=await import("/systems/brzezina-crafting.js?v=1.0.0");return RECIPES.slice(0,3).map(r=>{const map=r.pilot.split(".").slice(0,-1).join("."),o=mfsScene(map).records.get(r.pilot),p=o.stations.find(s=>s.action===r.station).approach;return {map,id:o.id,x:p.x,y:p.y,label:r.label+(r.fee?" — "+r.fee+" moneta":"")};});});
 for(let i=0;i<stations.length;i++){
  const st=stations[i];Object.assign(craftSave.state.player,{map:st.map,floor:0,x:st.x,y:st.y,z:0});Object.assign(craftSave.state.camera,{x:st.x+.5,y:st.y+.5,zoom:1});Object.assign(craftSave.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
  if(i===2){const c=craftSave.state.clock,n=(c.day-1)*1440+c.hour*60+c.minute;craftSave.state.objects["brzezina_001.b001.f1.o1"]={lodgingUntil:n+120};craftSave.state.objects[st.id]={fireUntil:n+60};}
  await page.evaluate(payload=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload)),craftSave);
  await page.reload({waitUntil:"domcontentloaded"});await menu();await start("#mainDev",i%2?mode:alternate,true);await at(st.x,st.y);await objectPanel(st.id);
  await page.locator("#objectPanel").getByRole("button",{name:"Otwórz warsztat",exact:true}).click();
  await page.locator("#craftConfirm").click();
  assert.match(await page.locator("#craftStatus").textContent(),/Wytworzono/);
  await page.waitForFunction(clip=>{const d=document.querySelector("#world").dataset;return d.objectActionClip===clip&&d.playerClip===clip&&Number(d.objectActionFrame)>=1;},["saw","mill","cook"][i],{timeout:20000});
  await page.locator("#craftPanel").getByRole("button",{name:"Wróć",exact:true}).click();
  await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();craftSave=await save();
 }
 for(const id of ["plank","flour","cooked-fish"])assert.equal(craftSave.state.inventory.find(r=>r.itemId===id).quantity,1);
 assert.equal(craftSave.state.inventory.find(r=>r.itemId==="river-fish").quantity,2);assert.equal(money(craftSave),0);
 for(const id of ["carpentry","milling","cooking"])assert.equal(craftSave.state.player.craftingSkills[id].xp,1);
 assert.equal(craftSave.state.player.gatheringSkills.fishing.xp,3);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 console.log("Brzezina R3D actual recipe buttons, payment, heat and reload PASS");
 assert.deepEqual(errors,[]);
 console.log("Brzezina "+mode+" mobile Chromium: "+route.length+" actual walking steps, enter/exit b010, save/reload and campaign isolation PASS");
}finally{await browser.close();}

