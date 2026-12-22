import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {atlasRoute,validateAtlas,validateAtlasRegistry,connectionMetrics} from "../engine/world-atlas.js";
const json=async path=>JSON.parse(await readFile(new URL("../"+path,import.meta.url),"utf8"));
const data=await json("maps/atlas-region-v1.json"),world=await json("maps/world.json");
assert.equal(validateAtlas(data),data);
assert.equal(data.locations.length,6);assert.equal(data.connections.length,7);
assert.equal(data.locations.filter(x=>x.status==="planned").length,3);
const manifests={};
for(const l of data.locations.filter(l=>l.manifest&&l.id!=="rocky-pass"))manifests[l.id]=await json("maps/"+l.manifest);
assert.equal(validateAtlasRegistry(data,world,manifests),true);
for(const a of data.locations)for(const b of data.locations){
 const route=atlasRoute(data,a.id,b.id);assert.ok(route);
 if(a===b){assert.equal(route.minutes,0);assert.equal(route.meters,0);continue;}
 assert.ok(route.minutes>0&&route.meters>0);
 assert.equal(route.minutes,atlasRoute(data,b.id,a.id).minutes);
 assert.equal(route.minutes,route.legs.reduce((s,l)=>s+connectionMetrics(data,l.connection).minutes,0));
}
assert.deepEqual(atlasRoute(data,"rocky-pass","city").legs.map(l=>l.to),["brzezina","crossing","city"]);
assert.equal(atlasRoute(data,"not-present","city"),null);
for(const alter of [
 d=>d.locations.push({...d.locations[0]}),
 d=>d.connections[0].points[0]=[0,0],
 d=>d.connections=d.connections.filter(c=>c.from!=="rocky-pass"),
 d=>d.connections.push({from:"farm",to:"watchtower",kind:"dirt",points:[[46,23],[72,17]]})
]){const bad=structuredClone(data);alter(bad);assert.throws(()=>validateAtlas(bad));}
assert.throws(()=>validateAtlasRegistry(data,{...world,locations:[...world.locations,{mapId:"farm_001",manifest:"farm/manifest.json"}]}));
console.log("PASS six atlas locations, three proposed maps, seven connected tracts; shortest paths, crossing gate, duplicate/unregistered validation");
