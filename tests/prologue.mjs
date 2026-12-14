import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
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

assert.equal(INTRO_SLIDES.length,7);assert.equal(INTRO_SLIDES.reduce((a,s)=>a+s.duration,0),165000);
assert.equal(new Set([...INTRO_SLIDES,...PROLOGUE_SLIDES].map(s=>s.art)).size,13);
const sw=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
for(const s of [...INTRO_SLIDES,...PROLOGUE_SLIDES]){assert.ok(s.art&&sw.includes('"./'+s.art+'"'));const svg=await readFile(new URL("../"+s.art,import.meta.url),"utf8");assert.match(svg,/^<svg[^>]*viewBox="0 0 1600 900"/);assert.ok(svg.endsWith("</svg>"));}
console.log("Cinematics: 13 unique local scene assets and offline cache verified");
