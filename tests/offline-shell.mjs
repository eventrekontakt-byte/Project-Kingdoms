import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const script=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
const root="https://kingdoms.test/game/",entries=new Map(),handlers={},requests=[];
const href=r=>typeof r==="string"?new URL(r,root).href:r.url;
let fast=false,blockedUrl=root+"maps/brzezina_001_r7/manifest.json";
const cache={
 keys:async()=>[...entries.keys()].map(url=>({url})),
 match:async r=>entries.get(href(r)),
 put:async(r,v)=>{entries.set(href(r),v);},
 delete:async r=>entries.delete(href(r)),
 add:async r=>{requests.push(r.url);await new Promise(resolve=>setTimeout(resolve,fast?0:1));if(r.url===blockedUrl)throw Error("missing");entries.set(r.url,new Response("asset"));}
};
const sandbox={self:{registration:{scope:root},addEventListener:(k,fn)=>handlers[k]=fn},caches:{open:async()=>cache},URL,Request,Response,console,setTimeout,clearTimeout,fetch:async u=>{throw Error("unexpected online "+u)}};
vm.createContext(sandbox);vm.runInContext(script,sandbox);
const launch=()=>vm.runInContext("warmShell()",sandbox);
const first=launch(),second=launch();
assert.equal(first,second,"Manual and background prefetch must join a single transaction");
const bad=await first;assert.equal(bad.ready,false);assert.equal(bad.failed.length,1);assert.equal(bad.failed[0],"./maps/brzezina_001_r7/manifest.json");
assert.equal(entries.has(root+"assets/catalogs/.offline-shell-status"),false);
blockedUrl=null;fast=true;const count=requests.length;
const good=await launch();assert.equal(good.ready,true);assert.equal(requests.length,count+1,"Retry only missing exact URLs");
assert.equal(entries.has(root+"assets/catalogs/.offline-shell-status"),true);
entries.delete(root+"maps/brzezina_001_r7/manifest.json");
const real=await vm.runInContext("caches.open(CACHE_VERSION).then(shellStatus)",sandbox);assert.equal(real.ready,false,"A stale marker is not proof of offline readiness");
console.log("PASS offline shell join, failed map, resumable downloads, stale-marker eviction detection",good.total);
