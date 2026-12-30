import {ensureFauna,makeActor,FAUNA_SPECIES} from "./fauna.js?v=1.2.0";
import {playerCombatAction,stepEncounter,stepRegionalCombat,regionalEnemies} from "./party-combat.js?v=1.8.30";

export const threats={falseToll:"cutthroat",wolfPack:"wolf",boarCharge:"boar",fordRaid:"cutthroat",ridgeAmbush:"raider",nightBlades:"cutthroat"};
export function battleMap(event){
 return ({wolfPack:"forest_crown_001",boarCharge:"forest_south_001",fordRaid:"crossing_001",ridgeAmbush:"iron_ridge_approach_001"})[event.id]||"hideout_approach_001";
}
export function createRoadFight(proposed,scene,event){
 const species=threats[event.id],map=scene.id;
 if(!species||map!==battleMap(event))throw Error("Nieprawidłowa scena zasadzki.");
 // The encounter is an isolated instance. Never replace the persistent map population.
 const battle=structuredClone(proposed),p=battle.player,e=battle.encounter;
 const party=e.members.map(id=>e.actors[id]).filter(a=>a&&a.map===p.map&&a.floor===p.floor&&a.vitals.hp>0&&!a.departed&&!a.escaped&&a.order!=="hold");
 const offsets=[[0,0],[1,0],[0,-1],[0,1],[-1,0],[-1,-1],[-1,1],[-2,0]];
 let origin;
 for(let y=5;y<scene.height-5&&!origin;y++)for(let x=6;x<scene.width-6;x++){
  if(scene.tile(x,y)==="road"&&offsets.every(([dx,dy])=>!scene.blocked(x+dx,y+dy)&&!scene.objects.has((y+dy)*scene.width+x+dx))){
   origin={x,y};break;
  }
 }
 if(!origin||party.length>offsets.length-2)throw Error("Brak wolnego miejsca na trakcie.");
 const position=i=>({map,floor:0,x:origin.x+offsets[i][0],y:origin.y+offsets[i][1],z:0});
 Object.assign(p,position(0));
 party.forEach((a,i)=>Object.assign(a,position(i+2),{cooldown:0,direction:"east"}));
 e.active=false;e.playerCooldown=0;e.playerFacing="east";delete e.regional;
 battle.objects={};
 const record=ensureFauna(battle,scene);
 const enemy=makeActor({species,id:"road."+event.id},position(1));
 Object.assign(enemy,{engaged:true,direction:"west",morale:100});
 record.actors=[enemy];
 let result=null,turn=0;
 function finish(outcome){
  const victory=outcome==="win",fallen=outcome==="down";
  if(fallen)p.vitals.hp=1;
  for(const [a,b] of [[p,proposed.player],...party.map(a=>[a,proposed.encounter.actors[a.id]])]){
   for(const k of ["vitals","combatSkills","specializations","inventory","equipment","magic"])if(a[k]!==undefined)b[k]=a[k];
  }
  proposed.inventory=battle.inventory;proposed.equipment=battle.equipment;
  result=victory?{cost:10,item:event.item,qty:event.qty,message:(enemy.routed?"Przeciwnik ucieka. ":"Droga wolna. ")+"Zyskujesz "+event.reward+". Postój trwa 10 minut."}:
   {cost:fallen?45:25,message:fallen?"Po porażce dochodzisz do siebie z 1 PŻ. Tracisz 45 minut.":"Wycofujesz się boczną ścieżką. Tracisz 25 minut."};
  return {result};
 }
 function act(action){
  if(result)return {result};
  if(action==="escape")return finish("escape");
  let message="";
  if(action!=="wait"){
   const hit=playerCombatAction(battle,action,scene);
   if(!hit.ok)return {message:hit.message};
   message=hit.message;
  }
  turn++;
  for(let i=0;i<4&&enemy.hp>0&&!enemy.routed&&p.vitals.hp>0;i++){
   stepEncounter(battle,scene,{moveCompanion:false});
   const step=stepRegionalCombat(battle,scene);
   if(step.events.length)message=step.events.at(-1);
  }
  if(p.vitals.hp<=0)return finish("down");
  if(enemy.hp<=0||enemy.routed)return finish("win");
  return {message};
 }
 return {battle,party,enemy,act,name:FAUNA_SPECIES[species].name,get turn(){return turn;},get ready(){return !e.playerCooldown&&regionalEnemies(battle).length>0;}};
}
