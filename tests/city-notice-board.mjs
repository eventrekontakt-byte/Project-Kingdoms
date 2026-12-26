import {careerState} from "../systems/professions.js";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation} from "../engine/city-runtime.js";
import {findRoute} from "../engine/pathfinding.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {createNamedPopulation} from "../engine/npc-world.js";
import {CITY_RESIDENTS} from "../engine/city-residents.js";
import {marketFor} from "../engine/npc-market.js";
import {CITY_BOARD_POINT,CITY_NOTICE_BOARD_ID,registerNoticeBoard,notices,takeNotice,boardNear} from "../engine/notice-board.js";
import {CITY_SIDE,QUESTS,CITY_BOARD_QUEST_IDS,cityTopics,applyCityTopic,questPortalPoint} from "../story/chapter-city.js";
import {dynamicCatalog,syncDynamicContracts,applyDynamicTopic,normalizeCityEconomy} from "../systems/dynamic-contracts.js";
import {normalizeVitals} from "../systems/vitals.js";
import {addItems} from "../systems/inventory.js";
import {updateQuests,questPresentation,validateQuestCatalog} from "../systems/quests.js";
import {nearbyObjects} from "../systems/interactions.js";
import {serializeGame,loadGame} from "../save/storage.js";
import {journalView} from "../systems/journal.js";
const b=await loadCityR2("maps/",async path=>({ok:true,json:async()=>JSON.parse(await readFile(path,"utf8"))}));registerNoticeBoard(b);registerNoticeBoard(b);registerMfs(b);
const map=b.scenes.get("city_001"),graph=cityPublicNavigation(b),point=CITY_BOARD_POINT;
assert.equal(map.places.filter(p=>p.id===CITY_NOTICE_BOARD_ID).length,1);assert.ok(graph.allowed(point.x-1,point.y));assert.ok(!map.blocked(point.x,point.y));assert.ok(!map.doors.has(point.y*map.width+point.x));
const route=findRoute(b.spawn,{x:point.x-1,y:point.y},{},{},{localOnly:true});assert.equal(route.path.at(-1)?.x,point.x-1);assert.equal(route.path.at(-1)?.y,point.y);
const p={...b.spawn,...point,x:point.x-1};p.vitals=normalizeVitals({},p);
const s={player:p,clock:{day:1,hour:8,minute:0},doors:{},objects:{},inventory:[],equipment:{},camera:{zoom:1},quests:{},dialogueMemory:{}};
assert.ok(boardNear(s));assert.ok(nearbyObjects(p,s).some(o=>o.id===CITY_NOTICE_BOARD_ID));assert.equal(CITY_BOARD_QUEST_IDS.size,6);assert.equal(notices(s).filter(c=>c.kind!=="info").length,6);
assert.ok(notices(s).every(c=>!c.id.startsWith("board-")));assert.equal(takeNotice(s,"herbs").ok,false);
p.x-=4;assert.equal(takeNotice(s,"city-flour").ok,false);p.x=point.x-1;
const give=d=>({id:"city_001."+d.giver,map:p.map,floor:0,x:p.x+1,y:p.y});
for(const d of CITY_SIDE){
 assert.ok(takeNotice(s,d.id).ok);assert.equal(takeNotice(s,d.id).ok,false);
 assert.deepEqual(questPresentation(s,QUESTS).find(q=>q.id==="side."+d.id+".v1").goals.map(g=>g.id),["briefing"]);
 const a=give(d);assert.ok(!cityTopics(s,a).some(t=>t.id.endsWith("_finish")));
 assert.ok(applyCityTopic(s,a,"city:"+d.id+"_accept").ok);updateQuests(s,QUESTS);
 if(d.item){addItems(s.inventory,[{itemId:d.item,quantity:d.quantity,legal:"stolen"}]);assert.equal(applyCityTopic(s,a,"city:"+d.id+"_finish").ok,false);addItems(s.inventory,[{itemId:d.item,quantity:d.quantity}]);}
 else{const c={...a,id:"city_001."+d.contact};assert.ok(applyCityTopic(s,c,"city:"+d.id+"_contact").ok);updateQuests(s,QUESTS);}
 assert.ok(applyCityTopic(s,a,"city:"+d.id+"_finish").ok);updateQuests(s,QUESTS);assert.equal(s.quests["side."+d.id+".v1"].status,"success");assert.equal(applyCityTopic(s,a,"city:"+d.id+"_finish").ok,false);
}
assert.equal(notices(s).filter(d=>d.kind!=="info").length,0);
const completed=s.quests["side.city-flour.v1"];delete completed.goals.briefing;assert.ok(questPresentation(s,QUESTS).find(q=>q.id===completed.id).goals.find(g=>g.id==="briefing").done);
// DEV path may use city board without unlocking magic/main campaign.
assert.ok(!cityTopics(s,{...give(CITY_SIDE[0]),id:"city_001.gogos"}).some(t=>t.id.startsWith("training:")));
// The city market is shared with the actual scheduled population, not a second treasury.
const named=createNamedPopulation(b,CITY_RESIDENTS,null,s);
const market=s.cityEconomy.market;assert.ok(market.shops["city_001.dobromir"]);assert.equal(named.save().data.market,market);
market.shops["city_001.dobromir"].stock.flour=0;market.shops["city_001.dobromir"].stock.bread=1;
syncDynamicContracts(s,{create:true});
const card=notices(s).find(d=>d.id.startsWith("side.city-supply."));assert.ok(card);
assert.ok(takeNotice(s,card.id).ok);const o=s.cityEconomy.contracts.orders[card.id];assert.equal(o.escrow,o.price);assert.ok(validateQuestCatalog([...QUESTS,...dynamicCatalog(s)]));
const giver=give(CITY_SIDE[0]);assert.ok(applyDynamicTopic(s,giver,o.id).ok);
const coin=()=>s.inventory.filter(r=>r.itemId==="coins").reduce((n,r)=>n+r.quantity,0),before=coin();
const citySim=marketFor(CITY_RESIDENTS,"city_001.meria","city_001.market",s=>s.cityEconomy);
const hagan={id:"city_001.hagan",name:"Hagan",phase:"work",offset:0,arrived:true,index:0,errand:{map:"city_001",x:83,y:89}};
citySim.settle(market,[hagan],s.clock);assert.ok(market.people[hagan.id].cargo>0);s.clock={day:1,hour:8,minute:30};Object.assign(hagan,hagan.errand,{phase:"errand",errandReady:true});citySim.settle(market,[hagan],s.clock);
assert.ok(syncDynamicContracts(s,{create:true}).some(e=>e.id===o.id&&e.type==="npc_resolved"));assert.equal(coin(),before);assert.equal(o.escrow,0);assert.equal(journalView(s,[...QUESTS,...dynamicCatalog(s)]).tasks.find(q=>q.id===o.id).resolvedByName,"Hagan Młynarz");
Object.assign(p,b.spawn);const reload=loadGame(JSON.stringify(serializeGame(s)));assert.ok(reload);reload.cityEconomy=normalizeCityEconomy(reload.cityEconomy);const resumed=createNamedPopulation(b,CITY_RESIDENTS,named.save(),reload);assert.equal(resumed.save().data.market,reload.cityEconomy.market);assert.equal(reload.quests[o.id].status,"npc_resolved");assert.ok(journalView(reload,[...QUESTS,...dynamicCatalog(reload)]).tasks.some(q=>q.id===o.id));
// A second independent shortage can be filled by the player and affects only city reputation.
Object.assign(reload.player,point,{x:point.x-1});reload.cityEconomy.market.shops["city_001.dobromir"].stock.flour=0;reload.cityEconomy.market.shops["city_001.dobromir"].stock.bread=1;
syncDynamicContracts(reload,{create:true});const next=notices(reload).find(d=>d.id.startsWith("side.city-supply."));
assert.ok(next&&next.id!==o.id);assert.ok(takeNotice(reload,next.id).ok);const row=reload.cityEconomy.contracts.orders[next.id],npc={id:row.shop,map:point.map,floor:0,x:point.x,y:point.y};
assert.ok(applyDynamicTopic(reload,npc,row.id).ok);addItems(reload.inventory,[{itemId:row.item,quantity:row.quantity}]);assert.ok(applyDynamicTopic(reload,npc,row.id).completed);assert.equal(careerState(reload).reputation.city_001.supplier,1);assert.equal(reload.cityEconomy.localReputation,1);assert.equal(reload.quests[row.id].status,"success");
const door={id:"test-door",initial:"closed"},scenes=new Map([["a",{width:10,portals:new Map([[11,{map:"b"}],[22,{map:"b"}]]),doors:new Map([[11,door]])}],["b",{width:10,portals:new Map()}]]);
assert.deepEqual(questPortalPoint({map:"a",floor:0,x:1,y:1},{map:"b",floor:0},k=>scenes.get(k),{"test-door":"locked"}),{x:2,y:2});
console.log("PASS city board: real map, all six briefings, DEV without magic, legal deliveries, migration, shared market escrow, real Hagan delivery, save and locked portal");
