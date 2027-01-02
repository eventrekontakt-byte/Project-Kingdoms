// Fast source-level QA; browser/manual/release gates are separate.
import {spawn} from "node:child_process";
import {access} from "node:fs/promises";
import {availableParallelism} from "node:os";
import {fileURLToPath,pathToFileURL} from "node:url";
import {performance} from "node:perf_hooks";

const root=fileURLToPath(new URL("../",import.meta.url));
export const suites=Object.freeze({
 dns:["migration-multifloor","npc-enterprise","dns-s3","city-npc-r21","migration-admission","migration-agreement","migration-settlement","migration-s2","migration-village-economy","migration-repeat-integration","city-journeys","city-relocation","city-career","city-away","npc-away","brzezina-npc-visibility","station-access"],
 npc:["npc-world","npc-errands","npc-social","brzezina-day","brzezina-life","brzezina-market","city-npc-r24"],
 world:["journey","world-atlas","valley-links","valley-seven","world-integration","hideout-route","mine-approach","cave-approach"],
 inventory:["inventory","item-layout","item-trade","quality-trade","crafting","equipment-integration"],
 combat:["combat-ai","combat-2","movement-combat","party-autonomy","party-support","road-fight"],
 quests:["quest-system-2","quest-deadlines","quest-feedback","dynamic-contracts","social-quests","notice-board","resident-dialogue"],
 save:["save-integration","campaigns","chapter-one","city-chapter","narrative-transitions"],
 pwa:["offline-shell","world-atlas","polish-002","polish-003"],
 // Single canonical roster for all CI shards and local full regression.
 "rpg-ci":["migration-multifloor","npc-enterprise","dns-s3","city-npc-r21","migration-settlement","migration-s2","migration-village-economy","migration-repeat-integration","production-workflow","release-compact","migration-agreement","migration-admission","city-journeys","city-relocation","city-career","city-away","npc-away","road-fight","journey","valley-links","valley-seven","hideout-route","side-hideout","mine-approach","side-mine","western-route","side-catacomb","cave-approach","side-cave","side-route","side-forest","side-river","side-watchtower","sfx","performance-integration","input-integration","world-integration","equipment-integration","save-integration","campaigns","chapter-one","city-chapter","campaign-polish","narrative-transitions","prologue","tutorial","quest-system-2","quest-deadlines","social-quests","estate-renovation","city-notice-board","progression","party-progression","party-autonomy","object-use","station-access"]
});
const validTest=/^[a-z0-9][a-z0-9-]*$/;
const HELP=`Usage: node scripts/qa.mjs --suite dns [--suite npc] [--test migration-new] [--tests a,b] [--jobs 3] [--timeout 180] [--shard 1/3] [--plan]
       node scripts/qa.mjs --jobs 3 migration-admission migration-agreement
       node scripts/qa.mjs --list
Source/Node tests only. Browser, manual and immutable release checks remain separate.`;

