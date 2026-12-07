import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const read=async p=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"));
const m=await read("templates/mtl/catalog-v15.json"),f=await read("assets/catalogs/furniture/FTL_1.0.json"),o=await read("assets/catalogs/objects/OTL_1.0.json"),c=await read("assets/catalogs/characters/CTL_1.0.json"),sets=await read("assets/catalogs/furniture/interior-collections-v1.json");
assert.equal(f.entries.length,m.furniture.length);assert.equal(new Set(f.entries.map(e=>e.id)).size,f.entries.length);
let n=0;
for(const e of f.entries){const src=m.furniture.find(x=>x.id===e.sourceRef.id&&x.version===e.sourceRef.version);assert.ok(src,e.id);assert.deepEqual(e.footprint,{w:src.w,h:src.h});assert.deepEqual(e.orientations,src.orientations);assert.equal(new Set(e.variants.map(v=>v.id)).size,e.variants.length);
for(const v of e.variants){assert.equal(v.status,"review");assert.ok(v.sprite.startsWith("assets/sprites/furniture/"));const svg=await readFile(new URL("../"+v.sprite,import.meta.url),"utf8");assert.ok(svg.includes('viewBox="0 0 '+src.w*32+' '+src.h*32+'"'));assert.ok(!/<script|https?:\/\/(?!www.w3.org)/.test(svg));n++;}}
assert.equal(n,138);assert.equal(c.races.length,7);assert.equal(o.entries.length,m.decorations.length);for(const s of sets.collections)for(const id of s.assetIds)assert.ok(f.entries.some(e=>e.id===id));
console.log("FTL "+f.entries.length+" versioned definitions; "+n+" SVGs; OTL/CTL skeletons; 4 collections");
const preview=await read("assets/catalogs/furniture/room-previews-v1.json");
for(const r of preview.rooms){const scene=await read(r.path);assert.equal(scene.id,r.sceneId);for(const obj of scene.objects){const e=f.entries.find(x=>x.sourceRef.id===obj.templateRef.id&&x.sourceRef.version===obj.templateRef.version);assert.ok(e?.variants.length===3,obj.id);const g=obj.geometry;assert.deepEqual([g.w,g.h],obj.rotation%180?[e.footprint.h,e.footprint.w]:[e.footprint.w,e.footprint.h],obj.id);}}
console.log("Four real room previews: all furniture variants and rotated footprints verified");

const atl=await read("assets/catalogs/architecture/ATL_1.0.json");
assert.equal(atl.entries.length,21);assert.equal(new Set(atl.entries.map(e=>e.id)).size,atl.entries.length);let atlCount=0;
for(const e of atl.entries){assert.deepEqual(e.footprint,{w:1,h:1});assert.equal(e.status,"review");assert.deepEqual(e.variants.map(v=>v.id),e.category==="door"?["open","closed","locked"]:e.category==="stairs"?["up","down"]:["v1","v2","v3"]);for(const v of e.variants){const svg=await readFile(new URL("../"+v.sprite,import.meta.url),"utf8");assert.ok(svg.includes('viewBox="0 0 32 32"'));assert.ok(!/NaN|Infinity|<script/.test(svg));atlCount++;}}
assert.equal(atlCount,60);for(const [tile,id] of Object.entries(atl.defaultsByTile))assert.ok(atl.entries.some(e=>e.id===id&&e.logicalTile===tile));console.log("ATL "+atl.entries.length+" materials, "+atlCount+" SVGs verified");

assert.equal(new Set(o.entries.map(e=>e.id)).size,o.entries.length);let otlCount=0;for(const e of o.entries){const src=m.decorations.find(x=>x.id===e.sourceRef.id&&x.version===e.sourceRef.version);assert.ok(src,e.id);assert.equal(e.mount,src.mount);assert.deepEqual(e.footprint,{w:src.w,h:src.h});assert.equal(e.blocking,false);if(e.mount==="surface"){assert.deepEqual(e.allowedHosts,src.allowedHosts);assert.equal(e.size,src.size);}for(const v of e.variants){const svg=await readFile(new URL("../"+v.sprite,import.meta.url),"utf8");assert.ok(svg.includes('viewBox="0 0 '+src.w*32+' '+src.h*32+'"'));assert.ok(!/NaN|Infinity|<script/.test(svg));otlCount++;}}
assert.equal(otlCount,285);for(const r of preview.rooms){const f=await read(r.path);for(const d of f.decorations){const e=o.entries.find(e=>e.sourceRef.id===d.templateRef.id&&e.sourceRef.version===d.templateRef.version);assert.equal(e?.variants.length,3,d.id);assert.equal(e.mount,d.mount);assert.deepEqual([d.geometry.w,d.geometry.h],d.rotation%180?[e.footprint.h,e.footprint.w]:[e.footprint.w,e.footprint.h]);}}console.log("OTL "+o.entries.length+" definitions, "+otlCount+" SVGs; all preview decorations covered");
