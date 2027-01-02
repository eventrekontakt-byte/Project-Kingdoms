// Low-context, read-only session startup. GitHub remains the authority for
// remote HEAD / CI; this reports the local checkout without network access.
import {execFileSync} from "node:child_process";
import {readFile} from "node:fs/promises";
import {fileURLToPath,pathToFileURL} from "node:url";
import {readReleaseRegistry} from "./release-graph.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
const git=(args,dir=root)=>execFileSync("git",args,{cwd:dir,encoding:"utf8",stdio:["ignore","pipe","pipe"],maxBuffer:16*1024*1024}).trimEnd();
const generated=p=>/-r\d{6}\.(?:js|css)$/.test(p);
export function suggestSuites(paths){
 const suite=new Set();
 for(const p of paths.filter(p=>!generated(p)&&!p.startsWith("docs/")&&!["AGENTS.md","README.md"].includes(p))){
  if(/^(?:engine\/dns-|engine\/migration-|engine\/city-|engine\/npc-|engine\/brzezina-|systems\/station-access)/.test(p)){suite.add("dns");suite.add("npc");}
  if(/^(?:maps\/|engine\/(?:world|atlas|side-|mfs\/)|ui\/journey|systems\/road-fight)/.test(p))suite.add("world");
  if(/^(?:systems\/(?:inventory|market-goods|crafting|brzezina-crafting|world-items)|ui\/(?:inventory|trade|item-))/.test(p))suite.add("inventory");
  if(/(?:combat|party-|vitals)/.test(p))suite.add("combat");
  if(/(?:quest|notice-board|chapter-|story\/)/.test(p))suite.add("quests");
  if(/^(?:save\/|engine\/campaign-)/.test(p))suite.add("save");
  if(/^(?:scripts\/(?:release|prepare-release|offline)|service-worker|index\.html|\.github\/)/.test(p))suite.add("pwa");
  if(p==="engine/game.js"||p.startsWith("tests/")||p.startsWith("scripts/")||p.startsWith(".github/"))suite.add("rpg-ci");
 }
 // Only suggestions: no claim that dependency reflection or dynamic access
 // makes this an exhaustive regression selector. Unknown changes => broad QA.
 if(!suite.size&&paths.some(p=>!generated(p)&&!p.startsWith("docs/")&&!["AGENTS.md","README.md"].includes(p)))suite.add("rpg-ci");
 return [...suite];
}
function changedWorktree(raw){
 const entries=raw.split("\0"),out=[];
 for(let i=0;i<entries.length;i++){
  const entry=entries[i];if(!entry)continue;
  const status=entry.slice(0,2);out.push(entry.slice(3));
  if(/[RC]/.test(status)&&entries[i+1])out.push(entries[++i]);
 }
 return out;
}
export async function inspectProduction(dir=root,base="origin/main"){
 const read=p=>readFile(new URL(p,pathToFileURL(dir.endsWith("/")?dir:dir+"/")),"utf8");
 const index=await read("index.html"),registry=readReleaseRegistry(await read("scripts/release-engine.mjs"));
 const version=index.match(/<title>Project Kingdoms — Alpha (0\.[0-9.]+)<\/title>/)?.[1];
 if(!version)throw Error("Active release label missing");
 const head=git(["rev-parse","HEAD"],dir),branch=git(["rev-parse","--abbrev-ref","HEAD"],dir);
 let baseSha=null,branchPaths=[],baseWarning=null;
 try{
  baseSha=git(["rev-parse","--verify",base+"^{commit}"],dir);
  branchPaths=git(["diff","--name-only","-z",baseSha,head],dir).split("\0").filter(Boolean);
 }catch{baseWarning="Local comparison ref unavailable; verify GitHub before work.";}
 const worktree=changedWorktree(git(["status","--porcelain=v1","-z","--untracked-files=all"],dir));
 const all=[...new Set([...branchPaths,...worktree])].sort(),source=all.filter(p=>!generated(p));
 const handover=(await read("docs/memory/CHAT_HANDOVER.md")).trim();
 return {version,release:registry.release,head,branch,base,baseSha,baseWarning,worktree:worktree.length,changed:all.length,generated:all.length-source.length,sourceCount:source.length,source:source.slice(0,25),suiteSuggestions:suggestSuites(source),registered:Object.keys(registry.revisions).length,reused:Object.values(registry.revisions).filter(id=>id!==registry.release).length,handover:handover.slice(0,3000),handoverTruncated:handover.length>3000};
}
async function main(){
 const args=process.argv.slice(2);let base="origin/main",json=false;
 for(let i=0;i<args.length;i++){
  if(args[i]==="--json")json=true;
  else if(args[i]==="--base"&&args[i+1]&&!args[i+1].startsWith("-"))base=args[++i];
  else throw Error("Usage: node scripts/production-status.mjs [--base origin/main] [--json]");
 }
 const q=await inspectProduction(root,base);
 if(json){console.log(JSON.stringify(q,null,2));return;}
 console.log("PROJECT KINGDOMS · Alpha "+q.version+" · "+q.branch+" @ "+q.head.slice(0,7));
 console.log("Local comparison: "+q.base+" @ "+(q.baseSha?.slice(0,7)??"unknown")+" (not a remote/CI check)");
 console.log("Changes: "+q.changed+" paths; "+q.sourceCount+" source/support, "+q.generated+" generated; "+q.worktree+" uncommitted");
 console.log("Active modules: "+q.registered+" · "+q.reused+" reused");
 if(q.baseWarning)console.log(q.baseWarning);
 if(q.source.length)console.log("Source/support paths (max 25):\n"+q.source.join("\n")+(q.sourceCount>q.source.length?"\n…":""));
 console.log("Suggested source QA (not exhaustive): "+(q.suiteSuggestions.map(s=>"--suite "+s).join(" ")||"select next scope from roadmap"));
 console.log("\nCHECKPOINT\n"+q.handover+(q.handoverTruncated?"\n[truncated; read file]":""));
}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
