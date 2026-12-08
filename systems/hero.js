// GAMEPLAY-001B: identity and visual choices only, independent of stats and inventory.
export const HERO_RACES=["human","dwarf","elf","goblin","orc","troll","ogre"];
export const HERO_BUILDS=["slender","balanced","broad"];
export const HERO_HAIR=["","short","long","braided","beard"];
export const HERO_PALETTES=["default","forest","burgundy","blue","earth"];
export const DEFAULT_HERO=Object.freeze({name:"Wędrowiec",raceId:"human",build:"balanced",hair:"short",palette:"blue"});
export function normalizeHero(input){
 const h=input||{},name=typeof h.name==="string"?h.name.trim():"";
 if(!name||name.length>60||!HERO_RACES.includes(h.raceId)||!HERO_BUILDS.includes(h.build)||!HERO_HAIR.includes(h.hair)||!HERO_PALETTES.includes(h.palette))return null;
 return {name,raceId:h.raceId,build:h.build,hair:h.hair,palette:h.palette};
}
export function heroArtwork(hero){
 const h=normalizeHero(hero);
 return h?{bodyId:"ctl.body."+h.raceId+"."+h.build,preset:"custom-hero",palette:h.palette,selection:{clothing:"tunic",hair:h.hair},player:true}:null;
}
