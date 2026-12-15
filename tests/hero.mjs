import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {HERO_RACES,HERO_BUILDS,DEFAULT_HERO,normalizeHero,heroArtwork} from "../systems/hero.js";
const ctl=JSON.parse(await readFile(new URL("../assets/catalogs/characters/CTL_1.0.json",import.meta.url)));
assert.equal(ctl.races.length,7);
for(const raceId of HERO_RACES)for(const build of HERO_BUILDS){
 const h=normalizeHero({...DEFAULT_HERO,raceId,build});assert.ok(h);
 const art=heroArtwork(h);assert.ok(ctl.entries.some(x=>x.id===art.bodyId));assert.deepEqual(art.selection,{clothing:"tunic",hair:"short"});
}
for(const bad of [{raceId:"unknown"},{build:"unknown"},{name:" "},{hair:"sword"},{palette:"unknown"}])assert.equal(normalizeHero({...DEFAULT_HERO,...bad}),null);
assert.equal(heroArtwork(null),null);
assert.equal(normalizeHero({...DEFAULT_HERO,name:" Test "}).name,"Test");
console.log("Hero: 21 valid CTL bodies, validation, visual-only selection and legacy fallback");

const combined=normalizeHero({...DEFAULT_HERO,hair:"long",beard:"braided",hairColor:"#a45430",beardColor:"#dedbd2"});assert.deepEqual(heroArtwork(combined).selection,{clothing:"tunic",hair:"long",beard:"braided",hairColor:"#a45430",beardColor:"#dedbd2"});assert.equal(normalizeHero({...DEFAULT_HERO,beard:"invalid"}),null);assert.equal(normalizeHero({...DEFAULT_HERO,hairColor:"red"}),null);assert.equal(heroArtwork({...DEFAULT_HERO,hair:"beard"}).selection.hair,"beard");
