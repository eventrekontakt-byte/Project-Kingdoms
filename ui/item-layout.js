// Backpack positions are presentation data, separate from item identity and quantity.
// Slots are sparse; stale or malformed entries never hide an actual item.
const identity=row=>({uid:row.uid,itemId:row.itemId});
export function reconcileItemSlots(raw,rows){
 const items=new Map(rows.map(row=>[row.uid,row])),used=new Set(),out=[];
 const max=Math.max(120,rows.length+120);
 if(Array.isArray(raw))for(let i=0;i<Math.min(raw.length,max);i++){
  const entry=raw[i],row=items.get(entry?.uid);
  out.push(row&&entry.itemId===row.itemId&&!used.has(row.uid)?(used.add(row.uid),identity(row)):null);
 }
 let hole=0;
 for(const row of rows)if(!used.has(row.uid)){
  while(out[hole])hole++;
  out[hole]=identity(row);used.add(row.uid);
 }
 while(out.length&&!out.at(-1))out.pop();
 return out;
}
export const itemSlotCount=slots=>Math.min(Math.max(120,slots.filter(Boolean).length+120),Math.max(18,Math.ceil((slots.length+1)/6)*6));
export function moveItemSlot(raw,rows,uid,index){
 const slots=reconcileItemSlots(raw,rows),from=slots.findIndex(e=>e?.uid===uid);
 if(from<0||!Number.isInteger(index)||index<0||index>=itemSlotCount(slots))return null;
 if(from===index)return slots;
 const destination=slots[index]||null;
 while(slots.length<=index)slots.push(null);
 slots[index]=slots[from];slots[from]=destination;
 while(slots.length&&!slots.at(-1))slots.pop();
 return slots;
}
export function normalizeItemLayout(raw,inventory,other=[],members={}){
 return {...Object.fromEntries(Object.entries(members).map(([id,items])=>[id,reconcileItemSlots(raw?.[id],items)])),player:reconcileItemSlots(raw?.player,inventory),companion:reconcileItemSlots(raw?.companion,other)};
}
