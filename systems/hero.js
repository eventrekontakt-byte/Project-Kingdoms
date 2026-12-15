// GAMEPLAY-001B: identity and visual choices only, independent of stats and inventory.
export const HERO_RACES=["human","dwarf","elf","goblin","orc","troll","ogre"];
export const HERO_BUILDS=["slender","balanced","broad"];
export const HERO_HAIR=["","short","long","braided","beard"];
export const HERO_BEARDS=["","stubble","goatee","short","full","long","braided","moustache"];
export const HERO_COLORS=Object.freeze({"":"Domyślny","#211b18":"Czarny","#49372f":"Ciemny brąz","#765038":"Kasztanowy","#9c784e":"Jasny brąz","#c6a367":"Blond","#a45430":"Rudy","#817b75":"Siwy","#dedbd2":"Biały"});
export const HERO_SKIN_COLORS=Object.freeze({"":"Domyślny dla rasy","#efd5ba":"Bardzo jasny","#d0ab8e":"Jasny","#bd906d":"Naturalny","#a17553":"Oliwkowy","#795139":"Ciemny","#503529":"Bardzo ciemny","#749452":"Zielony","#557fa9":"Niebieski"});
export const HERO_PALETTES=["default","forest","burgundy","blue","earth"];
export const DEFAULT_HERO=Object.freeze({name:"Wędrowiec",raceId:"human",build:"balanced",hair:"short",palette:"blue"});
export function normalizeHero(input){
 const h=input||{},name=typeof h.name==="string"?h.name.trim():"";
 if(!name||name.length>60||!HERO_RACES.includes(h.raceId)||!HERO_BUILDS.includes(h.build)||!HERO_HAIR.includes(h.hair)||!HERO_PALETTES.includes(h.palette))return null;
 const out={name,raceId:h.raceId,build:h.build,hair:h.hair,palette:h.palette};
 for(const [key,allowed] of [["beard",HERO_BEARDS],["hairColor",Object.keys(HERO_COLORS)],["beardColor",Object.keys(HERO_COLORS)],["skinColor",Object.keys(HERO_SKIN_COLORS)]]){if(Object.hasOwn(h,key)){if(!allowed.includes(h[key]))return null;out[key]=h[key];}}
 return out;
}
export function heroArtwork(hero){
 const h=normalizeHero(hero);
 return h?{bodyId:"ctl.body."+h.raceId+"."+h.build,preset:"custom-hero",palette:h.palette,selection:{clothing:"tunic",hair:h.hair,...(h.beard?{beard:h.beard}:{}),...(h.hairColor?{hairColor:h.hairColor}:{}),...(h.beardColor?{beardColor:h.beardColor}:{}),...(h.skinColor?{skinColor:h.skinColor}:{})},player:true}:null;
}
