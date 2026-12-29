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
 await launch("ages_test_001","#mainAges");await at(39,44);await save();await back();
 const one=await slots();assert.ok(one["kingdoms-ages-test-001-v1"]);assert.ok(!one["kingdoms-ages-test-002-v1"]);
 await launch("ages_test_002","#mainAges");await at(53,66);const first=await snapshot();
 assert.equal(await page.locator("#world").getAttribute("data-ages-hydro-assets"),"4");assert.equal(first.profile,"regional");assert.equal(await page.locator("#world").getAttribute("data-ages-regions"),"4");assert.ok(Number(await page.locator("#world").getAttribute("data-ages-region-blend"))>1000);assert.equal(first.bodies,"2");assert.equal(first.bridges,"1");assert.ok(Number(first.scarps)>0);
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
 await page.evaluate(()=>document.querySelector("#fitCity").click());await page.waitForFunction(()=>document.querySelector("#world").dataset.agesLod==="overview");await page.screenshot({path:"qa-artifacts/ages-wild/02-overview.png"});
 // Pixel regression: same world-space biome mixture, whole image vs two adjacent chunks.
 const blend=await page.evaluate(async()=>{
 const {planRegionalBiomes}=await import("/engine/ages-regional.js?v=1.0.0"),{planOrganicTerrain,prepareOrganicTerrain,paintOrganicRegion}=await import("/engine/ages-organic.js?v=1.5.0");
 const width=24,height=12,regional=planRegionalBiomes({width,height},{regional:{base:"forest-deciduous",zones:[{id:"wet",profileId:"wetland",cx:18,cy:6,rx:9,ry:9,feather:4}]}});
 const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;},img=color=>{const c=canvas(32,32),ctx=c.getContext("2d");ctx.fillStyle=color;ctx.fillRect(0,0,32,32);return c;};
 const images=new Map([["green",img("#406030")],["brown",img("#806030")]]),materials=new Map([["meadow",["green","green","green"]]]),regionalMaterials=[new Map([["meadow",["brown","brown","brown"]]])];
 const plan={width,height,surface:Array(width*height).fill("meadow"),seed:123,elevation:new Int16Array(width*height),materials,regional,regionalMaterials};plan.organic=planOrganicTerrain({roads:[]},plan,{finishes:new Map()});const art={plan,images};art.organic=prepareOrganicTerrain(art);
 const px=16,whole=canvas(width*px,height*px),left=canvas(12*px,height*px),right=canvas(12*px,height*px),combined=canvas(width*px,height*px),ctx=combined.getContext("2d");
 paintOrganicRegion(whole.getContext("2d"),art,0,0,width,height,px);paintOrganicRegion(left.getContext("2d"),art,0,0,12,height,px);paintOrganicRegion(right.getContext("2d"),art,12,0,12,height,px);ctx.drawImage(left,0,0);ctx.drawImage(right,12*px,0);
 const A=whole.getContext("2d").getImageData(0,0,width*px,height*px).data,B=ctx.getImageData(0,0,width*px,height*px).data;let dif=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])dif++;const pixel=x=>A[(6*px*width*px+x*px)*4];return {dif,pixels:A.length/4,left:pixel(2),mid:pixel(10),right:pixel(18)};
 });assert.equal(blend.dif,0);assert.ok(blend.right>blend.mid&&blend.mid>blend.left);console.log("AGES-007D regional pixel seam PASS",JSON.stringify(blend));assert.equal(await page.locator("#world").getAttribute("data-ages-water"),"0");
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("ages_test_002","#mainAgesResume");await at(101,65);assert.deepEqual(await snapshot(),first);
 await back();await launch("ages_test_002","#mainAgesSame","alpine");await at(53,66);const alpine=await snapshot();assert.equal(alpine.seed,first.seed);assert.equal(alpine.profile,"alpine");assert.notEqual(alpine.details,first.details);
 await page.screenshot({path:"qa-artifacts/ages-wild/03-alpine.png"});
 await back();await launch("ages_test_001","#mainAgesResume");await at(39,44);const final=await slots();assert.equal(final["kingdoms-ages-test-001-v1"],one["kingdoms-ages-test-001-v1"]);
 assert.equal(final["kingdoms-dev-sandbox-v1"],before["kingdoms-dev-sandbox-v1"]);assert.equal(final["kingdoms-campaigns-v1"],before["kingdoms-campaigns-v1"]);
 await back();const beforeForest=await slots();await launch("forest_west_001","#mainAges");await at(123,63);
 assert.equal((await snapshot()).profile,"forest-deciduous");await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const forestSave=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-forest-west-v1")));
 assert.equal(forestSave.state.player.map,"forest_west_001");assert.equal(forestSave.state.objects["fauna:forest_west_001:v1"].actors.length,9);
 await page.screenshot({path:"qa-artifacts/ages-wild/04-forest-pilot.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("forest_west_001","#mainAgesResume");await at(123,63);
 assert.deepEqual(await slots(),beforeForest);
 await back();const beforeRiver=await slots(),savedForest=await page.evaluate(()=>localStorage.getItem("kingdoms-side-forest-west-v1"));
 await launch("river_nyra_east_001","#mainAges");await at(42,3);
 const nyra=await snapshot();assert.equal(nyra.profile,"wetland");assert.equal(nyra.bodies,"1");assert.equal(nyra.bridges,"0");
 const fishing=await page.evaluate(async()=>{const {mfsScene}=await import("/engine/mfs/core.js?v=0.3.29"),{fishingSpot}=await import("/systems/brzezina-fishing.js?v=1.0.0"),s=mfsScene("river_nyra_east_001");const ids=new Set();let count=0;for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const spot=fishingSpot({player:{map:s.id,floor:0,x,y}});if(spot){ids.add(spot.id);count++;}}return {count,reaches:ids.size};});
 assert.deepEqual(fishing,{count:88,reaches:4});
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const riverSave=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-nyra-east-v1")));
 assert.equal(riverSave.state.player.map,"river_nyra_east_001");assert.ok(riverSave.state.inventory.some(x=>x.itemId==="fishing-rod"));assert.equal(riverSave.state.objects["fauna:river_nyra_east_001:v1"].actors.length,6);
 await page.screenshot({path:"qa-artifacts/ages-wild/05-nyra-pilot.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("river_nyra_east_001","#mainAgesResume");await at(42,3);
 assert.deepEqual(await slots(),beforeRiver);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-forest-west-v1")),savedForest);
 await back();const beforeWatchtower=await slots(),savedRiver=await page.evaluate(()=>localStorage.getItem("kingdoms-side-nyra-east-v1"));
 await launch("watchtower_001","#mainAges");await at(3,25);
 const tower=await snapshot();assert.equal(tower.profile,"forest-deciduous");assert.equal(tower.bridges,"0");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const towerSave=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-watchtower-v1")));
 assert.equal(towerSave.state.player.map,"watchtower_001");assert.equal(towerSave.state.objects["fauna:watchtower_001:v1"].actors.length,3);
 await page.screenshot({path:"qa-artifacts/ages-wild/06-watchtower-pilot.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("watchtower_001","#mainAgesResume");await at(3,25);
 assert.deepEqual(await slots(),beforeWatchtower);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-nyra-east-v1")),savedRiver);
 await back();const independent=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith("kingdoms-side-")).map(k=>[k,localStorage.getItem(k)])));
 await launch("side_route_dev","#mainAges",null,"forest_west_001");await at(123,63);
 for(let x=124;x<=127;x++){await page.keyboard.press("ArrowRight");await at(x,63);}
 assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"watchtower_001");await page.keyboard.press("ArrowRight");await at(1,25);
 assert.equal((await snapshot()).map,"watchtower_001");assert.equal(await page.locator("#world").getAttribute("data-ages-art"),"ready");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const linked=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-route-v1")));
 assert.equal(linked.state.player.map,"watchtower_001");assert.ok(linked.state.objects["fauna:forest_west_001:v1"]);assert.ok(linked.state.objects["fauna:watchtower_001:v1"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/07-linked-tower.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("side_route_dev","#mainAgesResume",null,"watchtower_001");await at(1,25);
 await page.keyboard.press("ArrowLeft");await at(0,25);assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"forest_west_001");
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(126,63);
 assert.equal((await snapshot()).map,"forest_west_001");assert.equal(await page.locator("#world").getAttribute("data-ages-art"),"ready");await save();
 const isolated=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(independent));assert.deepEqual(isolated,independent);
 assert.deepEqual(await slots(),beforeWatchtower);
 await page.screenshot({path:"qa-artifacts/ages-wild/08-linked-forest.png"});
 await back();const routeSave=await page.evaluate(()=>localStorage.getItem("kingdoms-side-route-v1"));
 await launch("underground_cave_001","#mainAges");await at(4,23);
 assert.equal((await snapshot()).profile,"alpine");assert.equal((await snapshot()).seed,"19371");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);
 await save();const cave=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-spring-cave-v1")));
 assert.equal(cave.state.player.map,"underground_cave_001");assert.ok(cave.state.inventory.some(r=>r.itemId==="pickaxe"));assert.equal(cave.state.objects["fauna:underground_cave_001:v1"].actors.length,2);
 assert.ok(cave.state.exploration["underground_cave_001:0"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/09-spring-cave.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("underground_cave_001","#mainAgesResume");await at(4,23);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-route-v1")),routeSave);
 assert.deepEqual(await slots(),beforeWatchtower);
 await back();const standaloneCave=await page.evaluate(()=>localStorage.getItem("kingdoms-side-spring-cave-v1"));
 await launch("cave_route_dev","#mainAges",null,"spring_cave_approach_001");await at(24,12);
 for(let y=11;y>=8;y--){await page.keyboard.press("ArrowUp");await at(24,y);}
 assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"underground_cave_001");
 await page.keyboard.press("KeyE");await at(5,23);assert.equal((await snapshot()).map,"underground_cave_001");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const linkedCave=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-cave-route-v1")));
 assert.equal(linkedCave.state.player.map,"underground_cave_001");assert.ok(linkedCave.state.objects["fauna:spring_cave_approach_001:v1"]);assert.ok(linkedCave.state.objects["fauna:underground_cave_001:v1"]);assert.ok(linkedCave.state.inventory.some(r=>r.itemId==="pickaxe"));
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("cave_route_dev","#mainAgesResume",null,"underground_cave_001");await at(5,23);
 await page.keyboard.press("ArrowLeft");await at(4,23);assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"spring_cave_approach_001");
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(24,9);assert.equal((await snapshot()).map,"spring_cave_approach_001");await save();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-spring-cave-v1")),standaloneCave);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-route-v1")),routeSave);
 await page.screenshot({path:"qa-artifacts/ages-wild/10-cave-approach.png"});
 await back();const approachState=await page.evaluate(()=>localStorage.getItem("kingdoms-side-cave-route-v1"));
 await launch("underground_catacomb_001","#mainAges");await at(5,26);
 assert.equal((await snapshot()).profile,"alpine");assert.equal((await snapshot()).seed,"93117");assert.equal(await page.locator("#world").getAttribute("data-ages-art"),"ready");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const crypt=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-catacomb-v1")));
 assert.equal(crypt.state.player.map,"underground_catacomb_001");assert.ok(crypt.state.inventory.some(r=>r.itemId==="sword"));assert.equal(crypt.state.objects["fauna:underground_catacomb_001:v1"].actors.length,4);assert.ok(crypt.state.exploration["underground_catacomb_001:0"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/11-catacombs.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("underground_catacomb_001","#mainAgesResume");await at(5,26);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-cave-route-v1")),approachState);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-spring-cave-v1")),standaloneCave);
 // Focused fixture: resume the existing western-route save one step before its
 // authored southern exit, rather than running past unrelated outlaw combat.
 await back();const standaloneCrypt=await page.evaluate(()=>localStorage.getItem("kingdoms-side-catacomb-v1"));
 const routeBeforeCrypt=await page.evaluate(()=>{const key="kingdoms-side-route-v1",payload=JSON.parse(localStorage.getItem(key));Object.assign(payload.state.player,{map:"watchtower_001",floor:0,x:40,y:46});localStorage.setItem(key,JSON.stringify(payload));return payload.state.objects;});
 await launch("side_route_dev","#mainAgesResume",null,"watchtower_001");await at(40,46);
 await page.keyboard.press("ArrowDown");await at(40,47);
 assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"underground_catacomb_001");
 await page.keyboard.press("ArrowDown");await at(5,26);assert.equal((await snapshot()).map,"underground_catacomb_001");assert.equal((await snapshot()).profile,"alpine");assert.equal(await page.locator("#world").getAttribute("data-ages-art"),"ready");
 await save();const westernCrypt=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-route-v1")));
 assert.equal(westernCrypt.state.player.map,"underground_catacomb_001");
 for(const map of ["forest_west_001","watchtower_001","underground_catacomb_001"])assert.ok(westernCrypt.state.objects["fauna:"+map+":v1"]);
 assert.ok(routeBeforeCrypt["fauna:forest_west_001:v1"]);assert.ok(westernCrypt.state.exploration["underground_catacomb_001:0"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/12-western-route-crypt.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("side_route_dev","#mainAgesResume",null,"underground_catacomb_001");await at(5,26);
 await page.keyboard.press("ArrowLeft");await at(4,26);assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"watchtower_001");
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(40,46);assert.equal((await snapshot()).map,"watchtower_001");assert.equal((await snapshot()).profile,"forest-deciduous");await save();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-catacomb-v1")),standaloneCrypt);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-cave-route-v1")),approachState);
 assert.deepEqual(await slots(),beforeWatchtower);await page.screenshot({path:"qa-artifacts/ages-wild/13-western-route-return.png"});
 await back();const westBeforeMine=await page.evaluate(()=>localStorage.getItem("kingdoms-side-route-v1"));
 await launch("underground_mine_001","#mainAges");await at(4,26);
 assert.equal((await snapshot()).profile,"alpine");assert.equal((await snapshot()).seed,"48261");await save();
 const mine=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-side-iron-ridge-v1")));
 assert.equal(mine.state.player.map,"underground_mine_001");assert.ok(mine.state.inventory.some(r=>r.itemId==="pickaxe"));assert.ok(mine.state.inventory.some(r=>r.itemId==="sword"));assert.equal(mine.state.objects["fauna:underground_mine_001:v1"].actors.length,3);assert.ok(mine.state.exploration["underground_mine_001:0"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/14-iron-ridge.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("underground_mine_001","#mainAgesResume");await at(4,26);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-route-v1")),westBeforeMine);assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-catacomb-v1")),standaloneCrypt);assert.deepEqual(await slots(),beforeWatchtower);
 await back();const mineSlot=await page.evaluate(()=>localStorage.getItem("kingdoms-side-iron-ridge-v1"));
 await launch("mine_route_dev","#mainAges",null,"iron_ridge_approach_001");await at(18,12);
 for(let y=11;y>=8;y--){await page.keyboard.press("ArrowUp");await at(18,y);}
 assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"underground_mine_001");
 await page.keyboard.press("KeyE");await at(5,26);assert.equal((await snapshot()).map,"underground_mine_001");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const linkedMine=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-mine-route-v1")));
 assert.equal(linkedMine.state.player.map,"underground_mine_001");assert.ok(linkedMine.state.objects["fauna:iron_ridge_approach_001:v1"]);assert.ok(linkedMine.state.objects["fauna:underground_mine_001:v1"]);assert.ok(linkedMine.state.inventory.some(r=>r.itemId==="pickaxe"));
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("mine_route_dev","#mainAgesResume",null,"underground_mine_001");await at(5,26);
 await page.keyboard.press("ArrowLeft");await at(4,26);assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"iron_ridge_approach_001");
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(18,9);assert.equal((await snapshot()).map,"iron_ridge_approach_001");await save();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-side-iron-ridge-v1")),mineSlot);
 await back();const ridgeSlot=await page.evaluate(()=>localStorage.getItem("kingdoms-mine-route-v1"));
 await launch("underground_hideout_001","#mainAges");await at(4,19);await save();
 const hideout=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-hideout-v1")));
 assert.equal(hideout.state.objects["fauna:underground_hideout_001:v1"].actors.length,3);
 assert.ok(hideout.state.exploration["underground_hideout_001:0"]);
 await page.screenshot({path:"qa-artifacts/ages-wild/15-hideout.png"});
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("underground_hideout_001","#mainAgesResume");await at(4,19);
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-mine-route-v1")),ridgeSlot);
 await back();const hideBefore=await page.evaluate(()=>localStorage.getItem("kingdoms-hideout-v1"));
 await launch("hideout_route_dev","#mainAges",null,"hideout_approach_001");await at(30,13);
 for(let y=12;y>=8;y--){await page.keyboard.press("ArrowUp");await at(30,y);}
 assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"underground_hideout_001");
 await page.keyboard.press("KeyE");await at(5,19);assert.equal((await snapshot()).map,"underground_hideout_001");
 await page.waitForFunction(()=>document.querySelector("#world").dataset.faunaVisible!==undefined);await save();
 const linkedHide=await page.evaluate(()=>JSON.parse(localStorage.getItem("kingdoms-hideout-route-v1")));
 assert.equal(linkedHide.state.player.map,"underground_hideout_001");assert.ok(linkedHide.state.objects["fauna:hideout_approach_001:v1"]);assert.ok(linkedHide.state.objects["fauna:underground_hideout_001:v1"]);assert.ok(linkedHide.state.inventory.some(r=>r.itemId==="sword"));
 await page.reload({waitUntil:"domcontentloaded"});await menu();await launch("hideout_route_dev","#mainAgesResume",null,"underground_hideout_001");await at(5,19);
 await page.keyboard.press("ArrowLeft");await at(4,19);assert.equal(await page.locator("#world").getAttribute("data-side-route-gate"),"hideout_approach_001");
 await page.evaluate(()=>document.querySelector("#interactMobile").click());await at(30,9);assert.equal((await snapshot()).map,"hideout_approach_001");await save();
 assert.equal(await page.evaluate(()=>localStorage.getItem("kingdoms-hideout-v1")),hideBefore);
 assert.deepEqual(await slots(),beforeWatchtower);
 assert.deepEqual(errors,[]);console.log("AGES-007B WILD browser PASS",JSON.stringify({first,alpine,bridgeSteps:route.length}));
}finally{await browser.close();}
