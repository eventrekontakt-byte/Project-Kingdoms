import assert from "node:assert/strict";
import {defaultProfile} from "../systems/hero-profile.js";
import {normalizeVitals} from "../systems/vitals.js";
import {normalizeInventory} from "../systems/inventory.js";
import {ensureFauna} from "../systems/fauna.js?v=1.2.0";
import {INN_ADVENTURER,normalizeEncounter,combatActive,combatView,playerCombatAction,stepRegionalCombat,stepEncounter,selectNextEnemy,canQueueCombatAction} from "../systems/party-combat.js";
const map="old_mill_001",scene={id:map,width:48,height:48,blocked:()=>false,objects:new Map(),portals:new Map(),doors:new Map(),tile:()=>"grass"};
function fixture(){
 const player={map,floor:0,x:24,y:24,heroProfile:defaultProfile()};player.vitals=normalizeVitals({},player);
 const state={player,inventory:normalizeInventory([{itemId:"sword"},{itemId:"shield"}]),equipment:{},objects:{},encounter:normalizeEncounter({version:1}),clock:{day:1,hour:10,minute:0}};
 state.equipment={mainHand:state.inventory[0].uid,offHand:state.inventory[1].uid};
 const record=ensureFauna(state,scene),wolf=record.actors.find(v=>v.species==="wolf");record.actors=[wolf];Object.assign(wolf,{x:25,y:24,homeX:25,homeY:24});
 stepRegionalCombat(state,scene);assert.ok(wolf.windup);assert.ok(combatActive(state));
 return {state,wolf};
}
const {state,wolf}=fixture(),hp=state.player.vitals.hp,energy=state.player.vitals.energy;
const v=combatView(state,scene);assert.equal(v.regional,true);assert.equal(v.enemy.id,wolf.id);assert.equal(v.pending.ticks,3);assert.equal(v.threats.length,1);assert.equal(v.meleeInReach,true);
assert.ok(playerCombatAction(state,"block",scene).ok);assert.ok(combatView(state,scene).blocking);
for(let i=0;i<3;i++)stepRegionalCombat(state,scene);
assert.equal(state.player.vitals.hp,hp-1);assert.equal(state.player.vitals.energy,energy-5);assert.equal(state.inventory[1].condition,99);assert.equal(combatView(state,scene).blocking,false);
const parry=fixture(),p=parry.state;assert.ok(playerCombatAction(p,"parry",scene).ok);assert.equal(p.player.vitals.energy,energy-8);
const loaded=structuredClone(p);loaded.encounter=normalizeEncounter(loaded.encounter);const wr=ensureFauna(loaded,scene).actors[0];
assert.equal(combatView(loaded,scene).guard,"parry");for(let i=0;i<3;i++)stepRegionalCombat(loaded,scene);
assert.equal(loaded.player.vitals.hp,hp);assert.equal(combatView(loaded,scene).counterTicks,8);
const hit=playerCombatAction(loaded,"counter",scene);assert.ok(hit.ok);assert.ok(wr.hp<32);assert.equal(loaded.player.vitals.energy,energy-16);assert.equal(playerCombatAction(loaded,"counter",scene).ok,false);
const evade=fixture();assert.ok(playerCombatAction(evade.state,"dodge",scene).moved);assert.equal(evade.state.player.vitals.energy,energy-10);assert.equal(evade.wolf.windup,undefined);
for(let i=0;i<3;i++)stepRegionalCombat(evade.state,scene);assert.equal(evade.state.player.vitals.hp,hp);
console.log("PASS regional HUD, block, energy and shield wear, parry with save, counter, dodge");
const multi=fixture(),record=ensureFauna(multi.state,scene),b={...structuredClone(multi.wolf),id:"fauna.old_mill_001.wolf.99",x:24,y:25,windup:undefined,engaged:true};record.actors.push(b);
assert.equal(combatView(multi.state,scene).enemyCount,2);const first=combatView(multi.state,scene).enemy.id;assert.ok(selectNextEnemy(multi.state));assert.notEqual(combatView(multi.state,scene).enemy.id,first);
multi.state.encounter.playerCooldown=1;assert.ok(canQueueCombatAction(multi.state,"light"));assert.ok(stepEncounter(multi.state,scene,{queuedAction:"light"}).queuedResult.ok);
const companion=fixture(),cs=companion.state;const other=normalizeEncounter({version:1,members:[INN_ADVENTURER],actors:{[INN_ADVENTURER]:{map,x:26,y:24,order:"assist"}}});cs.encounter.members=other.members;cs.encounter.actors=other.actors;
const ally=cs.encounter.actors[INN_ADVENTURER],before=companion.wolf.hp,e=ally.vitals.energy;
stepRegionalCombat(cs,scene);assert.ok(companion.wolf.hp<before);assert.ok(ally.vitals.energy<e);const after=companion.wolf.hp;stepRegionalCombat(cs,scene);assert.equal(companion.wolf.hp,after);
const hold=fixture();const copy=structuredClone(other);copy.actors[INN_ADVENTURER].order="hold";copy.actors[INN_ADVENTURER].cooldown=0;hold.state.encounter.members=copy.members;hold.state.encounter.actors=copy.actors;
stepRegionalCombat(hold.state,scene);assert.equal(hold.wolf.hp,32);
console.log("PASS regional target selection, queued input and real companion attack/hold/cooldown");

