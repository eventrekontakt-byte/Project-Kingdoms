// GAMEPLAY-001D R1: GMS M02/M07, PROLOGUE_001. Versioned alpha portable assets.
import {normalizeProfile,LIFEPATH_STAGES} from "./hero-profile.js?v=1.2.0";
import {addItems,definition,itemName} from "./inventory.js?v=1.2.0";
export const BAGGAGE_ID="prologue_001.obj.baggage";
export const BAGGAGE_VERSION=1;
// [coin delta, [catalog item, quantity, optional quality] ...].
// Innate gifts remain attribute modifiers, not inherited physical assets.
export const LIFE_BAGGAGE=Object.freeze({
 origin:{farm:[4,["grain",1]],artisan:[6,["wood",1]],merchant:[12,["purse",1]],soldier:[6,["bandage",1]],scholar:[6,["book",1]],noble:[16,["ring",1]]},
 innate:{strong:[0],nimble:[0],curious:[0],resolve:[0],eloquent:[0],leader:[0]},
 childhood:{fields:[0,["bread",1]],workshop:[0,["candle",1]],woods:[0,["rope",1]],books:[0,["documents",1]],streets:[1],games:[1,["cup",1]]},
 youth:{militia:[2,["shield",1,"poor"]],apprentice:[3,["wood",1]],caravan:[5,["dried-meat",1]],school:[2,["book",1]],hunt:[2,["dried-meat",1],["shortbow",1],["arrow",12]],community:[2,["bandage",1]]},
 adulthood:{labor:[8,["rope",1],["bread",1]],trade:[18,["documents",1],["wine",1]],service:[12,["sword",1],["bandage",1]],craft:[12,["plank",1],["candle",1]],travel:[5,["dried-meat",1]],care:[7,["bandage",2],["bowl",1]]},
 acquired:{hardship:[0,["dried-meat",1]],rescue:[2,["bandage",1]],dispute:[3],invention:[3,["documents",1]],loss:[-8],responsibility:[4]}
});
// Preset histories use curated kits; custom histories retain additive lifepath rules.
export const PRESET_BAGGAGE=Object.freeze({
  "wanderer": [
    12,
    [
      "dagger",
      1,
      "poor"
    ],
    [
      "rope",
      1
    ],
    [
      "fishing-rod",
      1
    ],
    [
      "dried-meat",
      2
    ]
  ],
  "farm_worker": [
    8,
    [
      "pickaxe",
      1,
      "poor"
    ],
    [
      "grain",
      2
    ],
    [
      "rope",
      1
    ],
    [
      "bread",
      2
    ],
    [
      "cheese",
      1
    ],
    [
      "dagger",
      1,
      "poor"
    ]
  ],
  "farmer": [
    18,
    [
      "grain",
      4
    ],
    [
      "fishing-rod",
      1
    ],
    [
      "rope",
      1
    ],
    [
      "cheese",
      2
    ],
    [
      "dagger",
      1
    ]
  ],
  "apprentice": [
    10,
    [
      "pickaxe",
      1,
      "poor"
    ],
    [
      "wood",
      2
    ],
    [
      "charcoal",
      3
    ],
    [
      "iron-bar",
      1
    ],
    [
      "dagger",
      1,
      "poor"
    ]
  ],
  "master_craftsman": [
    20,
    [
      "pickaxe",
      1
    ],
    [
      "iron-bar",
      2
    ],
    [
      "charcoal",
      3
    ],
    [
      "mace",
      1,
      "poor"
    ]
  ],
  "merchant": [
    38,
    [
      "purse",
      1
    ],
    [
      "documents",
      1
    ],
    [
      "wine",
      2
    ],
    [
      "dagger",
      1
    ]
  ],
  "innkeeper": [
    24,
    [
      "wine",
      2
    ],
    [
      "cheese",
      3
    ],
    [
      "bowl",
      1
    ],
    [
      "cup",
      2
    ],
    [
      "dagger",
      1
    ]
  ],
  "mercenary": [
    10,
    [
      "sword",
      1
    ],
    [
      "bandage",
      2
    ],
    [
      "dried-meat",
      1
    ]
  ],
  "soldier": [
    8,
    [
      "sword",
      1,
      "poor"
    ],
    [
      "shield",
      1,
      "poor"
    ],
    [
      "bandage",
      1
    ]
  ],
  "scholar": [
    20,
    [
      "book",
      1
    ],
    [
      "documents",
      1
    ],
    [
      "candle",
      3
    ],
    [
      "salve",
      1
    ],
    [
      "dagger",
      1,
      "poor"
    ]
  ],
  "magic_adept": [
    16,
    [
      "book",
      1
    ],
    [
      "candle",
      3
    ],
    [
      "salve",
      2
    ],
    [
      "documents",
      1
    ],
    [
      "dagger",
      1,
      "poor"
    ]
  ],
  "criminal": [
    5,
    [
      "shortbow",
      1,
      "poor"
    ],
    [
      "arrow",
      8
    ],
    [
      "dagger",
      1,
      "poor"
    ]
  ],
  "impoverished_noble": [
    4,
    [
      "sword",
      1,
      "poor"
    ],
    [
      "ring",
      1
    ],
    [
      "documents",
      1
    ],
    [
      "wine",
      1
    ]
  ],
  "landowner": [
    30,
    [
      "ring",
      1
    ],
    [
      "documents",
      1
    ],
    [
      "grain",
      3
    ],
    [
      "purse",
      1
    ],
    [
      "sword",
      1,
      "poor"
    ]
  ],
  "heir": [
    40,
    [
      "ring",
      1
    ],
    [
      "documents",
      1
    ],
    [
      "purse",
      1
    ],
    [
      "wine",
      1
    ],
    [
      "sword",
      1
    ]
  ]
});
export function plannedBaggage(rawProfile){
 const profile=normalizeProfile(rawProfile);
 if(profile?.version!==2)return null;
 let coins=4;const rows=[{itemId:"clothes"},{itemId:"bread",quantity:2},{itemId:"water-flask",waterPortions:3},{itemId:"bandage"}];
 if(profile.creationMode==="preset"){
  const entry=PRESET_BAGGAGE[profile.scenario];if(!entry)throw Error("Missing preset baggage");
  coins=entry[0];for(const [itemId,quantity,quality] of entry.slice(1))rows.push({itemId,quantity,...(quality?{quality}:{})});
 }else for(const stage of LIFEPATH_STAGES){
  const entry=LIFE_BAGGAGE[stage.id]?.[profile.lifepath[stage.id]];
  if(!entry)throw Error("Missing baggage rule: "+stage.id);
  coins+=entry[0];for(const [itemId,quantity,quality] of entry.slice(1))rows.push({itemId,quantity,...(quality?{quality}:{})});
 }
 coins=Math.max(0,coins);
 if(coins)rows.push({itemId:"coins",quantity:coins});
 if(rows.some(r=>!definition(r.itemId)))throw Error("Invalid starting item");
 const loot=[];addItems(loot,rows,{owner:"gracz",origin:BAGGAGE_ID,legal:"legal"});
 return {version:BAGGAGE_VERSION,coins,loot};
}
export function baggageDescription(profile){
 const plan=plannedBaggage(profile);if(!plan)return "";
 return plan.loot.map(r=>itemName(r)+(r.quantity>1?" ×"+r.quantity:"")+(r.itemId==="water-flask"?" (3 porcje)":"")+(r.quality==="poor"?" (kiepska jakość)":"")).join(" · ");
}
// Called ONLY when building a new named campaign, never during load or interaction.
export function initializeStartingBaggage(state){
 const p=state?.player;
 if(p?.map!=="prologue_001"||p.prologue?.intro!=="pending"||!state.objects||Object.hasOwn(state.objects,BAGGAGE_ID))return false;
 const plan=plannedBaggage(p.heroProfile);if(!plan)return false;
 state.objects[BAGGAGE_ID]={opened:false,inspected:false,lootCanonical:true,baggageVersion:plan.version,loot:plan.loot};
 return true;
}
