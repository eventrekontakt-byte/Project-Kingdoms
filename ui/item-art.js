// Inventory illustrations are separate from terrain/world sprites, one file per catalog ID.
export function itemIconPath(def){
 if(!def||typeof def.id!=="string"||!/^[a-z0-9._-]+$/.test(def.id))return null;
 return def.icon||"assets/sprites/items/icons-r03231/"+def.id+".png";
}
export function itemIcon(def){const path=itemIconPath(def);return path?new URL("../"+path,import.meta.url).href:null;}
