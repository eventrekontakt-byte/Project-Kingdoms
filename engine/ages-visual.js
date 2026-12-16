// AGES 0.1: versioned profile adapter. Shared visual primitives, authored MFS unchanged.
import {planBrzezina,prepareBrzezinaArtwork,drawBrzezina} from "./brzezina-artwork.js?v=2.3.0";
import {BIOMES,BIOME_IDS,validAgesProfile} from "./ages-biomes.js?v=1.2.0";
import {planRegionalBiomes} from "./ages-regional.js?v=1.0.0";
export const AGES_PROFILES=Object.freeze(Object.fromEntries([...BIOME_IDS,"regional"].map(id=>[id,Object.freeze({versions:id==="rural-temperate"?[1,2,3,4,5,6,7,8,9]:id==="regional"?[9]:[7,8,9],relief:true})])));
export function agesOptions(manifest,config,seed){
 const p=AGES_PROFILES[config?.profileId];
 if(!p||!validAgesProfile(config.profileId,config.profileVersion)||!Number.isInteger(seed)||seed<0||seed>0xffffffff||!manifest?.mapId)throw Error("AGES: invalid visual profile or seed");
 const regional=config.profileId==="regional"?planRegionalBiomes(manifest,config):null;
 return {mapId:manifest.mapId,seed:seed>>>0,relief:p.relief,organic:config.profileVersion>=2,vegetation:config.profileVersion>=3,hydrology:config.profileVersion>=4,managedHydro:config.profileVersion>=8,topography:config.profileVersion>=5,settlement:config.profileVersion>=6,biome:regional?BIOMES[regional.ids[0]]:BIOMES[config.profileId]||null,regional};
}
export function planAges(manifest,data,catalogs,config,seed=config.seed){
 const plan=planBrzezina(data,manifest.width,manifest.height,catalogs,agesOptions(manifest,config,seed));
 return {...plan,seed:seed>>>0,profileId:config.profileId,profileVersion:config.profileVersion};
}
export async function prepareAgesArtwork(manifest,data,base,config,seed=config.seed){
 const art=await prepareBrzezinaArtwork(data,manifest.width,manifest.height,base,agesOptions(manifest,config,seed));
 return {...art,seed:seed>>>0,profileId:config.profileId,profileVersion:config.profileVersion};
}
export const drawAges=drawBrzezina;
export function newAgesSeed(previous){
 const a=new Uint32Array(1);do{crypto.getRandomValues(a);}while(!a[0]||a[0]===previous);return a[0];
}
