// MAP-START-001 R3D: authored visual staging, independent of collision and quest state.
export const PROLOGUE_VIEWS=Object.freeze([
 {id:"fire",name:"Ognisko Jasona",x:81,y:83},{id:"wreck",name:"Wraki karawany",x:70,y:74},{id:"survivor",name:"Skalna kryjówka",x:81,y:56},{id:"crossing",name:"Most nad potokiem",x:50,y:58},{id:"scout",name:"Leśna polana",x:36,y:46},{id:"camp",name:"Obozowisko napastników",x:15,y:23},{id:"exit",name:"Wyjście z przesmyku",x:24,y:4}
].map(Object.freeze));
const wearPatches=[
 [81,83,4.4,4.8,.88],[72,74,5.3,4.2,.72],[65,77,3.8,3.5,.71],[81,56,2.7,3.1,.64],[36,46,3.9,3.0,.38],[15,23,5.8,5.6,.91],[18,28,3.3,2.5,.64]
];
function hash(x,y){return ((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0)%1000/999;}
export function groundWear(x,y){let wear=0;for(const [cx,cy,rx,ry,p] of wearPatches){const d=Math.hypot((x+.5-cx)/rx,(y+.5-cy)/ry),edge=Math.max(0,1-d+(hash(x,y)-.5)*.23);wear=Math.max(wear,Math.min(1,edge*1.65)*p);}return wear;}
export function stagingAppearance(o){
 const key=o.id.split(".").at(-1),hostile=o.storyRole==="hostile",jason=key==="jason",survivor=key==="survivor",prisoner=key.startsWith("prisoner");
 if(jason)return {bodyId:"ctl.body.human.balanced",preset:"traveler",palette:"earth",selection:{clothing:"traveler",armor:"leather",hair:"short",accessories:"satchel",heldEquipment:"sword"},player:false,pose:"sit",direction:"south"};
 if(survivor)return {bodyId:"ctl.body.human.slender",preset:"villager",palette:"earth",player:false,pose:"sit",direction:"west"};
 if(prisoner)return {bodyId:"ctl.body.human."+ (key.endsWith("2")?"broad":"balanced"),preset:key.endsWith("3")?"merchant":"villager",palette:key.endsWith("2")?"burgundy":"forest",player:false,pose:"sit",direction:"east"};
 if(hostile){const chief=key==="chief",scout=key==="scout"||key==="orc4";return {bodyId:"ctl.body.orc."+(chief?"broad":scout?"slender":"balanced"),preset:chief?"knight":scout?"traveler":"guard",palette:chief?"burgundy":"earth",player:false,pose:"idle",direction:scout?"south":key==="orc2"?"west":"east"};}
 return {bodyId:"ctl.body.human.balanced",preset:"villager",palette:"forest",player:false,pose:"idle",direction:"south"};
}
