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
 if(jason)return {bodyId:"ctl.body.human.balanced",preset:"jason_woolf",palette:"jason_woolf",player:false,pose:"sit",direction:"south"};
 if(survivor)return {bodyId:"ctl.body.human.slender",preset:"villager",palette:"earth",player:false,pose:"sit",direction:"west"};
 if(prisoner)return {bodyId:"ctl.body.human."+ (key.endsWith("2")?"broad":"balanced"),preset:key.endsWith("3")?"merchant":"villager",palette:key.endsWith("2")?"burgundy":"forest",player:false,pose:"sit",direction:"east"};
 if(hostile){const chief=key==="chief",scout=key==="scout"||key==="orc4";return {bodyId:"ctl.body.orc."+(chief?"broad":scout?"slender":"balanced"),preset:chief?"knight":scout?"traveler":"guard",palette:chief?"burgundy":"earth",player:false,pose:"idle",direction:scout?"south":key==="orc2"?"west":"east"};}
 return {bodyId:"ctl.body.human.balanced",preset:"villager",palette:"forest",player:false,pose:"idle",direction:"south"};
}

 // Deterministic set dressing, visual only. Never occupy a logical object or walkable road.
const DRESSING=[
 ["camp-kettle","cook_tripod",82,83,1,1],["camp-water","waterskin",82,85,1,1],["camp-wood","firewood",79,84,1,1],["camp-rope","@prop_rope_coil",84,82,1,1],
 ["wreck-wheel1","broken_wheel",72,76,1,1],["wreck-wheel2","broken_wheel",63,80,1,1],["wreck-canvas","torn_canvas",72,77,2,1],["wreck-shaft","broken_shaft",65,82,2,1],["wreck-sack1","@prop_flour_sack",75,74,1,1],["wreck-sack2","@prop_flour_sack",66,77,1,1],["wreck-rope","@prop_rope_coil",71,73,1,1],["wreck-basket","@prop_basket_small",67,76,1,1],["wreck-cloth","@prop_cloth_roll",73,78,1,1],
 ["shelter-water","waterskin",82,57,1,1],["shelter-rock","rock_recess",88,54,2,2,"wall"],
 ["orc-wood","firewood",13,24,1,1],["orc-pot","cook_tripod",14,24,1,1],["orc-sack","@prop_flour_sack",12,25,1,1],["orc-rope","@prop_rope_coil",19,25,1,1],["orc-basket","@prop_basket_small",16,27,1,1]
];
const dressingCache=new WeakMap();
export function planSetDressing(s){
 if(dressingCache.has(s))return dressingCache.get(s);
 const used=new Set(),out=[];
 for(const [key,asset,px,py,w,h,kind] of DRESSING){
  let found=null;
  for(let r=0;r<=5&&!found;r++)for(let dy=-r;dy<=r&&!found;dy++)for(let dx=-r;dx<=r&&!found;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   const x=px+dx,y=py+dy;let ok=x>0&&y>0&&x+w<s.width&&y+h<s.height;
   for(let j=y;ok&&j<y+h;j++)for(let i=x;ok&&i<x+w;i++){
    const k=j*s.width+i,tile=s.tile(i,j);
    if(used.has(k)||s.objects.has(k)||(i>=79&&i<=83&&j>=84&&j<=87&&kind!=="wall"&&key!=="camp-water")||(i===81&&j===85)|| (kind==="wall"?tile!=="wall":s.blocked(i,j)||["road","wood","water","wall"].includes(tile)))ok=false;
   }
   if(ok)found={x,y};
  }
  if(!found)continue;
  const {x,y}=found;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)used.add(j*s.width+i);
  out.push(Object.freeze({id:"prologue.visual."+key,assetId:asset.startsWith("@")?"otl."+asset.slice(1)+".v1":"otl.outdoor_"+asset+".v1",x,y,w,h,kind:kind||"ground",variant:key.endsWith("2")?"artisan":"plain"}));
 }
 const result=Object.freeze(out);dressingCache.set(s,result);return result;
}
