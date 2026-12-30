import {recordBondStrike,resolveBondOpponent} from "./party-bonds.js?v=1.0.0";
import {terrainBlocked,terrainStep,tacticalSearch} from "./tactical-grid.js?v=1.0.0";
import {regional,regionalMap,population} from "./frontier.js?v=1.0.0";
import {FAUNA_MAP,FAUNA_SPECIES as original,FAUNA_SPAWNS} from "../assets/catalogs/fauna/fauna-catalog.js?v=1.0.0";
import {normalizeInventory,equipmentArmor,armorDamageMultiplier,armorPieces,unequip,conditionMultiplier} from "./inventory.js?v=1.2.0";
import {awardGeneralXP} from "./progression.js?v=1.0.0";
import {RANGED_PROFILES,arrowCount,takeArrow,traceShot} from "./ranged-combat.js?v=1.0.1";
import {WEAPON_PROFILES} from "./combat-rules.js?v=1.0.4";
export const REGIONAL_XP=Object.freeze({wolf:20,boar:20,skeleton:30,raider:30,cutthroat:25,brigand:40});
// Only trained humanoids defend. Animals and skeletons retain their original profiles.
export const REGIONAL_DEFENSE=Object.freeze({
 raider:Object.freeze({kind:"block",ticks:5,cost:5,max:20}),
 cutthroat:Object.freeze({kind:"parry",ticks:4,cost:8,max:20}),
 brigand:Object.freeze({kind:"shield",ticks:6,cost:5,max:24})
});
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
export function makeActor(spec,home){const p=FAUNA_SPECIES[spec.species];return {id:spec.id,species:spec.species,x:home.x,y:home.y,homeX:home.x,homeY:home.y,hp:p.hp,direction:"south",mode:"idle",cooldown:0,turn:0,loot:normalizeInventory(p.loot.map(v=>({...v,origin:spec.id,owner:null,legal:"unknown"})))};}
// Lazy campaign-local initialization, never refresh a dead animal or reroll its resources.
export function ensureFauna(state,scene){
 if(!active(state,scene))return null;
 state.objects||={};const old=state.objects[key(state.player.map)];if(old&&prepared.has(old))return old;
 const saved=old?.version===1&&Array.isArray(old.actors)?old.actors:null,used=new Set(),actors=[];
 for(const spec of scene.id===FAUNA_MAP?FAUNA_SPAWNS:population(scene)){
  const row=saved?.find(a=>a?.id===spec.id),profile=FAUNA_SPECIES[spec.species];if(saved&&!row)continue;
  const home=row&&open(scene,row.homeX,row.homeY)&&profile.habitats.includes(at(scene,row.homeX,row.homeY))?{x:row.homeX,y:row.homeY}:findHome(scene,spec,used,state.player);if(!home)continue;
  const a=makeActor(spec,home);
  const defense=REGIONAL_DEFENSE[a.species];
  if(defense){a.defenseEnergy=defense.max;a.morale=100;}
  if(a.species==="raider")a.rangedKit=true;
  if(row){a.hp=Number.isFinite(row.hp)?Math.max(0,Math.min(profile.hp,row.hp)):profile.hp;
   if(open(scene,row.x,row.y)&&profile.habitats.includes(at(scene,row.x,row.y))&&!used.has(row.y*scene.width+row.x)){a.x=row.x;a.y=row.y;}
   else if(used.has(a.y*scene.width+a.x)){const q=findHome(scene,spec,used,state.player);if(!q)continue;Object.assign(a,q);}
   a.direction=dirs.some(d=>d[2]===row.direction)?row.direction:"south";
   a.mode=a.hp===0?"dead":["idle","walk","flee","flight"].includes(row.mode)?row.mode:"idle";
   if(Number.isInteger(row.alarmTicks)&&row.alarmTicks>0&&a.hp>0)a.alarmTicks=Math.min(12,row.alarmTicks);
   a.cooldown=Number.isInteger(row.cooldown)?Math.max(0,Math.min(16,row.cooldown)):0;
   if(profile.damage&&a.hp>0&&row.engaged===true)a.engaged=true;
   if(profile.damage&&a.hp>0&&Number.isInteger(row.windup?.ticks)&&row.windup.ticks>=1&&row.windup.ticks<=5&&valid(scene,row.windup.x,row.windup.y)){a.windup={ticks:row.windup.ticks,x:row.windup.x,y:row.windup.y,...(row.windup.ranged===true&&spec.species==="raider"?{ranged:true}:{}),target:typeof row.windup.target==="string"&&row.windup.target.length<=120&&row.windup.target!=="player"?row.windup.target:"player"};a.mode="windup";a.engaged=true;}
   if(defense&&a.hp>0){
    a.defenseEnergy=Number.isFinite(row.defenseEnergy)?Math.max(0,Math.min(defense.max,row.defenseEnergy)):defense.max;
    a.morale=Number.isFinite(row.morale)?Math.max(0,Math.min(100,row.morale)):100;
    if(row.routed===true)a.routed=true;
    if(row.defenseDue===true)a.defenseDue=true;
    if(row.guard?.kind===defense.kind&&Number.isInteger(row.guard.ticks)&&row.guard.ticks>0&&row.guard.ticks<=defense.ticks&&!a.windup)a.guard={kind:defense.kind,ticks:row.guard.ticks};
   }
   a.turn=Number.isInteger(row.turn)?Math.max(0,Math.min(1000000,row.turn)):0;
   if(Array.isArray(row.loot))a.loot=normalizeInventory(a.loot.flatMap(v=>{const r=row.loot.find(r=>r?.itemId===v.itemId);if(!r&&a.species==="raider"&&a.hp>0&&row.rangedKit!==true&&["shortbow","arrow"].includes(v.itemId))return [v];return Number.isSafeInteger(r?.quantity)&&r.quantity>0?[{...v,uid:r.uid??v.uid,quantity:Math.min(v.quantity,r.quantity),condition:Number.isFinite(r.condition)?Math.max(0,Math.min(v.condition,r.condition)):v.condition}]:[];}));
  }
  used.add(a.y*scene.width+a.x);actors.push(a);
 }
 const record={version:1,actors};state.objects[key(state.player.map)]=record;prepared.add(record);return record;
}
export function faunaActors(state){if(!state?.player||state.player.map!==FAUNA_MAP&&!regionalMap(state.player.map)||state.player.floor!==0)return [];const row=state.objects?.[key(state.player.map)];return row&&prepared.has(row)&&Array.isArray(row.actors)?row.actors:[];}
export function regionalXP(a){return REGIONAL_XP[a?.species]||0;}
// The equipment is the actual loot row: attacks wear the same item that can later be taken.
export function regionalWeapon(a){return a.loot?.find(row=>Object.hasOwn(WEAPON_PROFILES,row.itemId)&&row.itemId!=="unarmed");}
export function regionalStrike(a,base){const row=regionalWeapon(a);if(!row)return {damage:base,type:"blunt"};const profile=WEAPON_PROFILES[row.itemId],condition=conditionMultiplier(row.condition);if(!condition)return {damage:Math.max(1,Math.round(base*WEAPON_PROFILES.unarmed.base/profile.base*100)/100),type:"blunt"};row.condition=Math.max(0,row.condition-1);return {damage:Math.round(base*condition*100)/100,type:profile.type};}
export function regionalBow(a){return a.loot?.find(row=>Object.hasOwn(RANGED_PROFILES,row.itemId)&&row.condition>0&&arrowCount(a.loot,RANGED_PROFILES[row.itemId].ammo)>0);}
function regionalShot(a,base){
 const bow=regionalBow(a);if(!bow)return null;
 const profile=RANGED_PROFILES[bow.itemId],arrow=takeArrow(a.loot,profile.ammo);
 if(!arrow)return null;
 const damage=Math.round(base*conditionMultiplier(bow.condition)*conditionMultiplier(arrow.condition)*100)/100;
 bow.condition=Math.max(0,bow.condition-1);return {damage,type:"pierce",ranged:true,arrow,recovery:profile.lightTicks+5};
}
function defenseItem(a,kind){return kind==="shield"?a.loot?.find(row=>row.itemId==="shield"&&row.condition>0):regionalWeapon(a);}
export function regionalGuard(a){
 const d=REGIONAL_DEFENSE[a?.species];
 if(!d||!a.hp||a.routed||a.guard?.kind!==d.kind||a.guard.ticks<=0||a.windup||!(defenseItem(a,d.kind)?.condition>0)||!(a.defenseEnergy>=d.cost))return null;
 return d.kind;
}
export function regionalDefend(a,attacker,damage,{heavy=false,counter=false,ranged=false}={}){
 const kind=regionalGuard(a),d=REGIONAL_DEFENSE[a.species],facing=dirs.find(v=>v[2]===a.direction);
 const front=!!facing&&((attacker.x-a.x)*facing[0]+(attacker.y-a.y)*facing[1]>0);
 if(!kind||!front||counter||damage<=0||ranged&&kind!=="shield"||kind==="parry"&&heavy)return {damage,kind:null};
 const item=defenseItem(a,kind);
 const reduced=kind==="parry"?0:Math.round(damage*(1-(kind==="shield"?.7:.4)*conditionMultiplier(item.condition)*(heavy?.5:1))*100)/100;
 item.condition=Math.max(0,item.condition-(heavy?2:1));a.defenseEnergy=Math.max(0,a.defenseEnergy-d.cost);delete a.guard;delete a.defenseDue;
 // A parry spends its own recovery but readies a new telegraphed attack sooner.
 if(kind==="parry")a.cooldown=Math.min(a.cooldown,2);
 return {damage:reduced,kind:kind==="parry"?"parry":"block"};
}
export function hitFauna(a,damage,state=null,attackerId=null){
 if(!a||a.hp<=0||!Number.isFinite(damage)||damage<=0)return 0;
 const before=a.hp;if(FAUNA_SPECIES[a.species]?.damage)a.engaged=true;a.hp=Math.max(0,Math.round((a.hp-damage)*100)/100);a.mode=a.hp===0?"dead":a.species==="raven"?"flight":"flee";delete a.windup;delete a.guard;delete a.defenseDue;a.cooldown=0;a.hurtTicks=a.hp>0?2:0;if(a.hp===0){a.deathTicks=4;delete a.engaged;if(state&&regionalXP(a))awardGeneralXP(state,"regional:"+a.species,regionalXP(a));}a.alarmTicks=a.hp>0?12:0;
 if(REGIONAL_DEFENSE[a.species]){
  a.morale=Math.max(0,(a.morale??100)-Math.ceil(90*(before-a.hp)/FAUNA_SPECIES[a.species].hp));
  if(a.hp===0&&state)for(const peer of faunaActors(state)){if(peer!==a&&peer.hp>0&&REGIONAL_DEFENSE[peer.species]&&distance(a,peer)<=6)peer.morale=Math.max(0,(peer.morale??100)-25);}
 }
 if(state&&FAUNA_SPECIES[a.species]?.damage){recordBondStrike(state,attackerId,a.id,before-a.hp,state.player?.map);if(!a.hp)resolveBondOpponent(state,a.id,state.player?.map);}
 return before-a.hp;
}
export function stepFauna(state,scene,onAttack=()=>{},resolveStrike=null){
 if(!active(state,scene)||state.paused)return false;
 const before=state.objects?.[key(state.player.map)],record=ensureFauna(state,scene);if(!record)return false;
 const p=state.player,actors=record.actors;let changed=record!==before;
 const localActors=Object.values(state.encounter?.actors||{}).filter(v=>v.vitals?.hp>0&&v.map===p.map&&v.floor===0&&!v.escaped);
 const companions=localActors.filter(v=>state.encounter?.members?.includes(v.id));
 const threats=[p,...companions];
 const eligible=()=>[p,...(resolveStrike?companions:[])].filter(t=>t.vitals?.hp>0&&distance(t,p)<=8);
 const targetId=t=>t===p?"player":t.id;
 const rangedRay=(a,t)=>traceShot({width:scene.width,height:scene.height,blocked:(x,y)=>terrainBlocked(state,scene,x,y)||actors.some(b=>b!==a&&b.hp>0&&b.x===x&&b.y===y)},a,t,[p,...localActors].filter(v=>v!==t)).clear;
 const rangedContact=(a,t)=>{const bow=regionalBow(a);return !!bow&&distance(a,t)>=2&&distance(a,t)<=RANGED_PROFILES[bow.itemId].range&&rangedRay(a,t);};
 const occupiedBy=(a,q)=>distance(q,p)===0||localActors.some(b=>distance(b,q)===0)||actors.some(b=>b!==a&&b.hp>0&&distance(b,q)===0);
 const canMove=(a,q,n)=>terrainStep(state,scene,q,n)&&!scene.objects?.has(n.y*scene.width+n.x)&&!occupiedBy(a,n)&&distance(n,{x:a.homeX,y:a.homeY})<=Math.max(FAUNA_SPECIES[a.species].homeRadius,distance(q,{x:a.homeX,y:a.homeY}));
 // Update only animals near the active hero; no hidden simulation during offline/pause.
 for(const a of actors){if(a.hp<=0){if(a.deathTicks>0){a.deathTicks--;changed=true;if(!a.deathTicks)delete a.deathTicks;}continue;}if(distance(a,p)>24){if(a.windup||a.engaged||a.guard||a.defenseDue){delete a.windup;delete a.engaged;delete a.guard;delete a.defenseDue;a.mode="idle";changed=true;}continue;}if(a.hurtTicks>0){a.hurtTicks--;changed=true;}
  const def=FAUNA_SPECIES[a.species],near=threats.reduce((best,t)=>distance(a,t)<distance(a,best)?t:best,p),flee=distance(a,near)<=def.alert||a.alarmTicks>0,mode=flee?(a.species==="raven"?"flight":"flee"):"idle";
  if(def.damage){
   const home={x:a.homeX,y:a.homeY},profile=REGIONAL_TACTICS[a.species]||REGIONAL_TACTICS.default;
   const candidates=eligible(),defense=REGIONAL_DEFENSE[a.species];
   if(defense){
    const ratio=a.hp/def.hp,closest=candidates.reduce((n,t)=>Math.min(n,distance(a,t)),Infinity);
    if(!a.routed&&(a.morale<=20||a.morale<=35&&ratio<=.45)){
     a.routed=true;delete a.windup;delete a.guard;delete a.defenseDue;a.cooldown=0;changed=true;onAttack(def.name,0,"rout");
    }
    if(a.routed){
     // A routed humanoid never attacks or guards. Retreat until safe, without healing.
     if(closest>8){delete a.engaged;a.mode="idle";if(a.morale<55){a.morale=Math.min(55,a.morale+1);changed=true;}else if(ratio>.45){delete a.routed;changed=true;}continue;}
     a.engaged=true;a.mode="flee";
     if(a.cooldown>0){a.cooldown--;changed=true;continue;}
     const separation=q=>candidates.reduce((n,t)=>Math.min(n,distance(q,t)),Infinity);
     const escape=tacticalSearch(a,(q,n)=>terrainStep(state,scene,q,n)&&!scene.objects?.has(n.y*scene.width+n.x)&&!occupiedBy(a,n)&&separation(n)>=separation(q),{maxDepth:6,maxNodes:120}).filter(q=>q.first&&separation(q)>closest).sort((x,y)=>separation(y)-separation(x)||x.depth-y.depth)[0];
     if(escape){Object.assign(a,{x:escape.first.x,y:escape.first.y,direction:escape.first.dir,cooldown:profile.move});changed=true;}
     else {delete a.engaged;a.mode="idle";changed=true;}
     continue;
    }
    if(a.guard){
     if(!regionalGuard(a)||!candidates.some(t=>distance(a,t)<=2)){delete a.guard;changed=true;}
     else {a.guard.ticks--;changed=true;if(!a.guard.ticks)delete a.guard;else continue;}
    }else if(a.defenseEnergy<defense.max){a.defenseEnergy=Math.min(defense.max,a.defenseEnergy+1);changed=true;}
   }
   if(!candidates.some(t=>distance(a,t)<=8)&&a.engaged){delete a.engaged;changed=true;}
   const contact=t=>distance(a,t)===1&&!terrainBlocked(state,scene,t.x,t.y)&&Math.abs(height(scene,t.x,t.y)-height(scene,a.x,a.y))<=1;
   if(a.windup){
    // One telegraphed strike, locked to the threatened tile; fleeing, a hit, a wall
    // or a dead hero cancels it. Only a resolved hit consumes armor durability.
    const target=candidates.find(t=>targetId(t)===(a.windup.target||"player"));
    if(!target||target.x!==a.windup.x||target.y!==a.windup.y||!(a.windup.ranged?rangedContact(a,target):contact(target))){delete a.windup;a.cooldown=profile.recovery;a.mode="idle";changed=true;continue;}
    a.windup.ticks--;changed=true;
    if(a.windup.ticks>0)continue;
    const ranged=a.windup.ranged===true;delete a.windup;
    const strike=ranged?regionalShot(a,def.damage):regionalStrike(a,def.damage);
    if(!strike){a.cooldown=profile.recovery;continue;}
    if(defense&&!ranged)a.defenseDue=true;
    if(resolveStrike){const loss=resolveStrike(a,strike.damage,target,strike.type,strike);a.cooldown=strike.recovery||profile.recovery;a.mode="attack";if(loss)onAttack(def.name,loss,"hit",targetId(target));continue;}
    const damage=Math.round(strike.damage*armorDamageMultiplier(equipmentArmor(state.inventory,state.equipment))*100)/100;
    const loss=Math.min(Math.max(0,p.vitals.hp),damage);
    p.vitals.hp=Math.max(0,Math.round((p.vitals.hp-loss)*100)/100);
    if(loss>0){for(const {slot,row} of armorPieces(state.inventory,state.equipment)){row.condition=Math.max(0,Math.round((row.condition-1)*100)/100);if(row.condition===0)unequip(state.equipment,slot);}}
    if(p.vitals.hp===0)delete p.vitals.statusEffects;
    a.cooldown=profile.recovery;a.mode="attack";if(loss)onAttack(def.name,loss,"hit");continue;
   }
   if(defense&&a.defenseDue){
    delete a.defenseDue;changed=true;
    const t=candidates.filter(contact).sort((x,y)=>(x===p?-1:y===p?1:targetId(x).localeCompare(targetId(y))))[0];
    if(t&&a.defenseEnergy>=defense.cost&&defenseItem(a,defense.kind)?.condition>0){
     a.direction=dirs.find(([dx,dy])=>a.x+dx===t.x&&a.y+dy===t.y)?.[2]||a.direction;
     a.guard={kind:defense.kind,ticks:defense.ticks};a.mode="idle";onAttack(def.name,0,defense.kind,targetId(t));continue;
    }
   }
   if(a.cooldown>0){a.cooldown--;changed=true;continue;}
   if(a.hurtTicks>0){a.mode="idle";continue;}
   const cautious=profile.retreat>0&&a.hp/def.hp<=profile.retreat;
   // Prefer melee at contact; otherwise the equipped shortbow has a clear shot.
   const shooter=resolveStrike&&regionalBow(a)&&!candidates.some(contact);
   const rangedTarget=shooter?candidates.filter(t=>rangedContact(a,t)).sort((x,y)=>distance(a,x)-distance(a,y)||(x===p?-1:y===p?1:targetId(x).localeCompare(targetId(y))))[0]:null;
   if(rangedTarget&&!cautious){
    a.engaged=true;a.windup={ticks:4,x:rangedTarget.x,y:rangedTarget.y,target:targetId(rangedTarget),ranged:true};a.mode="windup";
    const dx=rangedTarget.x-a.x,dy=rangedTarget.y-a.y;a.direction=Math.abs(dx)>=Math.abs(dy)?(dx<0?"west":"east"):(dy<0?"north":"south");changed=true;onAttack(def.name,0,"aim",targetId(rangedTarget));continue;
   }
   const nearby=candidates.filter(t=>distance(a,t)>0&&distance(a,t)<=def.alert);
   if(nearby.length){
    const adjacent=nearby.filter(contact);
    const paths=adjacent.length?[]:tacticalSearch(a,(q,n)=>canMove(a,q,n),{maxDepth:10,maxNodes:220});
    // Rank reachable attack tiles, preferring the closest target and spreading packs.
    const options=[];
    for(const t of nearby){
     const sector=q=>Math.abs(q.x-t.x)>=Math.abs(q.y-t.y)?(q.x<t.x?"west":"east"):(q.y<t.y?"north":"south");
     const peers=actors.filter(b=>b!==a&&b.hp>0&&FAUNA_SPECIES[b.species].damage&&distance(b,t)<=4);
     for(const q of paths.filter(q=>q.first&&distance(q,t)===1&&Math.abs(height(scene,q.x,q.y)-height(scene,t.x,t.y))<=1&&!terrainBlocked(state,scene,t.x,t.y))){
      options.push({t,q,score:q.depth+profile.spread*peers.filter(b=>sector(b)===sector(q)).length});
     }
     if(contact(t))options.push({t,q:null,score:0});
    }
    const choice=options.sort((x,y)=>x.score-y.score||distance(a,x.t)-distance(a,y.t)||(x.t===p?-1:y.t===p?1:targetId(x.t).localeCompare(targetId(y.t))))[0];
    if(choice){
     const t=choice.t,d=distance(a,t);
     if(cautious){
      const escape=tacticalSearch(a,(q,n)=>canMove(a,q,n)&&distance(n,t)>=d,{maxDepth:4,maxNodes:70}).filter(q=>q.first&&distance(q,t)>d).sort((x,y)=>(distance(y,t)-y.depth*.4)-(distance(x,t)-x.depth*.4))[0];
      if(escape){Object.assign(a,{x:escape.first.x,y:escape.first.y,direction:escape.first.dir,mode:"flee",cooldown:2});changed=true;continue;}
     }
     a.engaged=true;
     if(!choice.q){
      a.direction=dirs.find(([dx,dy])=>a.x+dx===t.x&&a.y+dy===t.y)?.[2]||a.direction;
      a.windup={ticks:profile.windup,x:t.x,y:t.y,target:targetId(t)};a.mode="windup";changed=true;onAttack(def.name,0,"windup",targetId(t));continue;
     }
     const q=choice.q;Object.assign(a,{x:q.first.x,y:q.first.y,direction:q.first.dir,mode:"walk",cooldown:profile.move});changed=true;continue;
    }
   }
   if(a.engaged){delete a.engaged;changed=true;}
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
