import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateWorld} from "../engine/mfs/validator.js";
import {rasterize} from "../engine/mfs/core.js";
import {planPrologueAges} from "../engine/ages-prologue.js";
const read=async p=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"));
const results=await validateWorld("maps/",async p=>({ok:true,json:async()=>read(p)}));
const {bundle,report}=results.find(v=>v.report.mapId==="prologue_001"),s=bundle.scenes.get("prologue_001");
assert.equal(report.counts.ERROR,0);
const before=JSON.stringify({tiles:s.tiles,elevation:s.elevation,objects:[...s.objects],spawn:bundle.spawn});
const catalogs={atl:await read("assets/catalogs/architecture/ATL_1.0.json"),ntl:await read("assets/catalogs/nature/NTL_1.0.json"),otl:await read("assets/catalogs/objects/OTL_1.0.json")};
const roads=await read("maps/prologue_001/roads.json"),authored=await read("maps/prologue_001/terrain.json"),p=planPrologueAges(bundle,catalogs,roads,authored);
const underlay=Array(s.width*s.height).fill(authored.defaultTile),bridgeCells=new Set();for(const r of authored.regions)for(const k of rasterize(r.geometry,s.width,s.height)){underlay[k]=r.tile;if(r.tile==="wood")bridgeCells.add(k);else bridgeCells.delete(k);}for(const r of roads)for(const k of rasterize(r.geometry,s.width,s.height))if(!bridgeCells.has(k))underlay[k]="road";
assert.deepEqual(p,planPrologueAges(bundle,catalogs,roads,authored));
assert.equal(JSON.stringify({tiles:s.tiles,elevation:s.elevation,objects:[...s.objects],spawn:bundle.spawn}),before);
assert.equal(p.terrain.complete,true,JSON.stringify([...p.terrain.materials].filter(([k,v])=>v.some(x=>!x))));assert.ok(p.terrain.hydroAssets.complete);assert.ok(p.terrain.organic.tracks.length>0);
for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const k=y*s.width+x,logical=s.tile(x,y),t=bridgeCells.has(k)&&["road","wood","object"].includes(logical)?"wood":logical==="object"?underlay[k]:logical;assert.equal(p.terrain.surface[k],t==="wall"?"rock":t);assert.equal(p.terrain.elevation[k],s.elevation[k]);}
assert.equal(p.terrain.hydrology.bridges.length,1,"authored bridge must retain managed hydrology");assert.equal(p.terrain.hydrology.bridges[0].cells.length,90);assert.ok(p.dressing.details.length>100);
for(const [k,d] of p.dressing.byCell){const x=k%s.width,y=Math.floor(k/s.width);assert.ok(!s.blocked(x,y));assert.ok(!s.objects.has(k));assert.ok(!p.dressing.reserved.has(k));assert.ok(!["water","wood","road","wall"].includes(s.tile(x,y)));assert.ok(d.path);}
const registered=new Set(Object.values(catalogs).flatMap(c=>c.entries.flatMap(e=>e.variants.map(v=>v.sprite))));
for(const path of p.paths){assert.ok(registered.has(path),path);assert.ok((await readFile(new URL("../"+path,import.meta.url))).length>0);}
console.log("AGES PRZESMYK plan PASS",JSON.stringify({profile:p.profile,decorations:p.dressing.details.length,paths:p.paths.length,bridges:p.terrain.hydrology.bridges.length,tracks:p.terrain.organic.tracks.length,counts:report.counts}));
