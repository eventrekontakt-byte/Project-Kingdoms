// Strategic geography is independent of the metre-scale MFS locations.
// Route planning is pure. Campaign travel validates the active hub separately.
const idOK=v=>typeof v==="string"&&/^[a-z0-9_-]+$/.test(v);
const kinds=new Set(["story","village","city","farm","crossing","ruin","forest","river","cave","camp","mine"]);
const states=new Set(["campaign","review","planned"]);
const terrainTypes=new Set(["forests","mountains","hills"]);
export const SIDE_KINDS=Object.freeze(["forest","river","cave","ruin","camp","mine"]);
export const ACTIVITY_LABELS=Object.freeze({hunt:"Polowanie",gather:"Zbieranie surowców",fish:"Wędkarstwo",mine:"Wydobycie",fight:"Walka",explore:"Eksploracja"});
const listOK=(rows,valid)=>Array.isArray(rows)&&rows.every(valid)&&new Set(rows).size===rows.length;
const catalogId=v=>typeof v==="string"&&/^[a-z0-9._-]+$/.test(v);
function insidePolygon(x,y,points){
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,ay]=points[i],[bx,by]=points[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}
 return inside;
}
function riverDistance(x,y,river){
 return Math.min(...river.slice(1).map(([bx,by],i)=>{const [ax,ay]=river[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-ax-t*dx,y-ay-t*dy);}));
}
function validSideProfile(l,data){
 const p=l.profile;if(!p)return l.kind==="ruin"&&data.revision<4;
 if(!listOK(p.activities,id=>Object.hasOwn(ACTIVITY_LABELS,id))||!p.activities.length||!listOK(p.fauna,catalogId)||!listOK(p.hostiles,catalogId)||!listOK(p.resources,catalogId)||!["low","moderate"].includes(p.risk))return false;
 const has=id=>p.activities.includes(id);
 if(has("hunt")!==!!p.fauna.length||has("fight")!==!!p.hostiles.length||has("gather")&&!p.resources.length||has("fish")&&!p.resources.includes("river-fish")||has("mine")&&!p.resources.includes("iron-ore")||p.risk==="low"&&p.hostiles.length)return false;
 if(p.prototype!==undefined&&(l.status!=="planned"||p.prototype!==l.mapId+"/manifest.json"))return false;
 if(l.kind==="forest"&&!data.terrain.some(t=>t.type==="forests"&&insidePolygon(l.x,l.y,t.points)))return false;
 if(l.kind==="river"){const distance=riverDistance(l.x,l.y,data.river);if(!has("fish")||distance<=0||distance>8)return false;}
 if(["cave","mine"].includes(l.kind)&&!data.terrain.some(t=>["mountains","hills"].includes(t.type)&&insidePolygon(l.x,l.y,t.points)))return false;
 return true;
}
export function atlasMatchesFilter(location,filter){
 return filter==="all"||filter==="side"&&SIDE_KINDS.includes(location.kind)||filter==="settlements"&&!SIDE_KINDS.includes(location.kind)||SIDE_KINDS.includes(filter)&&location.kind===filter;
}

