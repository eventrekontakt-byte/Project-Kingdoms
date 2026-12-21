// Stable IDs are referenced by saves, quests and deliveries. Only anchor characters use road snapping.
export const roster=[
 {"id":"scout","name":"Lena","role":"Strażniczka","anchor":{"x":31,"y":55},"home":"brzezina_001.b026.f0","bed":0},
 {"id":"elder","name":"Dobromir","role":"Sołtys","anchor":{"x":49,"y":31},"home":"brzezina_001.b028.f0","bed":0},
 {"id":"inn","name":"Wera","role":"Karczmarka","anchor":{"x":58,"y":64},"home":"brzezina_001.b031.f0","bed":0,"shop":{"name":"Karczma","stock":{"bread":22,"river-fish":4,"cooked-fish":5,"cheese":4},"recipe":{"id":"fish","max":8,"runs":2}}},
 {"id":"smith","name":"Jaromir","role":"Kowal","anchor":{"x":90,"y":78},"home":"brzezina_001.b033.f0","bed":0,"shop":{"name":"Kuźnia","stock":{"plank":5,"iron-bar":4,"axe":1,"dagger":1,"sword":1,"spear":1},"recipe":{"id":"axe","max":3}}},
 {"id":"herbal","name":"Nadzieja","role":"Zielarka","anchor":{"x":44,"y":72},"home":"brzezina_001.b032.f0","bed":0,"shop":{"name":"Izba uzdrowiciela","stock":{"nature.herb_chamomile":5,"nature.gather_wild_flax":5,"bandage":4,"salve":3},"recipe":{"id":"salve","max":8}}},
 {"id":"guard","name":"Radek","role":"Strażnik","anchor":{"x":56,"y":31},"home":"brzezina_001.b026.f0","bed":1},
 {"id":"saw","name":"Olek","role":"Tracz","anchor":{"x":105,"y":58},"home":"brzezina_001.b030.f0","bed":0,"shop":{"name":"Tartak","stock":{"wood":10,"plank":6},"recipe":{"id":"plank","max":12,"runs":2}}},
 {"id":"thug","name":"Kruk","role":"Bandyta","anchor":{"x":77,"y":45}},
 {"id":"chief","name":"Sęk","role":"Przywódca bandy","anchor":{"x":108,"y":40}},
 {"id":"local0","name":"Ada","role":"Sadowniczka","home":"brzezina_001.b023.f0","bed":0,"job":{"map":"brzezina_001.b023.f0"},"station":"farm_table","errandShop":"local4","errand":{"x":75,"y":45}},
 {"id":"local1","name":"Milan","role":"Rolnik","home":"brzezina_001.b013.f0","bed":0,"job":{"map":"brzezina_001.b012.f0"},"station":"grain_bin","errand":{"x":36,"y":109},"shop":{"name":"Spichlerz","stock":{"grain":20},"recipe":[{},"grain",6,30],"delivery":["local7","grain",5,1]}},
 {"id":"local2","name":"Witek","role":"Cieśla","home":"brzezina_001.b030.f0","bed":1,"job":{"map":"brzezina_001.b006.f0"},"station":"carpentry_bench","errandShop":"local6","errand":{"x":105,"y":58}},
 {"id":"local3","name":"Róża","role":"Prządka","home":"brzezina_001.b027.f0","bed":0,"job":{"map":"brzezina_001.b027.f0"},"station":"table_small","errandShop":"inn","errand":{"x":75,"y":46}},
 {"id":"local4","name":"Gaja","role":"Piekarka","home":"brzezina_001.b015.f0","bed":0,"job":{"map":"brzezina_001.b003.f0"},"station":"stove","errand":{"x":58,"y":60},"shop":{"name":"Piekarnia","stock":{"flour":12,"bread":20},"recipe":{"id":"bread","max":30,"runs":5},"delivery":["inn","bread",9,2]}},
 {"id":"local5","name":"Bolek","role":"Pastuch","home":"brzezina_001.b019.f0","bed":0,"job":{"map":"brzezina_001.b034.f0"},"station":"horse_trough","errandShop":"local4","errand":{"x":31,"y":96}},
 {"id":"local6","name":"Wojmir","role":"Kupiec","home":"brzezina_001.b029.f0","bed":0,"job":{"map":"brzezina_001.b011.f0"},"station":"counter","errandShop":"inn","errand":{"x":58,"y":61},"shop":{"name":"Sklep","stock":{"grain":5,"wood":4,"plank":5,"iron-bar":8,"fishing-rod":2,"rope":4,"nature.gather_wild_flax":6,"nature.herb_chamomile":4,"bread":6,"bandage":3,"arrow":4,"bowl":2,"cup":2,"clothes":1,"shortbow":1,"purse":1}}},
 {"id":"local7","name":"Ida","role":"Młynarka","home":"brzezina_001.b021.f0","bed":0,"job":{"map":"brzezina_001.b002.f0"},"station":"millstone","errand":{"x":22,"y":86},"shop":{"name":"Młyn","stock":{"grain":16,"flour":10},"recipe":{"id":"flour","max":16,"runs":5},"delivery":["local4","flour",5,2]}},
 {"id":"local8","name":"Hanka","role":"Krawcowa","home":"brzezina_001.b028.f0","bed":1,"job":{"map":"brzezina_001.b028.f0"},"station":"table_small","errandShop":"local4","errand":{"x":74,"y":45}},
 {"id":"local9","name":"Jarek","role":"Drwal","home":"brzezina_001.b017.f0","bed":0,"job":{"map":"brzezina_001.b004.f0"},"station":"log_stack","errand":{"x":104,"y":71},"shop":{"name":"Drwal","stock":{"wood":12},"recipe":[{},"wood",3,16],"delivery":["saw","wood",2,1]}},
 {"id":"local10","name":"Olga","role":"Zielarka","home":"brzezina_001.b027.f0","bed":1,"job":{"map":"brzezina_001.b010.f0"},"station":"alchemy","errand":{"x":44,"y":70},"shop":{"name":"Apteka","stock":{"nature.herb_chamomile":8,"nature.gather_wild_flax":6,"salve":3},"recipe":[{},"nature.herb_chamomile",3,14],"delivery":["herbal","nature.herb_chamomile",1,1]}},
 {"id":"local11","name":"Wanda","role":"Rybaczka","home":"brzezina_001.b025.f0","bed":0,"job":{"x":15,"y":54},"errand":{"x":58,"y":59},"shop":{"name":"Połów","stock":{"river-fish":4},"recipe":[{},"river-fish",2,8],"delivery":["inn","river-fish",1,2]}}
];
