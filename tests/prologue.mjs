import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {INTRO_SLIDES} from "../story/intro.js";
import {PROLOGUE_SLIDES,newPrologue,normalizePrologue,needsPrologue,completePrologue} from "../story/prologue.js";
assert.equal(PROLOGUE_SLIDES.length,6);
assert.equal(new Set(PROLOGUE_SLIDES.map(s=>s.id)).size,6);
assert.ok(PROLOGUE_SLIDES.every(s=>s.duration>0));
assert.equal(PROLOGUE_SLIDES.reduce((a,s)=>a+s.duration,0),105000);
assert.ok(needsPrologue(newPrologue()));assert.equal(needsPrologue(undefined),false);
assert.equal(needsPrologue(completePrologue(newPrologue())),false);
assert.equal(normalizePrologue({id:"bad",intro:"complete"}),null);
assert.equal(normalizePrologue({...newPrologue(),intro:"bad"}),null);
console.log("Prologue: six scenes, lifecycle, legacy and validation");

assert.equal(INTRO_SLIDES.length,6);assert.equal(INTRO_SLIDES.reduce((a,s)=>a+s.duration,0),160000);
assert.equal(new Set([...INTRO_SLIDES,...PROLOGUE_SLIDES].map(s=>s.art)).size,12);
const sw=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
const approved={"creation":"03c95cb04d75ca0096ec4e2893fa19d7a67e213c","gods-war":"4510c1a9ce43bb3fd21f015e74b9ae75b41cd234","liberation":"5b3f202cf966b1f6a366e5a7132b597e1d2e758d","golden-age":"ecee49ff6eaa3eca5518610852aecab909569f94","fracture":"22abcdce89d2f2d9b640d9dc4d2602e7b5cffaf6","isolation":"830010a59d7492398bd400d168d52830a9d63fd1"};
for(const s of [...INTRO_SLIDES,...PROLOGUE_SLIDES]){assert.ok(s.art&&sw.includes('"./'+s.art+'"'));const bytes=await readFile(new URL("../"+s.art,import.meta.url));if(s.art.endsWith(".webp")){assert.equal(s.art,"assets/cinematics/v2/"+s.id+".webp");assert.equal(bytes.toString("ascii",0,4),"RIFF");assert.equal(bytes.toString("ascii",8,12),"WEBP");const digest=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");assert.equal(digest,approved[s.id],"approved image bytes");}else{const svg=bytes.toString("utf8");assert.match(svg,/^<svg[^>]*viewBox="0 0 1600 900"/);assert.ok(svg.endsWith("</svg>"));}}
assert.equal(INTRO_SLIDES.filter(s=>s.art.endsWith(".webp")).length,6);
assert.equal(INTRO_SLIDES.at(-1).id,"isolation");
assert.ok(sw.includes('"./assets/cinematics/v1/kingdoms.svg"'));
console.log("Cinematics: 12 unique local scene assets and offline cache verified");