const walkSpeed={dirt:4000,trail:3250};
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const on=(a,b,c)=>cross(a,b,c)===0&&c[0]>=Math.min(a[0],b[0])&&c[0]<=Math.max(a[0],b[0])&&c[1]>=Math.min(a[1],b[1])&&c[1]<=Math.max(a[1],b[1]);
function intersection(a,b,c,d){
 const u=cross(a,b,c),v=cross(a,b,d),w=cross(c,d,a),z=cross(c,d,b);
 if(u*v<0&&w*z<0)return {interior:true};
 const shared=[a,b].filter(p=>on(c,d,p)).concat([c,d].filter(p=>on(a,b,p)));
 const points=shared.filter((p,i)=>shared.findIndex(q=>same(q,p))===i);
 if(!points.length)return null;
 return points.length===1?{point:points[0]}:{interior:true};
}
export function validateAtlas(data){
 const fail=reason=>{throw Error("Atlas: "+reason);};
 if(!data||data.schemaVersion!==1||!Number.isInteger(data.revision)||data.revision<1||data.status!=="draft"||data.dimension!=="Minarol"||typeof data.region!=="string"||!Number.isInteger(data.width)||!Number.isInteger(data.height)||data.width<20||data.width>2048||data.height<20||data.height>2048||!Number.isFinite(data.metersPerUnit)||data.metersPerUnit<=0)fail("nieprawidłowy nagłówek");
 const point=p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[0]<=data.width&&p[1]>=0&&p[1]<=data.height;
 if(!Array.isArray(data.terrain)||data.terrain.some(r=>!terrainTypes.has(r.type)||!Array.isArray(r.points)||r.points.length<3||!r.points.every(point)))fail("warstwa topografii");
 if(!Array.isArray(data.river)||data.river.length<2||!data.river.every(point))fail("rzeka");
 if(data.revision>=2){
  if(typeof data.state!=="string"||typeof data.riverName!=="string"||typeof data.mountainName!=="string")fail("brak geografii regionu");
  for(const key of ["geographic","political"]){const v=data.worldViews?.[key];if(!v||!/^assets\/maps\/atlas\/[a-z-]+\.webp$/.test(v.image)||!Array.isArray(v.anchor)||v.anchor.length!==2||!v.anchor.every(Number.isFinite)||v.anchor[0]<0||v.anchor[0]>1536||v.anchor[1]<0||v.anchor[1]>1152)fail("warstwa mapy "+key);}
 }
 const byId=new Map(),mapIds=new Set(),positions=new Set();
 if(!Array.isArray(data.locations)||!data.locations.length)fail("brak lokacji");
 for(const l of data.locations){
  if(!idOK(l.id)||byId.has(l.id)||!idOK(l.mapId)||mapIds.has(l.mapId)||!kinds.has(l.kind)||!states.has(l.status)||typeof l.name!=="string"||!l.name||typeof l.description!=="string"||!point([l.x,l.y])||l.x===0||l.y===0||l.x===data.width||l.y===data.height||positions.has(l.x+","+l.y))fail("lokacja "+l.id);
  if(l.status==="planned"?(!Array.isArray(l.size)||l.size.length!==2||l.size.some(n=>!Number.isInteger(n)||n<16||n>448)||l.manifest!==undefined):typeof l.manifest!=="string"||!/^[-a-z0-9_]+\/manifest\.json$/.test(l.manifest))fail("manifest / wymiary "+l.id);
  if(SIDE_KINDS.includes(l.kind)&&!validSideProfile(l,data))fail("profil lokacji pobocznej "+l.id);
  byId.set(l.id,l);mapIds.add(l.mapId);positions.add(l.x+","+l.y);
 }
 const bridges=data.locations.filter(l=>l.kind==="crossing").map(l=>[l.x,l.y]);
 const edges=new Set(),adj=new Map([...byId.keys()].map(id=>[id,[]]));
 if(!Array.isArray(data.connections))fail("połączenia");
 for(const c of data.connections){
  const a=byId.get(c.from),b=byId.get(c.to),key=[c.from,c.to].sort().join(":");
  if(!a||!b||a===b||edges.has(key)||!Object.hasOwn(walkSpeed,c.kind)||!Array.isArray(c.points)||c.points.length<2||!c.points.every(point)||!same(c.points[0],[a.x,a.y])||!same(c.points.at(-1),[b.x,b.y]))fail("trakt "+key);
  if(c.points.some((p,i)=>i>0&&same(p,c.points[i-1])))fail("pusty odcinek "+key);
  for(let i=1;i<c.points.length;i++)for(let j=1;j<data.river.length;j++){
   const hit=intersection(c.points[i-1],c.points[i],data.river[j-1],data.river[j]);
   if(hit&&(hit.interior||!bridges.some(p=>same(p,hit.point))))fail("nieoznaczona przeprawa "+key);
  }
  edges.add(key);adj.get(c.from).push(c.to);adj.get(c.to).push(c.from);
 }
 const queue=[data.locations[0].id],seen=new Set(queue);
 for(let i=0;i<queue.length;i++)for(const id of adj.get(queue[i]))if(!seen.has(id)){seen.add(id);queue.push(id);}
 if(seen.size!==byId.size)fail("niepołączony region");
 return data;
}
export function connectionMetrics(data,c){
 const meters=c.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-c.points[i][0],p[1]-c.points[i][1])*data.metersPerUnit,0);
 return {meters,minutes:Math.ceil(meters*60/walkSpeed[c.kind])};
}
// Deterministic lowest walking-time route across explicit links. For preview
// only; no teleportation, unlock, reward or world-clock change.
export function atlasRoute(data,from,to,{allowedIds=null}={}){
 const allowed=id=>!allowedIds||allowedIds.has(id);
 if(!allowed(from)||!allowed(to)||!data.locations.some(l=>l.id===from)||!data.locations.some(l=>l.id===to))return null;
 const best=new Map([[from,0]]),parents=new Map(),queue=[from];
 while(queue.length){
  queue.sort((a,b)=>best.get(a)-best.get(b)||a.localeCompare(b));const id=queue.shift(),cost=best.get(id);
  if(id===to)break;
  for(const c of data.connections){
   if(c.from!==id&&c.to!==id)continue;
   const next=c.from===id?c.to:c.from;if(!allowed(next))continue;const m=connectionMetrics(data,c),total=cost+m.minutes;
   if(total>=(best.get(next)??Infinity))continue;
   best.set(next,total);parents.set(next,{previous:id,connection:c,...m});if(!queue.includes(next))queue.push(next);
  }
 }
 if(!best.has(to))return null;
 const legs=[];let cursor=to;while(cursor!==from){const leg=parents.get(cursor);legs.unshift({...leg,to:cursor});cursor=leg.previous;}
 return {from,to,minutes:best.get(to),meters:legs.reduce((s,l)=>s+l.meters,0),legs};
}
export function validateAtlasRegistry(data,world,manifests={}){
 validateAtlas(data);
 if(world?.atlas?.revision!==data.revision||world.atlas.status!==data.status||world.atlas.source!=="atlas-region-v1.json")throw Error("Atlas niezgodny z rejestrem MFS");
 for(const loc of data.locations){
  const row=world.locations.find(r=>r.mapId===loc.mapId);
  if(loc.status==="planned"&&row)throw Error("Planowana lokacja nie może być dostępna: "+loc.id);
  if(row&&row.manifest!==loc.manifest)throw Error("Niezgodny manifest: "+loc.id);
  if(loc.status==="campaign"&&!row)throw Error("Brak mapy kampanii: "+loc.id);
  if(manifests[loc.id]&&manifests[loc.id].mapId!==loc.mapId)throw Error("Niezgodne ID mapy: "+loc.id);
 }
 return true;
}


