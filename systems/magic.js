// M09 pilot: revealed potential only, no learned spell before a teacher.
// Mana is derived from developed attributes; persisted MP is clamped, not trusted as a maximum.
import {developedAttributes} from "./progression.js?v=1.0.0";
export const POTENTIAL=Object.freeze({low:.75,medium:1,high:1.25,exceptional:1.5});
export const FIRST_MANIFESTATION_COST=8;
export function maxMana(player,potential=player?.magic?.potential){
 if(!Object.hasOwn(POTENTIAL,potential))return 0;
 const {WIL,INT}=developedAttributes(player);
 return Math.max(0,Math.round((20+3*WIL+2*INT)*POTENTIAL[potential]*100)/100);
}
export function normalizeMagic(raw,player){
 if(raw?.version!==1||raw.awakened!==true||!Object.hasOwn(POTENTIAL,raw.potential)||raw.manifestation!=="mill-seal")return null;
 const max=maxMana(player,raw.potential);
 return {version:1,awakened:true,potential:raw.potential,manifestation:"mill-seal",mp:Number.isFinite(raw.mp)?Math.max(0,Math.min(max,raw.mp)):0,known:[]};
}
export function revealMagic(player){
 if(normalizeMagic(player.magic,player))return false;
 const max=maxMana(player,"medium");if(max<FIRST_MANIFESTATION_COST)return false;
 player.magic={version:1,awakened:true,potential:"medium",manifestation:"mill-seal",mp:max-FIRST_MANIFESTATION_COST,known:[]};
 return true;
}
export function regenerateMana(player,seconds,inCombat=false){
 const magic=normalizeMagic(player.magic,player);
 if(!magic||!(player.vitals?.hp>0)||!Number.isFinite(seconds)||seconds<=0)return false;
 const max=maxMana(player,magic.potential);
 magic.mp=Math.min(max,Math.round((magic.mp+max*(inCombat?.0025:.02)*seconds)*100)/100);
 player.magic=magic;return true;
}