export function parseArgs(args){
 const opts={suites:[],tests:[],jobs:Math.max(1,Math.min(3,availableParallelism())),timeout:180,plan:false,list:false,help:false,shard:null};
 const argValue=(i,flag)=>{if(!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing value for "+flag);return args[i+1];};
 for(let i=0;i<args.length;i++){
  const arg=args[i];
  if(arg==="--suite"){opts.suites.push(argValue(i,arg));i++;}
  else if(arg==="--test"){opts.tests.push(argValue(i,arg));i++;}
  else if(arg==="--tests"){opts.tests.push(...argValue(i,arg).split(","));i++;}
  else if(arg==="--jobs"){opts.jobs=Number(argValue(i,arg));i++;}
  else if(arg==="--timeout"){opts.timeout=Number(argValue(i,arg));i++;}
  else if(arg==="--shard"){const match=argValue(i,arg).match(/^([1-9]\d*)\/([1-9]\d*)$/);if(!match||+match[1]>+match[2]||+match[2]>16)throw Error("--shard must be INDEX/COUNT, 1 ≤ INDEX ≤ COUNT ≤ 16");opts.shard={index:+match[1],count:+match[2]};i++;}
  else if(arg==="--plan")opts.plan=true;
  else if(arg==="--list")opts.list=true;
  else if(arg==="--help"||arg==="-h")opts.help=true;
  else if(validTest.test(arg))opts.tests.push(arg);
  else throw Error("Unknown option: "+arg);
 }
 if(!Number.isInteger(opts.jobs)||opts.jobs<1||opts.jobs>4)throw Error("--jobs must be an integer from 1 to 4");
 if(!Number.isInteger(opts.timeout)||opts.timeout<1||opts.timeout>1800)throw Error("--timeout must be 1–1800 seconds");
 if(!opts.suites.length&&!opts.tests.length&&!opts.list&&!opts.help)throw Error("Select at least one --suite or --test");
 return opts;
}
// Round-robin deterministic partition of the validated, de-duplicated list.
export function shardTests(tests,shard){
 if(!shard)return tests;
 if(shard.count>tests.length)throw Error("More shards than tests");
 return tests.filter((_,i)=>i%shard.count===shard.index-1);
}
export async function selectTests(opts){
 const selected=[];
 for(const name of opts.suites){
  if(!Object.hasOwn(suites,name))throw Error("Unknown suite: "+name);
  selected.push(...suites[name]);
 }
 selected.push(...opts.tests);
 const result=[...new Set(selected)];
 for(const name of result){
  if(!validTest.test(name)||name.endsWith("-browser"))throw Error("Not an isolated Node test: "+name);
  await access(new URL("../tests/"+name+".mjs",import.meta.url));
 }
 return shardTests(result,opts.shard);
}
async function runOne(name,timeout){
 const started=performance.now();
 return await new Promise(resolve=>{
  let output="",timedOut=false,settled=false,child;
  const finish=(code,signal,error)=>{
   if(settled)return;settled=true;clearTimeout(timer);clearTimeout(killTimer);
   resolve({name,ok:code===0&&!timedOut&&!error,code,signal,timeout:timedOut,error:error?.message,output,seconds:(performance.now()-started)/1000});
  };
  child=spawn(process.execPath,["tests/"+name+".mjs"],{cwd:root,stdio:["ignore","pipe","pipe"]});
  const collect=data=>{output=(output+data.toString()).slice(-32000);};
  child.stdout.on("data",collect); child.stderr.on("data",collect);
  let killTimer;
  const timer=setTimeout(()=>{timedOut=true;child.kill("SIGTERM");killTimer=setTimeout(()=>child.kill("SIGKILL"),2000);},timeout*1000);
  child.once("error",error=>finish(null,null,error));child.once("close",(code,signal)=>finish(code,signal));
 });
}
export async function runTests(tests,{jobs,timeout}){
 const results=[];let cursor=0;
 const start=performance.now();
 await Promise.all(Array.from({length:Math.min(tests.length,jobs)},async()=>{
  while(cursor<tests.length){
   const name=tests[cursor++];
   const result=await runOne(name,timeout);
   results.push(result);
   console.log((result.ok?"PASS":"FAIL")+": "+name+" · "+result.seconds.toFixed(2)+"s"+(result.timeout?" (timeout)":""));
   if(!result.ok)console.error(result.output+(result.error?"\n"+result.error:""));
  }
 }));
 return {results,seconds:(performance.now()-start)/1000};
}
async function main(){
 const opts=parseArgs(process.argv.slice(2));
 if(opts.help){console.log(HELP);return;}
 if(opts.list){for(const [name,list] of Object.entries(suites))console.log(name+": "+list.join(", "));return;}
 const tests=await selectTests(opts);
 if(!tests.length)throw Error("No tests selected.");
 console.log(`QA Node: ${tests.length} testów · ${opts.jobs} procesy · ${opts.timeout}s/test\n${tests.join(", ")}`);
 if(opts.plan)return;
 const report=await runTests(tests,opts),passed=report.results.filter(r=>r.ok).length;
 console.log(`QA Node: ${passed}/${tests.length} PASS · ${report.seconds.toFixed(2)}s (wyłącznie wybrane testy)`);
 if(passed!==tests.length)process.exitCode=1;
}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
