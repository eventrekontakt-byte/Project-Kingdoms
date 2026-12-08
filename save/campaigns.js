// Interim local campaign registry; the original save stays intact. One atomic storage write per mutation.
export const CAMPAIGN_KEY="kingdoms-campaigns-v1";
const clone=value=>JSON.parse(JSON.stringify(value));
export function validPayload(p){return !!p&&Number.isInteger(p.schema)&&p.schema>=1&&p.schema<=10&&typeof p.state?.player?.map==="string"&&Number.isInteger(p.state.player.x)&&Number.isInteger(p.state.player.y)&&Number.isInteger(p.state.player.floor)&&Number.isInteger(p.state?.clock?.day)&&Number.isInteger(p.state.clock.hour)&&Number.isInteger(p.state.clock.minute);}
export function createCampaignRegistry({storage=localStorage,legacyKey="project-kingdoms-alpha-01",now=()=>new Date().toISOString(),id=()=>crypto.randomUUID()}={}){
 function read(){const raw=storage.getItem(CAMPAIGN_KEY);if(raw===null)return {version:1,legacyImported:false,lastId:null,slots:[]};const data=JSON.parse(raw);if(data.version!==1||!Array.isArray(data.slots)||new Set(data.slots.map(s=>s.id)).size!==data.slots.length||data.slots.some(s=>typeof s.id!=="string"||typeof s.name!=="string"||!validPayload(s.payload)))throw Error("Nieprawidłowy rejestr kampanii. Dane pozostawiono bez zmian.");return data;}
 function write(d){storage.setItem(CAMPAIGN_KEY,JSON.stringify(d));}
 function migrate(){const d=read();if(d.legacyImported)return;const raw=storage.getItem(legacyKey);if(!raw)return;let p;try{p=JSON.parse(raw);}catch{return;}if(!validPayload(p))return;
  const stamp=now(),slot={id:id(),name:"Odzyskana kampania",createdAt:stamp,updatedAt:p.savedAt||stamp,mode:"standard",payload:p};d.slots.push(slot);d.lastId=d.lastId||slot.id;d.legacyImported=true;write(d);
 }
 function list(){const d=read();return d.slots.map(({payload,...meta})=>({...meta,player:clone(payload.state.player),clock:clone(payload.state.clock)})).sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));}
 function create(name,payload){name=String(name).trim();if(!name||name.length>60||!validPayload(payload))throw Error("Nieprawidłowa nazwa lub zapis kampanii.");const d=read();if(d.slots.length>=20)throw Error("Osiągnięto roboczy limit 20 kampanii.");const stamp=now(),slot={id:id(),name,createdAt:stamp,updatedAt:stamp,mode:"standard",payload:clone(payload)};d.slots.push(slot);d.lastId=slot.id;write(d);return slot.id;}
 function get(key){const s=read().slots.find(s=>s.id===key);return s?clone(s):null;}
 function save(key,payload){if(!validPayload(payload))throw Error("Nieprawidłowy zapis.");const d=read(),s=d.slots.find(s=>s.id===key);if(!s)throw Error("Nie znaleziono kampanii.");s.payload=clone(payload);s.updatedAt=now();d.lastId=key;write(d);}
 function select(key){const d=read();if(!d.slots.some(s=>s.id===key))throw Error("Nie znaleziono kampanii.");d.lastId=key;write(d);}
 function rename(key,name){name=String(name).trim();if(!name||name.length>60)throw Error("Podaj nazwę od 1 do 60 znaków.");const d=read(),s=d.slots.find(s=>s.id===key);if(!s)throw Error("Nie znaleziono kampanii.");s.name=name;write(d);}
 return {migrate,list,create,get,save,select,rename,last:()=>read().lastId};
}