// Resolve the registered parent of an MFS interior without pretending an
// unregistered map (e.g. the Old Mill or Poligon) is the Rocky Pass.
export function atlasLocationForMap(data,mapId){
 if(typeof mapId!=="string")return null;
 return data.locations.find(l=>l.status!=="planned"&&(mapId===l.mapId||mapId.startsWith(l.mapId+".")))||null;
}
export function atlasContext(data,{excursion=null,guide=null,mapId=null,campaign=false,exploration={},knownMapIds=[]}={}){
 if(guide&&!campaign){
  const visible=data.locations.filter(l=>guide.steps.has(l.mapId)),currentId=visible.find(l=>l.mapId===guide.current)?.id;
  if(currentId)return {guide,currentId,originId:currentId,visibleIds:new Set(visible.map(l=>l.id)),visitedIds:new Set([currentId]),campaign:false};
 }
 const trip=campaign&&excursion?excursionContext(data,mapId,excursion.home):null;
 const currentId=trip?.current.id||atlasLocationForMap(data,mapId)?.id||null,visitedIds=new Set(),knownIds=new Set();
 const resolve=(map,set)=>{const l=atlasLocationForMap(data,map)||(trip&&data.locations.find(l=>l.mapId===map&&trip.reachable.has(l.id)));if(l)set.add(l.id);};
 for(const key of Object.keys(exploration||{})){
  const separator=key.lastIndexOf(":");
  if(separator>0&&/^\d+$/.test(key.slice(separator+1)))resolve(key.slice(0,separator),visitedIds);
 }
 if(currentId)visitedIds.add(currentId);
 for(const id of knownMapIds)resolve(id,knownIds);
 if(trip)for(const id of trip.reachable)knownIds.add(id);
 for(const id of visitedIds)knownIds.add(id);
 const visibleIds=new Set(data.locations.filter(l=>!campaign||knownIds.has(l.id)).map(l=>l.id));
 const originId=currentId||data.locations.find(l=>visibleIds.has(l.id))?.id||null;
 return {currentId,visitedIds,visibleIds,originId,campaign:!!campaign,...(trip?{trip,travel:excursion.travel}:{})};
}
export function atlasPreview(data,from,to,context){
 if(context?.trip&&context.trip.current.id===from&&context.trip.reachable.has(to)&&from!==to){
  const route=atlasRoute(data,from,to,{allowedIds:context.trip.reachable});
  return route?{...route,excursion:true,planned:false}:null;
 }
 const route=atlasRoute(data,from,to,{allowedIds:context?.visibleIds||null});
 if(!route)return null;
 const ids=[from,...route.legs.map(l=>l.to)];
 return {...route,planned:ids.some(id=>data.locations.find(l=>l.id===id)?.status==="planned")};
}

// Only side trips from the current story hub. Other hubs remain story transitions.
export function excursionContext(data,from,home){
 const hub=data.locations.find(l=>l.mapId===home&&l.status!=="planned");
 const current=data.locations.find(l=>l.mapId===from);
 if(!hub||!current)return null;
 const eligible=new Set(data.locations.filter(l=>l===hub||l.status==="planned").map(l=>l.id));
 const reachable=new Set([hub.id]);
 for(const id of reachable)for(const edge of data.connections){
  const next=edge.from===id?edge.to:edge.to===id?edge.from:null;
  if(eligible.has(next))reachable.add(next);
 }
 if(!reachable.has(current.id))return null;
 return {current,hub,reachable};
}
export function excursionRoute(data,from,home,to){
 const trip=excursionContext(data,from,home);
 const goal=data.locations.find(l=>l.mapId===to);
 if(!trip||!goal||from===to||!trip.reachable.has(goal.id))return null;
 return atlasRoute(data,trip.current.id,goal.id,{allowedIds:trip.reachable});
}
