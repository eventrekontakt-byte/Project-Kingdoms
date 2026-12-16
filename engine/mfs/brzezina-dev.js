// P2E4A: isolated review-map admission. No world registry or save mutation.
import {readValidationInputs,validateMap} from "./validator.js?v=0.3.35";
import {validateRuralAreas} from "./rural-areas.js?v=0.3.42";
export const BRZEZINA_DEV_ID="brzezina_001";
const ENTRY={mapId:BRZEZINA_DEV_ID,mapRevision:7,manifest:"brzezina_001_r7/manifest.json"};
export const isBrzezinaDevMap=id=>typeof id==="string"&&(id===BRZEZINA_DEV_ID||id.startsWith(BRZEZINA_DEV_ID+"."));
export function admitBrzezinaDev(manifest,data,failures=[]){
 if(manifest?.mapId!==ENTRY.mapId||manifest.mapRevision!==ENTRY.mapRevision||manifest.status!=="review"||manifest.previewOnly!==true)throw Error("Brzezina DEV: niezgodna rewizja robocza.");
 if(failures.length)throw Error("Brzezina DEV: brak warstw: "+failures.map(f=>f.file).join(", "));
 const rural=validateRuralAreas(manifest,data);
 const {report,bundle}=validateMap({...manifest,status:"approved"},data,"final");
 if(rural.length||report.counts.ERROR||!report.playable||!bundle){
  const first=report.entries.find(e=>e.severity==="ERROR");
  const err=new Error("Brzezina DEV: walidacja końcowa — "+report.counts.ERROR+" błędów MFS, "+rural.length+" błędów rolniczych"+(first?" · "+first.code+": "+first.message:""));
  err.report=report;err.rural=rural;throw err;
 }
 if(bundle.scenes.size!==41||bundle.buildings.size!==34||bundle.spawn.map!==ENTRY.mapId||bundle.spawn.x!==29||bundle.spawn.y!==55)throw Error("Brzezina DEV: niekompletna rewizja r7.");
 // The compiled copy is explicitly a DEV preview, not production approval.
 bundle.manifest={...manifest};
 bundle.devOnly=true;
 return {bundle,report,data};
}
export async function loadBrzezinaDev(base,fetcher=fetch){
 const proxy=(url,options)=>url===base+"world.json"?Promise.resolve({ok:true,json:async()=>({schemaVersion:"1.0.0",locations:[ENTRY]})}):fetcher(url,options);
 const [input]=await readValidationInputs(base,proxy,"final");
 if(!input)throw Error("Brak danych Brzeziny DEV.");
 return admitBrzezinaDev(input.manifest,input.data,input.failures);
}
