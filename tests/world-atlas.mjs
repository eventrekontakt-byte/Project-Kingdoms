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
 d=>d.connections.push({from:"farm",to:"watchtower",kind:"dirt",points:[[69,23],[24,17]]})
]){const bad=structuredClone(data);alter(bad);assert.throws(()=>validateAtlas(bad));}
assert.throws(()=>validateAtlasRegistry(data,{...world,locations:[...world.locations,{mapId:"farm_001",manifest:"farm/manifest.json"}]}));
const loc=id=>data.locations.find(l=>l.id===id);
const riverX=y=>{const i=data.river.findIndex(p=>p[1]>=y),a=data.river[i-1],b=data.river[i];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);};
assert.equal(data.state,"Valden");assert.equal(data.region,"Dolina Koronna");assert.equal(data.riverName,"Nyra");assert.equal(data.mountainName,"Góry Koronne");
assert.ok(loc("brzezina").x>riverX(loc("brzezina").y));
assert.ok(loc("city").x<riverX(loc("city").y));
assert.ok(loc("rocky-pass").x>riverX(loc("rocky-pass").y));
assert.equal(loc("crossing").x,riverX(loc("crossing").y));
const {AtlasCamera}=await import("../engine/atlas-camera.js");
const cam=new AtlasCamera(1536,1152).resize(800,500).reset();
assert.equal(cam.zoom,1);assert.equal(cam.scale,500/1152);
cam.zoomAt(3);const p=cam.point(400,250);cam.zoomAt(1.5,400,250);assert.ok(Math.abs(cam.point(400,250).x-p.x)<1e-8);
cam.pan(1e6,-1e6);assert.equal(cam.x,0);assert.equal(cam.y,cam.h-cam.height*cam.scale);
cam.zoomAt(1e9);assert.equal(cam.zoom,8);cam.zoomAt(.0001);assert.equal(cam.zoom,1);
cam.resize(350,500);assert.equal(cam.zoom,1);assert.ok(cam.y>0);cam.zoomAt(2);cam.reset();assert.equal(cam.zoom,1);
console.log("PASS Valden, banks of Nyra; camera focus, clamping, min/max zoom, resize");
console.log("PASS six atlas locations, three proposed maps, seven connected tracts; shortest paths, crossing gate, duplicate/unregistered validation");