// M08: regional foes can lock onto a party member, preserving identity across saves.
const team=fixture(),ts=team.state;const roster=normalizeEncounter({version:1,members:[INN_ADVENTURER],actors:{[INN_ADVENTURER]:{map,x:26,y:24,order:"hold"}}});
ts.encounter.members=roster.members;ts.encounter.actors=roster.actors;
ts.player.x=23; delete team.wolf.windup;team.wolf.cooldown=0;
stepRegionalCombat(ts,scene);assert.equal(team.wolf.windup.target,INN_ADVENTURER);
assert.equal(combatView(ts,scene).threats[0].target,INN_ADVENTURER);
assert.equal(combatView(ts,scene).pending,null);assert.equal(playerCombatAction(ts,"parry",scene).ok,false);
const savedTeam=structuredClone(ts);savedTeam.encounter=normalizeEncounter(savedTeam.encounter);
const savedWolf=ensureFauna(savedTeam,scene).actors[0],member=savedTeam.encounter.actors[INN_ADVENTURER],memberHP=member.vitals.hp;
assert.equal(savedWolf.windup.target,INN_ADVENTURER);
for(let i=0;i<3;i++)stepRegionalCombat(savedTeam,scene);
assert.ok(member.vitals.hp<memberHP);assert.equal(savedTeam.player.vitals.hp,hp);
const moved=structuredClone(ts);moved.encounter=normalizeEncounter(moved.encounter);const mw=ensureFauna(moved,scene).actors[0],ma=moved.encounter.actors[INN_ADVENTURER];ma.y++;
stepRegionalCombat(moved,scene);assert.equal(mw.windup,undefined);assert.equal(ma.vitals.hp,memberHP);
const down=structuredClone(ts);down.encounter=normalizeEncounter(down.encounter);const dw=ensureFauna(down,scene).actors[0],da=down.encounter.actors[INN_ADVENTURER];da.vitals.hp=1;
for(let i=0;i<3;i++)stepRegionalCombat(down,scene);assert.equal(da.vitals.hp,0);assert.equal(dw.windup,undefined);assert.equal(down.player.vitals.hp,hp);
console.log("PASS regional companion targeting, saved windup, cancellation on movement and defeat");
const {hitFauna,regionalStrike}=await import("../systems/fauna.js?v=1.2.0");
const rewards=fixture();rewards.wolf.hp=1;assert.ok(playerCombatAction(rewards.state,"light",scene).ok);assert.equal(rewards.wolf.hp,0);
const xp=rewards.state.player.progression.totalXP;assert.equal(xp,20);assert.equal(hitFauna(rewards.wolf,10,rewards.state),0);assert.equal(rewards.state.player.progression.totalXP,xp);
const restored=structuredClone(rewards.state);const dead=ensureFauna(restored,scene).actors[0];assert.equal(dead.hp,0);assert.equal(hitFauna(dead,10,restored),0);assert.equal(restored.player.progression.totalXP,xp);
const partyReward=fixture();partyReward.state.encounter.members=structuredClone(roster.members);partyReward.state.encounter.actors=structuredClone(roster.actors);partyReward.state.encounter.actors[INN_ADVENTURER].order="assist";partyReward.wolf.hp=1;stepRegionalCombat(partyReward.state,scene);assert.equal(partyReward.wolf.hp,0);assert.equal(partyReward.state.player.progression.totalXP,20);
const gearState={player:{map,floor:0,x:24,y:24,vitals:{hp:30}},objects:{}};const gearRecord=ensureFauna(gearState,scene);const rogue=gearRecord.actors.find(a=>a.species==="cutthroat"),dagger=rogue.loot.find(i=>i.itemId==="dagger");dagger.condition=40;const uid=dagger.uid;
assert.equal(regionalStrike(rogue,4).type,"pierce");assert.equal(dagger.condition,39);
const loadedGear=ensureFauna(structuredClone(gearState),scene).actors.find(a=>a.id===rogue.id);assert.equal(loadedGear.loot.find(i=>i.uid===uid).condition,39);
loadedGear.loot.find(i=>i.uid===uid).condition=0;assert.equal(regionalStrike(loadedGear,4).type,"blunt");assert.ok(regionalStrike(loadedGear,4).damage<4);
console.log("PASS regional reward once, party XP, worn loot identity and broken weapon fallback");
const {revealMagic,learnSpell}=await import("../systems/magic.js");
const {castSpell}=await import("../systems/spellcasting.js");
const mage=fixture();mage.wolf.hp=1;assert.ok(revealMagic(mage.state.player));assert.ok(learnSpell(mage.state.player,"spark"));
assert.ok(castSpell(mage.state,"spark",scene,mage.wolf.id).ok);assert.equal(mage.state.player.progression.totalXP,20);assert.equal(castSpell(mage.state,"spark",scene,mage.wolf.id).ok,false);assert.equal(mage.state.player.progression.totalXP,20);
const bow=fixture();bow.wolf.hp=1;bow.state.inventory=normalizeInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:3}]);bow.state.equipment={mainHand:bow.state.inventory[0].uid,offHand:bow.state.inventory[0].uid};bow.state.encounter.rng=1;
assert.ok(playerCombatAction(bow.state,"light",scene).ok);assert.equal(bow.wolf.hp,0);assert.equal(bow.state.player.progression.totalXP,20);
console.log("PASS regional XP across magic and archery, no repeat award");

