import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {atlasRoute,validateAtlas,validateAtlasRegistry,connectionMetrics,atlasLocationForMap,atlasContext,atlasPreview,atlasMatchesFilter,SIDE_KINDS} from "../engine/world-atlas.js";
const json=async path=>JSON.parse(await readFile(new URL("../"+path,import.meta.url),"utf8"));
const data=await json("maps/atlas-region-v1.json"),world=await json("maps/world.json");
assert.equal(validateAtlas(data),data);
assert.equal(data.locations.length,17);assert.equal(data.connections.length,18);
assert.equal(data.locations.filter(x=>x.status==="planned").length,14);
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
console.log("PASS 17 atlas locations, 14 proposed maps, 18 connected tracts; shortest paths, crossing gate, duplicate/unregistered validation");

const {validateWorldAreas,hitWorldArea,containsArea,areaBounds}=await import("../engine/atlas-areas.js");
const areas=validateWorldAreas(await json("maps/atlas-world-regions-v1.json"));
assert.equal(areas.layers.geographic.length,19);
assert.equal(areas.layers.political.length,27);
for(const [layer,rows] of Object.entries(areas.layers)){
 assert.equal(new Set(rows.map(a=>a.id)).size,rows.length);
 for(const a of rows){
  assert.equal(hitWorldArea(rows,...a.anchor)?.id,a.id,layer+" / "+a.id);
  const b=areaBounds(a);assert.ok(b.maxX>b.minX&&b.maxY>b.minY);
  assert.ok(a.description.length>30);
 }
 assert.equal(hitWorldArea(rows,750,50),null,"open sea is not a land region");
 assert.equal(hitWorldArea(rows,10,10),null,"outside the plate is not a region");
}
const geo=areas.layers.geographic,pol=areas.layers.political;
assert.equal(hitWorldArea(geo,640,471)?.id,"crown-valley");
assert.equal(hitWorldArea(geo,724,510)?.id,"crown-valley");
assert.equal(hitWorldArea(geo,872,399)?.id,"crown-mountains");
assert.equal(hitWorldArea(geo,127,474)?.id,"western-islands");
assert.equal(hitWorldArea(geo,546,1025)?.id,"southern-islands");
assert.equal(hitWorldArea(pol,583,531)?.id,"valden");
assert.equal(hitWorldArea(pol,1153,439)?.id,"khargan");
assert.equal(hitWorldArea(pol,111,470)?.id,"skeldar");
assert.equal(hitWorldArea(geo,600,650),null);
const badAreas=structuredClone(areas);badAreas.layers.geographic[0].rings[0][0]=[-1,-1];assert.throws(()=>validateWorldAreas(badAreas));
const badIds=structuredClone(areas);badIds.layers.political[1].id=badIds.layers.political[0].id;assert.throws(()=>validateWorldAreas(badIds));
console.log("PASS 46 independently selectable vector areas: all named anchors, both plates, multipart islands, open water, valley and Nyra, data validation");

