import {developedAttributes} from "./progression.js?v=1.0.0";
// M12/M13 foundation: directly observed evidence with stable source and first discovery time.
// Basic observations are routine (no roll); PER >=12 is a provisional detail threshold.
import {PROLOGUE_OBSERVATIONS} from "../story/prologue-observations.js?v=1.0.0";
import {MILL_CRATE,MILL_NOTE} from "../story/chapter-mill.js?v=1.0.0";
import {SIDE_OBSERVATIONS} from "../story/chapter-sidequests.js?v=1.0.0";
const CATALOG={...PROLOGUE_OBSERVATIONS,[MILL_CRATE]:MILL_NOTE,...SIDE_OBSERVATIONS};
export const OBSERVATION_VERSION=1, DETAIL_PER=12;
const source=(id)=>Object.hasOwn(CATALOG,id)?CATALOG[id]:null;
function timestamp(c){return Number.isSafeInteger(c?.day)&&c.day>0&&Number.isInteger(c.hour)&&c.hour>=0&&c.hour<24&&Number.isInteger(c.minute)&&c.minute>=0&&c.minute<60?{day:c.day,hour:c.hour,minute:c.minute}:null;}
function perception(p){return developedAttributes(p).PER;}
export function observationFor(state,id){
 const def=source(id),r=state?.objects?.[id]?.observation;
 if(!def||r?.version!==OBSERVATION_VERSION||r.source!==id)return null;
 return {id,basic:def.basic,detail:r.detail===true?def.detail:null,firstSeen:timestamp(r.firstSeen),detailSeen:timestamp(r.detailSeen)};
}
// Caller must resolve actual nearby world object before invoking.
export function recordObservation(state,object,rec){
 const def=source(object.id);if(!def)return null;
 const old=observationFor(state,object.id),detail=perception(state.player)>=DETAIL_PER;
 if(!old)rec.observation={version:OBSERVATION_VERSION,source:object.id,firstSeen:timestamp(state.clock),detail,detailSeen:detail?timestamp(state.clock):null};
 else if(detail&&!old.detail)rec.observation={...rec.observation,detail:true,detailSeen:timestamp(state.clock)};
 return observationFor(state,object.id);
}
export function discoveredObservations(state){return Object.keys(CATALOG).map(id=>observationFor(state,id)).filter(Boolean);}
