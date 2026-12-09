// GMS 1.0 M02/M03. Scenarios and narrative lifepath are draft inputs, not classes or awarded resources.
export const ATTRIBUTES=Object.freeze({STR:"Siła",DEX:"Zręczność",END:"Wytrzymałość",INT:"Inteligencja",CHA:"Charyzma",PER:"Percepcja",WIL:"Siła woli",LDR:"Przywództwo"});
export const ATTRIBUTE_KEYS=Object.keys(ATTRIBUTES);
export const START_BUDGET=80, START_MIN=6, START_MAX=14;
export const SCENARIOS=Object.freeze({wanderer:"Wędrowiec",farm_worker:"Pracownik chłopski",farmer:"Rolnik",apprentice:"Uczeń rzemieślniczy",master_craftsman:"Mistrz rzemiosła",merchant:"Kupiec",innkeeper:"Karczmarz",mercenary:"Najemnik",soldier:"Żołnierz",scholar:"Uczony",magic_adept:"Adept magii",criminal:"Przestępca",impoverished_noble:"Zubożały szlachcic",landowner:"Właściciel ziemski",heir:"Dziedzic"});
export const LIFE_FIELDS=Object.freeze({origin:"Pochodzenie społeczne",childhood:"Dzieciństwo",youth:"Dorastanie",adulthood:"Dotychczasowe życie",innate:"Cechy wrodzone / predyspozycje",acquired:"Cechy nabyte"});
export function balancedAttributes(){return Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,10]));}
export function pointsUsed(a){return ATTRIBUTE_KEYS.reduce((s,k)=>s+a[k],0);}
export function validStartingAttributes(a){return !!a&&ATTRIBUTE_KEYS.every(k=>Number.isInteger(a[k])&&a[k]>=START_MIN&&a[k]<=START_MAX)&&pointsUsed(a)===START_BUDGET;}
export function defaultProfile(){return {version:1,scenario:"wanderer",attributes:balancedAttributes(),lifepath:Object.fromEntries(Object.keys(LIFE_FIELDS).map(k=>[k,""]))};}
export function normalizeProfile(p){
 if(!p||p.version!==1||!Object.hasOwn(SCENARIOS,p.scenario)||!validStartingAttributes(p.attributes)||!p.lifepath)return null;
 const fields=Object.keys(LIFE_FIELDS);
 if(fields.some(k=>typeof p.lifepath[k]!=="string"||p.lifepath[k].length>160))return null;
 return {version:1,scenario:p.scenario,attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,p.attributes[k]])),lifepath:Object.fromEntries(fields.map(k=>[k,p.lifepath[k].trim()]))};
}
export function effectiveAttributes(base,modifiers={}){
 return Object.fromEntries(ATTRIBUTE_KEYS.map(k=>{if(!Number.isFinite(base?.[k]))throw Error("Invalid base attribute "+k);const m=modifiers[k]??0;if(!Number.isFinite(m))throw Error("Invalid modifier "+k);return [k,Math.min(30,Math.max(1,base[k]+m))];}));
}
export function derivedStats(a,{magicPredisposed=false}={}){
 const {STR,DEX,END,INT,WIL}=a;return {hpMax:60+4*END,energyMax:60+4*END,manaBase:magicPredisposed?20+3*WIL+2*INT:null,carryKg:10+3*STR,learningMultiplier:1+.025*(INT-10),movementMultiplier:1+.015*(DEX-10),meleeMultiplier:1+.025*(STR-10)};
}
