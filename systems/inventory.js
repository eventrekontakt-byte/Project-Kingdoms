import {ITEMS,SLOTS,QUALITY,RARITY_LABELS,legacyItemId} from "../assets/catalogs/items/item-catalog.js?v=1.3.7";
import {trophies} from "./frontier.js?v=1.0.0";
const finds=new Map(trophies.map(([id,name,art,weightKg,baseValue,category="raw"])=>[id,Object.freeze({...ITEMS[art],id,name,weightKg,baseValue,category,slots:[],stackable:true,effects:category==="food"?[{stat:"satiety",amount:19}]:[]})]));
export const definition=id=>typeof id==="string"&&Object.hasOwn(ITEMS,id)?ITEMS[id]:finds.get(id)||null;
const validUid=v=>typeof v==="string"&&/^item\.[1-9][0-9]*$/.test(v);
const qty=v=>Number.isSafeInteger(v)&&v>0?v:1;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const ownerText=v=>typeof v==="string"?v:null;
export const NATURAL_ORIGIN="nature.gathered";
function resourceOrigin(id,origin){return id?.startsWith("nature.")&&typeof origin==="string"&&/^[^:]+:visual-nature:\d+:\d+$/.test(origin)?NATURAL_ORIGIN:origin;}
export function conditionMultiplier(value){const n=clamp(Number.isFinite(value)?value:100,0,100);return n===0?0:n>=90?1:n>=70?.95:n>=40?.85:n>=10?.65:.4;}
export function carryCapacity(str){return 10+3*clamp(Number.isFinite(str)?str:10,1,30);}
export function burdenFor(mass,capacity){
 const ratio=capacity>0?mass/capacity:Infinity;
 return {ratio,speed:ratio<=.5?1:ratio<=.75?.95:ratio<=1?.85:ratio<=1.25?.5:0,energy:ratio>.75&&ratio<=1?1.2:1,sprint:ratio<=1,movable:ratio<=1.25};
}
function nextUid(used){let n=1;while(used.has("item."+n))n++;const id="item."+n;used.add(id);return id;}
// Bounded, plain-text personalization and workshop history; old rows remain unchanged.
export function itemText(value,max=40){return typeof value==="string"?Array.from(value.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,"").trim()).slice(0,max).join(""):"";}
export function normalizeWorkHistory(raw){return Array.isArray(raw)?raw.slice(-12).filter(r=>r&&["upgrade","personalize"].includes(r.kind)&&Number.isSafeInteger(r.minute)&&r.minute>=0&&typeof r.station==="string").map(r=>({kind:r.kind,minute:r.minute,station:itemText(r.station,100),...(r.kind==="upgrade"?{from:Object.hasOwn(QUALITY,r.from)?r.from:"normal",to:Object.hasOwn(QUALITY,r.to)?r.to:"normal"}:{name:itemText(r.name),engraving:itemText(r.engraving,64)})})):[];}
function canonical(raw,uid,meta={}){
 const obj=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
 const id=typeof raw==="string"?legacyItemId(raw):obj.itemId;
 const def=definition(id);
 if(!def){
  const legacy=Object.hasOwn(obj,"legacy")?obj.legacy:structuredClone(raw);
  return {...obj,uid,itemId:typeof id==="string"?id:"legacy",quantity:qty(obj.quantity),legacy,name:typeof raw==="string"?raw:typeof obj.name==="string"?obj.name:typeof id==="string"?id:"Nieznany przedmiot",owner:ownerText(obj.owner??meta.owner),origin:ownerText(obj.origin??meta.origin),legal:typeof obj.legal==="string"?obj.legal:meta.legal??"unknown"};
 }
 const out={...obj,uid,itemId:id,quantity:qty(obj.quantity),quality:Object.hasOwn(QUALITY,obj.quality)?obj.quality:"normal",condition:clamp(Number.isFinite(obj.condition)?obj.condition:100,0,100),rarity:Object.hasOwn(RARITY_LABELS,obj.rarity)?obj.rarity:def.rarity,owner:ownerText(obj.owner??meta.owner),origin:resourceOrigin(id,ownerText(obj.origin??meta.origin)),creator:ownerText(obj.creator),legal:typeof obj.legal==="string"?obj.legal:meta.legal??def.legality};
 if(def.waterCapacity)out.waterPortions=Number.isSafeInteger(obj.waterPortions)?clamp(obj.waterPortions,0,def.waterCapacity):0;
 const customName=itemText(obj.customName),engraving=itemText(obj.engraving,64),history=normalizeWorkHistory(obj.workHistory);
 if(customName)out.customName=customName;else delete out.customName;
 if(engraving)out.engraving=engraving;else delete out.engraving;
 if(history.length)out.workHistory=history;else delete out.workHistory;
 delete out.name;delete out.legacy;return out;
}
function stable(value){if(Array.isArray(value))return "["+value.map(stable).join(",")+"]";if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+stable(value[k])).join(",")+"}";return JSON.stringify(value);}
function signature(row){const {uid,quantity,...rest}=row;return stable(rest);}
export function normalizeInventory(raw){
 if(!Array.isArray(raw))return [];
 const used=new Set(),reserved=new Set(raw.filter(v=>v&&validUid(v.uid)).map(v=>v.uid)),out=[];
 for(const input of raw){
  let uid;if(input&&validUid(input.uid)&&!used.has(input.uid)){uid=input.uid;used.add(uid);}else{uid=nextUid(reserved);used.add(uid);}
  const row=canonical(input,uid),def=definition(row.itemId);
  const stack=(typeof input==="string"||row.origin===NATURAL_ORIGIN)&&def?.stackable?out.find(r=>r.itemId===row.itemId&&signature(r)===signature(row)&&Number.isSafeInteger(r.quantity+row.quantity)):null;
  if(stack)stack.quantity+=row.quantity;else out.push(row);
 }
 return out;
}
export function addItems(inventory,items,meta={}){
 if(!Array.isArray(inventory)||!Array.isArray(items))return [];
 const used=new Set(inventory.map(r=>r.uid)),added=[];
 for(const raw of items){
  const row=canonical(raw,nextUid(used),meta),def=definition(row.itemId);
  const stack=def?.stackable?inventory.find(r=>r.itemId===row.itemId&&signature(r)===signature(row)&&Number.isSafeInteger(r.quantity+row.quantity)):null;
  if(stack){stack.quantity+=row.quantity;added.push(stack.uid);}else{inventory.push(row);added.push(row.uid);}
 }
 return added;
}
// Single authoritative read of a worn item: invalid, destroyed or incomplete
// two-handed assignments are never treated as functioning equipment.
export function equippedItem(inventory,equipment,slot){
 if(!Object.hasOwn(SLOTS,slot))return null;
 const uid=equipment?.[slot];if(!validUid(uid))return null;
 const row=Array.isArray(inventory)?inventory.find(r=>r?.uid===uid):null,def=definition(row?.itemId);
 if(!def||row.quantity!==1||def.stackable||!Number.isFinite(row.condition)||row.condition<=0)return null;
 if(def.twoHanded)return ["mainHand","offHand"].includes(slot)&&def.slots.includes("mainHand")&&equipment.mainHand===uid&&equipment.offHand===uid?row:null;
 return def.slots.includes(slot)?row:null;
}
export function heldArtwork(inventory,equipment){const art=slot=>{const d=definition(equippedItem(inventory,equipment,slot)?.itemId);return d?.heldArt||(d?.id==="fishing-rod"?"fishing-rod":null);};return {main:art("mainHand"),off:equipment?.offHand===equipment?.mainHand?null:art("offHand")};}
// Use existing CTL layers: clothes are still the base design, while actual
// equipped body/head gear overrides the corresponding layers. No item mutation.
export function equippedArtwork(base,inventory,equipment,vitals){
 const item=slot=>definition(equippedItem(inventory,equipment,slot)?.itemId)?.id;
 const body=item("body"),head=item("head"),armor=body==="chainmail"?"mail":body==="leather-vest"?"leather":null;
 const headgear=({"linen-hood":"hood","leather-cap":"cap","iron-helmet":"helmet"})[head]||null;
 const gearOverlay={armor,headgear,...(body==="linen-tunic"?{clothing:"tunic"}:body==="gambeson"?{clothing:"traveler",gambeson:true}:{})};
 // Additional equipment is procedural CTL trim on the corresponding moving rig.
 for(const [slot,allowed] of Object.entries({hands:["iron-bracers","leather-gloves"],legs:["iron-greaves","linen-trousers"],feet:["leather-boots"],back:["travel-cloak"],belt:["leather-belt","water-flask","purse"],neck:["garnet-medallion","amber-road-pendant","watch-medallion","wood-pendant"],ring1:["iron-ring","amber-ring","ring"],ring2:["iron-ring","amber-ring","ring"]})){
  const id=item(slot);if(allowed.includes(id))gearOverlay["worn_"+slot]=id;
 }
 const held=heldArtwork(inventory,equipment);if(vitals?.statusEffects?.disarm)held.main=null;
 return {...base,gearOverlay,held};
}
export function itemName(row){return row?.customName||definition(row?.itemId)?.name||row?.name||"Nieznany przedmiot";}
export function waterPortions(row){const def=definition(row?.itemId);return def?.waterCapacity&&Number.isSafeInteger(row?.waterPortions)?clamp(row.waterPortions,0,def.waterCapacity):0;}
export function itemUnitMass(row){const def=definition(row?.itemId);return def?def.weightKg+waterPortions(row)*(def.waterPortionKg||0):0;}
export function inventorySummary(inventory,str){
 let mass=0,unknown=0,quantity=0;
 for(const row of inventory||[]){const def=definition(row.itemId);quantity+=row.quantity;if(def)mass+=itemUnitMass(row)*row.quantity;else unknown+=row.quantity;}
 const capacity=carryCapacity(str);return {mass,capacity,unknown,quantity,...burdenFor(mass,capacity)};
}
export function normalizeEquipment(raw,inventory){
 const out={};if(!raw||typeof raw!=="object")return out;
 for(const slot of Object.keys(SLOTS)){
  const uid=raw[slot],row=equippedItem(inventory,raw,slot),def=definition(row?.itemId);
  if(!def)continue;
  if(def.twoHanded){if(slot==="mainHand"&&raw.offHand===uid){out.mainHand=uid;out.offHand=uid;}continue;}
  if(def.slots.includes(slot)&&!Object.values(out).includes(uid)&&!out[slot])out[slot]=uid;
 }
 return out;
}
export function unequip(equipment,slot){
 if(!Object.hasOwn(SLOTS,slot)||!Object.hasOwn(equipment,slot))return false;
 const uid=equipment[slot];for(const k of Object.keys(equipment))if(equipment[k]===uid)delete equipment[k];return true;
}
export function equipItem(inventory,equipment,uid,slot,attributes={}){
 const row=inventory.find(r=>r.uid===uid),def=definition(row?.itemId);
 if(!def||!def.slots.includes(slot)||def.stackable)return {ok:false,reason:"Przedmiot nie pasuje do tego miejsca."};
 if(!Number.isFinite(row.condition)||row.condition<=0||!Number.isSafeInteger(row.quantity)||row.quantity<1)return {ok:false,reason:"Przedmiot jest zniszczony lub nieprawidłowy."};
 if(Object.entries(def.requirements).some(([k,v])=>!Number.isFinite(attributes[k])||attributes[k]<v))return {ok:false,reason:"Nie spełniasz wymagań wyposażenia."};
 let selected=row;
 if(row.quantity>1){row.quantity--;selected={...row,uid:nextUid(new Set(inventory.map(r=>r.uid))),quantity:1};inventory.push(selected);}
 for(const key of Object.keys(equipment))if(equipment[key]===selected.uid)unequip(equipment,key);
 unequip(equipment,slot);
 if(def.twoHanded){unequip(equipment,"offHand");equipment.mainHand=selected.uid;equipment.offHand=selected.uid;}
 else equipment[slot]=selected.uid;
 return {ok:true,uid:selected.uid};
}

