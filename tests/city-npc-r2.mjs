import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {CITY_NPC_PROFILES,cityNpcProfile,CITY_NPC_APPEARANCE_VERSION} from "../engine/city-npc-appearance.js";
import {actorAppearance,createCharacterArtwork} from "../engine/character-artwork.js";
import {renderAnimationFrame,splitBody} from "../assets/catalogs/characters/animation-art.mjs";
const base=new URL("../",import.meta.url),read=p=>readFile(new URL(p,base),"utf8");
const lib=JSON.parse(await read("assets/catalogs/characters/CTL_1.0.json"));
assert.equal(CITY_NPC_APPEARANCE_VERSION,1);
assert.equal(CITY_NPC_PROFILES.length,24);
assert.equal(new Set(CITY_NPC_PROFILES.map(p=>p.id)).size,24);
assert.equal(new Set(CITY_NPC_PROFILES.map(p=>JSON.stringify(p.appearance))).size,24);
assert.equal(cityNpcProfile("unknown"),null);
const bodies=new Set(),palettes=new Set(),haircuts=new Set(),beards=new Set(),skins=new Set(),south=new Set(),sourceCache=new Map();
let frames=0;
for(const p of CITY_NPC_PROFILES){
 assert.equal(cityNpcProfile(p.actorId),p);assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.appearance.selection));
 assert.equal(actorAppearance({id:p.actorId,role:"Przechodzień",visualProfile:p}),p.appearance);
 const a=p.appearance,b=lib.entries.find(v=>v.id===a.bodyId),s=a.selection;
 assert.ok(b&&b.footprint.w===1&&b.footprint.h===1);
 assert.ok(lib.overlayCatalog.palettes.some(v=>v.id===a.palette));
 for(const k of ["clothing","hair","beard","headgear","accessories"])if(s[k])assert.ok(lib.overlayCatalog.options.some(v=>v.layer===k&&v.id===s[k]),k+" "+s[k]);
 assert.deepEqual(a.held,{main:null,off:null});assert.equal(a.player,false);
 assert.equal(p.fallback.skin,s.skinColor);assert.equal(p.fallback.hair,s.hairColor);
 bodies.add(a.bodyId);palettes.add(a.palette);haircuts.add(s.hair);beards.add(s.beard);skins.add(s.skinColor);
 for(const d of lib.directions){
  const path=b.directions[d];if(!sourceCache.has(path)){const src=await read(path);sourceCache.set(path,{src,parts:splitBody(src)});}
  const {src,parts}=sourceCache.get(path);
  const idle=renderAnimationFrame(lib,b,d,src,s,a.palette,"idle",0,parts,a.held),walk=renderAnimationFrame(lib,b,d,src,s,a.palette,"walk",2,parts,a.held);
  for(const image of [idle,walk]){assert.ok(image.startsWith("<svg")&&image.endsWith("</svg>"));assert.ok(image.includes(s.skinColor));assert.ok(!/NaN|undefined/.test(image));frames++;}
  assert.notEqual(idle,walk);if(d==="south")south.add(idle);
 }
}
assert.equal(south.size,24,"actual distinct south-facing CTL frames");
assert.equal(bodies.size,3);assert.equal(palettes.size,4);assert.equal(haircuts.size,4);assert.equal(beards.size,8);assert.equal(skins.size,6);assert.equal(frames,192);
assert.equal(actorAppearance({id:"guard",role:"Strażnik"}).preset,"guard");
assert.equal(actorAppearance(null,true).bodyId,"ctl.body.human.balanced");
const fetcher=async url=>{try{const text=await read(new URL(url).pathname.slice(base.pathname.length));return {ok:true,json:async()=>JSON.parse(text),text:async()=>text};}catch{return {ok:false};}};
let decoded=0;
const art=createCharacterArtwork({base,fetcher,loadImage:async svg=>{assert.ok(svg.startsWith("<svg"));decoded++;return {svg};},limit:48,parallel:2,queueLimit:16});
assert.equal(await art.ready,undefined);assert.equal(art.status(),"ready");
for(const p of CITY_NPC_PROFILES)for(const d of ["south","east","north"]){assert.equal(await art.prepareFrame(p.appearance,d,"idle"),true);assert.ok(art.stats().cache<=48);}
assert.ok(decoded>0);assert.equal(art.stats().working,0);assert.equal(art.stats().queued,0);
console.log("City NPC R2 PASS",JSON.stringify({profiles:south.size,bodyTypes:bodies.size,palettes:palettes.size,haircuts:haircuts.size,beards:beards.size,skins:skins.size,frames,cache:art.stats().cache,decoded}));
