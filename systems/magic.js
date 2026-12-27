// M09: revealed potential plus trained, whitelisted novice spells.
// Mana is derived from developed attributes; persisted MP is clamped, not trusted as a maximum.
import {developedAttributes} from "./progression.js?v=1.0.0";
export const POTENTIAL=Object.freeze({low:.75,medium:1,high:1.25,exceptional:1.5});
export const FIRST_MANIFESTATION_COST=8;
export const SPELLS=Object.freeze({spark:Object.freeze({name:"Iskra",cost:8,range:4,description:"Magiczny impuls przeciw wrogiemu stworzeniu."}),heal:Object.freeze({name:"Opatrzenie",cost:8,range:0,description:"Przywróć część własnego zdrowia."})});
export function maxMana(player,potential=player?.magic?.potential){
 if(!Object.hasOwn(POTENTIAL,potential))return 0;
 const {WIL,INT}=developedAttributes(player);
 return Math.max(0,Math.round((20+3*WIL+2*INT)*POTENTIAL[potential]*100)/100);
}
export function normalizeMagic(raw,player,manifestation="mill-seal"){
 if(raw?.version!==1||raw.awakened!==true||!Object.hasOwn(POTENTIAL,raw.potential)||raw.manifestation!==manifestation)return null;
 const max=maxMana(player,raw.potential);
 return {version:1,awakened:true,potential:raw.potential,manifestation,mp:Number.isFinite(raw.mp)?Math.max(0,Math.min(max,raw.mp)):0,known:Array.isArray(raw.known)?Object.keys(SPELLS).filter(id=>raw.known.includes(id)):[]};
}
export function revealMagic(player){
 if(normalizeMagic(player.magic,player))return false;
 const max=maxMana(player,"medium");if(max<FIRST_MANIFESTATION_COST)return false;
 player.magic={version:1,awakened:true,potential:"medium",manifestation:"mill-seal",mp:max-FIRST_MANIFESTATION_COST,known:[]};
 return true;
}
export function regenerateMana(player,seconds,inCombat=false,manifestation="mill-seal"){
 const magic=normalizeMagic(player.magic,player,manifestation);
 if(!magic||!(player.vitals?.hp>0)||!Number.isFinite(seconds)||seconds<=0)return false;
 const max=maxMana(player,magic.potential);
 magic.mp=Math.min(max,Math.round((magic.mp+max*(inCombat?.0025:.02)*seconds)*100)/100);
 player.magic=magic;return true;
}

export function learnSpell(player,id){
 const m=normalizeMagic(player.magic,player);if(!m||!Object.hasOwn(SPELLS,id))return false;
 if(!m.known.includes(id))m.known.push(id);player.magic=m;return true;
}
export function spendMana(player,cost,manifestation="mill-seal"){
 const m=normalizeMagic(player.magic,player,manifestation);if(!m||!Number.isFinite(cost)||cost<0||m.mp<cost)return false;
 m.mp=Math.round((m.mp-cost)*100)/100;player.magic=m;return true;
}

// Shared M09 novice spell potency for hero and trained companions.
export function spellPower(player,id){const base=id==="spark"?16:id==="heal"?14:0;return base?Math.max(1,Math.round(base*.75*(1+.025*(developedAttributes(player).INT-10)))):0;}
