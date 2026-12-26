// M17: recipe data shared by player production and settlement markets.
// Station types/actions describe facilities, service IDs describe access only.
import {definition} from "./inventory.js?v=1.2.0";
export const CRAFT_SKILLS=Object.freeze({carpentry:"Stolarstwo",milling:"Młynarstwo",cooking:"Gotowanie",smithing:"Kowalstwo",smelting:"Hutnictwo",herbalism:"Zielarstwo",tailoring:"Krawiectwo i kaletnictwo"});
export const METHODS=Object.freeze({
 quick:Object.freeze({label:"Pospieszna",time:.65,bonus:-15,level:0}),
 standard:Object.freeze({label:"Standardowa",time:1,bonus:0,level:0}),
 precise:Object.freeze({label:"Dokładna",time:1.5,bonus:10,level:0}),
 master:Object.freeze({label:"Mistrzowska",time:2.5,bonus:20,level:80})
});
const stations={
 saw:{type:"saw_bench",station:"saw",pilot:"brzezina_001.b004.f0.o1",vendor:"saw",label:"Piła tartaczna"},
 mill:{type:"hand_quern",station:"mill",pilot:"brzezina_001.b002.f0.o3",vendor:"local7",label:"Żarna"},
 inn:{type:"stove",station:"cook",pilot:"brzezina_001.b001.f0.o2",vendor:"inn",label:"Piec karczmy"},
 bakery:{type:"stove",station:"cook",pilot:"brzezina_001.b003.f0.o1",vendor:"local4",label:"Piec piekarni"},
 carpenter:{type:"carpentry_bench",station:"craft",pilot:"brzezina_001.b006.f0.o1",vendor:"local2",label:"Stół stolarski"},
 smelter:{type:"forge",station:"heat_metal",pilot:"brzezina_001.b005.f0.o1",vendor:"smith",label:"Palenisko kuźnicze · wytop"},
 smith:{type:"anvil",station:"smith",pilot:"brzezina_001.b005.f0.o2",vendor:"smith",label:"Kowadło i rozgrzana kuźnia"},
 herbs:{type:"alchemy",station:"alchemy",pilot:"brzezina_001.b010.f0.o1",vendor:"local10",label:"Stół zielarski"},
 sewing:{type:"workbench",station:"craft",pilot:"brzezina_001.b006.f0.o2",vendor:"local2",label:"Stół roboczy"}
};
const rows=[
 // id, facility, profession, materials, output, qty, time, fee, energy, minimum competence, fire
 ["plank","saw","carpentry",{wood:2},"plank",1,30,1,5,0],
 ["flour","mill","milling",{grain:1},"flour",1,20,1,3,0],
 ["fish","inn","cooking",{"river-fish":1},"cooked-fish",1,15,0,2,0,true],
 ["bread","bakery","cooking",{flour:1},"bread",2,25,1,3,0],
 ["bowl","carpenter","carpentry",{wood:1},"bowl",1,20,1,3,0],
 ["cup","carpenter","carpentry",{wood:1},"cup",1,15,1,2,0],
 ["arrow","carpenter","carpentry",{wood:1,"fauna.raven-feather":1},"arrow",4,20,1,3,0],
 ["fishing-rod","carpenter","carpentry",{plank:1,rope:1},"fishing-rod",1,30,1,4,0],
 ["shortbow","carpenter","carpentry",{plank:2,rope:1},"shortbow",1,60,2,8,5],
 ["charcoal","smelter","smelting",{wood:2},"charcoal",2,30,1,4,0],
 ["smelt-iron","smelter","smelting",{"iron-ore":2,charcoal:1},"iron-bar",1,50,2,6,0],
 ["pickaxe","smith","smithing",{"iron-bar":1,plank:1},"pickaxe",1,45,2,6,0],
 ["dagger","smith","smithing",{"iron-bar":1,plank:1},"dagger",1,40,3,6,0],
 ["axe","smith","smithing",{"iron-bar":2,plank:1},"axe",1,60,4,8,5],
 ["sword","smith","smithing",{"iron-bar":2,plank:1},"sword",1,75,5,10,8],
 ["spear","smith","smithing",{"iron-bar":1,plank:2},"spear",1,50,3,6,3],
 ["salve","herbs","herbalism",{"nature.herb_chamomile":1,"nature.gather_wild_flax":1},"salve",1,20,1,2,0],
 ["bandage","sewing","tailoring",{"nature.gather_wild_flax":2},"bandage",1,15,1,2,0],
 ["rope","sewing","tailoring",{"nature.gather_wild_flax":3},"rope",1,20,1,3,0],
 ["clothes","sewing","tailoring",{"nature.gather_wild_flax":4},"clothes",1,60,2,6,3],
 ["purse","sewing","tailoring",{"fauna.rabbit-hide":1},"purse",1,25,1,3,0],
 ["gambeson","sewing","tailoring",{"nature.gather_wild_flax":6},"gambeson",1,70,3,8,5],
 ["leather-vest","sewing","tailoring",{"fauna.roe-hide":2,rope:1},"leather-vest",1,85,4,10,10],
 ["iron-helmet","smith","smithing",{"iron-bar":2,"nature.gather_wild_flax":1},"iron-helmet",1,65,4,8,10],
 ["leather-boots","sewing","tailoring",{"fauna.roe-hide":1,rope:1},"leather-boots",1,45,2,5,4],
 ["leather-gloves","sewing","tailoring",{"fauna.rabbit-hide":1},"leather-gloves",1,35,2,4,2],
 ["linen-trousers","sewing","tailoring",{"nature.gather_wild_flax":3},"linen-trousers",1,40,2,4,2],
 ["wood-pendant","carpenter","carpentry",{wood:1,rope:1},"wood-pendant",1,25,1,3,0],
 ["roast-rabbit","inn","cooking",{"fauna.rabbit-meat":1},"roast-rabbit",1,25,1,4,0,true],
 ["berry-juice","inn","cooking",{"nature.gather_raspberries":2},"berry-juice",1,15,1,2,0]
];
export const RECIPES=Object.freeze(rows.map(([id,facility,skill,inputs,output,quantity,minutes,fee,energy,minLevel,fire=false])=>{
 const st=stations[facility];
 return Object.freeze({id,facility,skill,inputs:Object.freeze(inputs),output,quantity,minutes,fee,energy,minLevel,fire,type:st.type,station:st.station,pilot:st.pilot,vendor:st.vendor,stationLabel:st.label,label:definition(output).name+" ×"+quantity});
}));
const byId=new Map(RECIPES.map(r=>[r.id,r]));
export const recipeById=id=>byId.get(id)||null;
// NPCs can retain data-defined legacy recipes (including harvesting with no inputs).
export function marketRecipe(raw){
 if(Array.isArray(raw))return raw;
 const recipe=recipeById(raw?.id);
 return recipe?[recipe.inputs,recipe.output,recipe.quantity,raw.max,raw.runs??1]:null;
}
export function batchSpec(recipe,batches=1){
 if(!recipe||!Number.isSafeInteger(batches)||batches<1||batches>20)return null;
 return {inputs:Object.fromEntries(Object.entries(recipe.inputs).map(([k,n])=>[k,n*batches])),output:recipe.output,quantity:recipe.quantity*batches};
}
// A single material availability rule for player and abstract NPC stock.
export function missingMaterial(inputs,available){return Object.entries(inputs).find(([id,n])=>(available(id)??0)<n)||null;}
