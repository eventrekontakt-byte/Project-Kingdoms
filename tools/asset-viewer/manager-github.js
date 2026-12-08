// No token persistence, no third-party service. GitHub API requests only.
import {OVERRIDE_PATH} from "../../engine/asset-overrides.js?v=0.3.50";
const API="https://api.github.com/repos/eventrekontakt-byte/Project-Kingdoms";
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));
export async function publishOverride({token,baseline,manifest,files=[],message,request=fetch}){
 if(!token?.trim())throw Error("Wprowadź token GitHub w tym oknie.");
 const api=async(path,method="GET",body)=>{
  const response=await request(API+path,{method,headers:{Authorization:"Bearer "+token.trim(),Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:"no-store",redirect:"error",referrerPolicy:"no-referrer"});
  if(!response.ok)throw Error("GitHub HTTP "+response.status+" — sprawdź uprawnienia, konflikt lub ochronę gałęzi.");
  return response.json();
 };
 const head=(await api("/git/ref/heads/main")).object.sha;
 const current=await api("/contents/"+OVERRIDE_PATH+"?ref="+head);
 if(JSON.stringify(JSON.parse(decode(current.content)))!==JSON.stringify(baseline))throw Error("Katalog został zmieniony przez inną sesję. Odśwież stronę przed publikacją.");
 const parent=await api("/git/commits/"+head),tree=[];
 for(const file of files){const b=await api("/git/blobs","POST",{content:file.base64,encoding:"base64"});tree.push({path:file.path,mode:"100644",type:"blob",sha:b.sha});}
 tree.push({path:OVERRIDE_PATH,mode:"100644",type:"blob",content:JSON.stringify(manifest,null,2)+"\n"});
 const next=await api("/git/trees","POST",{base_tree:parent.tree.sha,tree}),commit=await api("/git/commits","POST",{message,tree:next.sha,parents:[head]});
 await api("/git/refs/heads/main","PATCH",{sha:commit.sha,force:false});
 return {sha:commit.sha,url:"https://github.com/eventrekontakt-byte/Project-Kingdoms/commit/"+commit.sha};
}
