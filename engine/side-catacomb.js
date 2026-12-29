// Fixed crypt, shared AGES terrain composer and managed FTL/OTL artwork.
import {chooseVariant,validSprite} from "./asset-overrides.js?v=0.3.50";
export const CATACOMB_ID="underground_catacomb_001";
export const HIDEOUT_KEYS=Object.freeze({save:"kingdoms-hideout-v1",seed:"kingdoms-hideout-seed-v1",profile:"kingdoms-hideout-profile-v1"});
export const CATACOMB_KEYS=Object.freeze({save:"kingdoms-side-catacomb-v1",seed:"kingdoms-side-catacomb-seed-v1",profile:"kingdoms-side-catacomb-profile-v1"});
export const isUndergroundSide=id=>["cave_grotto_001","underground_cave_001","underground_mine_001","underground_hideout_001",CATACOMB_ID].includes(id);
export const catacombAgesOptions=options=>({...options,vegetation:false,settlement:false,topography:false,masonry:true,catacomb:true});
export function resolveCatacombObject(o,ftl,otl){
 const hideout=o?.id?.startsWith("underground_hideout_001.");
 if(o?.underground!==true||!(hideout||o.id?.startsWith(CATACOMB_ID+".")||o.id?.startsWith("underground_mine_001.")&&o.type==="prop_mine_lamp"))return null;
 const furniture=(hideout?["bed_single","table_large","chest"]:["stone_sarcophagus","relic_pedestal"]).includes(o.type),decor=["prop_burial_urn","prop_mine_lamp"].includes(o.type);
 if(!furniture&&!decor||o.blocking!==furniture||o.templateRef?.id!==o.type||o.templateRef.version!==(hideout&&furniture?2:1))return null;
 const g=o.geometry,lib=furniture?"FTL":"OTL",entry=(furniture?ftl:otl)?.entries?.find(e=>e.sourceRef?.id===o.type&&e.sourceRef.version===o.templateRef.version);
 if(!entry||g?.type!=="rect"||![g.x,g.y,g.w,g.h].every(Number.isInteger)||g.w!==entry.footprint?.w||g.h!==entry.footprint?.h||decor&&entry.blocking!==false)return null;
 const v=chooseVariant(lib,entry,"plain");if(!validSprite(v?.sprite))return null;
 return {assetId:entry.id,variantId:v.id,sprite:v.sprite,x:g.x,y:g.y,w:g.w,h:g.h,rotation:0,segments:1,library:lib};
}
