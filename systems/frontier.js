// Regional populations. Position fractions are search origins, never forced spawns.
const terrain=["grass","meadow","forest-floor","road","gravel","stone","earth","hill","sand","snow"];
const profile=(name,hp,damage,color,loot,scale=1)=>({name,hp,damage,color,scale,temperament:damage?"hostile":"skittish",alert:damage?5:6,calmTicks:6,fleeTicks:2,homeRadius:12,habitats:terrain,loot:loot.map(([itemId,quantity=1])=>({itemId,quantity}))});
export const regional={
 fox:profile("Lis",18,0,"#bc592c",[["fox-pelt"]],.79),
 boar:profile("Dzik",43,4,"#644334",[["boar-tusk",2],["boar-hide"]],1.08),
 wolf:profile("Wilk",32,5,"#79818b",[["wolf-pelt"],["wolf-fang",2]]),
 skeleton:profile("Szkielet strażnika",50,6,"#d6ccac",[["bone-shard",3],["ancient-seal"]]),
 raider:profile("Bandyta z toporem",44,7,"#88392b",[["axe"],["shortbow"],["arrow",6],["coins",4],["road-ration"]]),
 cutthroat:profile("Rzezimieszek",29,4,"#413e54",[["dagger"],["coins",2],["pilfered-letter"]]),
 brigand:profile("Zbrojny rozbójnik",65,9,"#55626d",[["mace"],["shield"],["coins",7],["bronze-clasp"]])
};
const populations={
 underground_cave_001:"wolf wolf",
 underground_hideout_001:"cutthroat cutthroat raider",
 underground_mine_001:"skeleton skeleton skeleton",
 underground_catacomb_001:"skeleton skeleton skeleton skeleton",
 hideout_approach_001:"rabbit roe cutthroat",
 iron_ridge_approach_001:"rabbit roe wolf",
 spring_cave_approach_001:"rabbit roe fox wolf",
 watchtower_001:"cutthroat cutthroat cutthroat",
 river_nyra_east_001:"rabbit roe rabbit rabbit roe rabbit",
 forest_crown_001:"wolf boar roe fox rabbit boar wolf rabbit roe",
 forest_south_001:"boar rabbit fox wolf roe rabbit wolf boar roe fox",
 forest_city_001:"rabbit roe rabbit rabbit roe rabbit",
 river_nyra_west_001:"rabbit rabbit roe rabbit fox",
 cave_grotto_001:"wolf wolf wolf",
 farm_001:"rabbit rabbit fox",
 crossing_001:"rabbit cutthroat rabbit roe",
 forest_west_001:"roe rabbit fox rabbit wolf roe rabbit wolf fox",
 "brzezina_001.lowy":"wolf raider rabbit fox boar roe cutthroat raven skeleton brigand",
 brzezina_001:"rabbit roe fox rabbit raven fox roe rabbit",
 old_mill_001:"wolf fox cutthroat raven boar rabbit skeleton",
 ages_test_001:"wolf raider rabbit fox boar roe cutthroat raven wolf",
 ages_test_002:"skeleton wolf brigand fox roe boar wolf skeleton raider rabbit",
 ruins_001:"skeleton skeleton brigand raven wolf"
};
export const regionalMap=id=>Object.hasOwn(populations,id);
export function population(scene){
 if(scene.id==="hideout_approach_001")return [[10,33,"rabbit"],[15,16,"roe"],[26,23,"cutthroat"]].map(([x,y,species],i)=>({id:"fauna."+scene.id+"."+species+"."+i,species,x,y}));
 if(scene.id==="iron_ridge_approach_001")return [[10,32,"rabbit"],[34,26,"roe"],[42,21,"wolf"]].map(([x,y,species],i)=>({id:"fauna."+scene.id+"."+species+"."+i,species,x,y}));
 if(scene.id==="spring_cave_approach_001")return [[8,29,"rabbit"],[14,33,"roe"],[39,30,"fox"],[40,14,"wolf"]].map(([x,y,species],i)=>({id:"fauna."+scene.id+"."+species+"."+i,species,x,y}));
 if(scene.id==="underground_hideout_001")return [[8,8,"cutthroat"],[18,18,"cutthroat"],[23,6,"raider"]].map(([x,y,species],i)=>({id:"fauna."+scene.id+"."+species+"."+i,species,x,y}));
 if(scene.id==="underground_mine_001")return [[12,8],[30,7],[37,25]].map(([x,y],i)=>({id:"fauna."+scene.id+".skeleton."+i,species:"skeleton",x,y}));
 if(scene.id==="underground_catacomb_001")return [[8,17],[21,16],[34,16],[34,5]].map(([x,y],i)=>({id:"fauna."+scene.id+".skeleton."+i,species:"skeleton",x,y}));
 if(scene.id==="cave_grotto_001")return [[10,10],[24,28],[39,31]].map(([x,y],i)=>({id:"fauna."+scene.id+".wolf."+i,species:"wolf",x,y}));
 if(scene.id==="underground_cave_001")return [[27,20],[11,8]].map(([x,y],i)=>({id:"fauna."+scene.id+".wolf."+i,species:"wolf",x,y}));
 if(scene.id==="watchtower_001")return [[20,19],[28,22],[30,30]].map(([x,y],i)=>({id:"fauna."+scene.id+".cutthroat."+i,species:"cutthroat",x,y}));
 return populations[scene.id].split(" ").map((species,i)=>({id:"fauna."+scene.id+"."+species+"."+i,species,x:Math.floor(scene.width*(.1+((i*37+13)%80)/100)),y:Math.floor(scene.height*(.1+((i*51+7)%80)/100))}));
}
export const trophies=[
 ["fox-pelt","Futro lisa","fauna.rabbit-hide",.45,8],["boar-tusk","Szabla dzika","fauna.raven-feather",.16,4],
 ["boar-hide","Skóra dzika","fauna.roe-hide",2,12],["wolf-pelt","Wilcze futro","fauna.roe-hide",1.3,14],
 ["wolf-fang","Wilczy kieł","fauna.raven-feather",.04,3],["bone-shard","Odłamek kości","nature.rock_small",.12,2],
 ["ancient-seal","Pieczęć strażnika","ring",.1,25,"artifact"],["road-ration","Racja podróżna","dried-meat",.3,5,"food"],
 ["pilfered-letter","Skradziony list","documents",.03,4,"documents"],["bronze-clasp","Brązowa zapinka","ring",.08,11,"jewelry"]
];
