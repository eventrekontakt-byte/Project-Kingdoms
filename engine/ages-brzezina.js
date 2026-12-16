// AGES / Brzezina r7: fixed, versioned visual profile for the validated DEV map.
// This adapter never admits a campaign map or mutates the authored MFS data.
import {BRZEZINA_DEV_ID} from "./mfs/brzezina-dev.js?v=1.0.0";
import {planAges,agesOptions} from "./ages-visual.js?v=1.9.0";
import {prepareBrzezinaArtwork} from "./brzezina-artwork.js?v=2.4.0";
export const BRZEZINA_AGES_PROFILE=Object.freeze({profileId:"rural-temperate",profileVersion:8,seed:0x42525a37});
function checked(input){
 const m=input?.bundle?.manifest;
 if(m?.mapId!==BRZEZINA_DEV_ID||m.mapRevision!==7||m.status!=="review"||m.previewOnly!==true||input.bundle.devOnly!==true||input.report?.counts?.ERROR!==0||!input.data)throw Error("AGES Brzezina: expected validated r7 DEV map");
 return m;
}
export function planBrzezinaAges(input,catalogs){
 return planAges(checked(input),input.data,catalogs,BRZEZINA_AGES_PROFILE);
}
export async function prepareBrzezinaAges(input,base,resourceCells=null){
 const m=checked(input),config=BRZEZINA_AGES_PROFILE;
 const art=await prepareBrzezinaArtwork(input.data,m.width,m.height,base,{...agesOptions(m,config,config.seed),resourceCells});
 return {...art,seed:config.seed,profileId:config.profileId,profileVersion:config.profileVersion};
}
