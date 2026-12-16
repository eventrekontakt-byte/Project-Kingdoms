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
 if(mode==="ages"){assert.equal(await page.locator("#world").getAttribute("data-brzezina-profile"),"rural-temperate");assert.equal(await page.locator("#world").getAttribute("data-brzezina-profile-version"),"8");assert.equal(await page.locator("#world").getAttribute("data-brzezina-seed"),"1112693303");assert.equal(await page.locator("#world").getAttribute("data-brzezina-occupational"),"61");assert.equal(await page.locator("#world").getAttribute("data-brzezina-hydro-assets"),"4");}
 await page.waitForFunction(()=>{const d=document.querySelector("#world").dataset;return d.brzezinaTerrain==="ready"&&d.brzezinaTerrainLod==="detail"&&Number(d.brzezinaTerrainChunks)>0&&Number(d.brzezinaTerrainCache)<=12;});
 await mkdir("qa-artifacts/brzezina",{recursive:true});
 await page.screenshot({path:"qa-artifacts/brzezina/terrain-start.png"});
 assert.ok(Number(await page.locator("#world").getAttribute("data-brzezina-dressing"))>400);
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
 await page.screenshot({path:"qa-artifacts/brzezina/interior.png"});
 await page.keyboard.press("ArrowRight");await at(44,64);
 await page.waitForFunction(()=>document.querySelector("#world").dataset.brzezinaArt==="ready");
 const returned=await save();assert.deepEqual([returned.state.player.map,returned.state.player.x,returned.state.player.y],["brzezina_001",44,64]);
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
 const switched=await save();assert.deepEqual([switched.state.player.map,switched.state.player.x,switched.state.player.y],["brzezina_001",44,64]);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-campaigns-v1")),campaigns);
 assert.deepEqual(errors,[]);
 console.log("Brzezina "+mode+" mobile Chromium: "+route.length+" actual walking steps, enter/exit b010, save/reload and campaign isolation PASS");
}finally{await browser.close();}