// M08: guard windows are visible, limited, persisted and use the enemy's real loot.
const {regionalGuard,regionalDefend,REGIONAL_DEFENSE}=await import("../systems/fauna.js?v=1.2.0");
function defended(species){
 const map="brzezina_001.lowy",area={...scene,id:map};
 const player={map,floor:0,x:24,y:24,heroProfile:defaultProfile()};player.vitals=normalizeVitals({},player);
 const state={player,inventory:normalizeInventory([{itemId:"sword"},{itemId:"shield"}]),equipment:{},objects:{},encounter:normalizeEncounter({version:1,rng:1}),clock:{day:1,hour:10,minute:0}};
 state.equipment={mainHand:state.inventory[0].uid,offHand:state.inventory[1].uid};
 const record=ensureFauna(state,area),enemy=record.actors.find(a=>a.species===species);record.actors=[enemy];Object.assign(enemy,{x:25,y:24,homeX:25,homeY:24});
 stepRegionalCombat(state,area);assert.ok(enemy.windup);
 for(let i=0;i<5&&enemy.windup;i++)stepRegionalCombat(state,area);
 stepRegionalCombat(state,area);assert.equal(regionalGuard(enemy),REGIONAL_DEFENSE[species].kind);
 return {state,enemy,area};
}
const parried=defended("cutthroat"),ph=parried.enemy.hp,pe=parried.enemy.defenseEnergy,knife=parried.enemy.loot.find(r=>r.itemId==="dagger"),wear=knife.condition;
assert.match(combatView(parried.state,parried.area).enemy.statuses,/Gotowy do parowania/);
const reloadParry=structuredClone(parried.state);reloadParry.encounter=normalizeEncounter(reloadParry.encounter);const savedGuard=ensureFauna(reloadParry,parried.area).actors[0];
assert.equal(regionalGuard(savedGuard),"parry");const parriedResult=playerCombatAction(reloadParry,"light",parried.area);
assert.ok(parriedResult.ok);assert.equal(parriedResult.damage,0);assert.equal(savedGuard.hp,ph);assert.equal(savedGuard.defenseEnergy,pe-8);assert.equal(savedGuard.loot.find(r=>r.itemId==="dagger").condition,wear-1);assert.equal(regionalGuard(savedGuard),null);assert.ok(parriedResult.feedback.some(e=>e.kind==="parry"&&e.target===savedGuard.id));
const heavy=defended("cutthroat");assert.ok(playerCombatAction(heavy.state,"heavy",heavy.area).damage>0);assert.equal(regionalGuard(heavy.enemy),null);
const rear=defended("cutthroat");rear.state.player.x=26;assert.ok(playerCombatAction(rear.state,"light",rear.area).damage>0);
const armored=defended("brigand"),shield=armored.enemy.loot.find(r=>r.itemId==="shield"),beforeShield=shield.condition,beforeEnergy=armored.enemy.defenseEnergy;
assert.match(combatView(armored.state,armored.area).enemy.statuses,/Blok tarczą/);const reduced=regionalDefend(armored.enemy,armored.state.player,10);
assert.equal(reduced.kind,"block");assert.equal(reduced.damage,3);assert.equal(shield.condition,beforeShield-1);assert.equal(armored.enemy.defenseEnergy,beforeEnergy-5);
const arrowGuard=defended("brigand");assert.equal(regionalDefend(arrowGuard.enemy,arrowGuard.state.player,10,{ranged:true}).damage,3);
const axeGuard=defended("raider");assert.equal(regionalDefend(axeGuard.enemy,axeGuard.state.player,10,{ranged:true}).damage,10);assert.equal(regionalDefend(axeGuard.enemy,axeGuard.state.player,10,{counter:true}).damage,10);assert.equal(regionalDefend(axeGuard.enemy,axeGuard.state.player,10,{heavy:true}).damage,8);
const expired=defended("brigand");for(let i=0;i<REGIONAL_DEFENSE.brigand.ticks;i++)stepRegionalCombat(expired.state,expired.area);assert.equal(regionalGuard(expired.enemy),null);
const broken=defended("brigand");broken.enemy.loot.find(i=>i.itemId==="shield").condition=0;assert.equal(regionalGuard(broken.enemy),null);assert.equal(regionalDefend(broken.enemy,broken.state.player,10).damage,10);
const manaGuard=defended("cutthroat");assert.ok(revealMagic(manaGuard.state.player));assert.ok(learnSpell(manaGuard.state.player,"spark"));assert.ok(castSpell(manaGuard.state,"spark",manaGuard.area,manaGuard.enemy.id).ok);assert.ok(manaGuard.enemy.hp<29);assert.equal(regionalGuard(manaGuard.enemy),null);
const screen=fixture();screen.state.inventory=normalizeInventory([{itemId:"shortbow"},{itemId:"arrow",quantity:2}]);screen.state.equipment={mainHand:screen.state.inventory[0].uid,offHand:screen.state.inventory[0].uid};screen.wolf.x=27;delete screen.wolf.windup;ensureFauna(screen.state,scene).actors.push({...structuredClone(screen.wolf),id:"fauna.old_mill_001.wolf.99",x:25,engaged:false});
assert.equal(playerCombatAction(screen.state,"light",scene).ok,false);assert.equal(screen.state.inventory[1].quantity,2);
console.log("PASS regional guards: AI, HUD, save, parry, flanking, heavy, counter, shield, ranged, magic, expiry, worn equipment and third-actor obstruction");