// Real equipped armor, including clothing. Rarity is deliberately independent of protection.
export function armorPieces(inventory,equipment){
 const slots=["head","body","hands","legs","feet","back"],seen=new Set(),out=[];
 for(const slot of slots){const row=equippedItem(inventory,equipment,slot),def=definition(row?.itemId);
  if(!def?.slots.includes(slot)||!Number.isFinite(def.armor)||def.armor<=0||row.quantity!==1||!Number.isFinite(row.condition)||row.condition<=0||seen.has(row.uid))continue;
  seen.add(row.uid);out.push({slot,row,protection:def.armor*(QUALITY[row.quality]??1)*conditionMultiplier(row.condition)});
 }
 return out;
}
export function equipmentArmor(inventory,equipment){return armorPieces(inventory,equipment).reduce((n,p)=>n+p.protection,0);}
// GMS M08: class depends on the nominal protection of worn items, not their quality
// or wear. Carrying the same armor in the backpack counts only toward encumbrance.
export function armorMobility(inventory,equipment){
 const pieces=armorPieces(inventory,equipment),nominal=pieces.reduce((n,p)=>n+definition(p.row.itemId).armor,0);
 const [id,label,speed,energy]=nominal>=100?["veryHeavy","Bardzo ciężki",.8,.7]:nominal>=50?["heavy","Ciężki",.9,.8]:nominal>=25?["medium","Średni",.95,.9]:nominal>5?["light","Lekki",1,1]:["clothing","Odzież",1,1];
 return {id,label,speed,energy,nominal,protection:pieces.reduce((n,p)=>n+p.protection,0)};
}

// GMS M08: one armor reduction formula for melee, projectiles and wildlife.
export const armorDamageMultiplier=protection=>100/(100+Math.max(0,Number.isFinite(protection)?protection:0));
