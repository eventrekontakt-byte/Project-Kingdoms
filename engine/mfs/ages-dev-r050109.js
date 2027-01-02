// Isolated AGES test map: authored MFS topology; no registration in world.json.
import {validAgesProfile} from "../ages-biomes.js?v=1.2.0";
import {planRegionalBiomes} from "../ages-regional.js?v=1.0.0";
import {readValidationInputs,validateMap} from "./validator.js?v=0.3.35";
import {validateRuralAreas} from "./rural-areas.js?v=0.3.42";
export const AGES_TEST_ID="ages_test_001";
export const AGES_WILD_ID="ages_test_002";
export const SIDE_FOREST_ID="forest_west_001";
export const SIDE_RIVER_ID="river_nyra_east_001";
export const SIDE_WATCHTOWER_ID="watchtower_001";
export const SIDE_CAVE_ID="underground_cave_001";
export const SIDE_CAVE_APPROACH_ID="spring_cave_approach_001";
export const HIDEOUT_APPROACH="hideout_approach_001";
export const HIDEOUT_ID="underground_hideout_001";
export const MINE_APPROACH="iron_ridge_approach_001";
export const SIDE_MINE_ID="underground_mine_001";
export const SIDE_CATACOMB_ID="underground_catacomb_001";
export const VALLEY_PROFILES=Object.freeze({
  "forest_crown_001": "forest-coniferous",
  "forest_south_001": "forest-deciduous",
  "forest_city_001": "forest-deciduous",
  "river_nyra_west_001": "wetland",
  "cave_grotto_001": "alpine",
  "farm_001": "rural-temperate",
  "crossing_001": "wetland"
});
export const isSidePilot=id=>[SIDE_FOREST_ID,SIDE_RIVER_ID,SIDE_WATCHTOWER_ID,SIDE_CAVE_ID,SIDE_CAVE_APPROACH_ID,SIDE_CATACOMB_ID,SIDE_MINE_ID,MINE_APPROACH,HIDEOUT_ID,HIDEOUT_APPROACH,...Object.keys(VALLEY_PROFILES)].includes(id);
export const AGES_TEST_IDS=Object.freeze([AGES_TEST_ID,AGES_WILD_ID,SIDE_FOREST_ID,SIDE_RIVER_ID,SIDE_WATCHTOWER_ID,SIDE_CAVE_ID,SIDE_CAVE_APPROACH_ID,SIDE_CATACOMB_ID,SIDE_MINE_ID,MINE_APPROACH,HIDEOUT_ID,HIDEOUT_APPROACH,...Object.keys(VALLEY_PROFILES)]);
const entries=new Map(AGES_TEST_IDS.map(mapId=>[mapId,{mapId,mapRevision:1,manifest:mapId+"_r1/manifest.json"}]));
export const isAgesExterior=id=>entries.has(id);
export const isAgesDevMap=id=>typeof id==="string"&&AGES_TEST_IDS.some(mapId=>id===mapId||id.startsWith(mapId+"."));
export function admitAgesDev(manifest,data,failures=[]){
 if(!entries.has(manifest?.mapId)||manifest.mapRevision!==1||manifest.kind!=="test"||manifest.status!=="review"||manifest.previewOnly!==true)throw Error("AGES: niewłaściwa mapa testowa.");
 if(failures.length)throw Error("AGES: brak warstw: "+failures.map(f=>f.file).join(", "));
 const rural=validateRuralAreas(manifest,data),{report,bundle}=validateMap({...manifest,status:"approved"},data,"final");
 if(rural.length||report.counts.ERROR||!report.playable||!bundle){
  const first=report.entries.find(e=>e.severity==="ERROR");
  const err=new Error("AGES: "+report.counts.ERROR+" błędów MFS, "+rural.length+" rolniczych"+(first?" · "+first.message:"")+(rural[0]?" · "+rural[0].message:""));err.report=report;err.rural=rural;throw err;
 }
 bundle.manifest={...manifest};bundle.devOnly=true;return {bundle,report,data};
}
export async function loadAgesDev(base,fetcher=fetch,mapId=AGES_TEST_ID){
 const entry=entries.get(mapId);if(!entry)throw Error("Nieznana mapa AGES.");
 const proxy=(url,options)=>url===base+"world.json"?Promise.resolve({ok:true,json:async()=>({schemaVersion:"1.0.0",locations:[entry]})}):fetcher(url,options);
 const [input]=await readValidationInputs(base,proxy,"final");
 if(!input||input.manifest.mapId!==mapId)throw Error("Brak zgodnej mapy AGES.");
 const config=await fetcher(base+mapId+"_r1/ages.json").then(r=>{if(!r.ok)throw Error("Brak konfiguracji AGES.");return r.json();});
 if(!validAgesProfile(config.profileId,config.profileVersion)||!Number.isInteger(config.seed))throw Error("Niezgodny profil AGES.");
 if(config.profileId==="regional")planRegionalBiomes(input.manifest,config);
 const result={...admitAgesDev(input.manifest,input.data,input.failures),config};
 if(isSidePilot(mapId))result.resources=await fetcher(base+mapId+"_r1/resources.json").then(r=>{if(!r.ok)throw Error("Brak zasobów lokacji");return r.json();});
 if([SIDE_CAVE_ID,SIDE_MINE_ID,"cave_grotto_001"].includes(mapId))result.deposits=await fetcher(base+mapId+"_r1/deposits.json").then(r=>{if(!r.ok)throw Error("Brak złóż jaskini.");return r.json();});
 return result;
}