const {validateDetailView,projectRegional,lineXAtY,regionalPolyline,cameraPose,interpolatePose,screenProjection}=await import("../engine/atlas-projection.js");
const detail=validateDetailView(data);
assert.deepEqual(detail.source,[548,398,310,205]);assert.equal(detail.layer,"geographic");
const projected=id=>{const l=loc(id);return projectRegional(data,l.x,l.y);};
for(const l of data.locations){
 const p=projectRegional(data,l.x,l.y),river=lineXAtY(detail.riverTrace,p.y);
 assert.equal(Math.sign(p.x-river),Math.sign(l.x-riverX(l.y)),l.id+" bank");
}
assert.ok(projected("brzezina").x>projected("crossing").x);
assert.equal(projected("crossing").x,lineXAtY(detail.riverTrace,projected("crossing").y));
for(const e of data.connections){
 const points=regionalPolyline(data,e.points);
 assert.deepEqual(points[0],projectRegional(data,...e.points[0]));
 assert.deepEqual(points.at(-1),projectRegional(data,...e.points.at(-1)));
 for(const p of points)assert.ok(p.x>=detail.source[0]&&p.x<=detail.source[0]+detail.source[2]&&p.y>=detail.source[1]&&p.y<=detail.source[1]+detail.source[3]);
}
const worldCam=new AtlasCamera(1536,1152).resize(390,300).reset(),regionCam=new AtlasCamera(310,205).resize(390,300).reset();
const fromPose=cameraPose(worldCam,"world",detail),toPose=cameraPose(regionCam,"region",detail),middle=interpolatePose(fromPose,toPose,.5);
assert.ok(middle.scale>fromPose.scale&&middle.scale<toPose.scale);
assert.ok(Math.abs(interpolatePose(fromPose,toPose,0).scale-fromPose.scale)<1e-10);
assert.ok(Math.abs(interpolatePose(fromPose,toPose,1).scale-toPose.scale)<1e-10);
assert.equal(interpolatePose(fromPose,toPose,1).cx,toPose.cx);
assert.equal(interpolatePose(toPose,fromPose,1).cy,fromPose.cy);
const regionScreen=screenProjection(toPose,390,300);
assert.ok(Math.abs(regionScreen.x+detail.source[0]*regionScreen.scale-regionCam.x)<1e-10);
assert.ok(Math.abs(regionScreen.y+detail.source[1]*regionScreen.scale-regionCam.y)<1e-10);
const badView=structuredClone(data);badView.detailView.source[0]=1500;assert.throws(()=>validateDetailView(badView));
console.log("PASS physical-plate crop, Nyra registration, all route geometry, continuous reversible camera projection");


// Campaign information is scoped to the real map and known/visited locations,
// never to the draft graph's suggested locations.
assert.equal(atlasLocationForMap(data,"city_001.b007.f0").id,"city");
assert.equal(atlasLocationForMap(data,"brzezina_001.b001.f0").id,"brzezina");
assert.equal(atlasLocationForMap(data,"city_001_fake"),null);
assert.equal(atlasLocationForMap(data,"old_mill_001"),null);
assert.equal(atlasLocationForMap(data,"farm_001"),null);
const first=atlasContext(data,{mapId:"prologue_001",campaign:true});
assert.equal(first.currentId,"rocky-pass");assert.deepEqual([...first.visibleIds],["rocky-pass"]);
assert.equal(atlasPreview(data,"rocky-pass","brzezina",first),null);
const exploration={"prologue_001:0":{}, "brzezina_001.b001.f0:0":{}, "farm_001:0":{}};
const before=JSON.stringify(exploration);
const village=atlasContext(data,{mapId:"brzezina_001.b001.f0",campaign:true,exploration,knownMapIds:["city_001"]});
assert.equal(village.currentId,"brzezina");assert.deepEqual([...village.visibleIds],["rocky-pass","brzezina","city"]);
assert.equal(village.visitedIds.has("city"),false);assert.equal(village.visitedIds.has("brzezina"),true);
assert.equal(atlasPreview(data,"brzezina","city",village),null,"cannot traverse unknown/proposed crossing");
assert.ok(atlasPreview(data,"brzezina","rocky-pass",village));
assert.equal(JSON.stringify(exploration),before,"atlas is read-only");
const dev=atlasContext(data,{mapId:"old_mill_001",campaign:false});
assert.equal(dev.currentId,null);assert.equal(dev.visibleIds.size,17);assert.ok(atlasPreview(data,"brzezina","city",dev).planned);
const offmap=atlasContext(data,{mapId:"old_mill_001",campaign:true,exploration});
assert.equal(offmap.currentId,null);assert.equal(offmap.visibleIds.has("brzezina"),true);
assert.equal(atlasContext(data,{campaign:true}).originId,null);
assert.equal(data.locations.find(l=>l.id==="city").name,"Koronogród");
console.log("PASS campaign atlas: known/visited/current, MFS interiors, draft route guard, no save mutation");


