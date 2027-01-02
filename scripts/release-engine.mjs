import {readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {revisionMap,renderModule,modulePath,moduleUrl} from "./release-graph.mjs";
// Publish immutable physical paths as well as a release-specific cache key.
const release="050108";
const groups={
 engine:["game","sfx","fog-of-war","world","campaign-polish","side-route","side-cave","side-catacomb","side-resources","brzezina-artwork","brzezina-terrain","fauna-artwork","notice-board","lab","world-atlas","atlas-camera","atlas-areas","atlas-projection","resident-dialogue","npc-day","city-npc-routine","city-npc","city-trade","city-dialogue","city-home","city-relocation","city-journeys","migration-admission","migration-agreement","migration-settlement","city-labor","city-runtime","city-social","city-stations","city-workshop","npc-market","npc-social","npc-world","brzezina-day","brzezina-life","brzezina-market","brzezina-residents","character-artwork","estate","city-crime","brzezina-mining","mining-art","brzezina-resources","migration-village-economy","migration-supply-routing"],
 ui:["journey","journal","menu-music","startup-intro","controls","pointer-gesture","notice-board","world-atlas","inventory","trade","item-art","item-drag","item-layout","crafting","character-sheet","estate","estate-workshop","minimap","minimap-controls"],
 story:["chapter-city"],
 save:["storage"],
 systems:["road-fight","dynamic-contracts","social-checks","toll-resolution","quest-feedback","station-access","object-use","seating","brzezina-meals","brzezina-equipment","brzezina-fire","chapter-sidequests","magic","journal","environment","specializations","progression","vitals","character-sheet","party-combat","tactical-grid","fauna","frontier","training","spellcasting","observations","quests","brzezina-crafting","crafting-catalog","interactions","estate-production","market-goods","mining","world-items","inventory","book-study","brzezina-forestry","professions","employment","party-bonds","party-progression","party-support","party-missions"]
};
// Empty overrides = legacy/full edition. Compact editions reuse proven URLs.
const revisions={};
const active=revisionMap(groups,release,revisions);
const check=process.argv.includes("--check");
const root=new URL("../",import.meta.url);
const index=await readFile(new URL("index.html",root),"utf8");
const worker=await readFile(new URL("service-worker.js",root),"utf8");
let count=0,reused=0;
for(const [key,id] of Object.entries(active)){
 const input=await readFile(new URL(key+".js",root),"utf8");
 const output=renderModule(key,input,active);
 const url=new URL(modulePath(key,id),root);
 if(check||id!==release)assert.equal(await readFile(url,"utf8"),output,"Stale generated module "+key);
 else await writeFile(url,output,{flag:"wx"});
 assert.ok(worker.includes("./"+moduleUrl(key,id)),"Missing generated module in offline cache: "+key);
 count++;if(id!==release)reused++;
}
assert.ok(index.includes('./'+moduleUrl("engine/game",release)));
console.log("PASS immutable engine release "+release+" · "+count+" synchronized modules ("+reused+" reused)");
