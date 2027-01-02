import assert from "node:assert/strict";
import {mkdtemp,mkdir,readFile,writeFile,access,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {parseArgs,selectTests,runTests} from "../scripts/qa.mjs";
import {parseReleaseArgs,versionId,planRelease,applyRelease} from "../scripts/prepare-release.mjs";

const options=parseArgs(["--jobs","3","--timeout","360","migration-admission","--tests","migration-agreement,migration-settlement","--test","migration-admission"]);
assert.deepEqual(await selectTests(options),["migration-admission","migration-agreement","migration-settlement"]);
assert.equal(options.jobs,3); assert.equal(options.timeout,360);
assert.throws(()=>parseArgs(["--jobs","0","migration-admission"]));
await assert.rejects(selectTests(parseArgs(["--test","campaign-browser"])),/Not an isolated Node test/);
await assert.rejects(selectTests(parseArgs(["--test","missing-test-workflow-fixture"])),/ENOENT/);
assert.equal(versionId("0.5.1.8"),"050108");
assert.throws(()=>versionId("0.5.1.100"));
assert.throws(()=>parseReleaseArgs(["0.5.1.8","--apply","--plan"]));

const dir=await mkdtemp(path.join(tmpdir(),"kingdoms-workflow-unit-"));
const put=async(name,value)=>{const target=path.join(dir,name);await mkdir(path.dirname(target),{recursive:true});await writeFile(target,value);};
try{
 const before={
  "index.html":'<title>Project Kingdoms — Alpha 0.5.1.7</title><p>ALPHA 0.5.1.7</p><script>const release="kingdoms-alpha-050107-v1";import("./engine/game-r050107.js?v=050107");</script>',
  "service-worker.js":'const CACHE_VERSION="kingdoms-alpha-050107-v1";\nconst ASSETS=[\n "./engine/game-r050107.js?v=050107",\n];\n',
  "scripts/release-engine.mjs":'import {writeFile} from "node:fs/promises";\nconst release="050107";\nconst groups={\n engine:["game"]\n};\nawait writeFile("engine/game-r"+release+".js","incomplete build");\nprocess.exitCode=1;\n',
  "engine/game.js":'import "./mfs/ages-dev-r050107.js?v=050107";',
  "tests/campaign-browser.mjs":'// Route /ui/journey-r050107.js?v=050107',
  "engine/mfs/ages-dev-r050107.js":'// previous variant',
  "styles/journey-r050107.css":'/* previous variant */',
  "engine/game-r050107.js":'// immutable old game',
  "engine/workflow-fixture.js":'export const data=1;'
 };
 for(const [name,value] of Object.entries(before))await put(name,value);
 const plan=await planRelease({version:"0.5.1.8",register:["engine/workflow-fixture.js"]},dir);
 assert.deepEqual(plan.aliases,["engine/game-r050108.js","engine/workflow-fixture-r050108.js"]);
 assert.ok(plan.writes["index.html"].includes("ALPHA 0.5.1.8"));
 assert.ok(plan.writes["service-worker.js"].includes('"./engine/workflow-fixture-r050108.js?v=050108"'));
 assert.ok(!plan.writes["service-worker.js"].includes(",,"));
 assert.ok(plan.writes["scripts/release-engine.mjs"].includes('"game","workflow-fixture"'));
 for(const [name,value] of Object.entries(before))assert.equal(await readFile(path.join(dir,name),"utf8"),value,"planning must be read only");
 await assert.rejects(planRelease({version:"0.5.1.7"},dir),/must move forward/);
 await assert.rejects(planRelease({version:"0.5.1.8",register:["../illegal.js"]},dir),/Invalid registry path/);
 await assert.rejects(applyRelease(plan,dir),/failed with 1/);
 for(const [name,value] of Object.entries(before))assert.equal(await readFile(path.join(dir,name),"utf8"),value,"failed build must preserve sources and old release");
 for(const name of [...plan.aliases,...Object.keys(plan.copies)])await assert.rejects(access(path.join(dir,name)),/ENOENT/);
 await put("engine/game-r050108.js","existing target");
 await assert.rejects(planRelease({version:"0.5.1.8"},dir),/Immutable alias already exists/);
}
finally{await rm(dir,{recursive:true,force:true});}
console.log("PASS QA selection, release planning, immutable guards and rollback of failed builds");
