import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateWorld} from "../engine/mfs/validator.js";
const fetcher=async p=>{try{const s=await readFile(new URL("../"+p,import.meta.url),"utf8");return {ok:true,json:async()=>JSON.parse(s)};}catch{return {ok:false};}};
const results=await validateWorld("maps/",fetcher),v=results.find(v=>v.report.mapId==="prologue_001");
assert.ok(v?.report.playable,JSON.stringify(v?.report.entries));assert.equal(v.report.counts.ERROR,0);assert.equal(v.bundle.manifest.kind,"story");assert.equal(v.bundle.manifest.previewOnly,false);assert.equal(v.report.readyForPublication,false);
const s=v.bundle.scenes.get("prologue_001");assert.equal(s.width,96);assert.equal(s.height,96);assert.deepEqual(v.bundle.spawn,{map:"prologue_001",floor:0,x:81,y:85});
const objects=[...new Set(s.objects.values())];assert.equal(objects.filter(o=>o.type==="actor_marker").length,11);assert.equal(objects.filter(o=>o.type==="corpse").length,8);assert.ok(objects.some(o=>o.type==="wagon"));assert.ok(objects.some(o=>o.type==="tree"));assert.equal(s.worldExits.length,0);
const points=[[81,83],[67,73],[81,56],[50,58],[36,46],[15,23],[24,3],[24,0],[76,94]];
for(const size of [1,2]){const q=[[81,85]],seen=new Set(["81,85"]);for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+","+b;if(seen.has(k))continue;let ok=true;for(let u=0;u<size;u++)for(let z=0;z<size;z++)if(s.blocked(a+u,b+z))ok=false;if(ok){seen.add(k);q.push([a,b]);}}}for(const [x,y] of points)assert.ok(seen.has(x+","+y),size+" "+x+","+y);}
console.log("Prologue MFS preview: valid geometry, both actor footprints, static markers and props");
