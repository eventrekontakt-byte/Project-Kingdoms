import {PERKS} from "../systems/progression.js";
import {SPECIALIZATIONS} from "../systems/specializations.js";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,unlink,symlink,utimes,readFile} from "node:fs/promises";
const mode=process.env.BRZEZINA_RENDERER||"ages";
const gameUrl=process.env.KINGDOMS_GAME_URL||"http://127.0.0.1:8000/";
const browser=await chromium.launch({headless:true});
const errors=[],logs=[];
const page=await browser.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:process.env.KINGDOMS_LIVE_SW==="1"?"allow":"block"});
page.on("pageerror",e=>errors.push(String(e)));
page.on("console",m=>{if(m.type()==="error")logs.push(m.text());});
const read=()=>page.evaluate(()=>{
 const d=document.querySelector("#world").dataset;
 return {version:document.querySelector("#status").textContent,coordinates:document.querySelector("#coordinates").textContent,clock:document.querySelector("#clock").textContent,runtime:d.brzezinaNpcTotal,local:d.brzezinaNpcMap,rendered:d.brzezinaNpcInFrame,sprites:d.npcSprites,error:d.brzezinaNpcError,book:document.querySelector("#villageDevBook").textContent,stats:document.querySelector("#npcStats").textContent};
});
const save=async()=>{
 await page.evaluate(()=>document.querySelector("#saveBtn").click());
 return page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-dev-sandbox-v1")));
};
async function startup(interior=false){
 await page.goto(gameUrl,{waitUntil:"domcontentloaded"});
 await page.locator("#bootContinueButton").click({timeout:120000});
 await page.locator("#narrativeScreen").waitFor({state:"visible"});
 await page.locator("#narrativeSkip").click();
 await page.waitForFunction(()=>document.body.dataset.startup==="menu"&&!document.querySelector("#mainNew").disabled,{},{timeout:60000});
 await page.locator("#mainDevMenu").click();await page.locator("#brzezinaRenderer").selectOption(mode);
 await page.locator("#mainBrzezina").click();
 await page.waitForFunction(interior=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&(interior?document.querySelector("#world").dataset.interiorArt==="ready":document.querySelector("#world").dataset.brzezinaArt==="ready"),interior,{timeout:120000});
}
const point=async loc=>{const box=await loc.boundingBox();assert.ok(box,"Drag source and target must be rendered");return {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)};};
async function mouseDrag(from,to,root,valid=true){
 await from.scrollIntoViewIfNeeded();await to.scrollIntoViewIfNeeded();
 const a=await point(from),b=await point(to);
 await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:10});
 await root.locator(".item-drag-ghost").waitFor({state:"visible"});
 if(valid)assert.ok(await root.locator(".item-drop-target").count(),"Drop target must highlight");
 await page.mouse.up();await root.locator(".item-drag-ghost").waitFor({state:"detached"});
}
async function touchDrag(from,to,root){
 await from.scrollIntoViewIfNeeded();await to.scrollIntoViewIfNeeded();const a=await point(from),b=await point(to);
 const cdp=await page.context().newCDPSession(page);
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 try{
  await send("touchStart",[{...a,id:1}]);await root.locator(".item-drag-ghost").waitFor({state:"visible",timeout:3000});
  for(let i=1;i<=5;i++)await send("touchMove",[{x:Math.round(a.x+(b.x-a.x)*i/5),y:Math.round(a.y+(b.y-a.y)*i/5),id:1}]);
  await page.waitForFunction(el=>Boolean(el.closest(".item-drop-target")),await to.elementHandle(),{timeout:3000});
  await send("touchEnd",[]);await root.locator(".item-drag-ghost").waitFor({state:"detached"});
 }finally{await cdp.detach();}
}
try{
 await mkdir("qa-artifacts/brzezina-npc",{recursive:true});
 await page.addInitScript(()=>localStorage.setItem("kingdoms-tutorial-v1",JSON.stringify({enabled:false,seen:[]})));
 if(process.env.KINGDOMS_UPGRADE_LINK){
  await page.goto(gameUrl+"?prior-release=195",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:120000});
  const before=await page.evaluate(async()=>{
   localStorage.setItem("kingdoms-test-preserve","preserved");
   const catalog=await fetch("./assets/catalogs/items/item-catalog.js?v=1.3.1").then(r=>r.text());
   return {title:document.title,hasIron:catalog.includes('"iron-bar":')};
  });
  assert.match(before.title,/0\.3\.195/);assert.equal(before.hasIron,false);
  console.log("OLD WORKER ACTIVE",JSON.stringify(before));
  // Switch the served site behind the real old controlling worker, like Pages.
  const link=process.env.KINGDOMS_UPGRADE_LINK;
  // The earlier checkout of the new release can have an older mtime than the
  // second checkout. Make the static server's Last-Modified reflect deployment.
  await utimes("index.html",new Date(),new Date());
  await utimes("service-worker.js",new Date(),new Date());
  await unlink(link);await symlink(process.cwd(),link,"dir");
  errors.length=0;logs.length=0;
 }
 await startup();
 if(process.env.KINGDOMS_UPGRADE_LINK){
  const upgraded=await page.evaluate(async()=>{
   const channel=new MessageChannel(),version=await new Promise(resolve=>{
    const timeout=setTimeout(()=>resolve(null),5000);
    channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data?.version);};
    navigator.serviceWorker.controller.postMessage({type:"BOOT_VERSION"},[channel.port2]);
   });
   const catalog=await fetch("./assets/catalogs/items/item-catalog.js?v=1.3.1").then(r=>r.text());
   return {title:document.title,version,hasIron:catalog.includes('"iron-bar":'),save:localStorage.getItem("kingdoms-test-preserve")};
  });
  console.log("HOT WORKER UPGRADE",JSON.stringify(upgraded));
  assert.equal(upgraded.title,(await readFile("index.html","utf8")).match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(upgraded.version,(await readFile("service-worker.js","utf8")).match(/const CACHE_VERSION="([^"]+)"/)[1]);assert.equal(upgraded.hasIron,true);assert.equal(upgraded.save,"preserved");
 }
 console.log("SPAWN",JSON.stringify(await read()),"ERRORS",JSON.stringify(errors),"CONSOLE",JSON.stringify(logs.slice(-10)));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/spawn.png"});
 await page.evaluate(()=>document.querySelector("#openCharacter").click());
 await page.locator("#characterPanel").waitFor({state:"visible"});
 assert.match(await page.locator("#characterLevel").textContent(),/Poziom 1 \/ 100/);
 assert.equal(await page.locator("#characterDevelop button:disabled").count(),8);
 await page.locator("#characterPerkDetails summary").click();
 assert.equal(await page.locator("#characterPerks [data-perk]").count(),PERKS.length);
 assert.equal(await page.locator("#characterPerks button:disabled").count(),PERKS.length);
 await page.locator("#characterSpecializationDetails summary").click();assert.equal(await page.locator("#characterSpecializations button:disabled").count(),SPECIALIZATIONS.filter(s=>s.group==="combat").length);
 await page.locator("#characterSpecializationFilter").selectOption("craft");assert.equal(await page.locator("#characterSpecializations button:disabled").count(),SPECIALIZATIONS.filter(s=>s.group==="craft").length);
 await page.locator("#characterClose").click();
 await page.locator("#characterPanel").waitFor({state:"hidden"});
 const fresh=await read();
 assert.equal(fresh.runtime,"23","All nineteen residents and four visitors must be registered");
 assert.ok(Number(fresh.local)>=7,"At 8 AM at least seven NPCs on the street");
 assert.ok(Number(fresh.rendered)>0,"Lena must be drawn at spawn");
 assert.equal(fresh.error,"");
 const data=await save();
 assert.equal(Object.keys(data.state.brzezina.routines).length,19);assert.equal(data.state.player.progression.totalXP,0);
 console.log("LIVE SAVE",JSON.stringify({clock:data.state.clock,lena:data.state.brzezina.routines.scout,npcRecords:Object.keys(data.state.npcPopulations.maps.brzezina_001.people).length}));
 // Click an actual distant character on the map: a route, never an old
 // panel, and no automatic conversation when the route reaches the NPC.
 const canvas=await page.locator("#world").boundingBox(),camera=data.state.camera,lena=data.state.brzezina.routines.scout;
 assert.equal(Math.abs(lena.x-data.state.player.x)+Math.abs(lena.y-data.state.player.y),2);
 await page.mouse.click(canvas.x+canvas.width/2+(lena.x+.5-camera.x)*32*camera.zoom,canvas.y+canvas.height/2+(lena.y+.5-camera.y)*32*camera.zoom);
 await page.waitForFunction(()=>document.querySelector("#world").dataset.routeLength==="0"&&document.querySelector("#world").dataset.playerMoving==="false");
 assert.equal(await page.locator("#objectPanel").count(),0);
 assert.equal(await page.locator("#npcDialoguePanel").count(),0);
 const adjacent=await save();
 assert.equal(Math.abs(lena.x-adjacent.state.player.x)+Math.abs(lena.y-adjacent.state.player.y),1);
 // Attempt to move onto an occupied tile using the same controller path.
 const dx=lena.x-adjacent.state.player.x,dy=lena.y-adjacent.state.player.y;
 await page.keyboard.press(dx===1?"ArrowRight":dx===-1?"ArrowLeft":dy===1?"ArrowDown":"ArrowUp");
 assert.equal(await page.locator("#npcDialoguePanel").count(),0);
 assert.equal(await page.locator("#objectPanel").count(),0);
 const afterCollision=await save();
 assert.deepEqual([afterCollision.state.player.x,afterCollision.state.player.y],[adjacent.state.player.x,adjacent.state.player.y]);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 const dialogue=page.locator("#npcDialoguePanel");
 await dialogue.waitFor({state:"visible"});
 assert.equal(await dialogue.getAttribute("class"),"kingdoms-dialogue");
 assert.equal(await page.locator("#objectPanel").count(),0);
 assert.match(await dialogue.textContent(),/Lena/);
 assert.equal(await page.locator("#dialoguePortrait").count(),1);
 await page.waitForFunction(()=>document.querySelector("#dialoguePortrait")?.dataset.ready==="true",{},{timeout:20000});
 assert.ok(await dialogue.locator(".dialogue-choice-number").count()>0);
 console.log("CONTACT", (await dialogue.textContent()).slice(0,600));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/contact.png"});
 assert.equal(await dialogue.getByRole("button",{name:"Przekażę ostrzeżenie",exact:true}).count(),0);
 assert.equal(await dialogue.getByRole("button",{name:"Handluj",exact:true}).count(),0);
 await dialogue.locator('[data-dialogue-choice="greeting"]').click();
 await dialogue.getByRole("button",{name:"Co dzieje się we wsi?",exact:true}).click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/poborców/);
 assert.equal(await page.locator("#objectPanel").count(),0);
 await dialogue.getByRole("button",{name:"Wróć do rozmowy",exact:true}).click();
 await dialogue.locator('[data-dialogue-choice="quest"]').click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/Kupcy wrócili/);
 assert.ok((await dialogue.locator("#dialogueSpeech").textContent()).length>180);
 await dialogue.locator('[data-dialogue-choice="quest-detail"]').click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/zachodnia droga/);
 await dialogue.getByRole("button",{name:"Przekażę ostrzeżenie",exact:true}).click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/Sołtys nazywa się Dobromir/);
 await dialogue.getByRole("button",{name:"Wróć do rozmowy",exact:true}).click();
 await dialogue.getByRole("button",{name:"Porozmawiaj",exact:true}).click();
 await dialogue.getByRole("button",{name:"Czym się zajmujesz?",exact:true}).click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/zachodnim trakcie/);
 await dialogue.locator('[data-dialogue-choice="difficulty"]').click();
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/ostrzeżenie/);
 await dialogue.getByRole("button",{name:"Co o mnie myślisz?",exact:true}).click();
 assert.ok((await dialogue.locator("#dialogueSpeech").textContent()).trim().length>0);
 await dialogue.getByRole("button",{name:"Wróć do rozmowy",exact:true}).click();
 await page.keyboard.press("Escape");
 await dialogue.waitFor({state:"detached"});
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await dialogue.waitFor({state:"visible"});
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/znowu się spotykamy|Pamiętam/);
 assert.equal(await dialogue.locator('[data-dialogue-choice="quest"]').count(),0);
 await page.keyboard.press("Escape");await dialogue.waitFor({state:"detached"});
 const afterDialogue=await save();
 assert.equal(afterDialogue.state.brzezina.stage,1);
 console.log("NPC real browser and shared dialogue PASS",mode);
 // Real Wera trade using the same universal dialogue, with a saved adjacent
 // player position and coins. The test only changes its disposable browser save.
 const tradeData=structuredClone(data);
 const vendor=tradeData.state.brzezina.routines.inn;
 const stand=await page.evaluate(async({vendor,routines})=>{
  const {loadBrzezinaDev}=await import("./engine/mfs/brzezina-dev.js?v=1.0.0");
  const {bundle}=await loadBrzezinaDev(new URL("./maps/",location.href).href);
  const scene=bundle.scenes.get(vendor.map);
  return [[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy])=>({map:vendor.map,x:vendor.x+dx,y:vendor.y+dy,floor:0})).find(t=>!scene.blocked(t.x,t.y)&&!scene.portals.has(t.y*scene.width+t.x)&&!Object.values(routines).some(n=>n.map===t.map&&n.x===t.x&&n.y===t.y));
 },{vendor,routines:tradeData.state.brzezina.routines});
 assert.ok(stand);
 Object.assign(tradeData.state.player,stand);tradeData.state.camera={x:stand.x+.5,y:stand.y+.5,zoom:1};
 await page.evaluate(async payload=>{
  const {normalizeInventory}=await import("./systems/inventory.js?v=1.2.0");
  payload.state.inventory=normalizeInventory([{itemId:"coins",quantity:100},{itemId:"cheese",quantity:3},{itemId:"sword"},{itemId:"cheese",quantity:2,quality:"masterwork",condition:83,creator:"Bohater",origin:"estate.dairy",customName:"Ser z posiadłości"}]);delete payload.state.inventoryLayout;payload.state.equipment={};
  localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(payload));
 },tradeData);
 await startup();
 // Move whole inventory cards using real mouse and touchscreen gestures.
 const initialInv=await save(),coinUid=initialInv.state.inventory.find(r=>r.itemId==="coins").uid,cheeseUid=initialInv.state.inventory.find(r=>r.itemId==="cheese").uid,swordUid=initialInv.state.inventory.find(r=>r.itemId==="sword").uid;
 const pack=page.locator("#inventoryPanel"),card=uid=>pack.locator('#inventoryList [data-uid="'+uid+'"]'),cell=i=>pack.locator('#inventoryList [data-inventory-position="'+i+'"]');
 const openPack=async()=>{await page.evaluate(()=>document.querySelector("#openInventory").click());await pack.waitFor({state:"visible"});};
 const closePack=async()=>{await pack.locator("#inventoryClose").click();await pack.waitFor({state:"hidden"});};
 await page.setViewportSize({width:1100,height:760});await openPack();
 assert.equal(await pack.locator("#inventorySort").inputValue(),"manual");assert.equal(await card(coinUid).getAttribute("data-inventory-position"),"0");
 await mouseDrag(card(coinUid),cell(4),pack);assert.equal(await card(coinUid).getAttribute("data-inventory-position"),"4");
 assert.equal(await cell(0).getAttribute("data-uid"),null,"Slot left behind must be empty");
 await mouseDrag(card(swordUid),pack.locator('[data-slot="mainHand"]'),pack);assert.equal(await pack.locator('[data-slot="mainHand"]').getAttribute("data-uid"),swordUid);
 await mouseDrag(pack.locator('[data-slot="mainHand"]'),cell(5),pack);assert.equal(await pack.locator('[data-slot="mainHand"]').getAttribute("data-filled"),"false");assert.equal(await card(swordUid).getAttribute("data-inventory-position"),"5");
 await closePack();
 await page.setViewportSize({width:390,height:844});await openPack();
 await touchDrag(card(coinUid),card(cheeseUid),pack);assert.equal(await card(coinUid).getAttribute("data-inventory-position"),"1");
 assert.equal(await card(cheeseUid).getAttribute("data-inventory-position"),"4");
 await page.screenshot({path:"qa-artifacts/brzezina-npc/inventory-drag.png"});await closePack();
 const laidOut=await save();assert.deepEqual(laidOut.state.inventory,initialInv.state.inventory);assert.deepEqual(laidOut.state.equipment,initialInv.state.equipment);
 assert.equal(laidOut.state.inventoryLayout.player[4].uid,cheeseUid);
 await page.setViewportSize({width:853,height:394});await startup();await openPack();
 assert.equal(await card(coinUid).getAttribute("data-inventory-position"),"1");assert.equal(await card(cheeseUid).getAttribute("data-inventory-position"),"4");
 await closePack();
 console.log("INVENTORY DRAG, SWAP, EQUIP, UNEQUIP, TOUCH AND SAVE PASS",mode);
 const beforeTrade=await save();
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await dialogue.waitFor({state:"visible"});
 assert.match(await dialogue.textContent(),/Wera/);
 assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/Witaj, gościu/);
 await dialogue.locator('[data-dialogue-choice="greeting"]').click();
 await dialogue.getByRole("button",{name:"Handluj",exact:true}).click();
 const trade=page.locator("#tradePanel");await trade.waitFor({state:"visible"});
 const bread=trade.locator('[data-trade-item="buy:bread"]');
 assert.equal(await bread.count(),1);
 await bread.locator("img").evaluate(img=>img.decode());
 assert.match(await bread.locator("img").getAttribute("src"),/icons-r03231\/bread\.png$/);
 // Wrong basket cancels the gesture without selecting or purchasing any item.
 await mouseDrag(bread,trade.locator('[data-trade-basket="sell"]'),trade,false);
 assert.equal(await trade.locator('[data-line="buy:bread"]').count(),0);
 await mouseDrag(bread,trade.locator('[data-trade-basket="buy"]'),trade);
 assert.equal(await trade.locator('[data-line="buy:bread"] input').inputValue(),"1");
 await bread.click();
 assert.equal(await trade.locator('[data-line="buy:bread"] input').inputValue(),"2");
 const visibleInScroll=el=>{const r=el.getBoundingClientRect(),g=el.closest('.trade-grid,.trade-basket-list').getBoundingClientRect();return r.top>=g.top-1&&r.bottom<=g.bottom+1;};
 assert.ok(await bread.evaluate(visibleInScroll),"Landscape: selected item must be fully visible inside its shelf");
 assert.ok(await trade.locator('[data-line="buy:bread"] input').evaluate(visibleInScroll),"Landscape: quantity field must not be clipped");
 await page.screenshot({path:"qa-artifacts/brzezina-npc/trade.png"});
 await page.setViewportSize({width:390,height:844});
 const cheese=trade.locator('[data-trade-item="sell:cheese"]');
 await touchDrag(cheese,trade.locator('[data-trade-basket="sell"]'),trade);
 assert.equal(await trade.locator('[data-line="sell:cheese"] input').inputValue(),"1");
 await touchDrag(trade.locator('[data-line="sell:cheese"] .trade-art'),trade.locator('[data-trade-shelf="sell"] .trade-grid'),trade);
 assert.equal(await trade.locator('[data-line="sell:cheese"]').count(),0);
 assert.ok(await trade.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1));
 assert.ok(await bread.evaluate(visibleInScroll));
 assert.ok(await trade.locator('[data-line="buy:bread"] input').evaluate(visibleInScroll));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/trade-portrait.png"});
 await page.setViewportSize({width:853,height:394});
 await trade.locator("#tradeConfirm").click();
 assert.match(await trade.locator("#tradeStatus").textContent(),/Kupiono/);
 assert.ok(await trade.locator("#tradeConfirm").isDisabled());
 await trade.locator("#tradeConfirm").evaluate(b=>b.click());
 // One specific crafted lot travels through the draggable trade UI and save.
 const craftedShelf=trade.locator('[data-action="sell"][data-item-id="cheese"][data-quality="masterwork"]');
 assert.equal(await craftedShelf.count(),1);
 assert.equal(await craftedShelf.getAttribute("data-condition"),"83");
 assert.match(await craftedShelf.getAttribute("aria-label"),/Mistrzowska.*83%.*Bohater.*estate.dairy/);
 await mouseDrag(craftedShelf,trade.locator('[data-trade-basket="sell"]'),trade);
 assert.match(await trade.locator('[data-quality="masterwork"] .trade-basket-quality').textContent(),/Mistrzowska.*83%/);
 await trade.locator("#tradeConfirm").click();
 assert.match(await trade.locator("#tradeStatus").textContent(),/Sprzedano/);
 const ownedLot=trade.locator('[data-action="buy"][data-item-id="cheese"][data-quality="masterwork"]');
 assert.equal(await ownedLot.count(),1);
 assert.equal(await ownedLot.getAttribute("data-creator"),"Bohater");
 await ownedLot.click();
 const readable=el=>el.scrollWidth<=el.clientWidth+1;
 assert.ok(await bread.locator(".trade-quality").evaluate(readable));
 assert.ok(await ownedLot.locator(".trade-quality").evaluate(readable));
 assert.ok(await trade.locator('[data-quality="masterwork"] .trade-basket-quality').evaluate(readable));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/trade-quality.png"});
 await trade.locator("#tradeConfirm").click();
 assert.match(await trade.locator("#tradeStatus").textContent(),/Kupiono/);
 console.log("QUALITY-SPECIFIC ITEM DRAG AND BUYBACK PASS",mode);
 await bread.click(); // Choosing, then closing must not spend any additional coins.
 await page.keyboard.press("Escape");await trade.waitFor({state:"detached"});
 await dialogue.waitFor({state:"visible"});
 await page.keyboard.press("Escape");await dialogue.waitFor({state:"detached"});
 const traded=await save();
 assert.equal(traded.state.inventory.filter(r=>r.itemId==="bread").reduce((n,r)=>n+r.quantity,0),2);
 assert.equal(traded.state.brzezina.market.shops.inn.stock.bread,beforeTrade.state.brzezina.market.shops.inn.stock.bread-2);
 assert.equal(traded.state.inventory.find(r=>r.itemId==="cheese").quantity,3);
 const craftedBack=traded.state.inventory.filter(r=>r.customName==="Ser z posiadłości");
 assert.equal(craftedBack.reduce((n,r)=>n+r.quantity,0),2);
 assert.ok(craftedBack.every(r=>r.quality==="masterwork"&&r.condition===83&&r.creator==="Bohater"&&r.origin==="estate.dairy"));
 assert.deepEqual(errors,[]);
 console.log("SHARED TRADE PASS",mode);
 // Finite mineral deposit, actual tool work, save and public forge fuel.
 const mineFixture=structuredClone(data);
 Object.assign(mineFixture.state.player,{map:"brzezina_001",x:15,y:51,floor:0,z:2});
 mineFixture.state.clock={day:1,hour:8,minute:0};mineFixture.state.paused=false;
 Object.assign(mineFixture.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
 mineFixture.state.player.gatheringSkills={};mineFixture.state.camera={x:15.5,y:51.5,zoom:1};
 await page.evaluate(async p=>{
  const {normalizeInventory}=await import("./systems/inventory.js?v=1.2.0");
  p.state.inventory=normalizeInventory([{itemId:"pickaxe"},{itemId:"coins",quantity:100},{itemId:"wood",quantity:2}]);p.state.equipment={mainHand:p.state.inventory[0].uid};delete p.state.inventoryLayout;
  localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p));
 },mineFixture);
 await startup();
 assert.ok(Number(await page.locator("#world").getAttribute("data-mining-nodes"))>0);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 const depositPanel=page.locator("#objectPanel");await depositPanel.waitFor({state:"visible"});assert.match(await depositPanel.textContent(),/18\/18/);
 await page.screenshot({path:"qa-artifacts/brzezina-npc/mining-before.png"});
 assert.match(await depositPanel.textContent(),/Wyposaż kilof/);
 await depositPanel.getByRole("button",{name:"Zamknij ×",exact:true}).click();
 await page.keyboard.press("KeyF");
 await page.waitForFunction(()=>document.querySelector("#toast").textContent.includes("Wydobyto"));
 await page.waitForTimeout(2200);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());await depositPanel.waitFor({state:"visible"});
 assert.match(await depositPanel.textContent(),/16\/18/);
 assert.match(await depositPanel.textContent(),/Kilof: 96%/);
 await page.screenshot({path:"qa-artifacts/brzezina-npc/mining-after.png"});
 await depositPanel.getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const mined=await save();
 assert.equal(mined.state.inventory.find(r=>r.itemId==="iron-ore").quantity,2);
 assert.equal(mined.state.inventory.find(r=>r.itemId==="pickaxe").condition,96);
 assert.equal(mined.state.player.gatheringSkills.mining.xp,1);
 assert.equal(mined.state.objects["brzezina_001.deposit.iron1"].miningRemaining,16);
 await startup();await page.evaluate(()=>document.querySelector("#interactBtn").click());await depositPanel.waitFor({state:"visible"});
 assert.match(await depositPanel.textContent(),/16\/18/);
 await depositPanel.getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const forgeFixture=await save(),forgeStation=await page.evaluate(async()=>{const {mfsScene}=await import("./engine/mfs/core.js?v=0.3.29");const map="brzezina_001.b005.f0",o=mfsScene(map).records.get(map+".o1");return {map,...o.stations.find(s=>s.action==="heat_metal").approach};});
 Object.assign(forgeFixture.state.player,{...forgeStation,floor:0,z:0});forgeFixture.state.camera={x:forgeStation.x+.5,y:forgeStation.y+.5,zoom:1};
 await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),forgeFixture);
 await startup(true);await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await depositPanel.getByRole("button",{name:"Otwórz warsztat",exact:true}).click();
 const furnace=page.locator("#craftPanel");await furnace.waitFor({state:"visible"});
 await furnace.locator('[data-recipe="smelt-iron"]').click();assert.ok(await furnace.locator("#craftConfirm").isDisabled());
 await furnace.locator('[data-recipe="charcoal"]').click();await furnace.locator("#craftConfirm").click();
 assert.match(await furnace.locator("#craftStatus").textContent(),/Wytworzono/);
 await furnace.locator('[data-recipe="smelt-iron"]').click();assert.ok(await furnace.locator("#craftConfirm").isEnabled());
 await page.screenshot({path:"qa-artifacts/brzezina-npc/smelting.png"});
 await furnace.locator("#craftConfirm").click();assert.match(await furnace.locator("#craftStatus").textContent(),/Wytworzono/);
 await furnace.getByRole("button",{name:"Wróć",exact:true}).click();await depositPanel.getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const metal=await save();assert.equal(metal.state.inventory.find(r=>r.itemId==="iron-bar").quantity,1);
 assert.equal(metal.state.inventory.find(r=>r.itemId==="charcoal").quantity,1);assert.ok(!metal.state.inventory.some(r=>r.itemId==="iron-ore"));
 assert.equal(metal.state.player.craftingSkills.smelting.xp,2);
 assert.deepEqual(errors,[]);console.log("MINING AND SMELTING BROWSER PASS",mode);
 // Live workshop: locked recipe, quantity, method, materials and save/reload.
 const craftFixture=structuredClone(data);
 const station=await page.evaluate(async()=>{const {mfsScene}=await import("./engine/mfs/core.js?v=0.3.29");const map="brzezina_001.b005.f0",o=mfsScene(map).records.get(map+".o2");return {map,...o.stations.find(s=>s.action==="smith").approach};});
 Object.assign(craftFixture.state.player,{...station,floor:0,z:0});
 craftFixture.state.player.craftingSkills={};craftFixture.state.clock={day:1,hour:8,minute:0};craftFixture.state.paused=false;
 Object.assign(craftFixture.state.player.vitals,{hp:100,energy:100,satiety:100,hydration:100,rest:100});
 craftFixture.state.camera={x:station.x+.5,y:station.y+.5,zoom:1};
 craftFixture.state.inventory=[{itemId:"iron-bar",quantity:2},{itemId:"plank",quantity:2},{itemId:"coins",quantity:100}].map(r=>({...r,owner:"gracz",legal:"legal"}));craftFixture.state.equipment={};
 await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),craftFixture);
 await startup(true);
 await page.evaluate(()=>document.querySelector("#interactBtn").click());
 await page.locator("#objectPanel").getByRole("button",{name:"Otwórz warsztat",exact:true}).click();
 const workshop=page.locator("#craftPanel");await workshop.waitFor({state:"visible"});
 await workshop.locator('[data-recipe="sword"]').click();assert.ok(await workshop.locator("#craftConfirm").isDisabled());
 await workshop.locator('[data-recipe="dagger"]').click();
 await workshop.locator("#craftQuantity").fill("21");assert.ok(await workshop.locator("#craftConfirm").isDisabled());
 await workshop.locator("#craftQuantity").fill("2");await workshop.locator("#craftMethod").selectOption("precise");
 assert.match(await workshop.textContent(),/120 min/);assert.match(await workshop.textContent(),/Dobra/);
 assert.ok(await workshop.locator("#craftConfirm").isEnabled());
 await page.screenshot({path:"qa-artifacts/brzezina-npc/crafting.png"});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:"qa-artifacts/brzezina-npc/crafting-portrait.png"});
 await workshop.locator("#craftConfirm").click();
 assert.match(await workshop.locator("#craftStatus").textContent(),/Wytworzono/);
 assert.ok(await workshop.locator("#craftConfirm").isDisabled());
 await workshop.getByRole("button",{name:"Wróć",exact:true}).click();
 await page.locator("#objectPanel").getByRole("button",{name:"Zamknij ×",exact:true}).click();
 const crafted=await save(),daggers=crafted.state.inventory.filter(r=>r.itemId==="dagger");
 assert.equal(daggers.length,2);assert.equal(new Set(daggers.map(r=>r.uid)).size,2);assert.ok(daggers.every(r=>r.quality==="good"&&r.creator==="gracz"));
 assert.equal(crafted.state.inventory.find(r=>r.itemId==="coins").quantity,94);
 assert.equal(crafted.state.player.craftingSkills.smithing.xp,2);
 assert.ok(crafted.state.clock.hour>=10);
 await page.setViewportSize({width:853,height:394});
 assert.deepEqual(errors,[]);console.log("WORKSHOP BROWSER PASS",mode);
 // Live estate: install a real station on an owned plot, contract a worker,
 // reserve inputs/pay, close the panel, reload at a later game-clock time.
 const estateFixture=structuredClone(data);
 const estateModule="./engine/estate-r"+(await readFile("index.html","utf8")).match(/engine\/game-r(\d+)\.js\?v=\1/)[1]+".js";
 const estatePlot=await page.evaluate(async path=>{
  const {loadBrzezinaDev}=await import("./engine/mfs/brzezina-dev.js"),{estateManager,grant}=await import(path+"?v="+path.match(/-r(\d+)\.js/)[1]);
  const {bundle}=await loadBrzezinaDev(new URL("./maps/",document.baseURI).href);
  const manager=estateManager(bundle,{player:bundle.spawn,buildingEdits:{}}),p=manager.plots.get(grant);
  return {id:grant,front:p.fronts[0],plan:manager.suggest(p,0,2)};
 },estateModule);
 estateFixture.state.buildingEdits={estatesV1:{[estatePlot.id]:{owner:"gracz",name:"Warsztat QA",wood:0,plank:0,logs:0,boards:0,building:{...estatePlot.plan,roof:0,stage:3}}}};
 Object.assign(estateFixture.state.player,{map:"brzezina_001",floor:0,x:estatePlot.front.x,y:estatePlot.front.y,z:0});
 estateFixture.state.camera={x:estatePlot.front.x+.5,y:estatePlot.front.y+.5,zoom:1};estateFixture.state.clock={day:1,hour:8,minute:0};estateFixture.state.paused=false;
 estateFixture.state.inventory=[{itemId:"plank",quantity:5},{itemId:"iron-bar",quantity:5},{itemId:"wood",quantity:4},{itemId:"coins",quantity:100}].map(r=>({...r,owner:"gracz",legal:"legal"}));estateFixture.state.equipment={};
 await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),estateFixture);
 await startup();
 await page.evaluate(()=>document.querySelector("#villageDevBookEstate").click());
 const estate=page.locator("#estatePanel");await estate.waitFor({state:"visible"});
 await estate.getByLabel("Rodzaj warsztatu").selectOption("smith");
 await estate.getByRole("button",{name:"Wnętrze 1",exact:true}).click();
 const stationPanel=estate.locator('[data-workshop-position="0"]');await stationPanel.waitFor({state:"visible"});
 await stationPanel.getByRole("button",{name:"Zatrudnij na zlecenia",exact:true}).click();
 await stationPanel.getByLabel("Receptura warsztatu").selectOption("dagger");
 await stationPanel.getByLabel("Liczba partii warsztatu").fill("2");
 assert.ok(await stationPanel.getByRole("button",{name:"Dodaj zlecenie",exact:true}).isEnabled());
 const beforeOrder=await save();
 await stationPanel.getByRole("button",{name:"Dodaj zlecenie",exact:true}).click();
 assert.match(await stationPanel.textContent(),/Kolejka · 1\/6/);
 await stationPanel.scrollIntoViewIfNeeded();
 await page.screenshot({path:"qa-artifacts/brzezina-npc/estate-production.png"});
 await page.setViewportSize({width:390,height:844});await stationPanel.locator('[data-order="1"]').scrollIntoViewIfNeeded();
 assert.equal(await estate.locator("header strong [data-help-topic=estate]").count(),1);
 assert.ok(await estate.locator("header").evaluate(h=>h.scrollWidth<=h.clientWidth+1&&h.getBoundingClientRect().height<=110),"Portrait estate header must fit and leave space for controls");
 await page.screenshot({path:"qa-artifacts/brzezina-npc/estate-production-portrait.png"});
 await estate.getByRole("button",{name:"Zamknij",exact:true}).click();await estate.waitFor({state:"detached"});
 const ordered=await save(),order=ordered.state.buildingEdits.estatesV1[estatePlot.id].building.workshops["0"];
 assert.equal(order.queue.length,1);assert.equal(order.queue[0].batches,2);assert.equal(order.queue[0].recipe,"dagger");assert.equal(order.queue[0].minutes,80);const gameMinute=c=>(c.day-1)*1440+c.hour*60+c.minute;const elapsed=gameMinute(ordered.state.clock)-gameMinute(beforeOrder.state.clock);assert.ok(elapsed>=0&&order.queue[0].remaining<=80&&order.queue[0].remaining>=Math.max(1,80-elapsed),"Workshop must not consume more game minutes than elapsed");assert.equal(order.queue[0].wage,3);
 assert.equal(ordered.state.inventory.find(r=>r.itemId==="coins").quantity,97);
 // Advance the game's saved clock without making an offline/wall-clock assumption.
 ordered.state.clock={day:1,hour:12,minute:0};await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),ordered);
 await page.setViewportSize({width:853,height:394});await startup();const worked=await save();
 const done=worked.state.buildingEdits.estatesV1[estatePlot.id].building.workshops["0"];
 assert.equal(done.queue.length,0);assert.equal(done.stock.filter(r=>r.itemId==="dagger").length,2);assert.equal(done.wages,3);assert.equal(done.tool,96);
 await page.evaluate(()=>document.querySelector("#villageDevBookEstate").click());await estate.waitFor({state:"visible"});await estate.getByRole("button",{name:"Wnętrze 1 · warsztat",exact:true}).click();
 await estate.locator('[data-workshop-position="0"]').getByRole("button",{name:"Zabierz",exact:true}).first().click();
 await estate.getByRole("button",{name:"Zamknij",exact:true}).click();
 const collected=await save();assert.equal(collected.state.inventory.filter(r=>r.itemId==="dagger").length,1);assert.equal(collected.state.buildingEdits.estatesV1[estatePlot.id].building.workshops["0"].stock.length,1);
 assert.deepEqual(errors,[]);console.log("ESTATE PRODUCTION BROWSER PASS",mode);
 // Old public release saved the village map, but had no NPC population/routines.
 // The upgrade must reconstruct residents without deleting inventory or moving the hero.
 const prior=structuredClone(data);
 delete prior.state.npcPopulations;delete prior.state.brzezina;
 prior.state.clock={day:2,hour:10,minute:0};prior.state.paused=false;
 await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),prior);
 await startup();
 const upgraded=await read();console.log("OLD SAVE UPGRADE",JSON.stringify(upgraded));
 assert.equal(upgraded.runtime,"23");assert.ok(Number(upgraded.local)>=7);
 assert.ok(Number(upgraded.rendered)>0);assert.equal(upgraded.error,"");
 const recovered=await save();
 assert.deepEqual(recovered.state.inventory,prior.state.inventory);
 assert.deepEqual([recovered.state.player.map,recovered.state.player.x,recovered.state.player.y],["brzezina_001",29,55]);
 assert.equal(recovered.state.clock.day,2);
 assert.equal(Object.keys(recovered.state.brzezina.routines).length,19);
 if(process.env.KINGDOMS_LIVE_SW==="1"){
  assert.ok(await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),"Pages-style PWA must have an active service worker");
 }
 assert.deepEqual(errors,[]);
 console.log("OLD SAVE AND PWA PASS",mode);
 // Recreate the reported bedroom and Wera meal using disposable saves. The
 // canvas reports the actual rendered CTL clip, furniture and visual anchor.
 async function furnitureScene(map,x,y,hour,minute,expected,file){
  const fixture=structuredClone(data);delete fixture.state.npcPopulations;delete fixture.state.brzezina;
  Object.assign(fixture.state.player,{map,x,y,floor:0});
  fixture.state.camera={x:x+.5,y:y+.5,zoom:1};fixture.state.clock={day:1,hour,minute};fixture.state.paused=true;
  await page.evaluate(p=>localStorage.setItem("kingdoms-dev-sandbox-v1",JSON.stringify(p)),fixture);
  await startup(true);
  await page.waitForFunction(expected=>{
   const rows=(document.querySelector("#world").dataset.npcFurniturePoses||"").split(";").map(r=>r.split("|"));
   return expected.every(([id,clip,object,x,y])=>rows.some(r=>r[0]===id&&r[1]===clip&&r[2]===object&&Number(r[3])===x&&Number(r[4])===y&&r[5]==="ctl"));
  },expected,{timeout:30000});
  console.log("FURNITURE POSES",file,await page.locator("#world").getAttribute("data-npc-furniture-poses"));
  await page.screenshot({path:"qa-artifacts/brzezina-npc/"+file+".png"});
 }
 await furnitureScene("brzezina_001.b030.f0",5,3,2,0,[["saw","sleep","brzezina_001.b030.f0.o1",1.5,2],["local2","sleep","brzezina_001.b030.f0.o2",7.5,2]],"sleep-in-beds");
 await furnitureScene("brzezina_001.b031.f0",5,4,12,50,[["inn","sit","brzezina_001.b031.f0.o4",7.5,3.5]],"lunch-on-chair");
 assert.deepEqual(errors,[]);
 console.log("FURNITURE BROWSER PASS",mode);
 // Campaign-only quest UI smoke. Reuse the proven adjacent Wera position;
 // this disposable slot models arrival after the rescue, never alters DEV.
 if(mode==="ages"){
  const payload=structuredClone(tradeData),fixtureId="qa-side-ch1",stamp={day:payload.state.clock.day,hour:payload.state.clock.hour,minute:payload.state.clock.minute};
  payload.state.player.prologue={id:"prl-caravan-v1",intro:"complete",awakening:"complete"};
  payload.state.quests={"prologue.crossroads.v1":{id:"prologue.crossroads.v1",version:1,status:"success",discoveredAt:stamp,acceptedAt:stamp,resolvedAt:stamp,goals:{}}};
  payload.state.journal={tracked:null,statements:{}};payload.state.paused=false;
  await page.evaluate(({payload,id})=>{const now=new Date().toISOString();localStorage.setItem("kingdoms-campaigns-v1",JSON.stringify({version:1,legacyImported:true,lastId:id,slots:[{id,name:"QA – Rozdział I",createdAt:now,updatedAt:now,mode:"standard",payload}]}));},{payload,id:fixtureId});
  await page.setViewportSize({width:853,height:394});
  await page.goto(gameUrl,{waitUntil:"domcontentloaded"});
  await page.locator("#bootContinueButton").click({timeout:120000});
  await page.locator("#narrativeScreen").waitFor({state:"visible"});await page.locator("#narrativeSkip").click();
  await page.locator("#mainContinue").click({timeout:60000});
  await page.waitForFunction(()=>document.querySelector("#mainMenu").hidden&&document.querySelector("#campaignLoading").hidden&&document.querySelector("#world").dataset.brzezinaArt==="ready",null,{timeout:120000});
  await page.evaluate(()=>document.querySelector("#interactBtn").click());
  await dialogue.waitFor({state:"visible"});assert.match(await dialogue.textContent(),/Wera/);
  await dialogue.locator('[data-dialogue-choice="greeting"]').click();
  const offer=dialogue.locator('[data-dialogue-choice="side-orchard_accept"]');
  await offer.click();assert.match(await dialogue.locator("#dialogueSpeech").textContent(),/Ada z sadu/);
  assert.equal(await offer.count(),0,"accepted quest must not be offered again");
  await page.keyboard.press("Escape");await dialogue.waitFor({state:"detached"});
  await page.evaluate(()=>document.querySelector("#openJournal").click());const journal=page.locator("#journalPanel");await journal.waitFor({state:"visible"});
  const card=journal.locator('[data-quest-id="side.orchard.v1"]');assert.equal(await card.getAttribute("data-status"),"in_progress");assert.match(await card.textContent(),/Wieści z sadu/);
  await card.click();await journal.locator('[data-track="side.orchard.v1"]').click();
  assert.equal(await journal.locator('[data-track="side.orchard.v1"]').getAttribute("aria-pressed"),"true");
  await page.screenshot({path:"qa-artifacts/brzezina-npc/chapter-side-quest.png"});
  await journal.locator("#journalClose").click();await journal.waitFor({state:"hidden"});
  await page.evaluate(()=>document.querySelector("#saveBtn").click());
  const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem("kingdoms-campaigns-v1")).slots.find(s=>s.id===id).payload.state,fixtureId);
  assert.equal(saved.quests["side.orchard.v1"].status,"in_progress");assert.equal(saved.journal.tracked,"side.orchard.v1");
  assert.ok(saved.journal.statements["side.brzezina.inn:orchard_accept"]);
  assert.deepEqual(errors,[]);console.log("CH1-SIDE-001 named campaign: real Wera dialogue, journal, tracking and save PASS");
 }
}catch(e){
 console.log("FAIL DIAG",JSON.stringify(await read().catch(()=>({}))),"ERRORS",JSON.stringify(errors),"CONSOLE",JSON.stringify(logs.slice(-25)));
 await page.screenshot({path:"qa-artifacts/brzezina-npc/failure.png"}).catch(()=>{});
 throw e;
}finally{await browser.close();}