// Side-location production reservations: no fake playable map, unique IDs,
// legal local geometry and existing item/enemy catalogue references.
const {ITEMS}=await import("../assets/catalogs/items/item-catalog.js");
const {FAUNA_SPECIES}=await import("../assets/catalogs/fauna/fauna-catalog.js");
const {regional}=await import("../systems/frontier.js");
const species={...FAUNA_SPECIES,...regional},side=data.locations.filter(l=>SIDE_KINDS.includes(l.kind));
assert.equal(side.length,12);
assert.equal(side.filter(l=>l.kind==="forest").length,4);
assert.equal(side.filter(l=>l.kind==="river").length,2);
assert.equal(side.filter(l=>l.kind==="cave").length,2);
assert.equal(side.filter(l=>l.profile.prototype).length,4);
for(const l of side){
 assert.equal(l.status,"planned");assert.equal(atlasLocationForMap(data,l.mapId),null);
 assert.ok(!world.locations.some(row=>row.mapId===l.mapId));
 assert.ok(atlasMatchesFilter(l,"side")&&atlasMatchesFilter(l,l.kind)&&!atlasMatchesFilter(l,"settlements"));
 for(const id of l.profile.fauna)assert.ok(species[id]&&!species[id].damage,l.id+" "+id);
 for(const id of l.profile.hostiles)assert.ok(species[id]?.damage>0,l.id+" "+id);
 for(const id of l.profile.resources)assert.ok(ITEMS[id],l.id+" "+id);
 if(l.profile.prototype){const m=await json("maps/"+l.profile.prototype);assert.equal(m.mapId,l.mapId);assert.equal(m.status,"review");assert.deepEqual(l.size,[m.width,m.height]);}
 const route=atlasPreview(data,"brzezina",l.id,dev);assert.ok(route?.planned);
 assert.equal(atlasPreview(data,"brzezina",l.id,village),null);
}
for(const alter of [
 d=>d.locations.find(l=>l.id==="western-forest").profile.activities.push("teleport"),
 d=>d.locations.find(l=>l.id==="western-forest").profile.activities.push("hunt"),
 d=>d.locations.find(l=>l.id==="nyra-wetlands").profile.resources=[],
 d=>d.locations.find(l=>l.id==="spring-cave").profile.prototype="underground_mine_001/manifest.json",
 d=>d.locations.find(l=>l.id==="city-grove").profile.hostiles=["wolf"],
 d=>d.locations.find(l=>l.id==="western-forest").profile=null
]){const bad=structuredClone(data);alter(bad);assert.throws(()=>validateAtlas(bad));}
assert.equal(data.locations.filter(l=>atlasMatchesFilter(l,"settlements")).length,5);
assert.equal(data.locations.filter(l=>atlasMatchesFilter(l,"side")).length,12);
console.log("PASS side reservations: 12 profiles, 4 reused prototypes, item/foe IDs, filters, route isolation");
{
 const {excursionContext,excursionRoute}=await import("../engine/world-atlas.js");
 const {isSidePilot}=await import("../engine/mfs/ages-dev-r050016.js");
 const hubs=data.locations.filter(l=>l.status!=="planned"),covered=new Set();
 for(const hub of hubs){
  const home=hub.mapId,trip=excursionContext(data,home,home);
  for(const other of hubs)assert.equal(excursionRoute(data,home,home,other.mapId),null);
  for(const goal of data.locations.filter(l=>trip.reachable.has(l.id)&&l!==hub)){
   assert.ok(isSidePilot(goal.mapId));covered.add(goal.id);
   const there=excursionRoute(data,home,home,goal.mapId);
   assert.ok(there.minutes>0);
   const ctx=atlasContext(data,{campaign:true,mapId:goal.mapId,excursion:{home}});
   assert.equal(ctx.currentId,goal.id);assert.ok(ctx.visitedIds.has(goal.id));
   const back=atlasPreview(data,goal.id,hub.id,ctx);
   assert.ok(back.excursion);assert.equal(back.minutes,there.minutes);
   assert.ok(back.legs.every(l=>trip.reachable.has(l.to)));
  }
 }
 assert.equal(covered.size,14);
 assert.equal(excursionContext(data,"ages_test_001","prologue_001"),null);
 assert.equal(excursionContext(data,"farm_001","prologue_001"),null);
 console.log("PASS campaign excursions",covered.size);
}