// M08: raiders carry a finite bow kit. Melee fallback preserves the original axe.
function archer(){
 const f=defended("raider"),a=f.enemy,p=f.state.player;p.x=22;delete a.guard;delete a.defenseDue;a.cooldown=0;f.state.encounter.rng=1;p.vitals=normalizeVitals({},p);
 stepRegionalCombat(f.state,f.area);assert.ok(a.windup?.ranged);assert.equal(combatView(f.state,f.area).pending.ranged,true);return f;
}
const ar=archer(),arrows=()=>ar.enemy.loot.find(r=>r.itemId==="arrow")?.quantity||0,bowRow=ar.enemy.loot.find(r=>r.itemId==="shortbow"),bowCondition=bowRow.condition;
assert.equal(arrows(),6);assert.equal(playerCombatAction(ar.state,"parry",ar.area).ok,false);
const preShot=structuredClone(ar.state);preShot.encounter=normalizeEncounter(preShot.encounter);const loadedArcher=ensureFauna(preShot,ar.area).actors[0];assert.equal(loadedArcher.windup.ranged,true);assert.equal(loadedArcher.loot.find(r=>r.itemId==="arrow").quantity,6);
assert.ok(playerCombatAction(ar.state,"block",ar.area).ok);const hpAr=ar.state.player.vitals.hp;
let projectile=false;for(let i=0;i<4;i++){const result=stepRegionalCombat(ar.state,ar.area);projectile||=result.feedback.some(x=>x.kind==="projectile");}
assert.ok(projectile);assert.equal(arrows(),5);assert.equal(bowRow.condition,bowCondition-1);assert.ok(ar.state.player.vitals.hp<hpAr);assert.ok(hpAr-ar.state.player.vitals.hp<7);assert.equal(ar.state.inventory[1].condition,99);
const persistAr=ensureFauna(structuredClone(ar.state),ar.area).actors[0];assert.equal(persistAr.loot.find(r=>r.itemId==="arrow").quantity,5);assert.equal(persistAr.loot.find(r=>r.itemId==="shortbow").condition,bowCondition-1);
const dodgeAr=archer();assert.ok(playerCombatAction(dodgeAr.state,"dodge",dodgeAr.area).moved);assert.equal(dodgeAr.enemy.windup,undefined);assert.equal(dodgeAr.enemy.loot.find(r=>r.itemId==="arrow").quantity,6);
const obstructed=archer();const wall={...obstructed.area,blocked:(x,y)=>x===23&&y===24};stepRegionalCombat(obstructed.state,wall);assert.equal(obstructed.enemy.windup,undefined);assert.equal(obstructed.enemy.loot.find(r=>r.itemId==="arrow").quantity,6);
const exhausted=archer();exhausted.enemy.loot=exhausted.enemy.loot.filter(r=>r.itemId!=="arrow");delete exhausted.enemy.windup;exhausted.enemy.cooldown=0;exhausted.state.player.x=24;stepRegionalCombat(exhausted.state,exhausted.area);assert.ok(exhausted.enemy.windup&&!exhausted.enemy.windup.ranged);assert.ok(exhausted.enemy.loot.some(r=>r.itemId==="axe"));assert.ok(!ensureFauna(structuredClone(exhausted.state),exhausted.area).actors[0].loot.some(r=>r.itemId==="arrow"));
const legacy=archer(),old=structuredClone(legacy.state),legacyEnemy=old.objects["fauna:"+legacy.area.id+":v1"].actors[0];delete legacyEnemy.rangedKit;legacyEnemy.loot=legacyEnemy.loot.filter(r=>!["shortbow","arrow"].includes(r.itemId));delete legacyEnemy.windup;
const legacyLoaded=ensureFauna(old,legacy.area).actors[0];assert.equal(legacyLoaded.loot.find(r=>r.itemId==="arrow").quantity,6);assert.equal(legacyLoaded.rangedKit,true);
const deadOld=structuredClone(legacy.state),deadEnemy=deadOld.objects["fauna:"+legacy.area.id+":v1"].actors[0];deadEnemy.hp=0;delete deadEnemy.rangedKit;deadEnemy.loot=[];assert.equal(ensureFauna(deadOld,legacy.area).actors[0].loot.length,0);
console.log("PASS regional archery: telegraph, save, block, projectile, ammo, weapon wear, dodge, obstruction, melee fallback and legacy migration");
const routed=defended("cutthroat");routed.enemy.hp=8;routed.enemy.morale=15;const routeHP=routed.state.player.vitals.hp;
stepRegionalCombat(routed.state,routed.area);assert.ok(routed.enemy.routed);assert.equal(routed.enemy.windup,undefined);assert.equal(regionalGuard(routed.enemy),null);assert.match(combatView(routed.state,routed.area).enemy.statuses,/Odwrót/);
for(let i=0;i<12;i++)stepRegionalCombat(routed.state,routed.area);assert.equal(routed.state.player.vitals.hp,routeHP);assert.equal(routed.enemy.hp,8);
const loadedRoute=ensureFauna(structuredClone(routed.state),routed.area).actors[0];assert.equal(loadedRoute.routed,true);assert.equal(loadedRoute.hp,8);
const group=defended("raider");const peer={...structuredClone(group.enemy),id:"fauna.brzezina_001.lowy.cutthroat.99",species:"cutthroat",hp:29,morale:100,x:26,y:24};ensureFauna(group.state,group.area).actors.push(peer);group.enemy.hp=1;hitFauna(group.enemy,5,group.state);assert.equal(peer.morale,75);hitFauna(group.enemy,5,group.state);assert.equal(peer.morale,75);
console.log("PASS humanoid morale: wounds and nearby loss, withdrawal, preserved HP and state, no repeated loss");
const troop=archer(),troopState=troop.state;troopState.player.x=20;delete troop.enemy.windup;troop.enemy.cooldown=0;
const troopRoster=normalizeEncounter({version:1,members:[INN_ADVENTURER],actors:{[INN_ADVENTURER]:{map:troop.area.id,x:25,y:27,order:"hold"}}});
troopState.encounter.members=troopRoster.members;troopState.encounter.actors=troopRoster.actors;
const troopMate=troopRoster.actors[INN_ADVENTURER],troopHP=troopMate.vitals.hp,heroHP=troopState.player.vitals.hp;
stepRegionalCombat(troopState,troop.area);assert.equal(troop.enemy.windup.target,INN_ADVENTURER);assert.equal(troop.enemy.windup.ranged,true);assert.equal(combatView(troopState,troop.area).pending,null);
for(let i=0;i<4;i++)stepRegionalCombat(troopState,troop.area);assert.ok(troopMate.vitals.hp<troopHP);assert.equal(troopState.player.vitals.hp,heroHP);
console.log("PASS regional archery: alternate party target and damage on companion");
