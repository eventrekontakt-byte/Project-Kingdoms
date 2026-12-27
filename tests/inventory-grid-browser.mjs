import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
// Regression for compressed grid tracks covering item buttons with empty cells.
// Use the actual stylesheets and the same cell/pack selectors as inventory.js.
const styles=await Promise.all(["styles/interface.css","ui/gameplay-polish.css"].map(p=>readFile(p,"utf8")));
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height,packWidth] of [[1280,720,420],[853,394,300],[390,844,320]]){
  const page=await browser.newPage({viewport:{width,height}});
  const cells=Array.from({length:42},(_,i)=>i%3===0?'<span class="inventory-empty-cell" data-inventory-position="'+i+'"></span>':'<button class="inventory-item" data-inventory-position="'+i+'"><span class="inventory-item-art"></span><span class="inventory-item-name">Przedmiot '+i+'</span></button>').join("");
  await page.setContent('<style>'+styles.join("\n")+'</style><section id="inventoryPanel" style="position:static;display:block;width:auto;height:auto"><section class="inventory-pack" style="width:'+packWidth+'px"><div id="inventoryList">'+cells+'</div></section></section>');
  const list=page.locator("#inventoryList");
  const rects=await list.evaluate(el=>[...el.children].map(c=>{const r=c.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};}));
  assert.ok(rects.every(r=>r.height>0&&r.width>0));
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
    const a=rects[i],b=rects[j];assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<1,`overlap ${width}: ${i} / ${j}`);
  }
  const button=list.locator('button[data-inventory-position="23"]');await button.scrollIntoViewIfNeeded();assert.equal(await button.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),true);
  await button.click();await page.close();
 }
 console.log("PASS inventory grid: 42 cells, no overlap, desktop/mobile scroll and click");
}finally{await browser.close();}
