// Story review bundle: MFS validation remains authoritative; not a global world entry.
import {readValidationInputs,validateMap} from "./validator.js?v=0.3.35";
export const OLD_MILL="old_mill_001", MILL_ROOM=OLD_MILL+".b001.f0", MILL_CRATE=MILL_ROOM+".sealed_crate";
export const isOldMillMap=id=>id===OLD_MILL||id===MILL_ROOM;
const ENTRY={mapId:OLD_MILL,mapRevision:1,manifest:"old_mill_001_r1/manifest.json"};
export async function loadOldMill(base,fetcher=fetch){
 const proxy=(url,options)=>url===base+"world.json"?Promise.resolve({ok:true,json:async()=>({schemaVersion:"1.0.0",locations:[ENTRY]})}):fetcher(url,options);
 const [input]=await readValidationInputs(base,proxy,"final");
 if(!input||input.failures.length||input.manifest.status!=="review"||input.manifest.previewOnly!==true)throw Error("Stary młyn: niezgodna rewizja mapy.");
 const {report,bundle}=validateMap({...input.manifest,status:"approved"},input.data,"final");
 if(!bundle||!report.playable||report.counts.ERROR||bundle.scenes.size!==2||!bundle.scenes.get(MILL_ROOM)?.records.has(MILL_CRATE))throw Error("Stary młyn: walidacja MFS nieudana — "+report.entries.filter(e=>e.severity==="ERROR").map(e=>e.message).join("; "));
 bundle.manifest=input.manifest;bundle.devOnly=true;return {bundle,report,data:input.data};
}
