import {terrainBlocked,terrainStep,tacticalSearch} from "./tactical-grid.js?v=1.0.0";
import {regional,regionalMap,population} from "./frontier.js?v=1.0.0";
import {FAUNA_MAP,FAUNA_SPECIES as original,FAUNA_SPAWNS} from "../assets/catalogs/fauna/fauna-catalog.js?v=1.0.0";
import {normalizeInventory,equipmentArmor,armorDamageMultiplier,armorPieces,unequip} from "./inventory.js?v=1.2.0";
export const FAUNA_KEY="fauna:prologue_001:v1";
export const FAUNA_SPECIES={...original,...regional};
const key=map=>map===FAUNA_MAP?FAUNA_KEY:"fauna:"+map+":v1";
const dirs=[[0,-1,"north"],[1,0,"east"],[0,1,"south"],[-1,0,"west"]];
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const valid=(scene,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<scene.width&&y<scene.height;
function open(scene,x,y){return valid(scene,x,y)&&!scene.blocked(x,y)&&!scene.objects?.has(y*scene.width+x)&&!scene.portals?.has(y*scene.width+x);}
const at=(scene,x,y)=>scene.tile?.(x,y)??"grass";
const height=(scene,x,y)=>scene.elevation?.[y*scene.width+x]??0;
const active=(state,scene)=>scene&&state?.player&&scene.id===state.player.map&&state.player.floor===0&&(scene.id===FAUNA_MAP||regionalMap(scene.id));
const prepared=new WeakSet();
// Regional AI profiles: seconds expressed as 250ms ticks. No level scaling.
export const REGIONAL_TACTICS=Object.freeze({
 default:Object.freeze({windup:3,recovery:9,move:3,retreat:.18,spread:1}),
 wolf:Object.freeze({windup:3,recovery:7,move:2,retreat:.22,spread:2}),
 boar:Object.freeze({windup:4,recovery:10,move:2,retreat:0,spread:0}),
 skeleton:Object.freeze({windup:4,recovery:10,move:4,retreat:0,spread:0}),
 raider:Object.freeze({windup:3,recovery:8,move:3,retreat:.2,spread:1}),
 cutthroat:Object.freeze({windup:2,recovery:7,move:2,retreat:.28,spread:2}),
 brigand:Object.freeze({windup:5,recovery:11,move:4,retreat:.12,spread:1})
});
function findHome(scene,spec,used,player){
 const profile=FAUNA_SPECIES[spec.species];let best=null;
 for(let r=0;r<=24;r++){
  for(let dy=-r;dy<=r;dy++){const dx=r-Math.abs(dy);for(const off of dx?[dx,-dx]:[0]){
   const x=spec.x+off,y=spec.y+dy,k=y*scene.width+x;if(!open(scene,x,y)||used.has(k)||!profile.habitats.includes(at(scene,x,y))||distance({x,y},player)<5)continue;
   best={x,y};break;
  }if(best)break;}if(best)break;
 }return best;
}
function makeActor(spec,home){const p=FAUNA_SPECIES[spec.species];return {id:spec.id,species:spec.species,x:home.x,y:home.y,homeX:home.x,homeY:home.y,hp:p.hp,direction:"south",mode:"idle",cooldown:0,turn:0,loot:normalizeInventory(p.loot.map(v=>({...v,origin:spec.id,owner:null,legal:"unknown"})))};}
// Lazy campaign-local initialization, never refresh a dead animal or reroll its resources.
export function ensureFauna(state,scene){
 if(!active(state,scene))return null;
 state.objects||={};const old=state.objects[key(state.player.map)];if(old&&prepared.has(old))return old;
 const saved=old?.version===1&&Array.isArray(old.actors)?old.actors:null,used=new Set(),actors=[];
 for(const spec of scene.id===FAUNA_MAP?FAUNA_SPAWNS:population(scene)){
  const row=saved?.find(a=>a?.id===spec.id),profile=FAUNA_SPECIES[spec.species];if(saved&&!row)continue;
  const home=row&&open(scene,row.homeX,row.homeY)&&profile.habitats.includes(at(scene,row.homeX,row.homeY))?{x:row.homeX,y:row.homeY}:findHome(scene,spec,used,state.player);if(!home)continue;
  const a=makeActor(spec,home);
  if(row){a.hp=Number.isFinite(row.hp)?Math.max(0,Math.min(profile.hp,row.hp)):profile.hp;
   if(open(scene,row.x,row.y)&&profile.habitats.includes(at(scene,row.x,row.y))&&!used.has(row.y*scene.width+row.x)){a.x=row.x;a.y=row.y;}
   else if(used.has(a.y*scene.width+a.x)){const q=findHome(scene,spec,used,state.player);if(!q)continue;Object.assign(a,q);}
   a.direction=dirs.some(d=>d[2]===row.direction)?row.direction:"south";
   a.mode=a.hp===0?"dead":["idle","walk","flee","flight"].includes(row.mode)?row.mode:"idle";
   if(Number.isInteger(row.alarmTicks)&&row.alarmTicks>0&&a.hp>0)a.alarmTicks=Math.min(12,row.alarmTicks);
   a.cooldown=Number.isInteger(row.cooldown)?Math.max(0,Math.min(16,row.cooldown)):0;
   if(profile.damage&&a.hp>0&&row.engaged===true)a.engaged=true;
   if(profile.damage&&a.hp>0&&Number.isInteger(row.windup?.ticks)&&row.windup.ticks>=1&&row.windup.ticks<=5&&valid(scene,row.windup.x,row.windup.y)){a.windup={ticks:row.windup.ticks,x:row.windup.x,y:row.windup.y};a.mode="windup";a.engaged=true;}
   a.turn=Number.isInteger(row.turn)?Math.max(0,Math.min(1000000,row.turn)):0;
   if(Array.isArray(row.loot))a.loot=normalizeInventory(a.loot.flatMap(v=>{const r=row.loot.find(r=>r?.itemId===v.itemId);return Number.isSafeInteger(r?.quantity)&&r.quantity>0?[{...v,uid:r.uid??v.uid,quantity:Math.min(v.quantity,r.quantity)}]:[];}));
  }
  used.add(a.y*scene.width+a.x);actors.push(a);
 }
 const record={version:1,actors};state.objects[key(state.player.map)]=record;prepared.add(record);return record;
}
export function faunaActors(state){if(!state?.player||state.player.map!==FAUNA_MAP&&!regionalMap(state.player.map)||state.player.floor!==0)return [];const row=state.objects?.[key(state.player.map)];return row&&prepared.has(row)&&Array.isArray(row.actors)?row.actors:[];}
export function hitFauna(a,damage){
 if(!a||a.hp<=0||!Number.isFinite(damage)||damage<=0)return 0;
 const before=a.hp;if(FAUNA_SPECIES[a.species]?.damage)a.engaged=true;a.hp=Math.max(0,Math.round((a.hp-damage)*100)/100);a.mode=a.hp===0?"dead":a.species==="raven"?"flight":"flee";delete a.windup;a.cooldown=0;a.hurtTicks=a.hp>0?2:0;if(a.hp===0){a.deathTicks=4;delete a.engaged;}a.alarmTicks=a.hp>0?12:0;return before-a.hp;
}
export function stepFauna(state,scene,onAttack=()=>{},resolveStrike=null){
 if(!active(state,scene)||state.paused)return false;
 const before=state.objects?.[key(state.player.map)],record=ensureFauna(state,scene);if(!record)return false;
 const p=state.player,actors=record.actors;let changed=record!==before;
 const localActors=Object.values(state.encounter?.actors||{}).filter(v=>v.vitals?.hp>0&&v.map===p.map&&v.floor===0&&!v.escaped);
 const companions=localActors.filter(v=>state.encounter?.members?.includes(v.id));
 const threats=[p,...companions];
 const occupiedBy=(a,q)=>distance(q,p)===0||localActors.some(b=>distance(b,q)===0)||actors.some(b=>b!==a&&b.hp>0&&distance(b,q)===0);
 const canMove=(a,q,n)=>terrainStep(state,scene,q,n)&&!scene.objects?.has(n.y*scene.width+n.x)&&!occupiedBy(a,n)&&distance(n,{x:a.homeX,y:a.homeY})<=Math.max(FAUNA_SPECIES[a.species].homeRadius,distance(q,{x:a.homeX,y:a.homeY}));
 // Update only animals near the active hero; no hidden simulation during offline/pause.
 for(const a of actors){if(a.hp<=0){if(a.deathTicks>0){a.deathTicks--;changed=true;if(!a.deathTicks)delete a.deathTicks;}continue;}if(distance(a,p)>24){if(a.windup||a.engaged){delete a.windup;delete a.engaged;a.mode="idle";changed=true;}continue;}if(a.hurtTicks>0){a.hurtTicks--;changed=true;}
  const def=FAUNA_SPECIES[a.species],near=threats.reduce((best,t)=>distance(a,t)<distance(a,best)?t:best,p),flee=distance(a,near)<=def.alert||a.alarmTicks>0,mode=flee?(a.species==="raven"?"flight":"flee"):"idle";
  if(def.damage){
   const d=distance(a,p),home={x:a.homeX,y:a.homeY},profile=REGIONAL_TACTICS[a.species]||REGIONAL_TACTICS.default;
   if(d>8&&a.engaged){delete a.engaged;changed=true;}
   const contact=()=>distance(a,p)===1&&!terrainBlocked(state,scene,p.x,p.y)&&Math.abs(height(scene,p.x,p.y)-height(scene,a.x,a.y))<=1;
   if(a.windup){
    // One telegraphed strike, locked to the threatened tile; fleeing, a hit, a wall
    // or a dead hero cancels it. Only a resolved hit consumes armor durability.
    if(p.vitals?.hp<=0||p.x!==a.windup.x||p.y!==a.windup.y||!contact()){delete a.windup;a.cooldown=profile.recovery;a.mode="idle";changed=true;continue;}
    a.windup.ticks--;changed=true;
    if(a.windup.ticks>0)continue;
    delete a.windup;
    if(resolveStrike){const loss=resolveStrike(a,def.damage);a.cooldown=profile.recovery;a.mode="attack";if(loss)onAttack(def.name,loss,"hit");continue;}
    const damage=Math.round(def.damage*armorDamageMultiplier(equipmentArmor(state.inventory,state.equipment))*100)/100;
    const loss=Math.min(Math.max(0,p.vitals.hp),damage);
    p.vitals.hp=Math.max(0,Math.round((p.vitals.hp-loss)*100)/100);
    if(loss>0){for(const {slot,row} of armorPieces(state.inventory,state.equipment)){row.condition=Math.max(0,Math.round((row.condition-1)*100)/100);if(row.condition===0)unequip(state.equipment,slot);}}
    if(p.vitals.hp===0)delete p.vitals.statusEffects;
    a.cooldown=profile.recovery;a.mode="attack";if(loss)onAttack(def.name,loss,"hit");continue;
   }
   if(a.cooldown>0){a.cooldown--;continue;}
   if(a.hurtTicks>0){a.mode="idle";continue;}
   const cautious=profile.retreat>0&&a.hp/def.hp<=profile.retreat;
   if(p.vitals?.hp>0&&d<=def.alert&&d>0){
    if(cautious){
     const paths=tacticalSearch(a,(q,n)=>canMove(a,q,n)&&distance(n,p)>=d,{maxDepth:4,maxNodes:70});
     const escape=paths.filter(q=>q.first&&distance(q,p)>d).sort((x,y)=>(distance(y,p)-y.depth*.4)-(distance(x,p)-x.depth*.4))[0];
     if(escape){Object.assign(a,{x:escape.first.x,y:escape.first.y,direction:escape.first.dir,mode:"flee",cooldown:2});changed=true;continue;}
    }
    if(contact()){
     a.direction=dirs.find(([dx,dy])=>a.x+dx===p.x&&a.y+dy===p.y)?.[2]||a.direction;
     a.engaged=true;a.windup={ticks:profile.windup,x:p.x,y:p.y};a.mode="windup";changed=true;onAttack(def.name,0,"windup");continue;
    }
    const paths=tacticalSearch(a,(q,n)=>canMove(a,q,n),{maxDepth:10,maxNodes:220});
    const goals=paths.filter(q=>q.first&&distance(q,p)===1&&Math.abs(height(scene,q.x,q.y)-height(scene,p.x,p.y))<=1&&!terrainBlocked(state,scene,p.x,p.y));
    // Pack members and other enemies spread over free adjacent tiles, avoiding occupied paths.
    const sector=q=>Math.abs(q.x-p.x)>=Math.abs(q.y-p.y)?(q.x<p.x?"west":"east"):(q.y<p.y?"north":"south");
    const peers=actors.filter(b=>b!==a&&b.hp>0&&FAUNA_SPECIES[b.species].damage&&distance(b,p)<=4);
    const score=q=>q.depth+profile.spread*peers.filter(b=>sector(b)===sector(q)).length;
    const goal=goals.sort((x,y)=>score(x)-score(y)||x.depth-y.depth)[0];
    if(goal){a.engaged=true;Object.assign(a,{x:goal.first.x,y:goal.first.y,direction:goal.first.dir,mode:"walk",cooldown:profile.move});changed=true;continue;}
   }
   // Lost target: return toward the original territory without regenerating health.
   if(distance(a,home)>0){
    const paths=tacticalSearch(a,(q,n)=>canMove(a,q,n),{maxDepth:10,maxNodes:220});
    const q=paths.filter(v=>v.first&&distance(v,home)<distance(a,home)).sort((x,y)=>distance(x,home)-distance(y,home)||x.depth-y.depth)[0];
    if(q){Object.assign(a,{x:q.first.x,y:q.first.y,direction:q.first.dir,mode:"walk",cooldown:profile.move+1});changed=true;continue;}
   }
   if(a.mode!=="idle"){a.mode="idle";changed=true;}
   continue;
  }
  if(a.alarmTicks>0){a.alarmTicks--;if(!a.alarmTicks)delete a.alarmTicks;}
  if(flee&&a.mode!==mode){a.mode=mode;a.cooldown=0;changed=true;}
  if(a.cooldown>0){a.cooldown--;if(!flee&&a.mode!=="idle"){a.mode="idle";changed=true;}continue;}
  const options=dirs.map(([dx,dy,direction])=>({x:a.x+dx,y:a.y+dy,direction})).filter(q=>open(scene,q.x,q.y)&&terrainStep(state,scene,a,q)&&def.habitats.includes(at(scene,q.x,q.y))&&Math.abs(height(scene,q.x,q.y)-height(scene,a.x,a.y))<=1&&distance(q,{x:a.homeX,y:a.homeY})<=def.homeRadius&&!occupiedBy(a,q));
  a.turn=(a.turn+1)%1000000;let q=null;
  if(flee){q=options.sort((x,y)=>distance(y,near)-distance(x,near)).find(v=>distance(v,near)>distance(a,near));}
  else if(a.turn%3!==0&&options.length)q=options[(a.turn+actors.indexOf(a))%options.length];
  const next=q?(flee?mode:"walk"):flee?mode:"idle";if(next!==a.mode)changed=true;a.mode=next;
  if(q){Object.assign(a,q);changed=true;}
  a.cooldown=flee?def.fleeTicks-1:def.calmTicks;
 }
 return changed;
}
