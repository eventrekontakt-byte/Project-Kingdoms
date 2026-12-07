import assert from "node:assert/strict";
import {chromium} from "playwright";
const b=await chromium.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:853,height:394},isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[];
 p.on("pageerror",e=>errors.push(String(e)));await p.goto("http://127.0.0.1:8000/tools/asset-viewer/");
 for(const id of ["home","inn","shop","workshop"]){await p.selectOption("#roomSelect",id);await p.waitForFunction(id=>{const c=document.querySelector("#roomCanvas");return c.dataset.scene===id&&Number(c.dataset.materialTiles)>0&&Number(c.dataset.decorations)>0&&/(\d+)\/\1 obiektów z FTL/.test(document.querySelector("#roomStatus").textContent);},id);}
 await p.selectOption("#roomStyle","legacy");await p.waitForFunction(()=>document.querySelector("#roomCanvas").dataset.rendered==="0"&&document.querySelector("#roomCanvas").dataset.materialTiles==="0"&&document.querySelector("#roomCanvas").dataset.decorations==="0");
 await p.selectOption("#roomStyle","ornate");await p.waitForFunction(()=>Number(document.querySelector("#roomCanvas").dataset.rendered)>0&&Number(document.querySelector("#roomCanvas").dataset.materialTiles)>0);
 const old=await p.locator("#roomCanvas").evaluate(c=>c.toDataURL());await p.selectOption("#atlWall","atl.wall.brick");await p.waitForFunction(old=>document.querySelector("#roomCanvas").toDataURL()!==old,old);
 await p.selectOption("#otlStyle","legacy");await p.waitForFunction(()=>document.querySelector("#roomCanvas").dataset.decorations==="0");await p.selectOption("#otlStyle","artisan");await p.waitForFunction(()=>Number(document.querySelector("#roomCanvas").dataset.decorations)>0);assert.equal(await p.locator("#otlGallery article").count(),95);assert.equal(await p.locator("#atlGallery article").count(),21);assert.deepEqual(errors,[]);console.log("Asset viewer: four mobile room previews, ATL materials, legacy comparison and wall change passed");
}finally{await b.close();}
