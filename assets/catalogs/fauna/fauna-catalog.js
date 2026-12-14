// ANIMALS-001 R1A: local fauna data, alpha quantities and habitat preferences.
export const FAUNA_MAP="prologue_001";
const species=(v)=>Object.freeze({...v,loot:Object.freeze(v.loot.map(Object.freeze)),habitats:Object.freeze(v.habitats)});
export const FAUNA_SPECIES=Object.freeze({
 rabbit:species({name:"Królik",hp:12,temperament:"passive",alert:4,calmTicks:4,fleeTicks:2,homeRadius:9,scale:.55,habitats:["meadow","grass","forest-floor"],loot:[{itemId:"fauna.rabbit-meat",quantity:1},{itemId:"fauna.rabbit-hide",quantity:1}]}),
 roe:species({name:"Sarna",hp:42,temperament:"skittish",alert:7,calmTicks:6,fleeTicks:1,homeRadius:13,scale:1.04,habitats:["meadow","grass","forest-floor"],loot:[{itemId:"fauna.roe-meat",quantity:4},{itemId:"fauna.roe-hide",quantity:1}]}),
 raven:species({name:"Kruk",hp:8,temperament:"ambient",alert:5,calmTicks:8,fleeTicks:1,homeRadius:15,scale:.57,habitats:["stone","grass","meadow","forest-floor"],loot:[{itemId:"fauna.raven-feather",quantity:3},{itemId:"fauna.raven-meat",quantity:1}]})
});
const spawn=(id,species,x,y)=>Object.freeze({id:"fauna.prologue."+id,species,x,y});
export const FAUNA_SPAWNS=Object.freeze([
 spawn("rabbit.1","rabbit",72,80),spawn("rabbit.2","rabbit",64,70),spawn("rabbit.3","rabbit",49,56),spawn("rabbit.4","rabbit",30,34),
 spawn("roe.1","roe",62,55),spawn("roe.2","roe",54,48),spawn("roe.3","roe",29,24),
 spawn("raven.1","raven",78,70),spawn("raven.2","raven",43,49),spawn("raven.3","raven",20,18)
]);
