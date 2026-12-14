import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
// The first page may finish booting before the SW claims it. Its complete
// static dependency graph must already be in the install cache, not rely on
// a second online reload or on fetch traffic after controllerchange.
const root=new URL("https://offline.invalid/Project-Kingdoms/");
const base=new URL("../",import.meta.url);
const read=async u=>readFile(new URL(u.pathname.slice(root.pathname.length),base),"utf8");
const sw=await read(new URL("service-worker.js",root));
const manifest=sw.match(/const ASSETS\s*=\s*\[([\s\S]*?)\];/);
assert.ok(manifest,"service worker precache manifest");
const cache=new Set([...manifest[1].matchAll(/"([^"]+)"/g)].map(m=>new URL(m[1],root).href));
const html=await read(new URL("index.html",root));
const queue=[new URL("./",root),new URL("index.html",root)];
for(const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="(\.\/[^"]+)"[^>]*>/g))queue.push(new URL(m[1],root));
const seen=new Set(),missing=[];
while(queue.length){
 const u=queue.shift();
 if(seen.has(u.href))continue;seen.add(u.href);
 if(!cache.has(u.href))missing.push(u.pathname.slice(root.pathname.length)+u.search);
 if(!/\.(?:m?js)$/.test(u.pathname))continue;
 const source=await read(u);
 // Current project uses static imports/re-exports with literal relative URLs.
 for(const m of source.matchAll(/(?:^|\n)\s*(?:import\s+(?:[^;]*?\bfrom\s*)?|export\s+[^;]*?\bfrom\s*)["'](\.[^"']+)["']/g))queue.push(new URL(m[1],u));
}
assert.deepEqual(missing,[],"Uncached boot dependencies (exact versioned URLs)");
console.log("Offline shell: "+seen.size+" reachable static URLs covered by install cache");

// AUDIO-001: optional recording is not a mandatory offline shell dependency.
const music=await import("../ui/menu-music.js");
const active={enabled:true,activated:true,menu:true,narrative:false,loading:false,visible:true};
assert.equal(music.shouldPlayMenuMusic(active),true);
for(const [key,value] of Object.entries(active))assert.equal(music.shouldPlayMenuMusic({...active,[key]:!value}),false,key);
assert.equal(music.normalizeVolume(-1),0);assert.equal(music.normalizeVolume(2),1);assert.equal(music.normalizeVolume("invalid"),.45);
assert.ok(!cache.has(new URL(music.TRACK_PATH,root).href),"optional MP3 must not block installation");
assert.ok(html.includes('id="mainMusicToggle"')&&html.includes('id="mainMusicVolume"'));
console.log("AUDIO-001: menu/visibility/narrative/loading guards, volume and optional shell asset");

// Approved audio bytes must remain unchanged across future revisions.
const {createHash}=await import("node:crypto");
const track=await readFile(new URL(music.TRACK_PATH,base));
assert.equal(track.length,4171275);
assert.equal(createHash("sha256").update(track).digest("hex"),"d1af8909d1b861802234c0b46e732bf9995175d42ee21c10e179f4783e6e0312");
console.log("AUDIO-001: approved MP3 SHA-256 verified");

assert.equal(music.shouldPlayMenuMusic({...active,startup:"gate"}),false);
assert.equal(music.shouldPlayMenuMusic({...active,startup:"loading"}),false);
assert.equal(music.shouldPlayMenuMusic({...active,startup:"intro",narrative:true}),true);
assert.equal(music.shouldPlayMenuMusic({...active,startup:"menu",narrative:true}),false);
assert.ok(html.includes('id="bootContinueButton"')&&html.includes('id="bootProgress"'));
console.log("STARTUP-001: silent loading/touch gate; continuous world-intro/menu music; campaign narrative silent");
