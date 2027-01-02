// One immutable-release build per integrated packet; default is read-only planning.
import {readFile,writeFile,access,unlink} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {getGroups,readReleaseRegistry,revisionBlock,moduleUrl,modulePath,planCompact} from "./release-graph.mjs";
export {getGroups} from "./release-graph.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const core=["index.html","service-worker.js","scripts/release-engine.mjs","engine/game.js","tests/campaign-browser.mjs"];
// These two published variants are deliberately NOT regenerated from old canonical
// source: the current AGES pilot variant has accumulated newer map definitions.
const explicitAliases=["engine/mfs/ages-dev-r%s.js","styles/journey-r%s.css"];
const HELP=`Usage: node scripts/prepare-release.mjs 0.5.1.8 [--plan|--apply] [--full] [--register engine/new-module.js]
Default --plan performs validation only. --apply generates aliases and active offline shell,
then runs both existing --check gates. Compact by default; --full creates all aliases.
Use once, after integrating source-level work.
The script never creates commits, pushes, deletes old releases or marks QA/CI as passed.`;

export function versionId(version){
 if(!/^0\.(?:0|[1-9][0-9]?)\.(?:0|[1-9][0-9]?)\.(?:0|[1-9][0-9]?)$/.test(version))
  throw Error("Expected Alpha 0.x.y.z, components 0–99 (e.g. 0.5.1.8).");
 return version.split(".").slice(1).map(s=>s.padStart(2,"0")).join("");
}
export function nextReleaseVersion(version){
 const parts=versionId(version).match(/../g).map(Number);
 for(let i=2;i>=0;i--){
  if(parts[i]<99){parts[i]++;return "0."+parts.join(".");}
  parts[i]=0;
 }
 throw Error("No next release in 0.x.y.z family");
}
export function parseReleaseArgs(args){
 const opts={version:null,apply:false,register:[],help:false,full:false};
 let mode=null;
 for(let i=0;i<args.length;i++){
  const arg=args[i];
  if(arg==="--apply"||arg==="--plan"){
   if(mode&&mode!==arg)throw Error("--apply and --plan are mutually exclusive.");
   mode=arg;opts.apply=arg==="--apply";
  }
  else if(arg==="--register"){
   const value=args[++i];if(!value||value.startsWith("-"))throw Error("Missing file for --register");
   opts.register.push(value);
  }else if(arg==="--full")opts.full=true;
  else if(arg==="-h"||arg==="--help")opts.help=true;
  else if(!arg.startsWith("-")&&!opts.version)opts.version=arg;
  else throw Error("Unexpected argument: "+arg);
 }
 if(!opts.help)versionId(opts.version||"");
 return opts;
}
const file=(dir,p)=>path.join(dir,p);
const exists=async p=>{try{await access(p);return true;}catch(error){if(error.code==="ENOENT")return false;throw error;}};
const groupBlock=/const groups=\{\r?\n([\s\S]*?)\r?\n\};/;
const tag=(text,oldId,nextId)=>text.replace(new RegExp("(?<![0-9])"+oldId+"(?![0-9])","g"),nextId);
const generatedPath=(dir,name,id)=>dir+"/"+name+"-r"+id+".js";
const legacyAssets=/const ASSETS=\[([\s\S]*?)\r?\n\];/;
function extendAssets(worker,urls){
 const found=worker.match(legacyAssets);
 if(!found)throw Error("Missing legacy ASSETS list in service-worker.");
 const extra=urls.map(p=>"./"+p).filter(p=>!found[1].includes(JSON.stringify(p)));
 if(!extra.length)return worker;
 const contents=found[1].trimEnd().replace(/,$/,"");
 return worker.replace(legacyAssets,()=>"const ASSETS=["+contents+(contents.trim()?",\n":"\n")+extra.map(p=>" "+JSON.stringify(p)).join(",\n")+"\n];");
}
export async function planRelease({version,register=[],full=false},dir=root){
 const nextId=versionId(version);
 const before=Object.fromEntries(await Promise.all(core.map(async p=>[p,await readFile(file(dir,p),"utf8")])));
 const generator=before["scripts/release-engine.mjs"];
 const oldId=generator.match(/\bconst release="([0-9]{6})";/)?.[1];
 const oldVersion=before["index.html"].match(/<title>Project Kingdoms — Alpha (0\.[0-9]+\.[0-9]+\.[0-9]+)<\/title>/)?.[1];
 assert.ok(oldId&&oldVersion&&versionId(oldVersion)===oldId,"Cannot align active HTML version and generator.");
 assert.ok(nextId>oldId,"Release ID must move forward. Never overwrite published aliases.");
 assert.ok(before["index.html"].includes('const release="kingdoms-alpha-'+oldId+'-v1";')&&before["index.html"].includes('./engine/game-r'+oldId+'.js?v='+oldId),"Unexpected HTML boot release.");
 assert.ok(before["service-worker.js"].includes('const CACHE_VERSION="kingdoms-alpha-'+oldId+'-v1";'),"Unexpected service-worker release.");
 const revisionAware=revisionBlock.test(generator);
 const groups=getGroups(generator),previous=revisionAware?readReleaseRegistry(generator).revisions:{};
 const extra=[];
 for(const raw of [...new Set(register)]){
  const match=raw.match(/^([a-z]+)\/([a-z-]+)\.js$/);
  if(!match||!Object.hasOwn(groups,match[1]))throw Error("Invalid registry path: "+raw);
  const [,group,name]=match;
  if(!await exists(file(dir,raw)))throw Error("Source missing: "+raw);
  if(!groups[group].includes(name)){groups[group].push(name);extra.push(raw);}
 }
 const sources={},sourceBefore={};
 for(const [group,modules] of Object.entries(groups))for(const name of modules){
  const key=group+"/"+name,p=key+".js";
  if(!await exists(file(dir,p)))throw Error("Source missing: "+p);
  const target=generatedPath(group,name,nextId);
  if(await exists(file(dir,target)))throw Error("Immutable alias already exists: "+target);
  sourceBefore[p]=sources[key]=await readFile(file(dir,p),"utf8");
 }
 sources["engine/game"]=tag(sources["engine/game"],oldId,nextId);
 const directPins=[...before["index.html"].matchAll(/\.\/((?:engine|ui|systems|save|story)\/[a-z-]+)-r[0-9]{6}\.js\?v=[0-9]{6}/g)].map(m=>m[1]);
 const layout=await planCompact({groups,previous,nextId,sources,readPrevious:p=>readFile(file(dir,p),"utf8"),full:full||!revisionAware,extraPins:directPins});
 const {aliases,reused,revisions,overrides}=layout;
 const activeUrls=Object.entries(revisions).map(([key,id])=>moduleUrl(key,id));
 // Rewrite only the previous edition's registry references after transforming
 // its release stamp. Older unrelated entries stay historical. Explicit
 // pinned entry points retain the new stamp in the HTML and browser fixtures.
 let nextWorker=tag(before["service-worker.js"],oldId,nextId);
 for(const [key,id] of Object.entries(previous)){
  const tagged=moduleUrl(key,id===oldId?nextId:id);
  nextWorker=nextWorker.replaceAll("./"+tagged+'"',"./"+moduleUrl(key,revisions[key])+'"');
 }
 const copies={};
 for(const template of explicitAliases){
  const source=template.replace("%s",oldId),target=template.replace("%s",nextId);
  if(await exists(file(dir,target)))throw Error("Immutable alias already exists: "+target);
  copies[target]=tag(await readFile(file(dir,source),"utf8"),oldId,nextId);
 }
 let releaseGenerator=generator.replace('const release="'+oldId+'";','const release="'+nextId+'";');
 if(revisionAware)releaseGenerator=releaseGenerator.replace(revisionBlock,"const revisions="+JSON.stringify(overrides)+";");
 if(extra.length){
  const registry="const groups={\n"+Object.entries(groups).map(([name,items])=>" "+name+":"+JSON.stringify(items)).join(",\n")+"\n};";
  releaseGenerator=releaseGenerator.replace(groupBlock,registry);
 }
 const oldVersionRegex=new RegExp("(Alpha\\s+)"+oldVersion.replaceAll(".","\\.")+"(?![0-9.])","gi");
 const writes={
  "index.html":tag(before["index.html"],oldId,nextId).replace(oldVersionRegex,(_full,prefix)=>prefix+version),
  "service-worker.js":extendAssets(nextWorker,activeUrls),
  "scripts/release-engine.mjs":releaseGenerator,
  "engine/game.js":tag(before["engine/game.js"],oldId,nextId),
  "tests/campaign-browser.mjs":tag(before["tests/campaign-browser.mjs"],oldId,nextId)
 };
 // All replacement targets must remain recognized by the offline/release scripts.
 assert.ok(writes["index.html"].includes('./engine/game-r'+nextId+'.js?v='+nextId));
 assert.ok(writes["service-worker.js"].includes('const CACHE_VERSION="kingdoms-alpha-'+nextId+'-v1";'));
 return {oldId,nextId,oldVersion,version,extra,aliases,reused,revisions,copies,before,writes,sourceBefore};
}
function run(dir,script,...args){
 const command=spawnSync(process.execPath,[script,...args],{cwd:dir,stdio:"inherit"});
 if(command.error)throw command.error;
 if(command.status!==0)throw Error(script+" "+args.join(" ")+" failed with "+(command.status??command.signal));
}
export async function applyRelease(plan,dir=root){
 // Recheck before any write, to avoid touching a file edited after planning.
 for(const p of core)assert.equal(await readFile(file(dir,p),"utf8"),plan.before[p],"Control file changed during planning: "+p);
 for(const [p,source] of Object.entries(plan.sourceBefore))assert.equal(await readFile(file(dir,p),"utf8"),source,"Source changed during planning: "+p);
 for(const p of [...plan.aliases,...Object.keys(plan.copies)])assert.equal(await exists(file(dir,p)),false,"Immutable alias already exists: "+p);
 const modified=[];
 try{
  for(const [p,source] of Object.entries(plan.writes)){
   if(source===plan.before[p])continue;
   modified.push(p);await writeFile(file(dir,p),source);
  }
  for(const [p,source] of Object.entries(plan.copies))await writeFile(file(dir,p),source,{flag:"wx"});
  run(dir,"scripts/release-engine.mjs");
  run(dir,"scripts/offline-shell.mjs");
  run(dir,"scripts/release-engine.mjs","--check");
  run(dir,"scripts/offline-shell.mjs","--check");
 }catch(error){
  // Source edits and all previous release aliases are retained. Roll back only
  // new files/control changes belonging to this unpublished operation.
  for(const p of [...plan.aliases,...Object.keys(plan.copies)])if(await exists(file(dir,p)))await unlink(file(dir,p));
  for(const p of modified)await writeFile(file(dir,p),plan.before[p]);
  throw error;
 }
}
async function main(){
 const opts=parseReleaseArgs(process.argv.slice(2));
 if(opts.help){console.log(HELP);return;}
 const plan=await planRelease(opts);
 console.log(`Release ${plan.oldVersion} → ${plan.version} · ${plan.aliases.length} new aliases, ${plan.reused.length} reused + ${Object.keys(plan.copies).length} special variants`);
 if(plan.extra.length)console.log("New registry: "+plan.extra.join(", "));
 console.log("Control files: "+Object.keys(plan.writes).filter(p=>plan.writes[p]!==plan.before[p]).join(", "));
 if(!opts.apply){console.log("PLAN ONLY: no changes made. --apply generates and checks the unpublished release.");return;}
 await applyRelease(plan);
 console.log("Release prepared locally; Git diff/CI/manual acceptance remain pending.");
}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
