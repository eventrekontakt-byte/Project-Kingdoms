// Current release, exact module URLs and map data. Historical query strings are
// not part of offline readiness. Run after generating immutable engine aliases.
import {readFile,readdir,writeFile} from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import {readReleaseRegistry,moduleUrl} from "./release-graph.mjs";
const root=new URL("../",import.meta.url),read=p=>readFile(new URL(p,root),"utf8");
const index=await read("index.html"),worker=await read("service-worker.js");
const section=/\/\/ BEGIN ACTIVE SHELL\nconst ACTIVE_SHELL=\[[\s\S]*?\];\n\/\/ END ACTIVE SHELL/;
const legacy=[...worker.split("];")[0].matchAll(/"\.\/([^"]+)"/g)].map(m=>m[1]);
const seen=new Set(),pending=[];
const add=p=>{if(!seen.has(p)){seen.add(p);pending.push(p);}};
for(const m of index.matchAll(/(?:import\(\s*["']|href=["'])\.\/([^"']+\.(?:m?js|css|json)(?:\?[^"']+)?)["']/g))add(m[1]);
const release=index.match(/engine\/game-r(\d+)\.js\?v=\1/)?.[1];assert.ok(release,"Missing release ID");
const registry=readReleaseRegistry(await read("scripts/release-engine.mjs"));
assert.equal(registry.release,release,"Offline release registry mismatch");
const activeAliases=Object.entries(registry.revisions).map(([key,id])=>moduleUrl(key,id));
for(const p of activeAliases)add(p);
for(let i=0;i<pending.length;i++){
 const u=pending[i],file=u.split("?")[0];
 if(!/\.m?js$/.test(file))continue;
 const contents=await read(file);
 for(const m of contents.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])(\.{1,2}\/[^"'\n]+?\.m?js(?:\?[^"'\n]+)?)\1/g)){
  const resolved=path.posix.normalize(path.posix.join(path.posix.dirname(file),m[2]));add(resolved);
 }
}
// Preserve data and art URLs already used for full offline play, but not their
// historical script/style revisions. Catalog pack adds remaining sprites.
for(const p of legacy.filter(p=>! /\.(?:m?js|css)(?:\?|$)/.test(p)))add(p);
async function files(dir){
 for(const e of await readdir(new URL(dir+"/",root),{withFileTypes:true})){
  const p=dir+"/"+e.name;
  if(e.isDirectory())await files(p);else if(/\.(json|png)$/.test(p))add(p);
 }
}
const villageDir="maps/brzezina_001_r7",villageManifest=JSON.parse(await read(villageDir+"/manifest.json"));
for(const p of ["manifest.json",...Object.values(villageManifest.files),...villageManifest.interiors])add(villageDir+"/"+p);
await files("maps/forest_west_001_r1");
await files("maps/river_nyra_east_001_r1");
await files("maps/watchtower_001_r1");
await files("maps/underground_cave_001_r1");
await files("maps/spring_cave_approach_001_r1");
await files("maps/underground_catacomb_001_r1");
await files("maps/iron_ridge_approach_001_r1");
await files("maps/forest_crown_001_r1");
await files("maps/forest_south_001_r1");
await files("maps/forest_city_001_r1");
await files("maps/river_nyra_west_001_r1");
await files("maps/cave_grotto_001_r1");
await files("maps/farm_001_r1");
await files("maps/crossing_001_r1");
await files("maps/hideout_approach_001_r1");
await files("maps/underground_hideout_001_r1");
await files("maps/underground_mine_001_r1");
for(const id of ["mine_cart","mine_support"])for(const style of ["plain","artisan","ornate"])add("assets/sprites/objects/"+id+"/v1/"+style+".svg");
for(const id of ["stone_sarcophagus","relic_pedestal"])for(const style of ["plain","artisan","ornate"])add("assets/sprites/furniture/"+id+"/v1/"+style+".svg");
await files("assets/sprites/items/icons-r03231");
for(const path of ["assets/sprites/furniture/bed_single/v2/r2/plain.svg", "assets/sprites/furniture/table_large/v2/r2/plain.svg", "assets/sprites/furniture/chest/v2/r2/plain.svg"])add(path);
add("index.html");add("manifest.json");
const list=["./",...[...seen].sort().map(p=>"./"+p)];
const output="// BEGIN ACTIVE SHELL\nconst ACTIVE_SHELL="+JSON.stringify(list,null,1)+";\n// END ACTIVE SHELL";
assert.ok(section.test(worker),"Missing active shell marker");
if(process.argv.includes("--check"))assert.equal(worker.match(section)[0],output,"Run scripts/offline-shell.mjs");else await writeFile(new URL("service-worker.js",root),worker.replace(section,output));
console.log("PASS active offline shell",list.length,"exact URLs");
