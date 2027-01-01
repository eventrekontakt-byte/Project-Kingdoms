// Fast source-level QA; browser/manual/release gates are separate.
import {spawn} from "node:child_process";
import {readFile,access} from "node:fs/promises";
import {availableParallelism} from "node:os";
import {fileURLToPath,pathToFileURL} from "node:url";
import {performance} from "node:perf_hooks";

const root=fileURLToPath(new URL("../",import.meta.url));
export const suites=Object.freeze({
 dns:["migration-admission","migration-agreement","migration-settlement","migration-s2","migration-village-economy","migration-repeat-integration","city-journeys","city-relocation","city-career","city-away","npc-away","brzezina-npc-visibility","station-access"],
 npc:["npc-world","npc-errands","npc-social","brzezina-day","brzezina-life","brzezina-market","city-npc-r24"],
 world:["journey","world-atlas","valley-links","valley-seven","world-integration","hideout-route","mine-approach","cave-approach"],
 inventory:["inventory","item-layout","item-trade","quality-trade","crafting","equipment-integration"],
 combat:["combat-ai","combat-2","movement-combat","party-autonomy","party-support","road-fight"],
 quests:["quest-system-2","quest-deadlines","quest-feedback","dynamic-contracts","social-quests","notice-board","resident-dialogue"],
 save:["save-integration","campaigns","chapter-one","city-chapter","narrative-transitions"],
 pwa:["offline-shell","world-atlas","polish-002","polish-003"],
 // 'rpg-ci' is read from the current workflow instead of duplicating its list.
 "rpg-ci":[]
});
const validTest=/^[a-z0-9][a-z0-9-]*$/;
const HELP=`Usage: node scripts/qa.mjs --suite dns [--suite npc] [--test migration-new] [--tests a,b] [--jobs 3] [--timeout 180] [--plan]
       node scripts/qa.mjs --jobs 3 migration-admission migration-agreement
       node scripts/qa.mjs --list
Source/Node tests only. Browser, manual and immutable release checks remain separate.`;

export function parseArgs(args){
 const opts={suites:[],tests:[],jobs:Math.max(1,Math.min(3,availableParallelism())),timeout:180,plan:false,list:false,help:false};
 const argValue=(i,flag)=>{if(!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing value for "+flag);return args[i+1];};
 for(let i=0;i<args.length;i++){
  const arg=args[i];
  if(arg==="--suite"){opts.suites.push(argValue(i,arg));i++;}
  else if(arg==="--test"){opts.tests.push(argValue(i,arg));i++;}
  else if(arg==="--tests"){opts.tests.push(...argValue(i,arg).split(","));i++;}
  else if(arg==="--jobs"){opts.jobs=Number(argValue(i,arg));i++;}
  else if(arg==="--timeout"){opts.timeout=Number(argValue(i,arg));i++;}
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
export async function selectTests(opts,workflowFile=new URL("../.github/workflows/rpg-integration.yml",import.meta.url)){
 const selected=[];
 for(const name of opts.suites){
  if(!Object.hasOwn(suites,name))throw Error("Unknown suite: "+name);
  if(name==="rpg-ci"){
   const workflow=await readFile(workflowFile,"utf8");
   const old=workflow.match(/for test in ([a-z0-9\s-]+?); do\r?\n/);
   const call=workflow.match(/node scripts\/qa\.mjs ([a-z0-9 ,\t-]+)(?:\r?\n|$)/);
   if(old)selected.push(...old[1].trim().split(/\s+/));
   else if(call){
    const ci=parseArgs(call[1].trim().split(/\s+/));
    if(ci.suites.length||!ci.tests.length)throw Error("RPG CI needs an explicit test list.");
    selected.push(...ci.tests);
   }else throw Error("Cannot identify the RPG CI test list; update QA runner instead of skipping tests.");
  } else selected.push(...suites[name]);
 }
 selected.push(...opts.tests);
 const result=[...new Set(selected)];
 for(const name of result){
  if(!validTest.test(name)||name.endsWith("-browser"))throw Error("Not an isolated Node test: "+name);
  await access(new URL("../tests/"+name+".mjs",import.meta.url));
 }
 return result;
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
 if(opts.list){for(const [name,list] of Object.entries(suites))console.log(name+": "+(name==="rpg-ci"?"current RPG campaign-state workflow":list.join(", ")));return;}
 const tests=await selectTests(opts);
 if(!tests.length)throw Error("No tests selected.");
 console.log(`QA Node: ${tests.length} testów · ${opts.jobs} procesy · ${opts.timeout}s/test\n${tests.join(", ")}`);
 if(opts.plan)return;
 const report=await runTests(tests,opts),passed=report.results.filter(r=>r.ok).length;
 console.log(`QA Node: ${passed}/${tests.length} PASS · ${report.seconds.toFixed(2)}s (wyłącznie wybrane testy)`);
 if(passed!==tests.length)process.exitCode=1;
}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
